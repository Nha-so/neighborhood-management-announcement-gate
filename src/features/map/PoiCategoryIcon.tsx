import { useState } from "react";
import atmPhoto from "@/assets/poi-icons/atm.jpg";
import busPhoto from "@/assets/poi-icons/bus.jpg";
import clinicPhoto from "@/assets/poi-icons/clinic.jpg";
import gasPhoto from "@/assets/poi-icons/gas.jpg";
import marketPhoto from "@/assets/poi-icons/market.jpg";
import neighborhoodPhoto from "@/assets/poi-icons/neighborhood.jpg";
import pharmacyPhoto from "@/assets/poi-icons/pharmacy.jpg";
import schoolPhoto from "@/assets/poi-icons/school.jpg";
import { getPoiAppearance } from "./poiAppearance";
import {
  getPoiIconNodes,
  POI_ICON_VIEWBOX,
  type PoiIconKey,
  type PoiSvgNode,
} from "./poiIconDefs";

/** Anh that thay the cho icon danh muc (de dang them anh moi bang 1 dong import + 1 key). */
const CATEGORY_PHOTOS: Partial<Record<PoiIconKey, string>> = {
  gas: gasPhoto,
  school: schoolPhoto,
  market: marketPhoto,
  clinic: clinicPhoto,
  bus: busPhoto,
  atm: atmPhoto,
  neighborhood: neighborhoodPhoto,
  pharmacy: pharmacyPhoto,
};

function paintProps(node: PoiSvgNode) {
  return {
    fill: node.fill,
    fillOpacity: node.fillOpacity,
    stroke: node.stroke,
    strokeWidth: node.strokeWidth,
    strokeOpacity: node.strokeOpacity,
    strokeLinecap: node.strokeLinecap,
    strokeLinejoin: node.strokeLinejoin,
    opacity: node.opacity,
    transform: node.transform,
  };
}

function renderNode(node: PoiSvgNode, key: number) {
  const paint = paintProps(node);
  switch (node.tag) {
    case "path":
      return <path key={key} d={node.d} {...paint} />;
    case "rect":
      return (
        <rect
          key={key}
          x={node.x}
          y={node.y}
          width={node.width}
          height={node.height}
          rx={node.rx}
          ry={node.ry}
          {...paint}
        />
      );
    case "circle":
      return <circle key={key} cx={node.cx} cy={node.cy} r={node.r} {...paint} />;
    case "ellipse":
      return (
        <ellipse key={key} cx={node.cx} cy={node.cy} rx={node.rx} ry={node.ry} {...paint} />
      );
    case "polygon":
      return <polygon key={key} points={node.points} {...paint} />;
    case "line":
      return (
        <line key={key} x1={node.x1} y1={node.y1} x2={node.x2} y2={node.y2} {...paint} />
      );
  }
}

export function PoiCategoryIcon({
  category,
  size = 24,
  className,
}: {
  category: string;
  size?: number;
  className?: string;
}) {
  const { iconKey } = getPoiAppearance(category);
  const photoUrl = CATEGORY_PHOTOS[iconKey];
  const [photoFailed, setPhotoFailed] = useState(false);

  if (photoUrl && !photoFailed) {
    return (
      <img
        src={photoUrl}
        alt=""
        width={size}
        height={size}
        className={className}
        loading="lazy"
        decoding="async"
        aria-hidden="true"
        onError={() => setPhotoFailed(true)}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={POI_ICON_VIEWBOX}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {getPoiIconNodes(iconKey).map((node, index) => renderNode(node, index))}
    </svg>
  );
}
