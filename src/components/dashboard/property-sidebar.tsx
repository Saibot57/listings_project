"use client";

import {
  Bike,
  Banknote,
  Car,
  ChevronRight,
  Home,
  MapPin,
  Ruler,
  Search,
} from "lucide-react";
import type { PropertyListing } from "@/types/property";

type PropertySidebarProps = {
  listings: PropertyListing[];
  selectedId: number | null;
  maxPrice: number;
  maxCommute: number;
  onSelect: (id: number | null) => void;
  onMaxPriceChange: (value: number) => void;
  onMaxCommuteChange: (value: number) => void;
};

const currencyFormatter = new Intl.NumberFormat("sv-SE", {
  style: "currency",
  currency: "SEK",
  maximumFractionDigits: 0,
});

export default function PropertySidebar({
  listings,
  selectedId,
  maxPrice,
  maxCommute,
  onSelect,
  onMaxPriceChange,
  onMaxCommuteChange,
}: PropertySidebarProps) {
  return (
    <aside className="z-20 flex h-full w-full shrink-0 flex-col border-r border-slate-200 bg-white shadow-xl md:w-[420px]">
      <div className="shrink-0 border-b border-slate-100 bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-2xl bg-indigo-100 p-2.5 text-indigo-700">
            <MapPin size={20} strokeWidth={2.5} />
          </div>

          <div>
            <div className="mb-1 inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
              Live Booli feed
            </div>
            <h1 className="text-xl font-bold leading-tight text-slate-900">
              Landskrona Villor
            </h1>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
              Pendlingsvänliga hus i byarna runt stan
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <Banknote size={14} />
                Maxpris
              </span>
              <span className="font-bold text-indigo-600">
                {currencyFormatter.format(maxPrice)}
              </span>
            </div>

            <input
              type="range"
              min="1500000"
              max="8000000"
              step="100000"
              value={maxPrice}
              onChange={(event) => onMaxPriceChange(Number(event.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-indigo-600"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <Car size={14} />
                Max bilresa
              </span>
              <span className="font-bold text-indigo-600">{maxCommute} min</span>
            </div>

            <input
              type="range"
              min="5"
              max="60"
              step="1"
              value={maxCommute}
              onChange={(event) => onMaxCommuteChange(Number(event.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-indigo-600"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-4">
        <div className="flex items-center justify-between px-1 pb-1">
          <span className="text-sm font-semibold text-slate-500">
            {listings.length} träffar
          </span>

          {selectedId ? (
            <button
              onClick={() => onSelect(null)}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
            >
              Visa alla på kartan
            </button>
          ) : null}
        </div>

        {listings.length === 0 ? (
          <div className="flex flex-col items-center rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center text-slate-400">
            <Search size={32} className="mb-2 opacity-20" />
            <p className="font-medium">Inga hus matchar dina filter.</p>
            <p className="mt-1 text-sm">Höj maxpris eller max bilresa för fler träffar.</p>
          </div>
        ) : (
          listings.map((listing) => {
            const isSelected = selectedId === listing.id;

            return (
              <article
                key={listing.id}
                onClick={() => onSelect(listing.id)}
                className={[
                  "group cursor-pointer overflow-hidden rounded-2xl border p-4 transition-all duration-200",
                  isSelected
                    ? "border-indigo-400 bg-white shadow-lg shadow-indigo-100 ring-1 ring-indigo-300"
                    : "border-slate-200 bg-white shadow-sm hover:border-slate-300 hover:shadow-md",
                ].join(" ")}
              >
                <div className="mb-2 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[15px] font-bold text-slate-900 transition-colors group-hover:text-indigo-600">
                      {listing.streetAddress}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <Home size={12} /> {listing.areaName}
                    </p>
                  </div>

                  <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-sm font-bold text-indigo-700">
                    {listing.listPrice
                      ? currencyFormatter.format(listing.listPrice)
                      : "Pris saknas"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-slate-50 p-2 text-slate-600">
                    <div className="mb-1 flex items-center gap-1.5 text-slate-400">
                      <Ruler size={14} />
                      <span>Storlek</span>
                    </div>
                    <span>
                      {listing.livingArea ? `${listing.livingArea} m² bo` : "Boarea saknas"}
                      {listing.plotArea ? ` / ${listing.plotArea} m² tomt` : ""}
                    </span>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-2 text-slate-600">
                    <div className="mb-1 flex items-center gap-1.5 text-slate-400">
                      <Car size={14} />
                      <span>Pendling</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1">
                        <Car size={13} /> {listing.commute.driveMinutes}m
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Bike size={13} /> {listing.commute.bikeMinutes}m
                      </span>
                    </div>
                  </div>
                </div>

                {isSelected ? (
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <span
                      className={[
                        "rounded-full px-2 py-1 font-medium",
                        listing.commute.commuterFriendly
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700",
                      ].join(" ")}
                    >
                      {listing.commute.commuterFriendly
                        ? "Pendlarvänligt"
                        : "Lite längre pendling"}
                    </span>

                    <a
                      href={listing.url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(event) => event.stopPropagation()}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 font-bold text-indigo-600 transition-colors hover:bg-indigo-100"
                    >
                      Visa på Booli <ChevronRight size={14} />
                    </a>
                  </div>
                ) : null}
              </article>
            );
          })
        )}
      </div>
    </aside>
  );
}
