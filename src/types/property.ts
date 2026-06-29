export type CommuteEstimate = {
  straightLineKm: number;
  driveMinutes: number;
  bikeMinutes: number;
  commuterFriendly: boolean;
};

export type PropertyListing = {
  id: number;
  streetAddress: string;
  areaName: string;
  listPrice: number | null;
  livingArea: number | null;
  plotArea: number | null;
  latitude: number;
  longitude: number;
  url: string;
  commute: CommuteEstimate;
};
