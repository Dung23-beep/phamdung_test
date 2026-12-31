"use strict";
window.NovaSkills = (() => {
  const n = (v) => v.toLocaleString("vi-VN", { maximumFractionDigits: 3 });
  const count = (title, value, min = 0) => ({ title, value, min, step: 1 });
  const decimal = (title, value, min = 0) => ({
    title,
    value,
    min,
    step: 0.001,
  });
  const pct = (title, value) => ({ ...decimal(title, value), max: 100 });
  const qty = count("Số sản phẩm", 120, 1);
  const balance = (v, u) =>
    v < 0
      ? "Thiếu " + n(-v) + " " + u
      : v > 0
        ? "Dư " + n(v) + " " + u
        : "Vừa đủ";
  const skill = (name, fields, run) => ({ name, fields, run });
  const all = {
    executive: skill(
      "Đánh giá chỉ tiêu sản lượng",
      [count("Mục tiêu kỳ này", 1200, 1), count("Sản phẩm đạt chuẩn", 930)],
      (a, b) => [
        n((100 * b) / a) + "% chỉ tiêu",
        b >= a
          ? "Đã đạt mục tiêu."
          : "Còn thiếu " +
            n(a - b) +
            " sản phẩm. Rà soát lịch với phòng Kế hoạch.",
      ],
    ),
    planning: skill(
      "Tính số ca sản xuất",
      [qty, count("Sản phẩm mỗi ca", 45, 1), count("Số ca còn trống", 2)],
      (a, b, c) => [
        n(Math.ceil(a / b)) + " ca cần bố trí",
        balance(c * b - a, "suất sản xuất") +
          ". " +
          (a > b * c
            ? "Cần bổ sung " + n(Math.ceil(a / b) - c) + " ca."
            : "Có thể xếp trong lịch hiện tại."),
      ],
    ),
    sales: skill(
      "Lập báo giá sơ bộ",
      [qty, count("Đơn giá (đồng)", 250000, 1), pct("Chiết khấu (%)", 5)],
      (a, b, c) => [
        n(Math.round(a * b * (1 - c / 100))) + " ₫ trước thuế",
        "Giá gốc " +
          n(a * b) +
          " ₫. Giảm " +
          n(a * b - Math.round(a * b * (1 - c / 100))) +
          " ₫. Chưa gồm vận chuyển.",
      ],
    ),
    procurement: skill(
      "So sánh báo giá vật tư",
      [
        count("Số đơn vị mua", 100, 1),
        count("Giá A (đồng/đơn vị)", 50000),
        count("Phí giao A (đồng)", 300000),
        count("Giá B (đồng/đơn vị)", 51000),
        count("Phí giao B (đồng)", 100000),
      ],
      (q, a, x, b, y) => {
        const A = q * a + x,
          B = q * b + y;
        return [
          A === B
            ? "Hai báo giá bằng nhau"
            : (A < B ? "A" : "B") + " thấp hơn " + n(Math.abs(A - B)) + " ₫",
          "Tổng A " +
            n(A) +
            " ₫ · Tổng B " +
            n(B) +
            " ₫. Cần đối chiếu thêm chất lượng và hạn giao.",
        ];
      },
    ),
    design: skill(
      "Tính định mức vật liệu",
      [
        qty,
        decimal("Khối lượng mỗi chi tiết (kg)", 2.5, 0.001),
        pct("Dự phòng thêm (%)", 5),
      ],
      (a, b, c) => [
        n(a * b * (1 + c / 100)) + " kg cần chuẩn bị",
        n(a * b) +
          " kg theo bản vẽ và " +
          n((a * b * c) / 100) +
          " kg dự phòng.",
      ],
    ),
    inventory: skill(
      "Kiểm tra thiếu hụt vật tư",
      [
        decimal("Nhu cầu (kg)", 315),
        decimal("Tồn thực tế (kg)", 400),
        decimal("Đã giữ cho lô khác (kg)", 120),
      ],
      (a, b, c) => {
        if (c > b) throw Error("Lượng đã giữ vượt quá tồn thực tế.");
        return [
          balance(b - c - a, "kg"),
          n(b - c) +
            " kg khả dụng. " +
            (b - c < a
              ? "Đề nghị phòng Mua hàng bổ sung."
              : "Có thể lập phiếu cấp vật tư."),
        ];
      },
    ),
    production: skill(
      "Dự tính thời gian còn lại",
      [
        qty,
        count("Đã hoàn thành", 40),
        count("Năng suất (sản phẩm/giờ)", 25, 1),
      ],
      (a, b, c) => {
        if (b > a) throw Error("Số đã làm vượt số lượng của lô.");
        return [
          n(Math.ceil((60 * (a - b)) / c)) + " phút còn lại",
          n(a - b) + " sản phẩm cần gia công, chưa tính thời gian dừng máy.",
        ];
      },
    ),
    quality: skill(
      "Kiểm tra tỷ lệ lỗi",
      [
        count("Số mẫu kiểm tra", 100, 1),
        count("Số mẫu lỗi", 3),
        pct("Tỷ lệ lỗi tối đa (%)", 2),
      ],
      (a, b, c) => {
        if (b > a) throw Error("Số mẫu lỗi vượt số mẫu kiểm tra.");
        return [
          n((100 * b) / a) + "% mẫu lỗi",
          100 * b > c * a
            ? "Vượt ngưỡng. Đề nghị tách lô để kiểm tra lại."
            : "Trong ngưỡng đã nhập. Chờ người phụ trách duyệt lô.",
        ];
      },
    ),
    maintenance: skill(
      "Dự báo hạn bảo trì",
      [
        decimal("Giờ chạy từ lần bảo trì trước", 462),
        decimal("Chu kỳ (giờ)", 500, 0.001),
        decimal("Giờ chạy mỗi ngày", 8, 0.001),
      ],
      (a, b, c) => [
        a >= b ? "Đến hạn bảo trì" : "Còn " + n(b - a) + " giờ chạy",
        a >= b
          ? "Đề nghị kỹ thuật viên kiểm tra lịch bảo trì."
          : "Dự kiến đến hạn sau " + n((b - a) / c) + " ngày vận hành.",
      ],
    ),
    logistics: skill(
      "Tính số kiện đóng hàng",
      [qty, count("Sức chứa mỗi kiện", 25, 1)],
      (a, b) => [
        n(Math.ceil(a / b)) + " kiện",
        n(Math.floor(a / b)) +
          " kiện đầy" +
          (a % b
            ? " và 1 kiện lẻ gồm " + n(a % b) + " sản phẩm."
            : ". Không còn hàng lẻ."),
      ],
    ),
    energy: skill(
      "Đối chiếu điện năng tiêu thụ",
      [
        decimal("Điện tiêu thụ (kWh)", 520),
        qty,
        decimal("Định mức (kWh/sản phẩm)", 4),
      ],
      (a, b, c) => [
        n(a / b) + " kWh/sản phẩm",
        a > b * c
          ? "Vượt định mức " + n(a - b * c) + " kWh cho cả lô."
          : "Trong định mức của lô.",
      ],
    ),
    hr: skill(
      "Cân đối nhân sự theo ca",
      [
        count("Vị trí cần bố trí", 24, 1),
        count("Nhân sự trong lịch", 25),
        count("Vắng mặt", 3),
      ],
      (a, b, c) => {
        if (c > b) throw Error("Số người vắng vượt số người trong lịch.");
        return [
          balance(b - c - a, "người"),
          n(b - c) + " người có mặt cho " + n(a) + " vị trí.",
        ];
      },
    ),
    finance: skill(
      "Ước tính giá thành đơn vị",
      [
        qty,
        count("Vật liệu (đồng)", 12000000),
        count("Nhân công (đồng)", 5500000),
        count("Chi phí chung (đồng)", 1700000),
      ],
      (q, a, b, c) => [
        n(Math.round((a + b + c) / q)) + " ₫/sản phẩm",
        "Tổng chi phí lô " + n(a + b + c) + " ₫.",
      ],
    ),
    it: skill(
      "Đo tỷ lệ hệ thống sẵn sàng",
      [
        count("Thời gian theo dõi (phút)", 1440, 1),
        count("Thời gian gián đoạn (phút)", 12),
        pct("Mục tiêu (%)", 99.5),
      ],
      (a, b, c) => {
        if (b > a) throw Error("Thời gian gián đoạn vượt thời gian theo dõi.");
        return [
          n((100 * (a - b)) / a) + "% sẵn sàng",
          100 * (a - b) < a * c
            ? "Dưới mục tiêu. Rà soát nhật ký sự cố."
            : "Đạt mục tiêu đã nhập.",
        ];
      },
    ),
    hse: skill(
      "Theo dõi kiến nghị an toàn",
      [
        count("Kiến nghị đã ghi nhận", 18),
        count("Đã xác minh khắc phục", 12),
        count("Quá hạn chưa xử lý", 2),
      ],
      (a, b, c) => {
        if (b + c > a)
          throw Error("Kiểm tra số kiến nghị đã xử lý và quá hạn.");
        return [
          n(a - b) + " kiến nghị còn mở",
          c
            ? n(c) + " kiến nghị quá hạn cần ưu tiên rà soát."
            : "Không có kiến nghị quá hạn theo dữ liệu đã nhập.",
        ];
      },
    ),
    administration: skill(
      "Kiểm tra sức chứa phòng họp",
      [count("Người tham dự", 24, 1), count("Chỗ ngồi mỗi phòng", 20, 1)],
      (a, b) => [
        balance(b - a, "chỗ"),
        a > b
          ? "Chọn phòng lớn hơn hoặc chia thành " +
            n(Math.ceil(a / b)) +
            " nhóm."
          : "Có thể bố trí trong một phòng.",
      ],
    ),
  };
  return all;
})();
