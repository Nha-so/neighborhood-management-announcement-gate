export type NavLink = {
  to: string;
  label: string;
  // Lien ket toi mot route rieng (duoc danh dau trang hien tai) - cac lien ket
  // con lai la neo (#...) toi mot muc tren trang.
  route?: boolean;
};

export const navLinks: NavLink[] = [
  { to: "/", label: "Trang chủ", route: true },
  { to: "/#kham-pha", label: "Khám phá cảnh quan" },
  { to: "/#lien-ket", label: "Tiện ích công dân" },
  { to: "/#ban-do", label: "Bản đồ chi tiết" },
  { to: "/#tin-tuc", label: "Tin tức & Chính quyền" },
];
