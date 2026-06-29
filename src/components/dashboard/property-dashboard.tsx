"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import PropertySidebar from "@/components/dashboard/property-sidebar";
import type { PropertyListing } from "@/types/property";

const PropertyMap = dynamic(
  () => import("@/components/dashboard/property-map"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full flex-1 items-center justify-center bg-slate-100 text-slate-500">
        Loading map…
      </div>
    ),
  },
);

type PropertyDashboardProps = {
  initialListings: PropertyListing[];
};

export default function PropertyDashboard({
  initialListings,
}: PropertyDashboardProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [maxPrice, setMaxPrice] = useState(4_500_000);
  const [maxCommute, setMaxCommute] = useState(35);

  const filteredListings = useMemo(() => {
    return initialListings.filter((listing) => {
      const priceOk = typeof listing.listPrice !== "number" || listing.listPrice <= maxPrice;
      const commuteOk = listing.commute.driveMinutes <= maxCommute;
      return priceOk && commuteOk;
    });
  }, [initialListings, maxPrice, maxCommute]);

  useEffect(() => {
    if (selectedId && !filteredListings.some((listing) => listing.id === selectedId)) {
      setSelectedId(null);
    }
  }, [filteredListings, selectedId]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 font-sans text-slate-900">
      <PropertySidebar
        listings={filteredListings}
        selectedId={selectedId}
        maxPrice={maxPrice}
        maxCommute={maxCommute}
        onSelect={setSelectedId}
        onMaxPriceChange={setMaxPrice}
        onMaxCommuteChange={setMaxCommute}
      />

      <PropertyMap
        listings={filteredListings}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
    </div>
  );
}
