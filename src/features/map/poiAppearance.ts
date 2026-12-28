import type { CSSProperties } from "react";
import {
  getPoiIconNodes,
  POI_ICON_VIEWBOX,
  type PoiIconKey,
  type PoiSvgNode,
} from "./poiIconDefs";

export type PoiAppearance = {
  label: string;
  color: string;
  iconKey: PoiIconKey;
};

const SVG_NS = "http://www.w3.org/2000/svg";

const APPEARANCES: Readonly<Record<PoiIconKey, PoiAppearance>> = {
  restaurant: { label: "Nhà hàng / Quán ăn", color: "#c2410c", iconKey: "restaurant" },
  cafe: { label: "Cà phê", color: "#854d0e", iconKey: "cafe" },
  gas: { label: "Cây xăng", color: "#dc2626", iconKey: "gas" },
  school: { label: "Trường học", color: "#7c3aed", iconKey: "school" },
  market: { label: "Chợ / Siêu thị", color: "#059669", iconKey: "market" },
  clinic: { label: "Y tế", color: "#0284c7", iconKey: "clinic" },
  pharmacy: { label: "Nhà thuốc", color: "#0d9488", iconKey: "pharmacy" },
  bus: { label: "Điểm xe buýt", color: "#2563eb", iconKey: "bus" },
  atm: { label: "Ngân hàng / ATM", color: "#b45309", iconKey: "atm" },
  hair_salon: { label: "Cắt tóc", color: "#be185d", iconKey: "hair_salon" },
  park: { label: "Công viên", color: "#3f6212", iconKey: "park" },
  neighborhood: { label: "Tổ dân phố", color: "#0f766e", iconKey: "neighborhood" },
  heritage: { label: "Di tích / Đình – Chùa", color: "#b45309", iconKey: "heritage" },
  admin: { label: "Cơ quan hành chính", color: "#0f766e", iconKey: "admin" },
  mall: { label: "Trung tâm thương mại", color: "#a21caf", iconKey: "mall" },
  lake: { label: "Hồ điều hòa", color: "#0284c7", iconKey: "lake" },
  default: { label: "Địa điểm", color: "#0f766e", iconKey: "default" },
};

export function getPoiAppearance(category: string): PoiAppearance {
  return Object.prototype.hasOwnProperty.call(APPEARANCES, category)
    ? APPEARANCES[category as PoiIconKey]
    : APPEARANCES.default;
}

export function poiColorStyle(category: string): CSSProperties {
  return { "--poi-color": getPoiAppearance(category).color } as CSSProperties;
}

function applyPaintAttrs(el: SVGElement, node: PoiSvgNode): void {
  if (node.fill !== undefined) el.setAttribute("fill", node.fill);
  if (node.fillOpacity !== undefined) el.setAttribute("fill-opacity", String(node.fillOpacity));
  if (node.stroke !== undefined) el.setAttribute("stroke", node.stroke);
  if (node.strokeWidth !== undefined) el.setAttribute("stroke-width", String(node.strokeWidth));
  if (node.strokeOpacity !== undefined) el.setAttribute("stroke-opacity", String(node.strokeOpacity));
  if (node.strokeLinecap !== undefined) el.setAttribute("stroke-linecap", node.strokeLinecap);
  if (node.strokeLinejoin !== undefined) el.setAttribute("stroke-linejoin", node.strokeLinejoin);
  if (node.opacity !== undefined) el.setAttribute("opacity", String(node.opacity));
  if (node.transform !== undefined) el.setAttribute("transform", node.transform);
}

function createSvgNode(node: PoiSvgNode): SVGElement {
  let el: SVGElement;
  switch (node.tag) {
    case "path": {
      el = document.createElementNS(SVG_NS, "path");
      el.setAttribute("d", node.d);
      break;
    }
    case "rect": {
      el = document.createElementNS(SVG_NS, "rect");
      el.setAttribute("x", String(node.x));
      el.setAttribute("y", String(node.y));
      el.setAttribute("width", String(node.width));
      el.setAttribute("height", String(node.height));
      if (node.rx !== undefined) el.setAttribute("rx", String(node.rx));
      if (node.ry !== undefined) el.setAttribute("ry", String(node.ry));
      break;
    }
    case "circle": {
      el = document.createElementNS(SVG_NS, "circle");
      el.setAttribute("cx", String(node.cx));
      el.setAttribute("cy", String(node.cy));
      el.setAttribute("r", String(node.r));
      break;
    }
    case "ellipse": {
      el = document.createElementNS(SVG_NS, "ellipse");
      el.setAttribute("cx", String(node.cx));
      el.setAttribute("cy", String(node.cy));
      el.setAttribute("rx", String(node.rx));
      el.setAttribute("ry", String(node.ry));
      break;
    }
    case "polygon": {
      el = document.createElementNS(SVG_NS, "polygon");
      el.setAttribute("points", node.points);
      break;
    }
    case "line": {
      el = document.createElementNS(SVG_NS, "line");
      el.setAttribute("x1", String(node.x1));
      el.setAttribute("y1", String(node.y1));
      el.setAttribute("x2", String(node.x2));
      el.setAttribute("y2", String(node.y2));
      break;
    }
  }
  applyPaintAttrs(el, node);
  return el;
}

export function createPoiIcon(category: string, size = 24): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", POI_ICON_VIEWBOX);
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  for (const node of getPoiIconNodes(getPoiAppearance(category).iconKey)) {
    svg.append(createSvgNode(node));
  }
  return svg;
}
