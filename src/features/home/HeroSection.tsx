import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import { Icon } from "@/components/ui/Icon";
import { useSiteIdentity } from "@/hooks/useSiteIdentity";
import { cn } from "@/utils/cn";
import {
  getHeroPresetLabel,
  HERO_HIGHLIGHTS,
  HERO_OVERVIEW_LABEL,
  HERO_SEARCH_TAGS,
  type HeroPresetId,
} from "./heroHighlights";
import styles from "./HeroSection.module.css";

const Hero3DMap = lazy(() => import("./Hero3DMap"));

const DESKTOP_PLACEHOLDER = "Tìm Tổ dân phố, đường, công viên, AEON Mall...";
const MOBILE_PLACEHOLDER = "Tìm TDP, đường, công viên...";

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

function getInitialOrbitState() {
  if (typeof window === "undefined") return false;
  if (prefersReducedMotion()) return false;
  return Boolean(window.matchMedia?.("(min-width: 761px)").matches);
}

function useCompactPlaceholder() {
  const [compact, setCompact] = useState(
    () => typeof window !== "undefined" && Boolean(window.matchMedia?.("(max-width: 520px)").matches),
  );

  useEffect(() => {
    const mq = window.matchMedia?.("(max-width: 520px)");
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => setCompact(e.matches);
    setCompact(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return compact;
}

type HeroSectionProps = {
  onSearchMap: (query: string) => void;
};

/**
 * Hero trang chu su dung ban do 3D MapLibre tuong tac (fallback nen Cyan-Teal
 * khi khong ho tro WebGL/style loi), hop tim kiem kinh sang va 4 diem noi bat.
 */
export function HeroSection({ onSearchMap }: HeroSectionProps) {
  const { ward, wardInSentence, city } = useSiteIdentity();
  const wardCore = ward
    .trim()
    .replace(/^(Phường|Xã|Thị trấn)\s+/iu, "")
    .trim();
  const heroHeading = `${(wardCore || ward.trim()).toLocaleUpperCase("vi-VN")} – KẾT NỐI TƯƠNG LAI`;
  const [searchValue, setSearchValue] = useState("");
  const [exploreMode, setExploreMode] = useState(false);
  const [activePreset, setActivePreset] = useState<HeroPresetId>("overview");
  const [orbiting, setOrbiting] = useState(getInitialOrbitState);
  const [mapFailed, setMapFailed] = useState(false);
  const compactPlaceholder = useCompactPlaceholder();
  const searchInputId = useId();
  const view3dBtnRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const handleFallback = useCallback(() => setMapFailed(true), []);
  const handleUserInteract = useCallback(() => setOrbiting(false), []);

  const handleSelectPreset = useCallback((preset: HeroPresetId) => {
    setOrbiting(false);
    setActivePreset(preset);
    if (preset !== "overview") setExploreMode(true);
  }, []);

  const handleHighlightClick = (preset: HeroPresetId, trigger: HTMLButtonElement) => {
    lastTriggerRef.current = trigger;
    setOrbiting(false);
    setActivePreset(preset);
    setExploreMode(true);
  };

  const handleEnterExplore = (trigger: HTMLButtonElement) => {
    lastTriggerRef.current = trigger;
    setExploreMode(true);
  };

  const handleExitExplore = useCallback(() => {
    setExploreMode(false);
    setActivePreset("overview");
    window.setTimeout(() => {
      const target = lastTriggerRef.current ?? view3dBtnRef.current;
      target?.focus();
    }, 0);
  }, []);

  useEffect(() => {
    if (!exploreMode) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleExitExplore();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [exploreMode, handleExitExplore]);

  // Bam logo hoac "Trang chu" khi dang o "/" se dua Hero 3D ve trang thai ban dau.
  useEffect(() => {
    const onHomeReset = () => {
      setExploreMode(false);
      setActivePreset("overview");
      setSearchValue("");
      setOrbiting(getInitialOrbitState());
    };
    window.addEventListener("home:reset", onHomeReset);
    return () => window.removeEventListener("home:reset", onHomeReset);
  }, []);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearchMap(searchValue.trim());
  };

  const handleTagClick = (tag: string) => {
    setSearchValue(tag);
    onSearchMap(tag);
  };

  const activeLabel = getHeroPresetLabel(activePreset);

  return (
    <section
      className={cn(styles.hero, exploreMode && styles.heroExplore)}
      aria-label={`Giới thiệu ${wardInSentence}`}
    >
      {!mapFailed && (
        <div className={styles.mapLayer}>
          <Suspense fallback={null}>
            <Hero3DMap
              wardLabel={wardInSentence}
              activePreset={activePreset}
              exploreMode={exploreMode}
              orbiting={orbiting}
              onSelectPreset={handleSelectPreset}
              onUserInteract={handleUserInteract}
              onFallback={handleFallback}
            />
          </Suspense>
        </div>
      )}

      <div
        className={cn(
          styles.scrim,
          mapFailed && styles.scrimHidden,
          exploreMode && styles.scrimExplore,
        )}
        aria-hidden="true"
      />

      {!mapFailed && (
        <div
          className={cn(styles.exploreBar, exploreMode && styles.exploreBarVisible)}
          aria-hidden={!exploreMode}
        >
          <span className={styles.statusPill}>
            <span className={styles.statusDot} aria-hidden="true" />
            Đang xem 3D: <strong>{activeLabel}</strong>
          </span>
          <button
            type="button"
            className={styles.exitButton}
            onClick={handleExitExplore}
          >
            <CloseIcon />
            <span>Kết thúc</span>
          </button>
        </div>
      )}

      <div
        className={cn("wrap", styles.inner, exploreMode && styles.innerHidden)}
        aria-hidden={exploreMode}
      >
        <div className={styles.contentStack}>
          <div className={styles.topPills}>
            <span className={styles.heroBadge}>
              <span className={styles.heroBadgeDot} aria-hidden="true" />
              <span>
                Bản đồ số 3D {ward} • {city}
              </span>
            </span>
            {!mapFailed && (
              <button
                ref={view3dBtnRef}
                type="button"
                className={styles.exploreTrigger}
                onClick={e => handleEnterExplore(e.currentTarget)}
              >
                <Cube3DIcon />
                <span>Xem bản đồ 3D</span>
              </button>
            )}
          </div>

          <div className={styles.glassCard}>
            <h1 className={styles.title}>{heroHeading}</h1>
            <p className={styles.lead}>
              Văn minh • Hiện đại • Thông minh • Giàu bản sắc di sản địa phương
            </p>

            <form className={styles.searchForm} role="search" onSubmit={handleSubmit}>
              <label htmlFor={searchInputId} className="visually-hidden">
                Tìm Tổ dân phố, đường, công viên hoặc địa điểm trên bản đồ
              </label>
              <Icon name="search" size={18} className={styles.searchIcon} />
              <input
                id={searchInputId}
                className={styles.searchInput}
                type="search"
                value={searchValue}
                onChange={e => setSearchValue(e.target.value)}
                placeholder={compactPlaceholder ? MOBILE_PLACEHOLDER : DESKTOP_PLACEHOLDER}
              />
              <button type="submit" className={styles.searchButton}>
                Tra cứu
              </button>
            </form>

            <div className={styles.tags} role="group" aria-label="Gợi ý tìm kiếm nhanh">
              <span className={styles.tagsLabel}>Gợi ý:</span>
              {HERO_SEARCH_TAGS.map(tag => (
                <button
                  key={tag}
                  type="button"
                  className={styles.tag}
                  onClick={() => handleTagClick(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.highlights} role="group" aria-label="Địa điểm nổi bật">
            {HERO_HIGHLIGHTS.map(item => (
              <button
                key={item.id}
                type="button"
                className={styles.highlightCard}
                style={{ "--metric-color": item.accentColor } as CSSProperties}
                onClick={e =>
                  mapFailed
                    ? onSearchMap(item.shortLabel)
                    : handleHighlightClick(item.id, e.currentTarget)
                }
              >
                <span className={styles.highlightTop}>
                  <span className={styles.highlightMetric}>{item.metric}</span>
                  <Icon name="chevron" size={15} className={styles.highlightArrow} />
                </span>
                <span className={styles.highlightLabel}>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {!mapFailed && (
        <div className={styles.presetWrap}>
          <div className={styles.presetBar} role="group" aria-label="Góc nhìn bản đồ 3D">
            <span className={styles.presetLabel}>
              <Cube3DIcon />
              <span>Góc nhìn 3D:</span>
            </span>
            <button
              type="button"
              className={cn(
                styles.presetBtn,
                activePreset === "overview" && styles.presetBtnActive,
              )}
              aria-pressed={activePreset === "overview"}
              onClick={() => handleSelectPreset("overview")}
            >
              {HERO_OVERVIEW_LABEL}
            </button>
            {HERO_HIGHLIGHTS.map(item => (
              <button
                key={item.id}
                type="button"
                className={cn(
                  styles.presetBtn,
                  activePreset === item.id && styles.presetBtnActive,
                )}
                aria-pressed={activePreset === item.id}
                onClick={() => handleSelectPreset(item.id)}
              >
                {item.shortLabel}
              </button>
            ))}
            <span className={styles.presetDivider} aria-hidden="true" />
            <button
              type="button"
              className={cn(styles.orbitBtn, orbiting && styles.orbitBtnActive)}
              aria-pressed={orbiting}
              onClick={() => setOrbiting(prev => !prev)}
            >
              <OrbitIcon spinning={orbiting} />
              <span>{orbiting ? "Đang xoay" : "Xoay 3D"}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function Cube3DIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
      <path d="M12 12l8-4.5" />
      <path d="M12 12v9" />
      <path d="M12 12L4 7.5" />
    </svg>
  );
}

function OrbitIcon({ spinning }: { spinning: boolean }) {
  return (
    <svg
      className={cn(styles.orbitIcon, spinning && styles.orbitIconSpin)}
      viewBox="0 0 24 24"
      width="15"
      height="15"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12a9 9 0 1 1-3-6.7" />
      <path d="M21 4v5h-5" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
