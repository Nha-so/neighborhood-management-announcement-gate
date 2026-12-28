import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState, ErrorState, LoadingSpinner } from "@/components/common/StatusStates";
import { Badge } from "@/components/ui/Badge";
import { WARD_CODE } from "@/constants/env";
import { useAnnouncements } from "@/features/announcements/useAnnouncements";
import { totalNeighborhoodsAreaM2 } from "@/features/map/neighborhoodGeometry";
import { useNeighborhoodStats } from "@/features/neighborhoods/useNeighborhoodOverview";
import { useNeighborhoods } from "@/features/neighborhoods/useNeighborhoods";
import { useSiteIdentity } from "@/hooks/useSiteIdentity";
import { getAnnouncementBadgeVariant, type Announcement } from "@/types/announcement";
import type { NewsItem } from "@/types/news";
import {
  LOAI_TIN_TUC,
  LOAI_TIN_TUC_LABEL,
  getNewsCategoryLabel,
  getNewsSourceLabel,
} from "@/types/news";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/formatDate";
import { htmlExcerpt, htmlToPlainText } from "@/utils/html";
import { resolveAssetUrl } from "@/utils/resolveAssetUrl";
import { useNews } from "./useNews";
import styles from "./NewsSection.module.css";

const THONG_BAO_TAB = "thong_bao";

const CATEGORY_CHIPS = [
  { value: "", label: "Tất cả" },
  { value: THONG_BAO_TAB, label: "Thông báo" },
  ...LOAI_TIN_TUC.map(value => ({ value, label: LOAI_TIN_TUC_LABEL[value] })),
];

function estimateReadMinutes(raw: string): number {
  const text = htmlToPlainText(raw);
  if (!text) return 1;
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function NewsSection({ className }: { className?: string }) {
  const { wardInSentence } = useSiteIdentity();
  const [category, setCategory] = useState("");
  const [failedCovers, setFailedCovers] = useState<ReadonlySet<string>>(new Set());
  const isAnnouncements = category === THONG_BAO_TAB;
  const newsQuery = useNews(isAnnouncements ? "" : category);
  const announcementsQuery = useAnnouncements(10);
  const items = newsQuery.data?.items ?? [];
  const announcements = announcementsQuery.data?.items ?? [];
  const [featured, ...rest] = items;
  // Khi tab "Tat ca" chi co 1 bai tin, hien thong bao that tu API o cot phai cho can doi bo cuc.
  const showSideAnnouncements = !category && rest.length === 0 && announcements.length > 0;
  const sideAnnouncements = showSideAnnouncements ? announcements.slice(0, 4) : [];
  const hasSideColumn = rest.length > 0 || sideAnnouncements.length > 0;

  const markCoverFailed = (url: string) => {
    setFailedCovers(prev => (prev.has(url) ? prev : new Set(prev).add(url)));
  };

  return (
    <section id="tin-tuc" className={cn(styles.section, className)} aria-labelledby="tin-tuc-title">
      <div className={styles.headerRow}>
        <div className={styles.headText}>
          <p className={styles.statusLine}>
            <span className={styles.statusDot} aria-hidden="true" />
            <span>Cập nhật nhịp sống địa phương</span>
          </p>
          <h2 id="tin-tuc-title" className={styles.heading}>
            Tin tức &amp; Thông tin chính quyền
          </h2>
          <p className={styles.subtitle}>
            Thông báo điều hành, sự kiện văn hóa – lễ hội và tiến độ hạ tầng đô thị tại{" "}
            {wardInSentence}.
          </p>
        </div>

        <div role="group" aria-label="Lọc theo chuyên mục" className={styles.chips}>
          {CATEGORY_CHIPS.map(chip => (
            <button
              key={chip.value || "all"}
              type="button"
              className={cn(styles.chip, chip.value === category && styles.chipOn)}
              aria-pressed={chip.value === category}
              onClick={() => setCategory(chip.value)}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {isAnnouncements ? (
        <AnnouncementsTabContent
          items={announcements}
          hasData={Boolean(announcementsQuery.data)}
          isLoading={announcementsQuery.isLoading}
          isError={announcementsQuery.isError}
          isFetching={announcementsQuery.isFetching}
        />
      ) : (
        <>
          {newsQuery.isLoading && <LoadingSpinner />}
          {newsQuery.isError && !newsQuery.data && (
            <ErrorState message="Không thể tải tin tức. Vui lòng thử lại sau." />
          )}
          {newsQuery.data && items.length === 0 && (
            <EmptyState
              message={
                category ? "Chưa có tin trong chuyên mục này." : "Chưa có tin tức nào được đăng."
              }
            />
          )}

          {featured && (
            <div
              className={cn(
                styles.magazine,
                !hasSideColumn && styles.magazineSolo,
                newsQuery.isFetching && styles.stale,
              )}
              aria-busy={newsQuery.isFetching}
            >
              <FeaturedNewsCard
                item={featured}
                failedCovers={failedCovers}
                onCoverError={markCoverFailed}
              />

              {hasSideColumn && (
                <ul className={styles.compactList}>
                  {rest.map(item => (
                    <li key={item._id}>
                      <CompactNewsCard
                        item={item}
                        failedCovers={failedCovers}
                        onCoverError={markCoverFailed}
                      />
                    </li>
                  ))}
                  {sideAnnouncements.map(notice => (
                    <li key={notice._id}>
                      <SideAnnouncementCard
                        item={notice}
                        onOpenTab={() => setCategory(THONG_BAO_TAB)}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </>
      )}

      <CivicQuickStrip />
    </section>
  );
}

const AREA_FORMATTER = new Intl.NumberFormat("vi-VN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const INT_FORMATTER = new Intl.NumberFormat("vi-VN");

function CivicQuickStrip() {
  const { ward, city, identity } = useSiteIdentity();
  const statsQuery = useNeighborhoodStats();
  const neighborhoodsQuery = useNeighborhoods();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const areaM2 = useMemo(() => {
    const apiArea = statsQuery.data?.totals?.area;
    if (typeof apiArea === "number" && Number.isFinite(apiArea) && apiArea > 0) {
      return apiArea;
    }
    const items = neighborhoodsQuery.data?.items;
    return items?.length ? totalNeighborhoodsAreaM2(items) : null;
  }, [statsQuery.data?.totals?.area, neighborhoodsQuery.data?.items]);

  const metaParts = useMemo(() => {
    const parts: string[] = [];
    if (typeof areaM2 === "number" && Number.isFinite(areaM2) && areaM2 > 0) {
      parts.push(`${AREA_FORMATTER.format(areaM2 / 1_000_000)} km²`);
    }
    const citizens = statsQuery.data?.totals?.citizens;
    if (typeof citizens === "number" && Number.isFinite(citizens) && citizens > 0) {
      parts.push(`${INT_FORMATTER.format(citizens)} nhân khẩu`);
    }
    if (WARD_CODE) {
      parts.push(`Mã: ${WARD_CODE}`);
    }
    return parts;
  }, [areaM2, statsQuery.data?.totals?.citizens]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (modalOpen && !dialog.open) {
      dialog.showModal();
    } else if (!modalOpen && dialog.open) {
      dialog.close();
    }
  }, [modalOpen]);

  const officeAddress = identity?.address?.trim();

  return (
    <>
      <div className={styles.civicStrip}>
        <div className={styles.civicCard}>
          <span className={cn(styles.civicIcon, styles.civicIconBlue)} aria-hidden="true">
            <BuildingIcon />
          </span>
          <div className={styles.civicBody}>
            <h3 className={styles.civicTitle}>Đơn vị hành chính</h3>
            <p className={styles.civicDesc}>
              {ward}, {city}
            </p>
            {metaParts.length > 0 && (
              <p className={styles.civicMeta}>{metaParts.join(" • ")}</p>
            )}
          </div>
        </div>

        <button
          type="button"
          className={cn(styles.civicCard, styles.civicCardButton)}
          onClick={() => setModalOpen(true)}
        >
          <span className={cn(styles.civicIcon, styles.civicIconGreen)} aria-hidden="true">
            <ScheduleIcon />
          </span>
          <div className={styles.civicBody}>
            <h3 className={styles.civicTitle}>
              <span>Lịch tiếp công dân</span>
              <ExternalArrowIcon />
            </h3>
            <p className={styles.civicDesc}>Thứ Năm hàng tuần (08:00 – 17:00)</p>
            <p className={styles.civicMeta}>Một cửa: Thứ 2 – Sáng Thứ 7</p>
          </div>
        </button>

        <div className={cn(styles.civicCard, styles.civicCardPrimary)}>
          <span className={cn(styles.civicIcon, styles.civicIconLight)} aria-hidden="true">
            <MapPinIcon />
          </span>
          <div className={styles.civicBody}>
            <h3 className={cn(styles.civicTitle, styles.civicTitleLight)}>
              Trụ sở UBND {ward}
            </h3>
            <p className={styles.civicDescLight}>
              {officeAddress || "Xem thông tin liên hệ và số trực ban ở chân trang."}
            </p>
            <p className={styles.civicMetaLight}>
              Tiếp nhận &amp; giải quyết hồ sơ trực tuyến 24/7
            </p>
          </div>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.scheduleDialog}
        aria-labelledby="lich-tiep-cong-dan-title"
        onClose={() => setModalOpen(false)}
        onClick={e => {
          if (e.target === e.currentTarget) setModalOpen(false);
        }}
      >
        <div className={styles.schedulePanel}>
          <div className={styles.scheduleHeader}>
            <h3 id="lich-tiep-cong-dan-title" className={styles.scheduleTitle}>
              Lịch tiếp công dân định kỳ
            </h3>
            <button
              type="button"
              className={styles.scheduleClose}
              aria-label="Đóng"
              onClick={() => setModalOpen(false)}
            >
              ×
            </button>
          </div>
          <p className={styles.scheduleText}>
            <strong>UBND {ward}</strong> tiếp công dân định kỳ vào{" "}
            <strong>Thứ Năm hàng tuần</strong> (Sáng: 08:00 – 11:30 | Chiều: 13:30 – 17:00)
            {officeAddress ? ` tại trụ sở ${officeAddress}.` : "."}
          </p>
          <p className={styles.scheduleText}>
            Bộ phận Một cửa giải quyết thủ tục hành chính làm việc từ Thứ Hai đến hết sáng
            Thứ Bảy hàng tuần.
          </p>
          <div className={styles.scheduleFooter}>
            <button
              type="button"
              className={styles.scheduleDoneBtn}
              onClick={() => setModalOpen(false)}
            >
              Đóng
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

function BuildingIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M9 21v-4h6v4M8 7h.01M12 7h.01M16 7h.01M8 11h.01M12 11h.01M16 11h.01" />
    </svg>
  );
}

function ScheduleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18M12 14v3l2 1" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

type CardProps = {
  item: NewsItem;
  failedCovers: ReadonlySet<string>;
  onCoverError: (url: string) => void;
};

function FeaturedNewsCard({ item, failedCovers, onCoverError }: CardProps) {
  const cover = resolveAssetUrl(item.coverImageUrl || item.images?.[0]);
  const showImage = Boolean(cover && !failedCovers.has(cover));
  const sourceLabel = getNewsSourceLabel(item);
  const excerpt = item.externalUrl ? item.summary : htmlExcerpt(item.content, 240);
  const dateText = formatDate(item.publishedAt ?? item.createdAt);
  const readMinutes = estimateReadMinutes(
    item.externalUrl ? item.summary || item.content || "" : item.content || item.summary || "",
  );
  const categoryLabel = getNewsCategoryLabel(item.category);

  return (
    <article className={cn(styles.card, styles.featured)}>
      {/* Grid 1/1 khong tao stacking context rieng de stretched link phu kin ca the. */}
      <div className={styles.featuredHero}>
        <div className={styles.featuredMedia}>
          {showImage && cover ? (
            <img
              className={styles.coverImg}
              src={cover}
              alt=""
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => onCoverError(cover)}
            />
          ) : (
            <div className={styles.featuredFallback} aria-hidden="true">
              <span className={styles.featuredFallbackCircle}>
                <ArticlePlaceholderIcon size={40} />
              </span>
            </div>
          )}
        </div>

        <div className={styles.featuredScrim} aria-hidden="true" />

        <div className={styles.overlayTop} aria-hidden="true">
          <span className={styles.overlayCatPill}>{categoryLabel}</span>
          <span className={styles.featuredBadge}>Tin nổi bật</span>
        </div>

        <div className={styles.overlayBottom}>
          <div className={styles.overlayMeta}>
            <span className={styles.metaItem}>
              <CalendarIcon className={styles.calendarIcon} />
              <span>{dateText}</span>
            </span>
            <span className={styles.metaSep} aria-hidden="true">
              •
            </span>
            <span className={styles.metaItem}>
              <ClockIcon className={styles.clockIcon} />
              <span>{readMinutes} phút đọc</span>
            </span>
          </div>

          <h3 className={styles.featuredTitle}>
            {item.externalUrl ? (
              <a href={item.externalUrl} target="_blank" rel="noopener noreferrer">
                {item.title}
                <span className="visually-hidden"> (mở trang {sourceLabel} trong tab mới)</span>
              </a>
            ) : (
              <Link to={`/tin-tuc/${encodeURIComponent(item._id)}`}>{item.title}</Link>
            )}
          </h3>
        </div>
      </div>

      <div className={styles.featuredBody}>
        {excerpt && <p className={styles.featuredExcerpt}>{excerpt}</p>}
        {sourceLabel && <span className={styles.source}>Nguồn: {sourceLabel} ↗</span>}

        <div className={styles.featuredFooter} aria-hidden="true">
          <span className={styles.ctaText}>
            {item.externalUrl ? "Đọc bài gốc" : "Đọc toàn văn bài viết"}
          </span>
          <span className={styles.ctaCircle}>
            {item.externalUrl ? <ExternalArrowIcon /> : <ArrowRightIcon />}
          </span>
        </div>
      </div>
    </article>
  );
}

function CompactNewsCard({ item, failedCovers, onCoverError }: CardProps) {
  const cover = resolveAssetUrl(item.coverImageUrl || item.images?.[0]);
  const showImage = Boolean(cover && !failedCovers.has(cover));
  const sourceLabel = getNewsSourceLabel(item);
  const excerpt = item.externalUrl ? item.summary : htmlExcerpt(item.content);
  const dateText = formatDate(item.publishedAt ?? item.createdAt);

  return (
    <article className={cn(styles.card, styles.compact)}>
      <div className={styles.compactMedia}>
        {showImage && cover ? (
          <img
            className={styles.coverImg}
            src={cover}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => onCoverError(cover)}
          />
        ) : (
          <div className={styles.compactFallback} aria-hidden="true">
            <span className={styles.compactFallbackCircle}>
              <ArticlePlaceholderIcon size={22} />
            </span>
          </div>
        )}
      </div>

      <div className={styles.compactBody}>
        <div className={styles.metaRow}>
          <span className={styles.catBadge}>{getNewsCategoryLabel(item.category)}</span>
          <span className={styles.date}>{dateText}</span>
        </div>

        <h3 className={styles.compactTitle}>
          {item.externalUrl ? (
            <a href={item.externalUrl} target="_blank" rel="noopener noreferrer">
              {item.title}
              <span className="visually-hidden"> (mở trang {sourceLabel} trong tab mới)</span>
            </a>
          ) : (
            <Link to={`/tin-tuc/${encodeURIComponent(item._id)}`}>{item.title}</Link>
          )}
        </h3>

        {sourceLabel ? (
          <span className={styles.source}>Nguồn: {sourceLabel} ↗</span>
        ) : (
          excerpt && <p className={styles.compactExcerpt}>{excerpt}</p>
        )}
      </div>
    </article>
  );
}

function SideAnnouncementCard({
  item,
  onOpenTab,
}: {
  item: Announcement;
  onOpenTab: () => void;
}) {
  const variant = getAnnouncementBadgeVariant(item);
  const dateText = formatDate(item.publishedAt ?? item.createdAt);

  return (
    <button
      type="button"
      className={cn(styles.card, styles.compact, styles.sideNoticeBtn)}
      onClick={onOpenTab}
    >
      <span className={styles.sideNoticeIcon} aria-hidden="true">
        <MegaphoneIcon />
      </span>

      <span className={styles.compactBody}>
        <span className={styles.metaRow}>
          <span className={styles.catBadge}>Thông báo</span>
          {variant !== "thuong" && <Badge variant={variant} />}
          <span className={styles.date}>{dateText}</span>
        </span>
        <span className={styles.compactTitle}>{item.title}</span>
        {item.content && <span className={styles.compactExcerpt}>{item.content}</span>}
      </span>
    </button>
  );
}

function MegaphoneIcon() {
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
      <path d="m3 11 18-5v12L3 13v-2z" />
      <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
    </svg>
  );
}

function CalendarIcon({ className }: { className?: string }) {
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
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function ClockIcon({ className }: { className?: string }) {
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
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function ArrowRightIcon() {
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
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function ExternalArrowIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M7 17L17 7M9 7h8v8" />
    </svg>
  );
}

type AnnouncementsTabProps = {
  items: Announcement[];
  hasData: boolean;
  isLoading: boolean;
  isError: boolean;
  isFetching: boolean;
};

function AnnouncementsTabContent({
  items,
  hasData,
  isLoading,
  isError,
  isFetching,
}: AnnouncementsTabProps) {
  if (isLoading) return <LoadingSpinner />;
  if (isError && !hasData) {
    return <ErrorState message="Không thể tải thông báo. Vui lòng thử lại sau." />;
  }
  if (hasData && items.length === 0) {
    return <EmptyState message="Chưa có thông báo nào được đăng." />;
  }

  return (
    <ul
      className={cn(styles.noticeGrid, isFetching && styles.stale)}
      aria-label="Danh sách thông báo"
      aria-busy={isFetching}
    >
      {items.map(item => {
        const variant = getAnnouncementBadgeVariant(item);
        return (
          <li key={item._id} className={styles.noticeItem}>
            <details className={styles.noticeCard}>
              <summary className={styles.noticeSummary}>
                <span className={styles.noticeMain}>
                  <span className={styles.metaRow}>
                    <span className={styles.date}>
                      {formatDate(item.publishedAt ?? item.createdAt)}
                    </span>
                    {variant !== "thuong" && <Badge variant={variant} />}
                  </span>
                  <span className={styles.noticeTitle}>{item.title}</span>
                </span>
                <span className={styles.noticeChevronWrap} aria-hidden="true">
                  <ChevronDownIcon className={styles.noticeChevron} />
                </span>
              </summary>
              <p className={styles.noticeContent}>{item.content}</p>
            </details>
          </li>
        );
      })}
    </ul>
  );
}

function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function ArticlePlaceholderIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h10A1.5 1.5 0 0 1 17 5.5V19a1.5 1.5 0 0 0 1.5 1.5" />
      <path d="M17 8h2a1.5 1.5 0 0 1 1.5 1.5V18A2.5 2.5 0 0 1 18 20.5H6.5A2.5 2.5 0 0 1 4 18V5.5" />
      <path d="M7.5 8h6M7.5 11.5h6M7.5 15h4" />
    </svg>
  );
}
