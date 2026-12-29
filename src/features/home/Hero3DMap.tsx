import { useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import type { GeoJSONSource, Map as MapInstance } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { ensureMapWorker } from "@/features/map/mapWorker";
import { neighborhoodFeatures } from "@/features/map/neighborhoodGeometry";
import { useNeighborhoods } from "@/features/neighborhoods/useNeighborhoods";
import {
  getHeroCamera,
  HERO_HIGHLIGHTS,
  HERO_OVERVIEW_CAMERA,
  type HeroPresetId,
} from "./heroHighlights";
import styles from "./HeroSection.module.css";

ensureMapWorker();

const DEFAULT_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
const NB_SOURCE_ID = "hero-neighborhoods";
const NB_FILL_LAYER_ID = "hero-nb-fill";
const NB_OUTLINE_LAYER_ID = "hero-nb-outline";
const ORBIT_DEG_PER_SEC = 2.4;
const STYLE_LOAD_TIMEOUT_MS = 18_000;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

function supportsWebGL() {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ??
        canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ??
        canvas.getContext("experimental-webgl", { failIfMajorPerformanceCaveat: false }),
    );
  } catch {
    return false;
  }
}

type Hero3DMapProps = {
  wardLabel: string;
  activePreset: HeroPresetId;
  exploreMode: boolean;
  orbiting: boolean;
  onSelectPreset: (preset: HeroPresetId) => void;
  onUserInteract: () => void;
  onFallback: () => void;
};

export default function Hero3DMap({
  wardLabel,
  activePreset,
  exploreMode,
  orbiting,
  onSelectPreset,
  onUserInteract,
  onFallback,
}: Hero3DMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapInstance | null>(null);
  const pinButtonsRef = useRef(new Map<HeroPresetId, HTMLButtonElement>());
  const hasFlownRef = useRef(false);
  const isDraggingRef = useRef(false);
  const [ready, setReady] = useState(false);

  const onSelectPresetRef = useRef(onSelectPreset);
  const onUserInteractRef = useRef(onUserInteract);
  const onFallbackRef = useRef(onFallback);
  onSelectPresetRef.current = onSelectPreset;
  onUserInteractRef.current = onUserInteract;
  onFallbackRef.current = onFallback;

  const { data } = useNeighborhoods();
  const neighborhoodGeoJson = useMemo(
    () => neighborhoodFeatures(data?.items ?? []),
    [data?.items],
  );
  const latestGeoJsonRef = useRef(neighborhoodGeoJson);
  latestGeoJsonRef.current = neighborhoodGeoJson;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!supportsWebGL()) {
      onFallbackRef.current();
      return;
    }

    let map: MapInstance | undefined;
    let observer: ResizeObserver | undefined;
    let timeout = 0;
    let styleLoaded = false;
    let fellBack = false;
    const markers: maplibregl.Marker[] = [];
    const pinButtons = pinButtonsRef.current;

    const triggerFallback = () => {
      if (fellBack) return;
      fellBack = true;
      window.clearTimeout(timeout);
      onFallbackRef.current();
    };

    const handleCanvasTouch = () => onUserInteractRef.current();
    const handleCanvasWheel = () => onUserInteractRef.current();
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      triggerFallback();
    };

    try {
      map = new maplibregl.Map({
        container: el,
        style: import.meta.env.VITE_MAP_STYLE_URL?.trim() || DEFAULT_STYLE_URL,
        center: HERO_OVERVIEW_CAMERA.center,
        zoom: HERO_OVERVIEW_CAMERA.zoom,
        pitch: HERO_OVERVIEW_CAMERA.pitch,
        bearing: HERO_OVERVIEW_CAMERA.bearing,
        canvasContextAttributes: { antialias: true },
        attributionControl: false,
        scrollZoom: false,
      });
      const current = map;
      mapRef.current = current;
      current.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-left");

      // Collapse MapLibre's compact attribution pill after style/source loads so it shows only the (i) icon until clicked.
      const collapseAttribution = () => {
        const attrib = el.querySelector(".maplibregl-ctrl-attrib");
        attrib?.classList.remove("maplibregl-compact-show");
        attrib?.removeAttribute("open");
      };
      collapseAttribution();
      current.once("load", collapseAttribution);
      current.once("idle", collapseAttribution);

      const canvas = current.getCanvas();
      canvas.addEventListener("webglcontextlost", handleContextLost);
      canvas.addEventListener("touchstart", handleCanvasTouch, { passive: true });
      canvas.addEventListener("wheel", handleCanvasWheel, { passive: true });

      timeout = window.setTimeout(() => {
        if (!styleLoaded) triggerFallback();
      }, STYLE_LOAD_TIMEOUT_MS);

      current.on("dragstart", event => {
        isDraggingRef.current = true;
        if (event.originalEvent) onUserInteractRef.current();
      });
      current.on("dragend", () => {
        isDraggingRef.current = false;
      });

      current.on("error", event => {
        // Ignore transient tile/source errors once the style loads; only fatal style failures trigger fallback.
        const isTileOrSourceError = "tile" in event || "sourceId" in event;
        if (!styleLoaded && !isTileOrSourceError) triggerFallback();
      });

      current.on("style.load", () => {
        styleLoaded = true;
        window.clearTimeout(timeout);
        collapseAttribution();
        try {
          const styleLayers = current.getStyle().layers ?? [];
          let firstExtrusionId: string | undefined;

          for (const layer of styleLayers) {
            if (layer.type === "fill-extrusion") {
              if (!firstExtrusionId) firstExtrusionId = layer.id;
              try {
                current.setPaintProperty(layer.id, "fill-extrusion-color", [
                  "interpolate",
                  ["linear"],
                  ["coalesce", ["get", "render_height"], 10],
                  0, "#f8fafc",
                  22, "#7dd3fc",
                  55, "#0ea5e9",
                ]);
                current.setPaintProperty(layer.id, "fill-extrusion-opacity", 0.92);
              } catch {
                // Keep provider defaults if a custom style disallows paint overrides.
              }
            } else if (layer.type === "symbol" && /^poi/i.test(layer.id)) {
              try {
                current.removeLayer(layer.id);
              } catch {
                // Ignore if already removed.
              }
            }
          }

          if (!current.getSource(NB_SOURCE_ID)) {
            current.addSource(NB_SOURCE_ID, {
              type: "geojson",
              data: latestGeoJsonRef.current,
            });
            current.addLayer(
              {
                id: NB_FILL_LAYER_ID,
                type: "fill",
                source: NB_SOURCE_ID,
                paint: {
                  "fill-color": "#38bdf8",
                  "fill-opacity": 0.06,
                },
              },
              firstExtrusionId,
            );
            current.addLayer(
              {
                id: NB_OUTLINE_LAYER_ID,
                type: "line",
                source: NB_SOURCE_ID,
                paint: {
                  "line-color": "#0284c7",
                  "line-width": 2.5,
                  "line-dasharray": [3, 2],
                  "line-opacity": 0.85,
                },
              },
              firstExtrusionId,
            );
          }

          for (const item of HERO_HIGHLIGHTS) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = styles.mapPin;
            button.setAttribute("aria-label", `Xem 3D ${item.label}`);
            button.setAttribute("aria-pressed", "false");
            const dot = document.createElement("span");
            dot.className = styles.mapPinDot;
            dot.setAttribute("aria-hidden", "true");
            const label = document.createElement("span");
            label.className = styles.mapPinLabel;
            label.textContent = item.shortLabel;
            button.append(dot, label);
            button.addEventListener("click", event => {
              event.stopPropagation();
              onSelectPresetRef.current(item.id);
            });
            pinButtons.set(item.id, button);
            const marker = new maplibregl.Marker({ element: button, anchor: "bottom" })
              .setLngLat([item.lng, item.lat])
              .addTo(current);
            markers.push(marker);
          }

          setReady(true);
        } catch {
          triggerFallback();
        }
      });

      observer = new ResizeObserver(() => current.resize());
      observer.observe(el);
    } catch {
      triggerFallback();
    }

    return () => {
      window.clearTimeout(timeout);
      observer?.disconnect();
      markers.forEach(marker => marker.remove());
      pinButtons.clear();
      if (map) {
        const canvas = map.getCanvas();
        canvas.removeEventListener("webglcontextlost", handleContextLost);
        canvas.removeEventListener("touchstart", handleCanvasTouch);
        canvas.removeEventListener("wheel", handleCanvasWheel);
        map.remove();
      }
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const source = mapRef.current?.getSource(NB_SOURCE_ID) as GeoJSONSource | undefined;
    source?.setData(neighborhoodGeoJson);
  }, [neighborhoodGeoJson, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    if (exploreMode) map.scrollZoom.enable();
    else map.scrollZoom.disable();
  }, [exploreMode, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    pinButtonsRef.current.forEach((button, id) => {
      const isActive = id === activePreset;
      button.setAttribute("aria-pressed", String(isActive));
      button.dataset.active = isActive ? "true" : "false";
    });
    if (!hasFlownRef.current) {
      hasFlownRef.current = true;
      if (activePreset === "overview") return;
    }
    const camera = getHeroCamera(activePreset);
    map.flyTo({
      center: camera.center,
      zoom: camera.zoom,
      pitch: camera.pitch,
      bearing: camera.bearing,
      duration: prefersReducedMotion() ? 0 : 950,
      essential: true,
    });
  }, [activePreset, ready]);

  useEffect(() => {
    if (!ready || !orbiting) return;
    const map = mapRef.current;
    if (!map) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!isDraggingRef.current && !map.isMoving() && !map.isZooming() && !map.isRotating()) {
        map.setBearing(map.getBearing() + ORBIT_DEG_PER_SEC * dt);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [ready, orbiting]);

  return (
    <div
      ref={containerRef}
      className={styles.mapCanvas}
      role="region"
      aria-label={`Bản đồ 3D ${wardLabel}`}
    />
  );
}
