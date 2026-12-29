import { Link, useLocation } from "react-router-dom";
import { cn } from "@/utils/cn";
import styles from "./MobileBottomNav.module.css";

type NavTabId = "home" | "discover" | "map" | "neighborhood" | "news";

type NavTab = {
  id: NavTabId;
  label: string;
  to: string;
  ariaCurrent: "page" | "location";
};

const TABS: NavTab[] = [
  { id: "home", label: "Trang chủ", to: "/", ariaCurrent: "page" },
  { id: "discover", label: "Khám phá", to: "/#kham-pha", ariaCurrent: "location" },
  { id: "map", label: "Bản đồ", to: "/#ban-do", ariaCurrent: "location" },
  {
    id: "neighborhood",
    label: "Tổ dân phố",
    to: "/thong-tin-to-dan-pho",
    ariaCurrent: "page",
  },
  { id: "news", label: "Tin tức", to: "/#tin-tuc", ariaCurrent: "location" },
];

const HOME_SECTION_HASHES = new Set(["#kham-pha", "#ban-do", "#tin-tuc"]);

function isTabActive(id: NavTabId, pathname: string, hash: string): boolean {
  switch (id) {
    case "home":
      return pathname === "/" && !HOME_SECTION_HASHES.has(hash);
    case "discover":
      return pathname === "/" && hash === "#kham-pha";
    case "map":
      return pathname === "/" && hash === "#ban-do";
    case "neighborhood":
      return pathname.startsWith("/thong-tin-to-dan-pho");
    case "news":
      return (pathname === "/" && hash === "#tin-tuc") || pathname.startsWith("/tin-tuc/");
  }
}

function TabIcon({ id }: { id: NavTabId }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {id === "home" && (
        <>
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5.5 9.5V20h13V9.5" />
          <path d="M9.5 20v-6h5v6" />
        </>
      )}
      {id === "discover" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </>
      )}
      {id === "map" && (
        <>
          <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
          <line x1="9" y1="3" x2="9" y2="18" />
          <line x1="15" y1="6" x2="15" y2="21" />
        </>
      )}
      {id === "neighborhood" && (
        <>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </>
      )}
      {id === "news" && (
        <>
          <path d="M4 5h12a1 1 0 0 1 1 1v13H6a2 2 0 0 1-2-2V5Z" />
          <path d="M17 9h2a1 1 0 0 1 1 1v7a2 2 0 0 1-2 2h-1" />
          <line x1="8" y1="9" x2="13" y2="9" />
          <line x1="8" y1="13" x2="13" y2="13" />
          <line x1="8" y1="16" x2="11" y2="16" />
        </>
      )}
    </svg>
  );
}

export function MobileBottomNav() {
  const { pathname, hash } = useLocation();

  const handleHomeClick = () => {
    if (pathname !== "/") return;
    window.dispatchEvent(new CustomEvent("home:reset"));
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <nav className={styles.nav} aria-label="Điều hướng nhanh">
      <ul className={styles.list}>
        {TABS.map((tab) => {
          const active = isTabActive(tab.id, pathname, hash);
          return (
            <li key={tab.id} className={styles.item}>
              <Link
                to={tab.to}
                className={cn(styles.link, active && styles.active)}
                aria-current={active ? tab.ariaCurrent : undefined}
                onClick={tab.id === "home" ? handleHomeClick : undefined}
              >
                <span className={styles.iconWrap} aria-hidden="true">
                  <TabIcon id={tab.id} />
                </span>
                <span className={styles.label}>{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
