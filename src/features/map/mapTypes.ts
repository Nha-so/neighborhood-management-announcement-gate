export type MapSearchRequest = { query: string; requestId: number };

export type MapPoiSelectRequest = {
  poiId: string;
  category: string;
  requestId: number;
};

export type MapFocusTarget = {
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  /** Keyword to match an existing verified POI in /pois/public before falling back to temp pin */
  matchQuery?: string;
  requestId: number;
};
