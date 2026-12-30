import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Icon } from "@/components/ui/Icon";
import { authorizedLoginHref, residentAppHref } from "@/constants/env";
import { navLinks, type NavLink as NavLinkItem } from "@/constants/navLinks";
import { totalNeighborhoodsAreaM2 } from "@/features/map/neighborhoodGeometry";
import { useNeighborhoodStats } from "@/features/neighborhoods/useNeighborhoodOverview";
import { useNeighborhoods } from "@/features/neighborhoods/useNeighborhoods";
import { useSiteIdentity } from "@/hooks/useSiteIdentity";
import type { PublicNeighborhoodStatsData } from "@/types/neighborhood";
import { cn } from "@/utils/cn";
import styles from "./Header.module.css";

const AREA_FORMATTER = new Intl.NumberFormat("vi-VN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const INT_FORMATTER = new Intl.NumberFormat("vi-VN");

function formatBrandTitle(ward: string): string {
  const core = ward
    .trim()
    .replace(/^(Phường|Xã|Thị trấn)\s+/iu, "")
    .trim();
  return `${(core || ward.trim()).toLocaleUpperCase("vi-VN")} SỐ`;
}

const PORTAL_LOGIN_URL = "https://phuongduongnoi.quanlytodanpho.com";

type SignInOption = {
  label: string;
  icon: "user" | "shield";
  href: string;
  external?: boolean;
};

type StatSegment = {
  key: string;
  icon: "area" | "users";
  text: string;
  label: string;
};

function buildStatSegments(
  totals: PublicNeighborhoodStatsData["totals"] | undefined,
  fallbackAreaM2: number | null,
): StatSegment[] {
  const segments: StatSegment[] = [];

  const apiArea =
    totals && typeof totals.area === "number" && Number.isFinite(totals.area) && totals.area > 0
      ? totals.area
      : null;
  const areaM2 = apiArea ?? fallbackAreaM2;
  if (typeof areaM2 === "number" && Number.isFinite(areaM2) && areaM2 > 0) {
    const km2 = AREA_FORMATTER.format(areaM2 / 1_000_000);
    segments.push({
      key: "area",
      icon: "area",
      text: `${km2} km²`,
      label: apiArea
        ? `Tổng diện tích các Tổ dân phố ${km2} km²`
        : `Tổng diện tích ranh giới các Tổ dân phố ${km2} km²`,
    });
  }

  if (
    totals &&
    typeof totals.citizens === "number" &&
    Number.isFinite(totals.citizens) &&
    totals.citizens > 0
  ) {
    const citizens = INT_FORMATTER.format(totals.citizens);
    segments.push({
      key: "citizens",
      icon: "users",
      text: `${citizens} dân`,
      label: `Dân số ${citizens} dân`,
    });
  }

  return segments;
}

function isLinkActive(link: NavLinkItem, pathname: string, hash: string): boolean {
  if (link.to === "/") {
    return pathname === "/" && (!hash || hash === "#top");
  }
  if (link.to.startsWith("/#")) {
    return pathname === "/" && hash === link.to.slice(1);
  }
  if (link.to.startsWith("#")) {
    return hash === link.to;
  }
  return pathname === link.to || pathname.startsWith(`${link.to}/`);
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const authMenuRef = useRef<HTMLDivElement>(null);
  const authToggleRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const { ward, wardInSentence, logoUrl } = useSiteIdentity();
  const statsQuery = useNeighborhoodStats();
  const neighborhoodsQuery = useNeighborhoods();

  const fallbackAreaM2 = useMemo(() => {
    const items = neighborhoodsQuery.data?.items;
    return items?.length ? totalNeighborhoodsAreaM2(items) : null;
  }, [neighborhoodsQuery.data?.items]);

  const statSegments = useMemo(
    () =>
      statsQuery.isError
        ? []
        : buildStatSegments(
            statsQuery.isLoading ? undefined : statsQuery.data?.totals,
            fallbackAreaM2,
          ),
    [statsQuery.isLoading, statsQuery.isError, statsQuery.data?.totals, fallbackAreaM2],
  );

  // Dong menu dien thoai va menu dang nhap moi khi dieu huong.
  useEffect(() => {
    setOpen(false);
    setAuthOpen(false);
  }, [location.key]);

  // Menu dang nhap (man hinh hep): dong khi bam ra ngoai hoac nhan Escape.
  useEffect(() => {
    if (!authOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!authMenuRef.current?.contains(event.target as Node)) setAuthOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAuthOpen(false);
        authToggleRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [authOpen]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const brandTitle = formatBrandTitle(ward);

  const handleHomeClick = () => {
    setOpen(false);
    setAuthOpen(false);
    if (location.pathname !== "/") return;
    window.dispatchEvent(new CustomEvent("home:reset"));
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };
  const envSignInOptions = [
    { label: "Đăng nhập cư dân", icon: "user" as const, href: residentAppHref("/login") },
    { label: "Đăng nhập ủy quyền", icon: "shield" as const, href: authorizedLoginHref() },
  ].filter((option): option is SignInOption => Boolean(option.href));

  const signInOptions: SignInOption[] =
    envSignInOptions.length > 0
      ? envSignInOptions
      : [{ label: "Đăng nhập", icon: "user", href: PORTAL_LOGIN_URL, external: true }];
  const singleSignIn = signInOptions.length === 1 ? signInOptions[0] : null;

  return (
    <header className={styles.header}>
      <div className={styles.accentBar} />
      <div className={styles.brandBar}>
        <div className={cn("wrap", styles.topRow)}>
          <Link to="/" className={styles.brand} onClick={handleHomeClick}>
            <img className={styles.logo} src={logoUrl} alt="" />
            <span className={styles.brandText}>
              <span className={styles.eyebrow}>
                <span className={styles.eyebrowLong}>Ủy ban nhân dân</span>
                <span className={styles.eyebrowShort}>UBND</span>
                {" "}{wardInSentence}
              </span>
              <span className={styles.name}>{brandTitle}</span>
              <span className={styles.slogan}>
                Chính quyền đồng hành – Người dân kết nối – Cảnh quan bền vững
              </span>
            </span>
          </Link>

          <div className={styles.topActions}>
            {statSegments.length > 0 && (
              <div className={styles.statsPill} role="region" aria-label={`Số liệu tổng quan ${wardInSentence}`}>
                {statSegments.map((seg, index) => (
                  <Fragment key={seg.key}>
                    {index > 0 && (
                      <span className={styles.statSep} aria-hidden="true" />
                    )}
                    <span className={styles.statItem} aria-label={seg.label} title={seg.label}>
                      <StatIcon kind={seg.icon} />
                      <span>{seg.text}</span>
                    </span>
                  </Fragment>
                ))}
              </div>
            )}

            {singleSignIn ? (
              <a
                className={cn(styles.loginButton, styles.loginButtonPrimary)}
                href={singleSignIn.href}
                target={singleSignIn.external ? "_blank" : undefined}
                rel={singleSignIn.external ? "noopener noreferrer" : undefined}
                aria-label={
                  singleSignIn.external
                    ? `${singleSignIn.label} (mở tab mới)`
                    : singleSignIn.label
                }
                title={
                  singleSignIn.external
                    ? "Mở trang đăng nhập trong tab mới"
                    : undefined
                }
              >
                <Icon name={singleSignIn.icon} size={17} />
                <span className={styles.authLabel}>{singleSignIn.label}</span>
                {singleSignIn.external && (
                  <Icon
                    name="externalLink"
                    size={14}
                    className={styles.authExternalIcon}
                  />
                )}
              </a>
            ) : (
              <>
                <div className={styles.authActions} role="group" aria-label="Đăng nhập tài khoản">
                  {signInOptions.map(option => (
                    <a key={option.label} className={styles.loginButton} href={option.href}>
                      <Icon name={option.icon} size={17} />
                      {option.label}
                    </a>
                  ))}
                </div>

                {/* Man hinh hep: gop cac nut dang nhap kha dung vao mot menu tha xuong. */}
                <div ref={authMenuRef} className={styles.authMenu}>
                  <button
                    ref={authToggleRef}
                    type="button"
                    className={styles.loginButton}
                    aria-expanded={authOpen}
                    aria-controls="menu-dang-nhap"
                    onClick={() => setAuthOpen(prev => !prev)}
                  >
                    <Icon name="user" size={17} />
                    <span className={styles.authLabel}>Đăng nhập</span>
                    <Icon
                      name="chevron"
                      size={14}
                      className={cn(styles.authChevron, authOpen && styles.authChevronOpen)}
                    />
                  </button>
                  {authOpen && (
                    <ul
                      id="menu-dang-nhap"
                      className={styles.authDropdown}
                      aria-label="Đăng nhập tài khoản"
                    >
                      {signInOptions.map(option => (
                        <li key={option.label}>
                          <a className={styles.authItem} href={option.href}>
                            <Icon name={option.icon} size={17} />
                            {option.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}

            <button
              ref={toggleRef}
              type="button"
              className={styles.menuToggle}
              aria-label={open ? "Đóng menu" : "Mở menu"}
              aria-expanded={open}
              aria-controls="dieu-huong-chinh"
              onClick={() => setOpen(prev => !prev)}
            >
              <Icon name={open ? "close" : "menu"} />
            </button>
          </div>
        </div>

        {/* Hang 2 tren desktop: thanh dieu huong ngang 7 muc. Tren mobile (<= 760px) la dropdown. */}
        <div className={cn(styles.navRow, open && styles.navRowOpen)}>
          <nav
            id="dieu-huong-chinh"
            aria-label="Điều hướng chính"
            className={cn("wrap", styles.nav)}
          >
            <ul className={styles.navList}>
              {navLinks.map(link => {
                const active = isLinkActive(link, location.pathname, location.hash);
                return (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className={cn(styles.navLink, active && styles.active)}
                      aria-current={active ? (link.route ? "page" : "location") : undefined}
                      onClick={() => (link.to === "/" ? handleHomeClick() : setOpen(false))}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}

function StatIcon({ kind }: { kind: StatSegment["icon"] }) {
  return (
    <svg
      className={styles.statIcon}
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {kind === "area" && (
        <>
          <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          <rect x="8" y="8" width="8" height="8" rx="1" />
        </>
      )}
      {kind === "users" && (
        <>
          <circle cx="9" cy="8" r="3" />
          <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
          <path d="M16 11a2.5 2.5 0 1 0 0-5M20.5 19a4.5 4.5 0 0 0-3.5-4.3" />
        </>
      )}
    </svg>
  );
}
