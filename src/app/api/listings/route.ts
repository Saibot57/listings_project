import { NextResponse } from "next/server";
import { BooliConfigError, getBooliListings } from "@/lib/booli";

export const runtime = "nodejs";

export async function GET() {
  try {
    const listings = await getBooliListings();

    return NextResponse.json(
      {
        listings,
        count: listings.length,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    const status = error instanceof BooliConfigError ? 400 : 500;

    return NextResponse.json(
      {
        error: message,
      },
      {
        status,
      },
    );
  }
}
