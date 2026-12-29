export const HERO_SEARCH_TAGS = [
  "Công viên Thiên văn học",
  "AEON Mall Hà Đông",
  "Đình – Chùa La Dương",
  "Trụ sở UBND",
] as const;

export type HeroCamera = {
  center: [number, number];
  zoom: number;
  pitch: number;
  bearing: number;
};

export type HeroHighlightId =
  | "cong-vien-thien-van-hoc"
  | "ho-bach-hop-thuy"
  | "aeon-mall-ha-dong"
  | "cum-dinh-la-ca-la-duong";

export type HeroPresetId = "overview" | HeroHighlightId;

export type HeroHighlight = {
  id: HeroHighlightId;
  metric: string;
  label: string;
  shortLabel: string;
  lat: number;
  lng: number;
  camera: HeroCamera;
  /** High-contrast accent (>= 4.5:1 on light glass surface). */
  accentColor: string;
};

export const HERO_OVERVIEW_LABEL = "Toàn phường";

export const HERO_OVERVIEW_CAMERA: HeroCamera = {
  center: [105.7545, 20.9822],
  zoom: 15.1,
  pitch: 60,
  bearing: -24,
};

export const HERO_HIGHLIGHTS: readonly HeroHighlight[] = [
  {
    id: "cong-vien-thien-van-hoc",
    metric: "12 ha",
    label: "Công viên Thiên văn học",
    shortLabel: "CV Thiên văn",
    lat: 20.98072,
    lng: 105.7576,
    camera: {
      center: [105.7576, 20.98072],
      zoom: 16.2,
      pitch: 58,
      bearing: -18,
    },
    accentColor: "#d97706",
  },
  {
    id: "ho-bach-hop-thuy",
    metric: "6 ha",
    label: "Hồ điều hòa Bách Hợp Thủy",
    shortLabel: "Hồ Bách Hợp",
    lat: 20.981,
    lng: 105.7568,
    camera: {
      center: [105.7568, 20.981],
      zoom: 16.3,
      pitch: 55,
      bearing: 26,
    },
    accentColor: "#059669",
  },
  {
    id: "aeon-mall-ha-dong",
    metric: "220+",
    label: "Gian hàng AEON Mall Hà Đông",
    shortLabel: "AEON Mall",
    lat: 20.98943,
    lng: 105.75122,
    camera: {
      center: [105.75122, 20.98943],
      zoom: 16.4,
      pitch: 62,
      bearing: -35,
    },
    accentColor: "#0284c7",
  },
  {
    id: "cum-dinh-la-ca-la-duong",
    metric: "Di tích Quốc gia",
    label: "Cụm Đình La Cả & La Dương",
    shortLabel: "Đình La Dương",
    lat: 20.9791,
    lng: 105.7448,
    camera: {
      center: [105.7448, 20.9791],
      zoom: 16.4,
      pitch: 54,
      bearing: 14,
    },
    accentColor: "#e11d48",
  },
];

export function getHeroCamera(preset: HeroPresetId): HeroCamera {
  if (preset === "overview") return HERO_OVERVIEW_CAMERA;
  return HERO_HIGHLIGHTS.find(item => item.id === preset)?.camera ?? HERO_OVERVIEW_CAMERA;
}

export function getHeroPresetLabel(preset: HeroPresetId): string {
  if (preset === "overview") return HERO_OVERVIEW_LABEL;
  return HERO_HIGHLIGHTS.find(item => item.id === preset)?.shortLabel ?? HERO_OVERVIEW_LABEL;
}
