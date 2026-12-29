import { useMemo } from "react";
import { useEmergencyContacts } from "@/features/emergency/useEmergencyContacts";
import { usePublicSettings } from "@/hooks/usePublicSettings";
import { useSiteIdentity } from "@/hooks/useSiteIdentity";
import { cn } from "@/utils/cn";
import { telHref } from "@/utils/formatPhone";
import { sanitizeHtml } from "@/utils/sanitizeHtml";
import styles from "./Footer.module.css";

export function Footer() {
  const { identity, unitName } = useSiteIdentity();
  const { contacts } = useEmergencyContacts();
  const { data } = usePublicSettings();

  const footer = data?.announcement_gate_footer;
  const footerUnitName = (footer?.unitName ?? unitName).trim();
  const content = useMemo(() => sanitizeHtml(footer?.content ?? ""), [footer?.content]);
  const year = new Date().getFullYear();

  const address = (footer?.address ?? identity?.address)?.trim();
  const phone = (footer?.phone ?? identity?.phone)?.trim();
  const email = (footer?.email ?? identity?.email)?.trim();
  const officeHours = (footer?.officeHours ?? identity?.officeHours ?? "")
    .split(/\r?\n|;/)
    .map(line => line.trim())
    .filter(Boolean);

  const hasBrandCol = Boolean(footerUnitName || address || phone || email);

  return (
    <footer id="lien-he" className={styles.footer} tabIndex={-1}>
      <div className={cn("wrap", styles.grid)}>
        {hasBrandCol && (
          <div className={styles.brandCol}>
            {footerUnitName && <strong className={styles.unit}>{footerUnitName}</strong>}
            <div className={styles.contactList}>
              {address && (
                <p className={styles.contactItem}>
                  <PinIcon className={styles.contactIcon} />
                  <span>{address}</span>
                </p>
              )}
              {phone && (
                <p className={styles.contactItem}>
                  <PhoneIcon className={styles.contactIcon} />
                  <span>
                    Điện thoại: <a href={telHref(phone)}>{phone}</a>
                  </span>
                </p>
              )}
              {email && (
                <p className={styles.contactItem}>
                  <MailIcon className={styles.contactIcon} />
                  <span>
                    Email: <a href={`mailto:${email}`}>{email}</a>
                  </span>
                </p>
              )}
            </div>
          </div>
        )}

        {officeHours.length > 0 && (
          <div className={styles.col}>
            <strong className={styles.colTitle}>Giờ làm việc</strong>
            <div className={styles.hoursList}>
              {officeHours.map(line => (
                <span key={line} className={styles.hoursLine}>
                  {line}
                </span>
              ))}
            </div>
          </div>
        )}

        {content && (
          <div
            className={cn(styles.col, styles.content)}
            dangerouslySetInnerHTML={{ __html: content }}
          />
        )}

        {footer?.showEmergencyContacts !== false && (
          <div className={styles.col}>
            <strong className={styles.colTitle}>Đường dây khẩn cấp</strong>
            <ul className={styles.hotlines}>
              {contacts.map(contact => (
                <li key={`${contact.label}-${contact.phone}`}>
                  <a className={styles.hotline} href={telHref(contact.phone)}>
                    <span className={styles.hotlinePhone}>{contact.phone}</span>
                    <span className={styles.hotlineSep} aria-hidden="true">
                      {" – "}
                    </span>
                    <span className={styles.hotlineLabel}>{contact.shortLabel}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className={cn("wrap", styles.bottom)}>
        <span>{footer?.copyright?.trim() || `© ${year} ${footerUnitName || unitName}`}</span>
        <span className={styles.bottomNote}>
          Chính quyền đồng hành – Người dân kết nối – Cảnh quan bền vững
        </span>
      </div>
    </footer>
  );
}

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

function PhoneIcon({ className }: { className?: string }) {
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
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
    </svg>
  );
}

function MailIcon({ className }: { className?: string }) {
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
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 6L2 7" />
    </svg>
  );
}
