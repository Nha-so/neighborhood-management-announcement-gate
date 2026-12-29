export type DiscoverCategory =
  | "all"
  | "green"
  | "heritage"
  | "urban"
  | "commerce";

export type DiscoverBadgeTone =
  | "green"
  | "commerce"
  | "heritage"
  | "urban"
  | "admin";

export type DiscoverDetailRow = {
  label: string;
  text: string;
};

export type DiscoverPlace = {
  id: string;
  category: Exclude<DiscoverCategory, "all">;
  badge: string;
  badgeTone: DiscoverBadgeTone;
  iconCategory: string;
  title: string;
  subtitle: string;
  lat: number;
  lng: number;
  /** External URL; can be swapped to a local path under `/images/...` later in one line. */
  imageUrl: string;
  shortDesc: string;
  details: DiscoverDetailRow[];
};

export const DISCOVER_CATEGORIES: ReadonlyArray<{
  key: DiscoverCategory;
  label: string;
}> = [
  { key: "all", label: "Tất cả" },
  { key: "green", label: "Không gian xanh" },
  { key: "heritage", label: "Văn hóa & Di sản" },
  { key: "urban", label: "Đô thị hiện đại" },
  { key: "commerce", label: "Thương mại & Giải trí" },
];

// Swap any `imageUrl` below to a local asset (e.g. "/images/cv-thien-van.jpg") anytime.
export const DISCOVER_PLACES: ReadonlyArray<DiscoverPlace> = [
  {
    id: "cv-thien-van",
    category: "green",
    badge: "Không gian xanh",
    badgeTone: "green",
    iconCategory: "park",
    title: "Công viên Thiên văn học & Hồ Bách Hợp Thủy",
    subtitle: "KĐT Dương Nội • Mở cửa miễn phí 05:00 – 22:00",
    lat: 20.98072,
    lng: 105.7576,
    imageUrl:
      "https://ankhangproperty.com/wp-content/uploads/2023/04/Biet-thu-An-Quy-Villa-Khu-Do-Thi-Nam-Cuong-03.jpg",
    shortDesc:
      "Công viên chủ đề thiên văn ngoài trời đầu tiên tại Đông Nam Á rộng hơn 12 ha, ôm trọn hồ Bách Hợp Thủy 6 ha.",
    details: [
      {
        label: "Quy mô",
        text: "Hơn 12 ha (Hồ điều hòa Bách Hợp Thủy 6 ha).",
      },
      {
        label: "Điểm nhấn kiến trúc",
        text: "Quảng trường Big Bang với Tháp Big Bang, Quảng trường Zodiac 12 cung hoàng đạo, Vườn mê cung Dải Ngân Hà, Khu UFO Zone và Cầu Ánh Trăng.",
      },
      {
        label: "Hoạt động",
        text: "Dạo bộ, đạp xe, dã ngoại cuối tuần và các lễ hội văn hóa lớn của Thủ đô.",
      },
    ],
  },
  {
    id: "aeon-ha-dong",
    category: "commerce",
    badge: "Thương mại & Giải trí",
    badgeTone: "commerce",
    iconCategory: "mall",
    title: "Trung tâm Thương mại AEON Mall Hà Đông",
    subtitle: "Phường Dương Nội • 08:00 – 22:00 hàng ngày",
    lat: 20.98943,
    lng: 105.75122,
    imageUrl:
      "https://aeonmall-hadong.com.vn/wp-content/uploads/2024/03/z4950332186706_afd1e69405a57110e6e6459995d385e3-750x468.jpg",
    shortDesc:
      "Đại siêu thị Nhật Bản hàng đầu Việt Nam với tổng diện tích ~150.000 m² và hơn 220 gian hàng mua sắm, ẩm thực, rạp chiếu phim.",
    details: [
      {
        label: "Quy mô",
        text: "4 tầng nổi, bãi đỗ xe miễn phí sức chứa hơn 2.100 ô tô và 9.000 xe máy.",
      },
      {
        label: "Tiện ích nổi bật",
        text: "Bách hóa tổng hợp AEON, khu vui chơi trẻ em, tổ hợp vận động Jump Arena, rạp chiếu phim và thiên đường ẩm thực Á – Âu.",
      },
    ],
  },
  {
    id: "dinh-la-duong",
    category: "heritage",
    badge: "Di tích Quốc gia",
    badgeTone: "heritage",
    iconCategory: "heritage",
    title: "Cụm Di tích Đình – Chùa La Dương",
    subtitle: "Làng cổ La Dương (La Nhuế) • Xếp hạng năm 1990",
    lat: 20.9791,
    lng: 105.7448,
    imageUrl:
      "https://vietnamtourism.vn//imguploads/tourist/Diemden/HaNoi/LHLaDuong/LHdinhladuong04.jpg",
    shortDesc:
      "Di tích Lịch sử – Văn hóa cấp Quốc gia thờ Tam vị Thành Hoàng Minh Tuất Đại Vương và Tam Thánh Tổ triều Lý.",
    details: [
      {
        label: "Giá trị lịch sử",
        text: "Chùa La Dương (Thiên Vũ Tự) mệnh danh “Tứ Triều Lam Cổ Tự” khởi dựng từ thời Lý, lưu giữ chuông đồng năm 1797 cùng nhiều sắc phong cổ.",
      },
      {
        label: "Lễ hội truyền thống",
        text: "Diễn ra từ ngày 10–15 tháng Giêng Âm lịch hàng năm với nghi lễ rước kiệu, tế lễ trang nghiêm và trò chơi dân gian.",
      },
    ],
  },
  {
    id: "kdt-duong-noi",
    category: "urban",
    badge: "Đô thị hiện đại",
    badgeTone: "urban",
    iconCategory: "neighborhood",
    title: "Khu đô thị mới Dương Nội & Trục Lê Quang Đạo",
    subtitle: "Đô thị cân bằng năng lượng • Diện tích 197 ha",
    lat: 20.98005,
    lng: 105.75584,
    imageUrl:
      "https://vcdn1-kinhdoanh.vnecdn.net/2021/10/06/duongnoi2-1633497531-163349754-3494-2782-1633497559.jpg?w=500&h=300&q=100&dpr=1&fit=crop&s=LeHLd4hsbWIuyx-daJ7Z8w",
    shortDesc:
      "Quần thể đô thị sinh thái chuẩn xanh EDGE với gần 30% diện tích dành cho cây xanh – mặt nước, kết nối thẳng tới Mỹ Đình.",
    details: [
      {
        label: "Phân khu tiêu biểu",
        text: "Biệt thự An Khang, An Vượng, An Quý, An Phú Shop-villa cùng cụm chung cư Anland Complex, Anland Lakeview.",
      },
      {
        label: "Kết nối giao thông",
        text: "Nằm trên trục Tố Hữu – Lê Trọng Tấn và tuyến Lê Quang Đạo kéo dài giúp di chuyển tới trung tâm Mỹ Đình chỉ khoảng 5–10 phút.",
      },
    ],
  },
  {
    id: "dinh-la-ca",
    category: "heritage",
    badge: "Văn hóa Kẻ La",
    badgeTone: "heritage",
    iconCategory: "heritage",
    title: "Di tích Lịch sử Quốc gia Đình – Quán La Cả",
    subtitle: "Làng cổ La Cả (La Nội – Ỷ La) • Di sản văn hóa",
    lat: 20.9765,
    lng: 105.7511,
    imageUrl:
      "https://static.chotot.com/storage/chotot-kinhnghiem/nha/2025/08/521b3314-phuong-duong-noi.jpg",
    shortDesc:
      "Ngôi đình cổ kính thờ Thành hoàng Đương Cảnh Công có công diệt trừ thú dữ bảo vệ dân làng Đại La Trang xưa.",
    details: [
      {
        label: "Kiến trúc",
        text: "Tam quan hai tầng 8 mái đao cong uy nghi, bố cục chữ Nhị gồm Tiền tế và Đại bái cổ kính.",
      },
      {
        label: "Nét độc đáo",
        text: "Lễ hội làng La Cả lưu giữ tích trò đánh hổ giả đặc sắc gợi nhớ công đức Thành hoàng Đương Cảnh Công.",
      },
    ],
  },
  {
    id: "ubnd-duong-noi",
    category: "urban",
    badge: "Hành chính số",
    badgeTone: "admin",
    iconCategory: "admin",
    title: "Trụ sở Đảng ủy – HĐND – UBND Phường Dương Nội",
    subtitle: "Lô HC01, Khu A, KĐT Dương Nội • Thứ 2 – Sáng Thứ 7",
    lat: 20.9778,
    lng: 105.7539,
    imageUrl: "https://namcuong.com.vn/wp-content/uploads/2017/09/project.jpg",
    shortDesc:
      "Trung tâm hành chính mới của phường Dương Nội sau sáp nhập (01/07/2025), phục vụ thủ tục một cửa hiện đại.",
    details: [
      {
        label: "Địa chỉ",
        text: "Lô HC01, Khu A, Khu đô thị mới Dương Nội, TP. Hà Nội.",
      },
      {
        label: "Phạm vi phục vụ",
        text: "Phục vụ hơn 56.000 cư dân phường Dương Nội mới trên nền tảng dịch vụ công trực tuyến toàn trình.",
      },
    ],
  },
];
