import { useMemo, useState } from "react";
import { EmptyState, ErrorState, LoadingSpinner } from "@/components/common/StatusStates";
import { cn } from "@/utils/cn";
import { resolveAssetUrl } from "@/utils/resolveAssetUrl";
import { useUtilityApps } from "./useUtilityApps";
import styles from "./LinksSection.module.css";

const SAFE_EXTERNAL_URL = /^https?:\/\//i;

function safeHref(url: string | null | undefined): string | null {
  const trimmed = url?.trim();
  if (!trimmed || !SAFE_EXTERNAL_URL.test(trimmed)) return null;
  return trimmed;
}

export function LinksSection({ className }: { className?: string }) {
  const { data, isLoading, isError, refetch } = useUtilityApps();
  const [failedIcons, setFailedIcons] = useState<ReadonlySet<string>>(() => new Set());

  const apps = useMemo(() => {
    const items = data?.items ?? [];
    return items
      .filter(app => app.active !== false && safeHref(app.url))
      .slice()
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }, [data?.items]);

  const markIconFailed = (url: string) => {
    setFailedIcons(prev => (prev.has(url) ? prev : new Set(prev).add(url)));
  };

  return (
    <section
      id="lien-ket"
      className={cn(styles.card, className)}
      aria-labelledby="lien-ket-title"
    >
      <div className={styles.head}>
        <div className={styles.headText}>
          <h2 id="lien-ket-title" className={styles.title}>
            Tiện ích công dân số
          </h2>
          <p className={styles.subtitle}>
            Truy cập nhanh các cổng thông tin và dịch vụ số chính thức.
          </p>
        </div>
        {apps.length > 0 && (
          <span className={styles.hint}>
            <ExternalIcon className={styles.hintIcon} />
            <span>Mở ở thẻ mới</span>
          </span>
        )}
      </div>

      {isLoading && <LoadingSpinner />}

      {isError && !data && (
        <div className={styles.errorWrap}>
          <ErrorState message="Không thể tải danh sách tiện ích. Vui lòng thử lại sau." />
          <button type="button" className={styles.retryBtn} onClick={() => void refetch()}>
            Thử lại
          </button>
        </div>
      )}

      {data && apps.length === 0 && (
        <EmptyState message="Chưa có tiện ích công dân nào được cấu hình." />
      )}

      {apps.length > 0 && (
        <ul className={styles.grid}>
          {apps.map(app => {
            const href = safeHref(app.url)!;
            const iconUrl = resolveAssetUrl(app.icon);
            const showIcon = Boolean(iconUrl && !failedIcons.has(iconUrl));

            return (
              <li key={app._id} className={styles.gridItem}>
                <a
                  className={styles.tile}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className={styles.externalBadge} aria-hidden="true">
                    <ExternalIcon />
                  </span>
                  <span className={styles.iconBox} aria-hidden="true">
                    {showIcon ? (
                      <img
                        className={styles.iconImg}
                        src={iconUrl}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => markIconFailed(iconUrl!)}
                      />
                    ) : (
                      <FallbackLinkIcon />
                    )}
                  </span>
                  <span className={styles.name}>{app.name}</span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function ExternalIcon({ className }: { className?: string }) {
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
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  );
}

function FallbackLinkIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}
