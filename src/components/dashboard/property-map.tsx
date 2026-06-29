"use client";

import { useEffect } from "react";
import L from "leaflet";
import { Bike, Car, ExternalLink, Home, MapPinned, Ruler } from "lucide-react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { LANDSKRONA_CENTER } from "@/lib/constants";
import type { PropertyListing } from "@/types/property";

type PropertyMapProps = {
  listings: PropertyListing[];
  selectedId: number | null;
  onSelect: (id: number) => void;
};

const currencyFormatter = new Intl.NumberFormat("sv-SE", {
  style: "currency",
  currency: "SEK",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("sv-SE", {
  maximumFractionDigits: 0,
});

function createPriceIcon(price: number | null, isSelected: boolean) {
  const label =
    typeof price === "number"
      ? price >= 1_000_000
        ? `${(price / 1_000_000).toFixed(1)}M`
        : `${Math.round(price / 1000)}k`
      : "—";

  return L.divIcon({
    className: "",
    iconSize: [56, 34],
    iconAnchor: [28, 34],
    popupAnchor: [0, -30],
    html: `
      <div style="position:relative;display:flex;align-items:center;justify-content:center;transform:${isSelected ? "scale(1.12)" : "scale(1)"};transition:transform 180ms ease;">
        <div style="
          display:flex;
          align-items:center;
          justify-content:center;
          min-width:44px;
          height:28px;
          padding:0 10px;
          border-radius:999px;
          background:${isSelected ? "#4f46e5" : "#ffffff"};
          color:${isSelected ? "#ffffff" : "#0f172a"};
          border:2px solid ${isSelected ? "#ffffff" : "#e2e8f0"};
          box-shadow:0 10px 24px rgba(15,23,42,0.16);
          font-size:12px;
          font-weight:700;
          line-height:1;
        ">${label}</div>
        <div style="
          position:absolute;
          left:50%;
          bottom:-7px;
          transform:translateX(-50%);
          width:0;
          height:0;
          border-left:6px solid transparent;
          border-right:6px solid transparent;
          border-top:8px solid ${isSelected ? "#4f46e5" : "#ffffff"};
        "></div>
      </div>
    `,
  });
}

const centerIcon = L.divIcon({
  className: "",
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  html: `
    <div style="
      width:18px;
      height:18px;
      background:#0f172a;
      border-radius:999px;
      border:2px solid white;
      box-shadow:0 8px 18px rgba(15,23,42,0.18);
    "></div>
  `,
});

function MapController({
  selectedId,
  listings,
}: {
  selectedId: number | null;
  listings: PropertyListing[];
}) {
  const map = useMap();

  useEffect(() => {
    if (selectedId) {
      const target = listings.find((listing) => listing.id === selectedId);

      if (target) {
        map.flyTo([target.latitude, target.longitude], 13, {
          animate: true,
          duration: 1.15,
        });
      }

      return;
    }

    if (listings.length > 0) {
      const bounds = L.latLngBounds(
        listings.map((listing) => [listing.latitude, listing.longitude]),
      );

      map.fitBounds(bounds.pad(0.12), {
        animate: true,
        duration: 0.9,
        maxZoom: 12,
      });
      return;
    }

    map.setView(LANDSKRONA_CENTER, 11);
  }, [selectedId, listings, map]);

  return null;
}

export default function PropertyMap({
  listings,
  selectedId,
  onSelect,
}: PropertyMapProps) {
  return (
    <main className="relative z-0 h-full flex-1 bg-slate-200">
      <MapContainer
        center={LANDSKRONA_CENTER}
        zoom={11}
        className="h-full w-full"
        zoomControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          attribution="&copy; OpenStreetMap contributors &copy; CARTO"
        />

        <MapController selectedId={selectedId} listings={listings} />

        <Marker position={LANDSKRONA_CENTER} icon={centerIcon}>
          <Popup>
            <div className="text-sm text-slate-700">Landskrona centrum</div>
          </Popup>
        </Marker>

        {listings.map((listing) => {
          const isSelected = selectedId === listing.id;

          return (
            <Marker
              key={listing.id}
              position={[listing.latitude, listing.longitude]}
              icon={createPriceIcon(listing.listPrice, isSelected)}
              eventHandlers={{
                click: () => onSelect(listing.id),
              }}
            >
              <Popup closeButton={false}>
                <div className="min-w-[250px] space-y-3 p-1 text-slate-900">
                  <div className="flex items-start gap-3">
                    <div className="rounded-2xl bg-slate-100 p-2">
                      <Home className="h-4 w-4 text-slate-700" />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold leading-tight">
                        {listing.streetAddress}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">{listing.areaName}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-2xl bg-slate-50 p-3">
                      <div className="mb-1 text-slate-500">Pris</div>
                      <div className="font-medium text-slate-900">
                        {listing.listPrice
                          ? currencyFormatter.format(listing.listPrice)
                          : "Pris saknas"}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-slate-50 p-3">
                      <div className="mb-1 flex items-center gap-1 text-slate-500">
                        <Ruler className="h-3.5 w-3.5" />
                        <span>Boarea</span>
                      </div>
                      <div className="font-medium text-slate-900">
                        {listing.livingArea
                          ? `${numberFormatter.format(listing.livingArea)} m²`
                          : "Saknas"}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-emerald-50 p-3 text-xs text-emerald-950">
                    <div className="mb-1 flex items-center gap-2 font-medium">
                      <MapPinned className="h-3.5 w-3.5" />
                      <span>Pendling till Landskrona centrum</span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Car className="h-3.5 w-3.5" />
                        <span>Ca {listing.commute.driveMinutes} min med bil</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Bike className="h-3.5 w-3.5" />
                        <span>Ca {listing.commute.bikeMinutes} min med cykel</span>
                      </div>
                      <div className="text-[11px] text-emerald-800/80">
                        Fågelvägen: {listing.commute.straightLineKm} km
                      </div>
                    </div>
                  </div>

                  <a
                    href={listing.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-800"
                  >
                    Visa extern annons
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-8 bg-gradient-to-r from-black/5 to-transparent md:block" />
    </main>
  );
}
