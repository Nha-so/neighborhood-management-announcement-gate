import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MapFocusTarget } from "@/features/map/mapTypes";
import { PoiCategoryIcon } from "@/features/map/PoiCategoryIcon";
import { useSiteIdentity } from "@/hooks/useSiteIdentity";
import { cn } from "@/utils/cn";
import {
  DISCOVER_CATEGORIES,
  DISCOVER_PLACES,
  type DiscoverBadgeTone,
  type DiscoverCategory,
  type DiscoverPlace,
} from "./discoverPlaces";
import styles from "./DiscoverSection.module.css";

const BADGE_CLASS: Record<DiscoverBadgeTone, string> = {
  green: styles.badgeGreen,
  commerce: styles.badgeCommerce,
  heritage: styles.badgeHeritage,
  urban: styles.badgeUrban,
  admin: styles.badgeAdmin,
};

type DiscoverSectionProps = {
  onFocusLocation: (target: Omit<MapFocusTarget, "requestId">) => void;
  className?: string;
};

function PinIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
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
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function NavigateIcon() {
  return (
    <svg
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
      <polygon points="3 11 22 2 13 21 11 13 3 11" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6 6 18 18M18 6 6 18" />
    </svg>
  );
}

export function DiscoverSection({
  onFocusLocation,
  className,
}: DiscoverSectionProps) {
  const { ward } = useSiteIdentity();
  const [activeCategory, setActiveCategory] = useState<DiscoverCategory>("all");
  const [failedIds, setFailedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [selectedPlace, setSelectedPlace] = useState<DiscoverPlace | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const restoreFocusRef = useRef(true);

  const visiblePlaces = useMemo(() => {
    if (activeCategory === "all") return DISCOVER_PLACES;
    return DISCOVER_PLACES.filter((place) => place.category === activeCategory);
  }, [activeCategory]);

  const markImageFailed = useCallback((id: string) => {
    setFailedIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const closeModal = useCallback((restoreFocus = true) => {
    restoreFocusRef.current = restoreFocus;
    setSelectedPlace(null);
  }, []);

  const openModal = useCallback(
    (place: DiscoverPlace, trigger: HTMLButtonElement) => {
      lastTriggerRef.current = trigger;
      restoreFocusRef.current = true;
      setSelectedPlace(place);
    },
    [],
  );

  const focusPlaceOnMap = useCallback(
    (place: DiscoverPlace) => {
      onFocusLocation({
        lat: place.lat,
        lng: place.lng,
        title: place.title,
        subtitle: place.subtitle,
      });
    },
    [onFocusLocation],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !selectedPlace) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      if (dialog.open) {
        dialog.close();
      }
      if (restoreFocusRef.current) {
        lastTriggerRef.current?.focus();
      }
    };
  }, [selectedPlace]);

  const handleDialogClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      closeModal(true);
    }
  };

  const handleModalFocusMap = () => {
    if (!selectedPlace) return;
    const place = selectedPlace;
    closeModal(false);
    focusPlaceOnMap(place);
  };

  return (
    <section
      id="kham-pha"
      className={cn(styles.section, className)}
      aria-labelledby="kham-pha-title"
    >
      <div className={styles.header}>
        <div className={styles.headingGroup}>
          <p className={styles.sectionLabel}>Quảng bá cảnh quan &amp; điểm đến</p>
          <h2 id="kham-pha-title" className={styles.title}>
            Khám phá {ward}
          </h2>
          <p className={styles.desc}>
            Nơi giao thoa giữa không gian xanh sinh thái, đô thị hiện đại và di sản
            văn hóa ngàn năm vùng Kẻ La.
          </p>
        </div>

        <div
          className={styles.filterStrip}
          role="group"
          aria-label="Lọc địa điểm nổi bật theo nhóm"
        >
          {DISCOVER_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                className={cn(styles.chip, isActive && styles.chipActive)}
                aria-pressed={isActive}
                onClick={() => setActiveCategory(cat.key)}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      <ul className={styles.grid} aria-label={`Các điểm đến tiêu biểu tại ${ward}`}>
        {visiblePlaces.map((place) => {
          const showImage = Boolean(place.imageUrl && !failedIds.has(place.id));
          return (
            <li key={place.id} className={styles.gridItem}>
              <article
                className={styles.card}
                title={`Nhấn để xem ${place.title} trên bản đồ`}
                onClick={() => focusPlaceOnMap(place)}
              >
                <div className={styles.media}>
                  {showImage ? (
                    <img
                      className={styles.mediaImage}
                      src={place.imageUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => markImageFailed(place.id)}
                    />
                  ) : (
                    <div className={styles.mediaFallback} aria-hidden="true">
                      <span className={styles.fallbackBadge}>
                        <PoiCategoryIcon category={place.iconCategory} size={52} />
                      </span>
                    </div>
                  )}

                  <span className={cn(styles.categoryBadge, BADGE_CLASS[place.badgeTone])}>
                    {place.badge}
                  </span>

                  <div className={styles.mediaScrim}>
                    <span className={styles.mediaSubtitle}>
                      <PinIcon className={styles.mediaPinIcon} />
                      <span>{place.subtitle}</span>
                    </span>
                  </div>
                </div>

                <div className={styles.body}>
                  <h3 className={styles.cardTitle}>{place.title}</h3>
                  <p className={styles.cardDesc}>{place.shortDesc}</p>
                </div>

                <div className={styles.cardFooter}>
                  <button
                    type="button"
                    className={styles.detailBtn}
                    aria-label={`Xem chi tiết ${place.title}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      openModal(place, event.currentTarget);
                    }}
                  >
                    Xem chi tiết{" "}
                    <span className={styles.arrow} aria-hidden="true">
                      →
                    </span>
                  </button>

                  <button
                    type="button"
                    className={styles.mapBtn}
                    aria-label={`Xem ${place.title} trên bản đồ`}
                    onClick={(event) => {
                      event.stopPropagation();
                      focusPlaceOnMap(place);
                    }}
                  >
                    <NavigateIcon />
                    <span>Bản đồ</span>
                  </button>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="discover-modal-title"
        onCancel={(event) => {
          event.preventDefault();
          closeModal(true);
        }}
        onClick={handleDialogClick}
      >
        {selectedPlace && (
          <div className={styles.dialogPanel}>
            <div className={styles.dialogMedia}>
              {selectedPlace.imageUrl && !failedIds.has(selectedPlace.id) ? (
                <img
                  className={styles.dialogImage}
                  src={selectedPlace.imageUrl}
                  alt=""
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => markImageFailed(selectedPlace.id)}
                />
              ) : (
                <div className={styles.mediaFallback} aria-hidden="true">
                  <span className={styles.fallbackBadgeLg}>
                    <PoiCategoryIcon category={selectedPlace.iconCategory} size={64} />
                  </span>
                </div>
              )}

              <span
                className={cn(
                  styles.categoryBadge,
                  styles.dialogBadge,
                  BADGE_CLASS[selectedPlace.badgeTone],
                )}
              >
                {selectedPlace.badge}
              </span>

              <button
                type="button"
                className={styles.dialogClose}
                aria-label="Đóng chi tiết"
                onClick={() => closeModal(true)}
              >
                <CloseIcon />
              </button>
            </div>

            <div className={styles.dialogBody}>
              <h3 id="discover-modal-title" className={styles.dialogTitle}>
                {selectedPlace.title}
              </h3>

              <p className={styles.dialogSubtitle}>
                <PinIcon className={styles.dialogPinIcon} />
                <span>{selectedPlace.subtitle}</span>
              </p>

              <p className={styles.dialogLead}>{selectedPlace.shortDesc}</p>

              <ul className={styles.detailList}>
                {selectedPlace.details.map((row) => (
                  <li key={row.label} className={styles.detailItem}>
                    <strong className={styles.detailLabel}>{row.label}:</strong>{" "}
                    <span>{row.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.dialogFooter}>
              <button
                type="button"
                className={styles.modalPrimaryBtn}
                onClick={handleModalFocusMap}
              >
                Xem trên bản đồ{" "}
                <span aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                className={styles.modalSecondaryBtn}
                onClick={() => closeModal(true)}
              >
                Đóng
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
