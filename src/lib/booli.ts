import "server-only";

import crypto from "node:crypto";
import { DEFAULT_BOOLI_BBOX } from "@/lib/constants";
import { estimateCommute } from "@/lib/commute";
import type { PropertyListing } from "@/types/property";

const BOOLI_BASE_URL = "https://api.booli.se/listings";

export class BooliConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BooliConfigError";
  }
}

type RawMaybeNumber =
  | number
  | {
      raw?: number;
      value?: number | string;
      formatted?: string;
    }
  | null
  | undefined;

type RawBooliListing = {
  booliId?: number;
  id?: number;
  streetAddress?: string;
  descriptiveAreaName?: string;
  listPrice?: RawMaybeNumber;
  livingArea?: RawMaybeNumber;
  plotArea?: RawMaybeNumber;
  latitude?: number;
  longitude?: number;
  url?: string;
  location?: {
    position?: {
      latitude?: number;
      longitude?: number;
    };
    address?: {
      streetAddress?: string;
    };
  };
};

export function isBooliConfigured() {
  return Boolean(process.env.BOOLI_CALLER_ID && process.env.BOOLI_PRIVATE_KEY);
}

function getNumericValue(value: RawMaybeNumber): number | null {
  if (typeof value === "number") {
    return value;
  }

  if (value && typeof value === "object") {
    if (typeof value.raw === "number") {
      return value.raw;
    }

    if (typeof value.value === "number") {
      return value.value;
    }

    if (typeof value.value === "string") {
      const normalized = value.value.replace(/\s/g, "").replace(",", ".");
      const parsed = Number(normalized);
      return Number.isFinite(parsed) ? parsed : null;
    }
  }

  return null;
}

function absoluteBooliUrl(url?: string) {
  if (!url) {
    return "https://www.booli.se";
  }

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return `https://www.booli.se${url.startsWith("/") ? "" : "/"}${url}`;
}

function createBooliAuthParams() {
  const callerId = process.env.BOOLI_CALLER_ID;
  const privateKey = process.env.BOOLI_PRIVATE_KEY;

  if (!callerId || !privateKey) {
    throw new BooliConfigError(
      "Missing BOOLI_CALLER_ID or BOOLI_PRIVATE_KEY in .env.local",
    );
  }

  const time = Math.floor(Date.now() / 1000).toString();
  const unique = crypto.randomBytes(8).toString("hex");
  const hash = crypto
    .createHash("sha1")
    .update(`${callerId}${time}${privateKey}${unique}`)
    .digest("hex");

  return {
    callerId,
    time,
    unique,
    hash,
  };
}

function buildBooliUrl() {
  const { callerId, time, unique, hash } = createBooliAuthParams();

  const params = new URLSearchParams({
    callerId,
    time,
    unique,
    hash,
    objectType: "villa",
    limit: process.env.BOOLI_LIMIT ?? "60",
  });

  const bbox = process.env.BOOLI_BBOX?.trim() || DEFAULT_BOOLI_BBOX;
  const query = process.env.BOOLI_QUERY?.trim();
  const maxPrice = process.env.BOOLI_MAX_PRICE;
  const minLivingArea = process.env.BOOLI_MIN_LIVING_AREA;

  if (bbox) {
    params.set("bbox", bbox);
  } else if (query) {
    params.set("q", query);
  }

  if (maxPrice) {
    params.set("maxListPrice", maxPrice);
  }

  if (minLivingArea) {
    params.set("minLivingArea", minLivingArea);
  }

  return `${BOOLI_BASE_URL}?${params.toString()}`;
}

function normalizeListing(listing: RawBooliListing): PropertyListing | null {
  const latitude = listing.latitude ?? listing.location?.position?.latitude;
  const longitude = listing.longitude ?? listing.location?.position?.longitude;

  if (typeof latitude !== "number" || typeof longitude !== "number") {
    return null;
  }

  const streetAddress =
    listing.streetAddress ??
    listing.location?.address?.streetAddress ??
    "Okänd adress";

  return {
    id: listing.booliId ?? listing.id ?? Math.floor(Math.random() * 1_000_000_000),
    streetAddress,
    areaName: listing.descriptiveAreaName ?? "Område saknas",
    listPrice: getNumericValue(listing.listPrice),
    livingArea: getNumericValue(listing.livingArea),
    plotArea: getNumericValue(listing.plotArea),
    latitude,
    longitude,
    url: absoluteBooliUrl(listing.url),
    commute: estimateCommute(latitude, longitude),
  };
}

export async function getBooliListings(): Promise<PropertyListing[]> {
  const url = buildBooliUrl();

  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.booli-v2+json, application/json;q=0.9",
    },
    next: {
      revalidate: 300,
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Booli API error ${response.status}: ${body}`);
  }

  const payload = (await response.json()) as {
    listings?: RawBooliListing[];
  };

  return (payload.listings ?? [])
    .map(normalizeListing)
    .filter((listing): listing is PropertyListing => listing !== null)
    .sort((a, b) => {
      const commuteDiff = a.commute.driveMinutes - b.commute.driveMinutes;
      if (commuteDiff !== 0) {
        return commuteDiff;
      }

      const priceA = a.listPrice ?? Number.MAX_SAFE_INTEGER;
      const priceB = b.listPrice ?? Number.MAX_SAFE_INTEGER;
      return priceA - priceB;
    });
}
