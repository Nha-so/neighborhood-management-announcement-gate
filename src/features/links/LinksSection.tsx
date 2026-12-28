import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useSiteIdentity } from "@/hooks/useSiteIdentity";
import { cn } from "@/utils/cn";
import styles from "./LinksSection.module.css";

type UtilityIconName =
  | "landmark"
  | "file-check"
  | "megaphone"
  | "compass"
  | "map-pin"
  | "heart-pulse"
  | "graduation-cap"
  | "shield-check"
  | "building"
  | "store"
  | "trees"
  | "calendar";

type UtilityItem = {
  id: string;
  icon: UtilityIconName;
  label: string;
  bg: string;
  color: string;
  desc?: string;
  scrollTo?: string;
};

const UTILITY_ITEMS: readonly UtilityItem[] = [
  {
    id: "chinh-quyen",
    icon: "landmark",
    label: "Chính quyền",
    bg: "#eff6ff",
    color: "#2563eb",
    desc: "Thông tin cơ cấu tổ chức Đảng ủy, HĐND, UBND phường Dương Nội và lịch làm việc.",
  },
  {
    id: "dich-vu-cong",
    icon: "file-check",
    label: "Dịch vụ công",
    bg: "#f0fdfa",
    color: "#0f766e",
    desc: "Hướng dẫn nộp hồ sơ trực tuyến mức độ 3, 4: Khai sinh, chứng thực, đăng ký kinh doanh.",
  },
  {
    id: "phan-anh",
    icon: "megaphone",
    label: "Phản ánh",
    bg: "#fff7ed",
    color: "#c2410c",
    desc: "Gửi phản ánh hiện trường về trật tự đô thị, chiếu sáng, vệ sinh môi trường kèm ảnh chụp.",
  },
  {
    id: "quy-hoach",
    icon: "compass",
    label: "Quy hoạch",
    bg: "#eef2ff",
    color: "#4338ca",
    desc: "Tra cứu thông tin quy hoạch phân khu, các tuyến đường Lê Quang Đạo kéo dài và không gian đô thị xanh Dương Nội.",
  },
  {
    id: "ban-do-so",
    icon: "map-pin",
    label: "Bản đồ số",
    bg: "#ecfdf5",
    color: "#047857",
    scrollTo: "#ban-do",
  },
  {
    id: "y-te-so",
    icon: "heart-pulse",
    label: "Y tế số",
    bg: "#fff1f2",
    color: "#be123c",
    desc: "Tra cứu Trạm Y tế phường Dương Nội, lịch tiêm chủng mở rộng và các cơ sở khám chữa bệnh lân cận.",
  },
  {
    id: "giao-duc",
    icon: "graduation-cap",
    label: "Giáo dục",
    bg: "#f0f9ff",
    color: "#0369a1",
    desc: "Mạng lưới trường Mầm non, Tiểu học, THCS Dương Nội, Lê Quý Đôn và các trường quốc tế trong khu vực.",
  },
  {
    id: "an-ninh",
    icon: "shield-check",
    label: "An ninh",
    bg: "#f1f5f9",
    color: "#334155",
    desc: "Thông tin Công an phường Dương Nội, cảnh báo lừa đảo trực tuyến và số trực ban PCCC 114 / Cảnh sát 113.",
  },
  {
    id: "khu-do-thi",
    icon: "building",
    label: "Khu đô thị",
    bg: "#ecfeff",
    color: "#0e7490",
    scrollTo: "#kham-pha",
  },
  {
    id: "kinh-doanh",
    icon: "store",
    label: "Kinh doanh",
    bg: "#fffbeb",
    color: "#b45309",
    desc: "Kết nối doanh nghiệp địa phương, trung tâm thương mại AEON Mall và sản phẩm OCOP Hà Nội.",
  },
  {
    id: "moi-truong",
    icon: "trees",
    label: "Môi trường",
    bg: "#f0fdf4",
    color: "#15803d",
    desc: "Lịch thu gom rác thải sinh hoạt, phong trào Ngày Chủ nhật Xanh bảo vệ hồ Bách Hợp Thủy.",
  },
  {
    id: "su-kien",
    icon: "calendar",
    label: "Sự kiện",
    bg: "#fdf2f8",
    color: "#be185d",
    scrollTo: "#tin-tuc",
  },
];

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

export function LinksSection({ className }: { className?: string }) {
  const { ward, city } = useSiteIdentity();
  const [activeItem, setActiveItem] = useState<UtilityItem | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeItem && !dialog.open) {
      dialog.showModal();
    } else if (!activeItem && dialog.open) {
      dialog.close();
    }
  }, [activeItem]);

  const handleItemClick = (item: UtilityItem) => {
    if (item.scrollTo) {
      const target = document.getElementById(item.scrollTo.slice(1));
      if (target) {
        target.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "start",
        });
      }
      return;
    }
    setActiveItem(item);
  };

  return (
    <section
      id="lien-ket"
      className={cn(styles.card, className)}
      aria-labelledby="lien-ket-title"
    >
      <div className={styles.head}>
        <div className={styles.headText}>
          <span className={styles.eyebrow}>Hạ tầng số phục vụ nhân dân</span>
          <h2 id="lien-ket-title" className={styles.title}>
            Tiện ích công dân số
          </h2>
        </div>
        <span className={styles.hint}>
          <PointerIcon />
          <span>Chọn từng mục để tra cứu nhanh</span>
        </span>
      </div>

      <ul className={styles.grid}>
        {UTILITY_ITEMS.map(item => (
          <li key={item.id} className={styles.gridItem}>
            <button
              type="button"
              className={styles.tile}
              onClick={() => handleItemClick(item)}
            >
              <span
                className={styles.iconBox}
                style={
                  {
                    "--tile-bg": item.bg,
                    "--tile-color": item.color,
                  } as CSSProperties
                }
                aria-hidden="true"
              >
                <UtilityIcon name={item.icon} />
              </span>
              <span className={styles.name}>{item.label}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="tien-ich-modal-title"
        onClose={() => setActiveItem(null)}
        onClick={e => {
          if (e.target === e.currentTarget) setActiveItem(null);
        }}
      >
        {activeItem && (
          <div className={styles.dialogPanel}>
            <div className={styles.dialogHeader}>
              <div className={styles.dialogTitleRow}>
                <span
                  className={styles.dialogIconBox}
                  style={
                    {
                      "--tile-bg": activeItem.bg,
                      "--tile-color": activeItem.color,
                    } as CSSProperties
                  }
                  aria-hidden="true"
                >
                  <UtilityIcon name={activeItem.icon} />
                </span>
                <h3 id="tien-ich-modal-title" className={styles.dialogTitle}>
                  {activeItem.label}
                </h3>
              </div>
              <button
                type="button"
                className={styles.dialogClose}
                aria-label="Đóng"
                onClick={() => setActiveItem(null)}
              >
                ×
              </button>
            </div>
            <p className={styles.dialogDesc}>{activeItem.desc}</p>
            <p className={styles.dialogNote}>
              Tiện ích tích hợp trên Cổng thông tin điện tử UBND {ward}, {city}.
            </p>
            <div className={styles.dialogFooter}>
              <button
                type="button"
                className={styles.dialogDoneBtn}
                onClick={() => setActiveItem(null)}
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

function PointerIcon() {
  return (
    <svg
      className={styles.hintIcon}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M14 4.1 12 6M5.1 8l-2.9-.8M6 12l-1.9 2M7.2 2.2 8 5.1" />
      <path d="M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z" />
    </svg>
  );
}

function UtilityIcon({ name }: { name: UtilityIconName }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.95"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {name === "landmark" && (
        <>
          <line x1="3" y1="22" x2="21" y2="22" />
          <line x1="6" y1="18" x2="6" y2="11" />
          <line x1="10" y1="18" x2="10" y2="11" />
          <line x1="14" y1="18" x2="14" y2="11" />
          <line x1="18" y1="18" x2="18" y2="11" />
          <polygon points="12 2 20 7 4 7" />
        </>
      )}
      {name === "file-check" && (
        <>
          <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
          <path d="M14 2v4a2 2 0 0 0 2 2h4" />
          <path d="m9 15 2 2 4-4" />
        </>
      )}
      {name === "megaphone" && (
        <>
          <path d="m3 11 18-5v12L3 14v-3z" />
          <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
        </>
      )}
      {name === "compass" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </>
      )}
      {name === "map-pin" && (
        <>
          <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        </>
      )}
      {name === "heart-pulse" && (
        <>
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          <path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" />
        </>
      )}
      {name === "graduation-cap" && (
        <>
          <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
          <path d="M22 10v6" />
          <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
        </>
      )}
      {name === "shield-check" && (
        <>
          <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
          <path d="m9 12 2 2 4-4" />
        </>
      )}
      {name === "building" && (
        <>
          <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
          <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
          <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
          <path d="M10 6h4M10 10h4M10 14h4M10 18h4" />
        </>
      )}
      {name === "store" && (
        <>
          <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
          <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
          <path d="M2 7h20" />
          <path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7" />
        </>
      )}
      {name === "trees" && (
        <>
          <path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z" />
          <path d="M7 16v6" />
          <path d="M13 19v3" />
          <path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5" />
        </>
      )}
      {name === "calendar" && (
        <>
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
        </>
      )}
    </svg>
  );
}
