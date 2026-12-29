import { useEffect, useRef, useState, type ReactNode } from "react";
import * as maplibregl from "maplibre-gl";
import type { Map as MapInstance, StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { PublicNeighborhood } from "@/types/neighborhood";
import { googleMapsDirectionsUrl } from "@/utils/googleMaps";
import { resolveAssetUrl } from "@/utils/resolveAssetUrl";
import { ensureMapWorker } from "./mapWorker";
import type { MapFocusTarget } from "./mapTypes";
import type { PublicPoi } from "./usePublicPois";
import { geometryBounds, neighborhoodFeatures, neighborhoodGeometry } from "./neighborhoodGeometry";
import { createPoiIcon, getPoiAppearance } from "./poiAppearance";
import styles from "./WardMapSection.module.css";

ensureMapWorker();

const rasterFallback: StyleSpecification = {
  version: 8,
  sources: { basemap: {
    type: "raster", tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
    tileSize: 256, maxzoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>',
  } },
  layers: [{ id: "basemap", type: "raster", source: "basemap" }],
};

type Props = {
  neighborhoods: PublicNeighborhood[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  pois: PublicPoi[];
  selectedPoiId: string | null;
  onSelectPoi: (id: string) => void;
  focusTarget?: MapFocusTarget | null;
  fallback: ReactNode;
};

export default function NeighborhoodBoundaryMap({ neighborhoods, selectedId, onSelect, pois, selectedPoiId, onSelectPoi, focusTarget, fallback }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapInstance | null>(null);
  const markerButtons = useRef(new Map<string, HTMLButtonElement>());
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tileError, setTileError] = useState(false);

  useEffect(() => {
    if (!container.current) return;
    const data = neighborhoodFeatures(neighborhoods);
    let map: MapInstance | undefined;
    let observer: ResizeObserver | undefined;
    let timeout: ReturnType<typeof setTimeout>;
    setReady(false);
    setFailed(false);
    setTileError(false);
    try {
      map = new maplibregl.Map({
        container: container.current,
        center: [105.745, 20.98], zoom: 13,
        style: import.meta.env.VITE_MAP_STYLE_URL?.trim() || "https://tiles.openfreemap.org/styles/liberty",
        // Mouse/trackpad: plain scroll-wheel zoom (no Ctrl). Touch screens keep
        // cooperative gestures so a one-finger swipe still scrolls the page
        // and two fingers move/zoom the map.
        cooperativeGestures: window.matchMedia("(pointer: coarse)").matches,
        attributionControl: false,
      });
      const current = map;
      mapRef.current = current;
      current.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");
      const collapseAttribution = () => {
        const attrib = container.current?.querySelector(".maplibregl-ctrl-attrib");
        attrib?.classList.remove("maplibregl-compact-show");
        attrib?.removeAttribute("open");
      };
      collapseAttribution();
      current.once("style.load", collapseAttribution);
      current.once("load", collapseAttribution);
      current.once("idle", collapseAttribution);
      let usingFallback = false;
      const switchBasemap = () => {
        if (usingFallback) { setTileError(true); return; }
        usingFallback = true;
        setReady(false);
        setTileError(false);
        clearTimeout(timeout);
        timeout = setTimeout(() => setFailed(true), 15_000);
        current.setStyle(rasterFallback);
      };
      timeout = setTimeout(switchBasemap, 12_000);
      current.addControl(new maplibregl.NavigationControl(), "top-right");
      current.addControl(new maplibregl.FullscreenControl(), "top-right");
      current.on("error", event => {
        if ("sourceId" in event && ["neighborhoods", "public-pois"].includes(String(event.sourceId))) setFailed(true);
        else switchBasemap();
      });
      // Initialize overlays as soon as the style is ready; slow tiles must not block data.
      current.on("style.load", () => {
        try {
          // Category choices control our public POIs; hide the provider's generic POI labels.
          for (const layer of current.getStyle().layers) {
            if (layer.type === "symbol" && /poi|housenumber/i.test(layer.id)) current.removeLayer(layer.id);
          }
          current.addSource("neighborhoods", { type: "geojson", data });
          current.addLayer({ id: "areas", type: "fill", source: "neighborhoods", paint: { "fill-color": "#0284c7", "fill-opacity": 0.15 } });
          current.addLayer({ id: "outlines", type: "line", source: "neighborhoods", paint: { "line-color": "#0284c7", "line-width": 2 } });
          if (data.features.length) {
            const bounds = new maplibregl.LngLatBounds();
            data.features.forEach(feature => {
              const box = geometryBounds(feature.geometry);
              bounds.extend([box[0], box[1]]).extend([box[2], box[3]]);
            });
            current.fitBounds(bounds, { padding: 45, maxZoom: 16, duration: 0 });
          }
          clearTimeout(timeout);
          setReady(true);
        } catch { clearTimeout(timeout); setFailed(true); }
      });
      current.on("click", event => {
        if (!current.getLayer("areas")) return;
        const features = current.queryRenderedFeatures(event.point, { layers: ["areas"] });
        if (features[0]?.properties?.id) onSelect(String(features[0].properties.id));
      });
      for (const layer of ["areas"]) {
        current.on("mouseenter", layer, () => { current.getCanvas().style.cursor = "pointer"; });
        current.on("mouseleave", layer, () => { current.getCanvas().style.cursor = ""; });
      }
      observer = new ResizeObserver(() => current.resize());
      observer.observe(container.current);
    } catch { setFailed(true); }
    return () => {
      clearTimeout(timeout);
      observer?.disconnect();
      map?.remove();
      mapRef.current = null;
    };
  }, [neighborhoods, onSelect, onSelectPoi]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map?.getLayer("areas")) return;
    map.setPaintProperty("areas", "fill-opacity", ["case", ["==", ["get", "id"], selectedId ?? ""], 0.4, 0.15]);
    map.setPaintProperty("outlines", "line-width", ["case", ["==", ["get", "id"], selectedId ?? ""], 4, 2]);
    const item = neighborhoods.find(item => item._id === selectedId);
    const geometry = item && neighborhoodGeometry(item);
    if (geometry) {
      const box = geometryBounds(geometry);
      map.fitBounds([[box[0], box[1]], [box[2], box[3]]], { padding: 50, maxZoom: 16, duration: 0 });
    }
  }, [selectedId, neighborhoods, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map?.getLayer("areas")) return;
    const buttons = markerButtons.current;
    const markers = pois.map(poi => {
      const appearance = getPoiAppearance(poi.category);
      const button = document.createElement("button");
      button.type = "button";
      button.className = styles.poiMarker;
      button.style.setProperty("--poi-color", appearance.color);
      button.setAttribute("aria-label", `${appearance.label}: ${poi.name}`);
      button.setAttribute("aria-pressed", "false");
      button.title = `${appearance.label}: ${poi.name}`;
      const badge = document.createElement("span");
      badge.className = styles.markerBadge;
      badge.append(createPoiIcon(poi.category));
      button.append(badge);
      button.addEventListener("click", event => { event.stopPropagation(); onSelectPoi(poi.id); });
      buttons.set(poi.id, button);
      return new maplibregl.Marker({ element: button, anchor: "center" }).setLngLat([poi.lng, poi.lat]).addTo(map);
    });
    return () => { markers.forEach(marker => marker.remove()); buttons.clear(); };
  }, [pois, ready, onSelectPoi]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map?.getLayer("areas")) return;
    markerButtons.current.forEach((button, id) => button.setAttribute("aria-pressed", String(id === selectedPoiId)));
    const poi = pois.find(point => point.id === selectedPoiId);
    if (!poi) return;
    map.jumpTo({ center: [poi.lng, poi.lat], zoom: 16 });
    const content = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = poi.name;
    const heading = document.createElement("div");
    heading.className = styles.poiHeading;
    const icon = document.createElement("span");
    icon.className = styles.poiBadge;
    icon.style.setProperty("--poi-color", getPoiAppearance(poi.category).color);
    icon.append(createPoiIcon(poi.category));
    heading.append(icon, title);
    const address = document.createElement("p");
    address.textContent = poi.address || "Chưa cập nhật địa chỉ";
    const directions = document.createElement("a");
    directions.href = googleMapsDirectionsUrl(poi.lat, poi.lng);
    directions.target = "_blank";
    directions.rel = "noopener noreferrer";
    directions.textContent = "Chỉ đường trên Google Maps →";
    directions.setAttribute("aria-label", `Chỉ đường đến ${poi.name} trên Google Maps`);
    directions.className = styles.mapsButton;
    directions.style.setProperty("--poi-color", getPoiAppearance(poi.category).color);
    address.className = styles.poiPopupAddress;
    content.className = styles.poiPopupContent;
    // Profile image on top when the POI has one; hidden again if it fails to load.
    const imageUrl = resolveAssetUrl(poi.imageUrl);
    if (imageUrl) {
      const image = document.createElement("img");
      image.className = styles.poiPopupImage;
      image.src = imageUrl;
      image.alt = poi.name;
      image.decoding = "async";
      image.addEventListener("error", () => image.remove(), { once: true });
      content.append(image);
    }
    content.append(heading, address, directions);
    const popup = new maplibregl.Popup({ closeButton: false, focusAfterOpen: false, className: styles.poiPopup, offset: 24, maxWidth: "280px" }).setLngLat([poi.lng, poi.lat]).setDOMContent(content).addTo(map);
    return () => { popup.remove(); };
  }, [pois, selectedPoiId, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map?.getLayer("areas") || !focusTarget) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    map.flyTo({ center: [focusTarget.lng, focusTarget.lat], zoom: 16, duration: reducedMotion ? 0 : 900, essential: true });
    const button = document.createElement("button");
    button.type = "button";
    button.className = styles.poiMarker;
    button.style.setProperty("--poi-color", "#0369a1");
    button.setAttribute("aria-label", focusTarget.title);
    button.title = focusTarget.title;
    const badge = document.createElement("span");
    badge.className = styles.markerBadge;
    badge.append(createPoiIcon("default"));
    button.append(badge);
    const marker = new maplibregl.Marker({ element: button, anchor: "center" }).setLngLat([focusTarget.lng, focusTarget.lat]).addTo(map);
    const content = document.createElement("div");
    content.className = styles.poiPopupContent;
    const heading = document.createElement("div");
    heading.className = styles.poiHeading;
    const icon = document.createElement("span");
    icon.className = styles.poiBadge;
    icon.style.setProperty("--poi-color", "#0369a1");
    icon.append(createPoiIcon("default"));
    const title = document.createElement("strong");
    title.textContent = focusTarget.title;
    heading.append(icon, title);
    content.append(heading);
    if (focusTarget.subtitle) {
      const subtitle = document.createElement("p");
      subtitle.className = styles.poiPopupAddress;
      subtitle.textContent = focusTarget.subtitle;
      content.append(subtitle);
    }
    const directions = document.createElement("a");
    directions.href = googleMapsDirectionsUrl(focusTarget.lat, focusTarget.lng);
    directions.target = "_blank";
    directions.rel = "noopener noreferrer";
    directions.textContent = "Chỉ đường trên Google Maps →";
    directions.setAttribute("aria-label", `Chỉ đường đến ${focusTarget.title} trên Google Maps`);
    directions.className = styles.mapsButton;
    directions.style.setProperty("--poi-color", "#0369a1");
    content.append(directions);
    const popup = new maplibregl.Popup({ closeButton: false, focusAfterOpen: false, className: styles.poiPopup, offset: 24, maxWidth: "280px" }).setLngLat([focusTarget.lng, focusTarget.lat]).setDOMContent(content).addTo(map);
    const handleMarkerClick = (event: MouseEvent) => {
      event.stopPropagation();
      if (!popup.isOpen()) popup.addTo(map);
    };
    button.addEventListener("click", handleMarkerClick);
    return () => {
      button.removeEventListener("click", handleMarkerClick);
      popup.remove();
      marker.remove();
    };
  }, [focusTarget, ready]);

  if (failed) return <>{fallback}</>;
  return <div className={styles.mapSurface} aria-busy={!ready}>
    <div ref={container} className={styles.map} role="region" aria-label="Bản đồ Tổ dân phố và địa điểm tiện ích" />
    {!ready && <p className={styles.mapWarning} role="status">Đang tải bản đồ…</p>}
    {tileError && <div className={styles.mapWarning} role="status">Nền bản đồ đang tải chậm. Danh sách địa điểm và thông tin Tổ dân phố vẫn có thể sử dụng.<button type="button" className={styles.reloadMap} onClick={() => setFailed(true)}>Mở bản đồ dự phòng</button></div>}
  </div>;
}
