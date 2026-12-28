import type { FeatureCollection, MultiPolygon, Polygon, Position } from "geojson";
import type { PublicNeighborhood } from "@/types/neighborhood";

function isPosition(value: unknown): value is Position {
  return Array.isArray(value) && value.length >= 2 &&
    typeof value[0] === "number" && Number.isFinite(value[0]) && Math.abs(value[0]) <= 180 &&
    typeof value[1] === "number" && Number.isFinite(value[1]) && Math.abs(value[1]) <= 90;
}
function isRing(value: unknown): value is Position[] {
  if (!Array.isArray(value) || value.length < 4 || !value.every(isPosition)) return false;
  const first = value[0], last = value[value.length - 1];
  return first[0] === last[0] && first[1] === last[1];
}
function isPolygon(value: unknown): value is Position[][] {
  return Array.isArray(value) && value.length > 0 && value.every(isRing);
}
export function neighborhoodGeometry(item: PublicNeighborhood): Polygon | MultiPolygon | null {
  const geometry = item.geometry;
  if (geometry?.type === "Polygon" && isPolygon(geometry.coordinates)) {
    return { type: "Polygon", coordinates: geometry.coordinates };
  }
  if (geometry?.type === "MultiPolygon" && geometry.coordinates.length > 0 && geometry.coordinates.every(isPolygon)) {
    return { type: "MultiPolygon", coordinates: geometry.coordinates };
  }
  return null;
}
export function neighborhoodFeatures(items: PublicNeighborhood[]): FeatureCollection<Polygon | MultiPolygon> {
  return {
    type: "FeatureCollection",
    features: items.flatMap(item => {
      const geometry = neighborhoodGeometry(item);
      return geometry ? [{ type: "Feature" as const, geometry, properties: { id: item._id, name: item.name } }] : [];
    }),
  };
}
export function geometryBounds(geometry: Polygon | MultiPolygon): [number, number, number, number] {
  const positions = geometry.type === "Polygon" ? geometry.coordinates.flat() : geometry.coordinates.flat(2);
  return positions.reduce<[number, number, number, number]>((bounds, point) => [
    Math.min(bounds[0], point[0]), Math.min(bounds[1], point[1]),
    Math.max(bounds[2], point[0]), Math.max(bounds[3], point[1]),
  ], [Infinity, Infinity, -Infinity, -Infinity]);
}

const EARTH_RADIUS_M = 6_378_137;
const DEG_TO_RAD = Math.PI / 180;

function ringAreaM2(ring: Position[]): number {
  if (ring.length < 4) return 0;
  let sum = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const p1 = ring[i];
    const p2 = ring[i + 1];
    sum += (p2[0] - p1[0]) * DEG_TO_RAD * (2 + Math.sin(p1[1] * DEG_TO_RAD) + Math.sin(p2[1] * DEG_TO_RAD));
  }
  return Math.abs((sum * EARTH_RADIUS_M * EARTH_RADIUS_M) / 2);
}

function polygonAreaM2(rings: Position[][]): number {
  if (rings.length === 0) return 0;
  let area = ringAreaM2(rings[0]);
  for (let i = 1; i < rings.length; i++) {
    area = Math.max(0, area - ringAreaM2(rings[i]));
  }
  return area;
}

/**
 * Tinh tong dien tich (m2) tu cac da giac ranh gioi TDP khi API thong ke chua
 * khai bao totals.area. Tra null neu chua co da giac hop le nao.
 */
export function totalNeighborhoodsAreaM2(items: PublicNeighborhood[]): number | null {
  let total = 0;
  let counted = 0;
  for (const item of items) {
    const geometry = neighborhoodGeometry(item);
    if (!geometry) continue;
    if (geometry.type === "Polygon") {
      total += polygonAreaM2(geometry.coordinates);
    } else {
      for (const poly of geometry.coordinates) total += polygonAreaM2(poly);
    }
    counted += 1;
  }
  return counted > 0 && total > 0 ? total : null;
}
