import type { CommuteEstimate } from "@/types/property";

const center = {
  lat: Number(process.env.LANDSKRONA_CENTER_LAT ?? 55.8708),
  lng: Number(process.env.LANDSKRONA_CENTER_LNG ?? 12.8302),
};

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
) {
  const earthRadiusKm = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) ** 2;

  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function estimateCommute(
  latitude: number,
  longitude: number,
): CommuteEstimate {
  const straightLineKm = haversineKm(latitude, longitude, center.lat, center.lng);

  // Lightweight v1 approximation. Easy to swap for real routing later.
  const driveRoadKm = straightLineKm * 1.24;
  const bikeRoadKm = straightLineKm * 1.12;

  const driveMinutes = Math.max(1, Math.round((driveRoadKm / 62) * 60));
  const bikeMinutes = Math.max(1, Math.round((bikeRoadKm / 18) * 60));

  return {
    straightLineKm: Number(straightLineKm.toFixed(1)),
    driveMinutes,
    bikeMinutes,
    commuterFriendly: driveMinutes <= 35 || bikeMinutes <= 60,
  };
}
