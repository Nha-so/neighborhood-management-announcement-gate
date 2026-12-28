import * as maplibregl from "maplibre-gl";
import mapWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

let configured = false;

// Vite must bundle this worker; otherwise a VPS build shows tiles without data.
export function ensureMapWorker() {
  if (configured) return;
  configured = true;
  maplibregl.setWorkerUrl(mapWorkerUrl);
}
