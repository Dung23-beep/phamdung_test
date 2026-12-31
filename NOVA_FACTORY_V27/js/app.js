(function () {
  "use strict";
  const D = window.NOVA_DATA;
  const $ = (id) => document.getElementById(id);
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const esc = (value) =>
    String(value == null ? "" : value).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const normalize = (text) =>
    String(text)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d");
  const number = (value, digits = 0) =>
    Number(value || 0).toLocaleString("vi-VN", {
      maximumFractionDigits: digits,
      minimumFractionDigits: digits,
    });
  const date = (value) =>
    new Date(
      String(value).length === 10 ? value + "T12:00:00+07:00" : value,
    ).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
  const time = (value) =>
    new Date(value).toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Ho_Chi_Minh",
    });
  const now = () => new Date().toISOString();
  const initials = (text) =>
    String(text)
      .split(" ")
      .filter(Boolean)
      .slice(-2)
      .map((s) => s[0])
      .join("");
  const ICONS = {
    factory:
      '<path d="M3 21V9l6 3V7l6 4V3h4l2 18H3Z"/><path d="M6 16h1m4 0h1m4 0h1M6 19h1m4 0h1m4 0h1"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    cube: '<path d="m12 3 9 5v8l-9 5-9-5V8l9-5Z"/><path d="m3 8 9 5 9-5m-9 5v8m-5-15 9 5"/>',
    orders:
      '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 9h6m-6 4h6m-6 4h4"/>',
    inventory:
      '<path d="m3 7 9-4 9 4v13H3V7Z"/><path d="M3 7h18M7 11h10v9M7 15h10"/>',
    equipment:
      '<path d="M14 6a5 5 0 0 0-6 6l-5 5a2.1 2.1 0 0 0 3 3l5-5a5 5 0 0 0 6-6l-3 3-3-3 3-3Z"/>',
    people:
      '<circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m2-17a3 3 0 0 1 0 6m2 11v-3a6 6 0 0 0-3-5"/>',
    agents:
      '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/><path d="m20 2 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z"/>',
    network:
      '<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-5h14v5"/>',
    shield:
      '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m8 12 3 3 5-6"/>',
    chart: '<path d="M3 3v18h18M7 16v-5m5 5V6m5 10V9"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8m-9 12h6"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    chevronDown: '<path d="m5 9 7 7 7-7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>',
    play: '<path d="m8 4 12 8-12 8V4Z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/>',
    bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-7l0-7Z"/>',
    package:
      '<path d="m12 3 9 5v8l-9 5-9-5V8l9-5Z"/><path d="m3 8 9 5 9-5m-9 5v8M7.5 5.5l9 5V14"/>',
    quality:
      '<circle cx="12" cy="11" r="7"/><path d="m9 11 2 2 4-4M8 17l-1 5 5-2 5 2-1-5"/>',
    rotate: '<path d="M20 8A8 8 0 1 0 21 13M20 3v5h-5"/>',
    expand: '<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.1"/>',
    truck:
      '<path d="M2 5h12v12H2V5Zm12 5h5l3 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
    send: '<path d="m21 3-7 18-4-7-7-4 18-7Z"/><path d="m10 14 11-11"/>',
    settings:
      '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3" fill="currentColor" stroke="none"/><circle cx="16" cy="17" r="3" fill="currentColor" stroke="none"/>',
    server:
      '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.1M7 17.5h.1M11 6.5h6m-6 11h6"/>',
    code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/>',
    leaf: '<path d="M20 3c-10 0-16 4-16 10a6 6 0 0 0 12 0c0-4 4-6 4-10Z"/><path d="M3 21 14 10"/>',
    stop: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
    print: '<path d="M6 9V3h12v6M6 18H3V9h18v9h-3M6 15h12v7H6v-7Z"/>',
    alert: '<path d="m12 3 10 18H2L12 3Z"/><path d="M12 9v5m0 3v.1"/>',
    edit: '<path d="m16 3 5 5-12 12-6 1 1-6L16 3Zm-2 2 5 5"/>',
  };
  const icon = (name, cls = "") =>
    '<svg class="icon ' +
    cls +
    '" viewBox="0 0 24 24" aria-hidden="true">' +
    (ICONS[name] || ICONS.cube) +
    "</svg>";
  const agentIcon = Object.fromEntries(
    D.departments.map((department) => [department.agent, department.icon]),
  );
  const nav = [
    { id: "inbox", label: "Đơn hàng", icon: "orders", group: "ĐẶT HÀNG" },
    { id: "home", label: "Nhà máy 3D", icon: "factory", group: "VẬN HÀNH" },
    { id: "departments", label: "Phòng ban", icon: "network" },
    { id: "orders", label: "Lệnh sản xuất", icon: "orders" },
    { id: "inventory", label: "Kho & vật tư", icon: "inventory" },
    { id: "equipment", label: "Thiết bị & bảo trì", icon: "equipment" },
    { id: "people", label: "Nhân viên", icon: "people" },
    { id: "talk", label: "Lịch sử trò chuyện", icon: "send" },
    { id: "daily", label: "Tổng kết ngày", icon: "chart" },
    {
      id: "agents",
      label: "Điều phối AI",
      icon: "agents",
      group: "AI & HỆ THỐNG",
    },
    { id: "architecture", label: "Thiết kế & triển khai", icon: "network" },
    { id: "governance", label: "Quản trị hệ thống", icon: "shield" },
    { id: "reports", label: "Báo cáo vận hành", icon: "chart" },
  ];
  const pageInfo = {
    home: [
      "VẬN HÀNH THÔNG MINH",
      "Trung tâm điều hành nhà máy",
      D.departments.length +
        " phòng ban · " +
        D.staff.length +
        " nhân viên · Cùng phối hợp trong một nhà máy.",
    ],
    departments: [
      "TỔ CHỨC / PHÒNG BAN",
      "Một nhà máy. Nhiều đội ngũ.",
      "Khám phá từng phòng ban, đội ngũ nhân viên và khu làm việc.",
    ],
    inbox: [
      "QUẢN TRỊ / ĐẶT HÀNG",
      "Đơn hàng",
      "Theo dõi tất cả đơn hàng. Đơn có mã MP được xử lý tự động.",
    ],
    orders: [
      "VẬN HÀNH / ĐƠN HÀNG",
      "Lệnh sản xuất",
      "Theo dõi các lệnh mô phỏng từ cấp vật tư đến bàn giao.",
    ],
    inventory: [
      "VẬN HÀNH / KHO VẬT TƯ",
      "Kho & nguyên vật liệu",
      "Kiểm soát tồn kho và cấp vật tư theo nhu cầu của từng đơn hàng.",
    ],
    equipment: [
      "VẬN HÀNH / THIẾT BỊ",
      "Thiết bị & bảo trì",
      "Theo dõi tình trạng máy và phối hợp xử lý sự cố trên dây chuyền.",
    ],
    people: [
      "TỔ CHỨC / NHÂN VIÊN",
      "Con người phía sau nhà máy",
      D.staff.length +
        " nhân viên thuộc " +
        D.departments.length +
        " phòng ban; có hồ sơ, công việc và vị trí trong mô hình.",
    ],
    talk: [
      "NHÂN VIÊN / TRAO ĐỔI",
      "Trò chuyện nội bộ",
      "Trao đổi giữa các nhân viên mô phỏng khi nhận việc, bàn giao và chạy kỹ năng.",
    ],
    daily: [
      "BÁO CÁO / THEO NGÀY",
      "Tổng kết ngày",
      "Tính từ 00:00 đến hết ngày theo giờ Việt Nam. Hoạt động mô phỏng được ghi nhận từ khi triển khai nhật ký mới.",
    ],
    agents: [
      "AI / ĐIỀU PHỐI LIÊN PHÒNG BAN",
      D.agents.length + " Agent. Phối hợp liên phòng ban.",
      "Theo dõi từng bước xử lý, trao đổi dữ liệu và các quyết định cần phê duyệt.",
    ],
    architecture: [
      "HỆ THỐNG / THIẾT KẾ & TRIỂN KHAI",
      "Từ thiết kế đến vận hành",
      "Kiến trúc tích hợp, các điểm kết nối và lộ trình triển khai hệ thống phần mềm.",
    ],
    governance: [
      "HỆ THỐNG / QUẢN TRỊ",
      "Quản trị có kiểm soát",
      "Vai trò rõ ràng, quyền công cụ có giới hạn và quyết định có thể truy vết.",
    ],
    reports: [
      "PHÂN TÍCH / BÁO CÁO",
      "Hiệu quả vận hành",
      "Tổng hợp sản lượng, OEE, chất lượng và năng lượng trong phiên mô phỏng.",
    ],
  };
  const STORAGE = "nova-factory-v2-state";
  let storageAvailable = true;
  function freshState() {
    return {
      version: 2,
      orders: clone(D.orders),
      materials: clone(D.materials),
      equipment: clone(D.equipment),
      policies: clone(D.governance.policies),
      audit: clone(D.governance.audit),
      history: [],
      staffJobs: [],
      workflow: null,
      role: 0,
      running: true,
      resumeAfterMaintenance: false,
      speed: 1,
      selectedFlow: "order",
      selectedOrder: "NF-0248",
      nextOrder: 249,
      stats: {
        plannedSeconds: 14400,
        runSeconds: 13824,
        idealCycleSeconds: 34.56,
        rejected: 8,
        energyKwh: 129.6,
        powerKw: 32.4,
        completedWorkflows: 0,
        maintenanceCount: 0,
      },
      agentTasks: Object.fromEntries(D.agents.map((a) => [a.id, a.tasks])),
      sampleApproved: false,
    };
  }
  let S = freshState();
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE) || "null");
    if (
      stored &&
      stored.version === 2 &&
      Array.isArray(stored.orders) &&
      Array.isArray(stored.materials) &&
      Array.isArray(stored.equipment) &&
      stored.stats &&
      stored.agentTasks
    ) {
      S = {
        ...S,
        ...stored,
        agentTasks: { ...S.agentTasks, ...stored.agentTasks },
      };
      if (
        S.workflow &&
        ["running", "waiting", "paused"].includes(S.workflow.status)
      ) {
        S.history.unshift({
          ...S.workflow,
          status: "interrupted",
          endedAt: now(),
        });
        S.audit.unshift({
          id: "AUD-" + Date.now(),
          at: now(),
          actor: "Hệ thống",
          action: "Giữ kết quả đã xử lý; dừng quy trình do tải lại trang",
          target: S.workflow.id,
          result: "Cần chạy lại để tiếp tục",
        });
        S.workflow = null;
      }
    }
  } catch (_) {
    storageAvailable = false;
  }
  if (!Array.isArray(S.staffJobs)) S.staffJobs = [];
  let currentPage = "home",
    scene = null,
    sceneMode = "isometric",
    flowTimer = null,
    lastFocus = null,
    assistantOpen = false,
    allStaffShifts = true;
  let camera = "park",
    layer = "all",
    query = "",
    filter = "",
    chartPeriod = "shift";
  const ORG = window.createNovaOrganization({
    D,
    esc,
    icon,
    button,
    badge,
    metric,
    showModal,
    closeModal,
    navigate,
    exportCSV,
    guard,
    audit,
    getOrder: (id) => inbox.find((o) => o.id === id),
  });
  const chatMessages = [
    {
      type: "assistant",
      text: "Xin chào! Tôi là trợ lý điều phối NOVA. Bạn có thể tạo đơn hàng, kiểm tra kho hoặc chạy kịch bản bảo trì.\nCác lệnh trong bản này được xử lý bằng quy tắc mô phỏng.",
    },
  ];
  function save() {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(S));
    } catch (_) {
      storageAvailable = false;
    }
  }
  function agent(id) {
    return D.agents.find((a) => a.id === id) || D.agents[0];
  }
  function badge(text) {
    let cls = "";
    if (/hỏng|cách ly|từ chối|Lỗi/i.test(text)) cls = "badge-red";
    else if (/chờ|cần|đề xuất|chưa/i.test(text)) cls = "badge-warn";
    else if (/chạy|sản xuất|thực hiện/i.test(text)) cls = "badge-blue";
    else if (
      /mô phỏng|đang làm|sẵn sàng|hoàn|đạt|phê duyệt|kiểm tra/i.test(text)
    )
      cls = "badge-teal";
    else cls = "badge-neutral";
    return '<span class="badge ' + cls + '">' + esc(text) + "</span>";
  }
  function button(label, action, kind = "", extra = "", iconName = "") {
    return (
      '<button type="button" class="btn ' +
      kind +
      '" data-action="' +
      action +
      '" ' +
      extra +
      ">" +
      (iconName ? icon(iconName, "sm") : "") +
      esc(label) +
      "</button>"
    );
  }
  function metric(label, value, unit, foot, ico, color = "") {
    return (
      '<article class="metric"><div class="metric-top"><span>' +
      label +
      '</span><span class="metric-symbol ' +
      color +
      '">' +
      icon(ico) +
      '</span></div><div class="metric-value">' +
      value +
      (unit ? '<span class="metric-unit">' + unit + "</span>" : "") +
      '</div><div class="metric-foot">' +
      foot +
      "</div></article>"
    );
  }
  function metrics() {
    const good = S.orders.reduce((n, o) => n + Number(o.completed || 0), 0),
      total = good + S.stats.rejected;
    const a = Math.min(
      1,
      S.stats.runSeconds / Math.max(1, S.stats.plannedSeconds),
    );
    const p = Math.min(
      1,
      (S.stats.idealCycleSeconds * total) / Math.max(1, S.stats.runSeconds),
    );
    const q = total ? good / total : 1;
    return {
      good,
      total,
      a,
      p,
      q,
      oee: a * p * q,
      activeOrders: S.orders.filter((o) => o.status !== "Hoàn thành").length,
      completedOrders: S.orders.filter((o) => o.status === "Hoàn thành").length,
      low: S.materials.filter((m) => m.stock < m.minStock).length,
    };
  }
  function can(action) {
    if (S.role === 4) return action === "read";
    if (action === "governance") return S.role === 0;
    if (action === "approve") return S.role <= 2;
    if (action === "create" || action === "run") return S.role <= 2;
    return true;
  }
  function guard(action) {
    if (can(action)) return true;
    toast(
      "Vai trò mô phỏng hiện tại không có quyền thực hiện thao tác này.",
      "error",
    );
    return false;
  }
  function toast(text, type = "success") {
    const div = document.createElement("div");
    div.className = "toast " + (type === "error" ? "error" : "");
    div.innerHTML =
      icon(type === "error" ? "alert" : "check") +
      "<span>" +
      esc(text) +
      "</span>";
    $("toast-root").appendChild(div);
    setTimeout(() => div.remove(), 5200);
  }
  function audit(actor, action, target, result, route) {
    if (!route?.skip) Team.activity(actor, action, target, result, route);
    S.audit.unshift({
      id: "AUD-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      at: now(),
      actor,
      action,
      target,
      result,
    });
    S.audit = S.audit.slice(0, 180);
    save();
  }
  let inbox = [],
    inboxLoaded = false,
    inboxError = "",
    inboxStamp = "",
    fetchVersion = 0,
    changing = false;
  const inboxStatuses = [
    "Chờ xác nhận",
    "Đã xác nhận",
    "Chờ vật tư",
    "Đang sản xuất",
    "Chờ duyệt",
    "Hoàn thành",
    "Đã từ chối",
  ];
  const nextActions = {
    "Chờ xác nhận": [
      ["Đã từ chối", "Từ chối"],
      ["Đã xác nhận", "Xác nhận đơn"],
    ],
    "Đã xác nhận": [
      ["Chờ vật tư", "Chờ vật tư"],
      ["Đang sản xuất", "Bắt đầu sản xuất"],
    ],
    "Chờ vật tư": [["Đang sản xuất", "Bắt đầu sản xuất"]],
    "Đang sản xuất": [
      ["Chờ vật tư", "Chờ vật tư"],
      ["Chờ duyệt", "Gửi duyệt lô"],
    ],
    "Chờ duyệt": [["Hoàn thành", "Xác nhận hoàn thành"]],
  };
  const webTime = (v) => time(v) + " · " + date(v);
  function inboxActions() {
    return (
      button("Làm mới", "reload-inbox", "", "", "rotate") +
      button("Trang đặt hàng", "to-shop", "btn-primary", "", "cube")
    );
  }
  function sessionButton() {
    return PORTAL_DEMO
      ? "<small>Bản ngoại tuyến</small>"
      : button("Đăng xuất", "end-session");
  }
  function updateInboxCount() {
    const el = $("inbox-count");
    if (!el) return;
    const count = inbox.filter((o) => o.status === "Chờ xác nhận").length;
    el.textContent = count;
    el.hidden = !count;
  }
  let simulated = [];
  const combinedOrders = () =>
    [...inbox, ...simulated].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  function inboxMetrics() {
    const all = combinedOrders();
    const waiting = all.filter((o) => o.status === "Chờ xác nhận").length;
    const processing = all.filter((o) =>
      inboxStatuses.slice(1, 5).includes(o.status),
    ).length;
    const done = all.filter((o) => o.status === "Hoàn thành").length;
    return [
      [all.length, "Tổng số đơn", "orders", ""],
      [waiting, "Chờ xác nhận", "clock", "amber"],
      [processing, "Đang xử lý", "equipment", "blue"],
      [done, "Hoàn thành", "check", ""],
    ]
      .map(
        ([n, t, i, color]) =>
          '<div class="icard"><span class="metric-symbol ' +
          color +
          '">' +
          icon(i) +
          "</span><div><span>" +
          t +
          "</span><b>" +
          (inboxLoaded ? number(n) : "…") +
          "</b></div></div>",
      )
      .join("");
  }
  function filterOrders() {
    return combinedOrders().filter(
      (o) =>
        (!filter || filter === o.status) &&
        normalize(
          [o.id, o.customer, o.product, o.phone, o.sku].join(" "),
        ).includes(normalize(query.trim())),
    );
  }
  function inboxRows() {
    if (!inboxLoaded)
      return (
        '<div class="blank">' +
        (inboxError ? "Hãy thử tải lại danh sách." : "Đang tải đơn hàng…") +
        "</div>"
      );
    if (!inbox.length && !simulated.length)
      return (
        '<div class="blank"><span>' +
        icon("package") +
        "</span><h2>Chưa có đơn hàng</h2><p>Khi khách gửi yêu cầu sản xuất, đơn mới sẽ xuất hiện tại đây.</p>" +
        button("Mở trang đặt hàng", "to-shop", "btn-soft", "", "cube") +
        "</div>"
      );
    const rows = filterOrders();
    if (!rows.length)
      return (
        '<div class="blank"><h2>Không tìm thấy đơn phù hợp</h2><p>Thử tìm theo số điện thoại hoặc mã đơn.</p>' +
        button("Xóa bộ lọc", "clear-inbox") +
        "</div>"
      );
    return (
      '<div class="irow ihead"><span>Mã đơn / Ngày đặt</span><span>Khách hàng</span><span>Sản phẩm</span><span>Ngày mong muốn</span><span>Trạng thái</span><span></span></div>' +
      rows
        .map((o) => {
          const p = NovaOrders.products.find((v) => v.sku === o.sku);
          return (
            '<div class="irow"><div><strong>' +
            esc(o.id) +
            "</strong><small>" +
            webTime(o.createdAt) +
            "</small></div><div><strong>" +
            esc(o.customer) +
            "</strong><small>" +
            (o.virtual
              ? o.completed + "/" + o.quantity + " sản phẩm"
              : esc(o.phone)) +
            '</small></div><div class="iitem"><img alt="" src="' +
            productImages[p.image] +
            '"><div>' +
            esc(p.name) +
            "<small>" +
            number(o.quantity) +
            " sản phẩm · " +
            p.sku +
            '</small></div></div><div><span class="imob">Ngày mong muốn </span>' +
            date(o.due) +
            "</div><div>" +
            badge(o.status) +
            "</div>" +
            button(
              !o.virtual && nextActions[o.status] ? "Xử lý" : "Chi tiết",
              "inbox-detail",
              "btn-small btn-soft",
              'data-id="' + esc(o.id) + '"',
            ) +
            "</div>"
          );
        })
        .join("")
    );
  }
  function renderInbox() {
    $("page-body").innerHTML =
      '<section id="iMetrics" class="inbox-metrics">' +
      inboxMetrics() +
      '</section><article class="card inbox-card">' +
      tableToolbar("Tìm mã đơn, tên, số điện thoại…", [
        ["", "Tất cả trạng thái"],
        ...inboxStatuses.map((s) => [s, s]),
      ]) +
      '<div id="iError" role="alert"></div><div id="table-rows">' +
      inboxRows() +
      '</div><div class="table-bottom"><span id="iTime"></span><span>' +
      (PORTAL_DEMO
        ? "Bản thử · Chỉ lưu trên trình duyệt này"
        : "Tự cập nhật mỗi 15 giây") +
      '</span></div></article><section class="isim"><div><strong>Nhà máy 3D</strong><p>Trải nghiệm quy trình sản xuất với 16 phòng ban và 64 nhân viên. Chạy mô phỏng sẽ giữ nguyên trạng thái khách tra cứu.</p></div>' +
      button("Vào nhà máy", "navigate", "", 'data-page="home"', "factory") +
      "</section>";
    renderStamp();
  }
  function renderStamp() {
    if ($("iTime"))
      $("iTime").textContent = inboxStamp
        ? "Lần cập nhật gần nhất · " + inboxStamp
        : "Đang kết nối";
    if ($("iError")) $("iError").textContent = inboxError;
  }
  function drawInbox() {
    updateInboxCount();
    renderStamp();
    if (currentPage === "inbox" && $("iMetrics")) {
      $("iMetrics").innerHTML = inboxMetrics();
      updateTable();
    }
  }
  async function syncInbox(manual = false) {
    if (changing) return;
    const seq = ++fetchVersion;
    try {
      const rows = await portalCall("list");
      if (seq !== fetchVersion) return;
      const shifts = NovaOrders.shiftHistory(rows);
      const shifted = JSON.stringify(shifts) !== JSON.stringify(simulated);
      simulated = shifts;
      const changed =
        shifted ||
        !inboxLoaded ||
        inboxError ||
        JSON.stringify(rows) !== JSON.stringify(inbox);
      inbox = rows;
      inboxLoaded = true;
      inboxError = "";
      inboxStamp = webTime(now());
      if (changed || manual) drawInbox();
      else renderStamp();
      if (currentPage === "daily") Team.refreshOrders();
      if (manual) toast("Đã làm mới danh sách đơn.");
    } catch (e) {
      if (seq !== fetchVersion) return;
      inboxError = e.message;
      drawInbox();
      if (manual) toast(e.message, "error");
    }
  }
  setInterval(() => {
    if (!document.hidden) syncInbox();
  }, 15000);
  window.addEventListener("focus", () => syncInbox());
  window.addEventListener("storage", (e) => {
    if (e.key === ledgerKey) syncInbox();
  });
  function webDetail(id) {
    const o = combinedOrders().find((item) => item.id === id);
    if (!o) return;
    if (o.virtual) {
      showModal(
        "Đơn " + id,
        '<div class="iDetail"><h3>' +
          esc(o.product) +
          "</h3>" +
          badge(o.status) +
          "<dl><dt>Khách hàng</dt><dd>Mô phỏng</dd><dt>Đặt lúc</dt><dd>" +
          webTime(o.createdAt) +
          "</dd><dt>Hoàn thành</dt><dd>" +
          (o.finishedAt ? webTime(o.finishedAt) : "Đang xử lý tự động") +
          "</dd></dl>" +
          novaProgress(o) +
          "</div>",
        button("Đóng", "close-modal"),
      );
      return;
    }
    const img = NovaOrders.products.find((p) => p.sku === o.sku).image;
    const attr = 'data-id="' + esc(id) + '" data-revision="' + o.revision + '"';
    const data = [
      ["Khách hàng", o.customer],
      ["Số điện thoại", o.phone],
      ["Địa chỉ giao hàng", o.address],
      ["Ngày mong muốn", date(o.due)],
      ["Yêu cầu kỹ thuật", o.note || "Không có"],
      ...(o.reason ? [["Lý do từ chối", o.reason]] : []),
    ];
    const entry =
      o.status === "Đang sản xuất"
        ? '<div class="nova-entry"><label for="nova-count">Tổng số đã sản xuất (cộng dồn)</label><input type="number" id="nova-count" min="' +
          o.completed +
          '" max="' +
          o.quantity +
          '" value="' +
          o.completed +
          '">' +
          (o.completed < o.quantity
            ? button(
                "Lưu tiến độ",
                "inbox-progress",
                "btn-soft",
                attr + ' data-status="Đang sản xuất"',
              )
            : "") +
          "</div>"
        : "";
    const skillId = {
      "Chờ xác nhận": "sales",
      "Đã xác nhận": "planning",
      "Chờ vật tư": "inventory",
      "Đang sản xuất": "production",
      "Chờ duyệt": "quality",
      "Hoàn thành": "logistics",
    }[o.status];
    const actions = nextActions[o.status] || [];
    const simulation = !["Chờ xác nhận", "Đã từ chối"].includes(o.status);
    const sim = simulation
      ? '<div class="sim-link"><span>Lệnh mô phỏng độc lập với đơn khách.</span>' +
        button(
          "Mô phỏng sản xuất",
          "simulate-web",
          "btn-soft",
          attr,
          "factory",
        ) +
        "</div>"
      : "";
    const foot =
      actions
        .map(([target, label], i) =>
          button(
            label,
            "inbox-progress",
            i === actions.length - 1
              ? "btn-primary"
              : target === "Đã từ chối"
                ? "btn-danger"
                : "",
            attr + ' data-status="' + esc(target) + '"',
          ),
        )
        .join("") || button("Đóng", "close-modal");
    showModal(
      "Đơn " + id,
      '<div class="iDetail"><div class="iHero"><img src="' +
        productImages[img] +
        '" alt=""><div><h3>' +
        esc(o.product) +
        "</h3><p>" +
        number(o.quantity) +
        " sản phẩm · " +
        esc(NovaOrders.colors[o.color]) +
        "</p></div>" +
        badge(o.status) +
        "</div><dl>" +
        data
          .map(([k, v]) => "<dt>" + k + "</dt><dd>" + esc(v) + "</dd>")
          .join("") +
        "</dl>" +
        novaProgress(o) +
        entry +
        ORG.skillButton(skillId, o.id) +
        '<div class="iHistory"><h4>Lịch sử xử lý</h4>' +
        o.log
          .map(
            (row) =>
              "<div><span>" +
              esc(novaEvent(row)) +
              "</span><small>" +
              webTime(row.at) +
              "</small></div>",
          )
          .join("") +
        "</div>" +
        sim +
        '<div id="iMessage" role="alert"></div></div>',
      foot,
    );
  }
  function declineForm(o) {
    showModal(
      "Từ chối đơn " + o.id,
      '<div class="form-field"><label for="decline-reason">Lý do hiển thị cho khách khi tra cứu</label><textarea id="decline-reason" rows="3" maxlength="240" required minlength="3" placeholder="Ví dụ, vật liệu cần dùng hiện chưa có sẵn."></textarea><div id="iMessage" role="alert"></div></div>',
      button("Quay lại", "inbox-detail", "", 'data-id="' + o.id + '"') +
        button(
          "Xác nhận từ chối",
          "inbox-progress",
          "btn-danger",
          'data-status="Đã từ chối" data-id="' +
            o.id +
            '" data-revision="' +
            o.revision +
            '"',
        ),
    );
  }
  async function progressWeb(o, target) {
    if (changing || !guard("approve")) return;
    if (target === "Đã từ chối" && !$("decline-reason")) {
      declineForm(o);
      return;
    }
    const msg = $("iMessage");
    changing = true;
    fetchVersion++;
    const buttons = Array.from(
      document.querySelectorAll(".modal-footer button"),
    );
    buttons.forEach((b) => (b.disabled = true));
    try {
      const updated = await portalCall("change", {
        id: o.id,
        revision: o.revision,
        status: target,
        completed: $("nova-count")?.valueAsNumber,
        reason: $("decline-reason")?.value,
      });
      inbox = inbox.map((v) => (v.id === updated.id ? updated : v));
      inboxStamp = webTime(now());
      inboxError = "";
      drawInbox();
      if (msg?.isConnected) closeModal();
      toast(updated.id + " · " + updated.status);
    } catch (e) {
      if (msg?.isConnected) msg.textContent = e.message;
      else toast(e.message, "error");
    } finally {
      buttons.forEach((b) => (b.disabled = false));
      changing = false;
      syncInbox();
    }
  }
  function simulateWeb(o) {
    if (!guard("run") || ["Chờ xác nhận", "Đã từ chối"].includes(o.status))
      return;
    if (activeWorkflow()) {
      toast(
        "Hãy kết thúc quy trình đang chạy trước khi mô phỏng đơn khác.",
        "error",
      );
      return;
    }
    const id = "MP-" + o.id.slice(3);
    let item = S.orders.find((v) => v.id === id);
    if (item?.status === "Hoàn thành") {
      closeModal();
      navigate("orders");
      orderDetail(id);
      return;
    }
    if (!item) {
      item = {
        id,
        customer: "Mô phỏng " + o.id,
        product: o.product,
        quantity: o.quantity,
        color: o.color,
        completed: 0,
        priority: "Bình thường",
        due: o.due,
        status: "Chờ duyệt",
        createdAt: now(),
      };
      S.orders.unshift(item);
      save();
    }
    closeModal();
    navigate("home");
    startWorkflow("order", { orderId: id });
  }
  function handleInbox(a, b) {
    if (
      ![
        "to-shop",
        "end-session",
        "reload-inbox",
        "clear-inbox",
        "inbox-detail",
        "inbox-progress",
        "simulate-web",
      ].includes(a)
    )
      return false;
    if (a === "to-shop") switchPortal(false);
    if (a === "end-session")
      portalCall("logout")
        .then(() => location.replace("/admin"))
        .catch((err) => toast(err.message, "error"));
    if (a === "reload-inbox") syncInbox(true);
    if (a === "clear-inbox") {
      query = "";
      filter = "";
      renderInbox();
    }
    if (a === "inbox-detail") webDetail(b.dataset.id);
    if (a === "inbox-progress" || a === "simulate-web") {
      const o = inbox.find((r) => r.id === b.dataset.id);
      if (!o || o.revision !== Number(b.dataset.revision)) {
        closeModal();
        toast("Đơn đã thay đổi. Hãy mở lại chi tiết.", "error");
        syncInbox();
        return true;
      }
      if (a === "inbox-progress") progressWeb(o, b.dataset.status);
      else simulateWeb(o);
    }
    return true;
  }

  const Team = (() => {
    const day = (t = Date.now()) =>
      new Date(+new Date(t) + 25200000).toISOString().slice(0, 10);
    const yesterday = () => day(Date.now() - 86400000);
    const person = (id) => D.staff.find((x) => x.id === id);
    const dept = (id) => D.departments.find((x) => x.id === id);
    const lead = (id) => person(dept(id)?.headId);
    const colleague = (p) =>
      lead(p.departmentId).id !== p.id
        ? lead(p.departmentId)
        : D.staff.find(
            (x) => x.id !== p.id && x.departmentId === p.departmentId,
          );
    const labels = {
      start: "Đã giao",
      done: "Hoàn thành",
      cancel: "Đã hủy",
      skill: "Skill",
      work: "Bước AI",
      audit: "Hoạt động",
      order: "Đơn khách",
      chat: "Tin nhắn",
    };
    const key = "nova-team-outbox-v1";
    let queue = [],
      busy = null,
      seq = 0,
      rows = [],
      selected = day(),
      from = D.staff[0].id,
      to = lead("inventory").id,
      latest = day(),
      loaded = false;
    try {
      queue = JSON.parse(localStorage.getItem(key) || "[]");
    } catch {}
    function persist() {
      try {
        localStorage.setItem(key, JSON.stringify(queue));
      } catch {
        toast("Không lưu được hàng đợi đồng bộ.", "error");
      }
    }
    function flush() {
      if (busy) return busy;
      if (!queue.length) return Promise.resolve(true);
      busy = (async () => {
        try {
          while (queue.length) {
            let events = queue.slice(0, 8);
            while (events.length > 1 && JSON.stringify(events).length > 6000)
              events.pop();
            await portalCall("record", { events });
            queue.splice(0, events.length);
            persist();
          }
          return true;
        } catch {
          toast("Nhật ký chưa đồng bộ. Hệ thống sẽ thử lại.", "error");
          return false;
        } finally {
          busy = null;
        }
      })();
      return busy;
    }
    const pendingVisits = [];
    function record(data) {
      const e = {
        id: crypto.randomUUID(),
        at: now(),
        job: "",
        actor: "",
        title: "",
        result: "",
        from: "",
        to: "",
        msg: "",
        reply: "",
        ...data,
      };
      for (const k of [
        "job",
        "actor",
        "title",
        "result",
        "from",
        "to",
        "msg",
        "reply",
      ])
        e[k] = String(e[k] ?? "").slice(0, 700);
      queue.push(e);
      persist();
      flush();
      if (e.msg && typeof scene !== "undefined") {
        if (!scene && e.kind === "start") pendingVisits.push(e);
        else scene?.speak(e, !!e.focus);
      }
      if (["talk", "daily"].includes(currentPage)) load();
    }
    function job(j, kind) {
      const p = person(j.personId);
      if (!p) return;
      const q = colleague(p);
      const [a, b, msg, reply] =
        kind === "start"
          ? [
              q,
              p,
              "Bạn phụ trách việc “" + j.title + "” nhé.",
              "Mình đã nhận việc. Xong mình sẽ báo lại.",
            ]
          : kind === "done"
            ? [
                p,
                q,
                "Mình đã hoàn thành “" + j.title + "”.",
                "Cảm ơn bạn. Mình đã nhận thông tin bàn giao.",
              ]
            : [
                q,
                p,
                "Dừng nhiệm vụ “" + j.title + "” nhé.",
                "Mình đã nhận thông báo hủy.",
              ];
      record({
        id: j.id + "-" + kind,
        job: j.id,
        at: kind === "start" ? j.createdAt : j.endedAt || now(),
        kind,
        actor: p.name,
        title: j.title,
        result: labels[kind],
        from: a.id,
        to: b.id,
        msg,
        reply,
      });
    }
    function activity(actor, title, target, result, route) {
      const agentInfo = D.agents.find((a) => a.name === actor);
      const skill =
        agentInfo && window.NovaSkills[agentInfo.id]?.name === title;
      const e = {
        kind: route ? "work" : skill ? "skill" : "audit",
        actor,
        title: title + " · " + target,
        result,
      };
      if (route || skill) {
        const p = lead(agentInfo?.id);
        if (p) {
          const q = lead(route?.next || "");
          const other = q && q.id !== p.id ? q : colleague(p);
          Object.assign(e, {
            from: p.id,
            to: other.id,
            msg: title + " · " + target + " — " + result,
            reply: route?.task
              ? "Mình đã nhận thông tin để chuẩn bị bước “" + route.task + "”."
              : "Mình đã nhận kết quả của " + p.department + ".",
          });
        }
      }
      record(e);
    }
    function bubble(e) {
      const p = person(e.from),
        q = person(e.to);
      if (!p || !q) return "";
      const line = (x, txt, rev) =>
        '<div class="tc-line ' +
        (rev ? "tc-right" : "") +
        '">' +
        ORG.avatar(x, "small") +
        "<div><b>" +
        esc(x.name) +
        "</b> · " +
        esc(dept(x.departmentId).shortName) +
        "<p>" +
        esc(txt) +
        "</p></div></div>";
      return (
        '<article class="tc-pair"><small>' +
        time(e.at) +
        " · " +
        labels[e.kind] +
        "</small>" +
        line(p, e.msg, false) +
        (e.reply ? line(q, e.reply, true) : "") +
        "</article>"
      );
    }
    let muted = false,
      round = 0;
    function ambient(a, b) {
      if (muted || typeof scene === "undefined" || !scene || !can("write"))
        return;
      const p = person(a),
        q = person(b);
      if (!p || !q) return;
      const assigned = S.staffJobs.find(
        (j) => j.status === "active" && [a, b].includes(j.personId),
      );
      if (assigned) {
        const worker = person(assigned.personId),
          other = worker.id === a ? q : p;
        record({
          kind: "chat",
          actor: other.name,
          title: worker.name,
          from: other.id,
          to: worker.id,
          msg: "Việc “" + assigned.title + "” đến đâu rồi?",
          reply: "Mình đang xử lý. Xong mình sẽ báo cho bạn kiểm tra.",
          ambient: true,
        });
        return;
      }
      const messages = [
        [
          "Bạn đang làm gì vậy?",
          response(q, "đang làm").startsWith("Hiện mình")
            ? "Mình đang phụ trách " +
              q.task.charAt(0).toLowerCase() +
              q.task.slice(1) +
              "."
            : response(q, "đang làm"),
        ],
        [
          "Bạn hỗ trợ mình phần " + q.skills[0].toLowerCase() + " nhé?",
          "Được, bạn gửi thông tin để mình xem nhé.",
        ],
        [
          "Mình cần đối chiếu công việc trước khi bàn giao.",
          "Ừ, mình cùng kiểm tra phần " + q.skills[0].toLowerCase() + " nhé.",
        ],
        [
          "Ca này bạn phụ trách phần nào?",
          "Mình phụ trách " +
            q.task.charAt(0).toLowerCase() +
            q.task.slice(1) +
            ".",
        ],
      ];
      const [msg, reply] = messages[round++ % messages.length];
      record({
        kind: "chat",
        actor: p.name,
        title: q.name,
        from: a,
        to: b,
        msg,
        reply,
        ambient: true,
      });
    }
    function meetingPanel() {
      const ids = ["planning", "executive", "sales", "procurement"].map(
        (x) => lead(x).id,
      );
      return (
        '<div id="meet-ui" hidden><label>Chủ đề<input maxlength="95" id="meet-topic" value="Giao ban tiến độ sản xuất"></label><strong>Chọn từ 2 đến 6 người</strong><div id="meet-names">' +
        D.staff
          .map(
            (p) =>
              '<label><input type="checkbox" value="' +
              p.id +
              '" ' +
              (ids.includes(p.id) ? "checked" : "") +
              ">" +
              esc(p.name) +
              " · " +
              esc(dept(p.departmentId).shortName) +
              "</label>",
          )
          .join("") +
        "</div><div>" +
        button("Mời họp", "meet-go", "btn-primary") +
        button("Xem phòng họp", "meet-see", "btn-soft") +
        button("Đóng", "meet-ui") +
        '</div><small id="meet-error" role="alert"></small></div><div id="meeting-state" role="status"></div>'
      );
    }
    function meeting(action, m) {
      if (action === "unavailable")
        toast(
          "Có người ngoài ca hoặc đang xử lý sự cố. Hãy chọn lại danh sách họp.",
          "error",
        );
      if (action === "start")
        audit(
          "Phòng họp",
          "Bắt đầu · " + m.topic,
          m.people.map((p) => p.name).join(", "),
          "Đã có mặt",
        );
      if (action === "finish")
        audit(
          "Phòng họp",
          "Kết thúc · " + m.topic,
          m.people.length + " người",
          "Đã trao đổi",
        );
      if (action === "end") toast("Nhân viên đã về vị trí làm việc.");
      if (action !== "turn") return;
      const p = person(m.people[m.turn].id),
        q = person(m.people[(m.turn + 1) % m.people.length].id);
      const task = S.staffJobs.find(
        (j) => j.personId === p.id && j.status === "active",
      );
      const msg =
        (m.turn === 0 ? "Mình bắt đầu buổi họp “" + m.topic + "”. " : "") +
        (task
          ? "Mình đang làm “" + task.title + "”."
          : p.department +
            " phụ trách " +
            p.task.charAt(0).toLowerCase() +
            p.task.slice(1) +
            ".");
      record({
        kind: "chat",
        actor: p.name,
        title: m.topic,
        from: p.id,
        to: q.id,
        msg,
        reply: "",
      });
    }
    function invite() {
      if (!guard("write") || !scene) return;
      const ids = Array.from(
        $("meet-names").querySelectorAll("input:checked"),
        (x) => x.value,
      );
      const topic = $("meet-topic").value.trim(),
        err = $("meet-error");
      if (!topic || ids.length < 2 || ids.length > 6) {
        err.textContent = "Nhập chủ đề và chọn từ 2 đến 6 nhân viên.";
        return;
      }
      if (!S.running && !setRunning(true)) return;
      if (!scene.convene(ids, topic)) {
        err.textContent = scene._meeting
          ? "Một cuộc họp đang diễn ra."
          : "Có người đang trao đổi, bảo trì hoặc ngoài ca. Vui lòng chọn lại hoặc đợi họ trở về.";
        return;
      }
      $("meet-ui").hidden = true;
      err.textContent = "";
      $("factory-scene").scrollIntoView({
        block: "center",
        behavior: "smooth",
      });
    }
    function toolbar() {
      return (
        '<form id="nv-form" hidden><small>Chọn hai nhân viên hoặc nhấn vào họ trên mô hình. Lời thoại và phản hồi mô phỏng sẽ hiện trên đầu từng người.</small><select aria-label="Người nói" id="nv-a">' +
        opts(from) +
        '</select><select aria-label="Người nghe" id="nv-b">' +
        opts(to) +
        '</select><input aria-label="Lời nhắn" maxlength="180" placeholder="Bạn đang làm gì?" id="nv-text"><button class="btn btn-primary btn-small">Nói</button>' +
        button("Đổi vai", "nv-swap", "btn-small") +
        "</form>"
      );
    }
    function editSpeaker(id) {
      const f = $("nv-form");
      if (!f) return;
      f.hidden = false;
      if (id) {
        if (f.dataset.pick === "second" && $("nv-a").value !== id) {
          $("nv-b").value = id;
          f.dataset.pick = "first";
        } else {
          $("nv-a").value = id;
          $("nv-b").value = colleague(person(id)).id;
          f.dataset.pick = "second";
        }
      }
      f.onsubmit = (ev) => {
        ev.preventDefault();
        if (!scene || !guard("write")) return;
        const a = $("nv-a").value,
          b = $("nv-b").value;
        if (a === b) return toast("Chọn hai nhân viên khác nhau.", "error");
        const msg = $("nv-text").value.trim() || "Bạn đang làm gì?";
        toggleVoice(false);
        record({
          kind: "chat",
          actor: person(a).name,
          title: person(b).name,
          from: a,
          to: b,
          msg,
          reply: response(person(b), msg),
          focus: true,
        });
        $("nv-text").value = "";
        f.dataset.pick = "first";
      };
    }
    function toggleVoice(value) {
      muted = value;
      if (scene) {
        scene.mutedSpeech = value;
        if (value) {
          scene._pairView = null;
          scene._speech = null;
          scene._pendingSpeech = [];
          if (scene._voice) scene._voice.hidden = true;
        } else {
          scene._quiet = 0;
          scene._requestFrame();
        }
      }
      if ($("nv-auto")) {
        $("nv-auto").textContent = muted ? "Bật lời thoại" : "Tắt lời thoại";
        $("nv-auto").setAttribute("aria-pressed", String(!muted));
      }
    }
    function opts(id) {
      return D.staff
        .map(
          (p) =>
            '<option value="' +
            p.id +
            '" ' +
            (id === p.id ? "selected" : "") +
            ">" +
            esc(p.name + " · " + dept(p.departmentId).shortName) +
            "</option>",
        )
        .join("");
    }
    function composer() {
      return (
        '<form class="card tc-block" id="team-compose"><h2>Cuộc trò chuyện mới</h2><label>Người gửi<select id="tc-from">' +
        opts(from) +
        '</select></label><label>Người nhận<select id="tc-to">' +
        opts(to) +
        '</select></label><button type="button" class="btn btn-soft" id="tc-swap">Đổi vai trò gửi và nhận</button><label>Nội dung<textarea maxlength="350" required rows="3" placeholder="Nhập lời nhắn cho đồng nghiệp…"></textarea></label><button class="btn btn-primary">Gửi tin nhắn</button><p>Nhân viên mô phỏng tự phản hồi theo nhiệm vụ và từ khóa. Tin mới luôn thuộc ngày hôm nay.</p></form>'
      );
    }
    function response(p, text) {
      const j = S.staffJobs.find(
        (x) => x.personId === p.id && x.status === "active",
      );
      const q = normalize(text);
      if (/tien do|dang lam|xong chua|bao cao/.test(q)) {
        const last = S.staffJobs.find(
          (x) => x.personId === p.id && x.status === "done",
        );
        return j
          ? "Mình đang phụ trách “" + j.title + "”. " + j.phase + "."
          : last
            ? "Việc gần nhất mình hoàn thành là “" + last.title + "”."
            : "Hiện mình chưa có nhiệm vụ được giao trong mô phỏng.";
      }
      if (/ho tro|giup|phoi hop/.test(q))
        return (
          "Mình có thể hỗ trợ " +
          p.skills[0].toLowerCase() +
          ". Bạn gửi thêm yêu cầu và thời hạn nhé."
        );
      if (/xin chao|chao ban/.test(q))
        return (
          "Chào bạn, mình là " +
          p.name +
          " bên " +
          p.department +
          ". Bạn cần hỗ trợ gì?"
        );
      return (
        "Mình đã nhận tin." +
        (j
          ? " Hiện mình đang làm “" + j.title + "”."
          : " Nếu cần giao việc, bạn cho mình biết đầu việc và thời hạn nhé.")
      );
    }
    function render() {
      const chat = currentPage === "talk";
      $("page-body").innerHTML =
        '<div class="card tc-tools"><label>Ngày <input id="tc-day" type="date" min="2000-01-01" max="' +
        day() +
        '" value="' +
        selected +
        '"></label>' +
        button("Hôm qua", "tc-prev") +
        button("Hôm nay", "tc-now") +
        button("Làm mới", "tc-refresh", "btn-soft") +
        '<span id="tc-state" role="status"></span></div><div class="tc-grid ' +
        (chat ? "tc-chat" : "") +
        '">' +
        (chat ? composer() : "") +
        '<div style="min-width:0">' +
        (chat
          ? '<div class="card tc-block"><div class="tc-head"><h2>Hội thoại trong ngày</h2><select id="tc-person" aria-label="Lọc theo nhân viên"><option value="">Tất cả nhân viên</option>' +
            opts("") +
            '</select></div><div id="tc-content"></div></div>'
          : '<div id="tc-content"></div>') +
        "</div></div>";
      $("tc-day").onchange = (e) => choose(e.target.value);
      if (chat) {
        const f = $("team-compose"),
          a = $("tc-from"),
          b = $("tc-to");
        a.onchange = () => (from = a.value);
        b.onchange = () => (to = b.value);
        $("tc-swap").onclick = () => {
          [from, to] = [to, from];
          a.value = from;
          b.value = to;
        };
        $("tc-person").onchange = draw;
        f.onsubmit = (e) => {
          e.preventDefault();
          if (!guard("write")) return;
          const input = f.querySelector("textarea"),
            msg = input.value.trim();
          if (!msg || from === to)
            return toast(
              "Nhập nội dung và chọn hai nhân viên khác nhau.",
              "error",
            );
          selected = day();
          $("tc-day").value = selected;
          $("tc-person").value = "";
          record({
            kind: "chat",
            from,
            to,
            msg,
            actor: person(from).name,
            title: person(to).name,
            reply: response(person(to), msg),
          });
          input.value = "";
        };
      }
      load();
    }
    function choose(d) {
      if (!d || d > day() || d < "2000-01-01") return;
      selected = d;
      $("tc-day").value = d;
      load();
    }
    async function load() {
      if (!$("tc-state")) return;
      const token = ++seq;
      loaded = false;
      $("tc-state").textContent = "Đang đồng bộ…";
      $("tc-content").innerHTML = "";
      try {
        const ok = await flush(),
          data = await portalCall("day", { day: selected });
        if (token !== seq || !$("tc-state")) return;
        rows = data;
        loaded = true;
        $("tc-state").textContent = ok
          ? "Giờ Việt Nam · " +
            (selected === day() ? "Đang cập nhật" : "Đã hết ngày")
          : "Còn dữ liệu chưa đồng bộ";
        draw();
      } catch {
        if (token === seq && $("tc-state"))
          $("tc-state").textContent =
            "Không tải được nhật ký. Bấm Làm mới để thử lại.";
      }
    }
    function outputRows(placed, finished) {
      const products = new Map();
      function row(e) {
        if (!products.has(e.title))
          products.set(e.title, [e.title, 0, 0, 0, 0]);
        return products.get(e.title);
      }
      for (const e of placed) {
        const r = row(e);
        r[1] += e.quantity;
        if (!["Hoàn thành", "Đã từ chối"].includes(e.state)) r[4]++;
      }
      for (const e of finished) {
        const r = row(e);
        r[2] += e.quantity;
        r[3]++;
      }
      return [
        [
          "Sản phẩm",
          "SL đặt mới",
          "SL hoàn thành",
          "Đơn hoàn thành",
          "Đơn mới còn mở",
        ],
        ...[...products.values()].sort((a, b) => b[2] - a[2]),
      ];
    }
    function outputPanel(placed, finished) {
      const [head, ...data] = outputRows(placed, finished);
      const peak = Math.max(1, ...data.map((r) => r[2]));
      return (
        '<section class="card tc-block"><h2>Sản lượng theo sản phẩm</h2>' +
        (data.length
          ? '<div style="overflow:auto"><table style="width:100%;min-width:620px"><thead><tr>' +
            head.map((h) => "<th>" + h + "</th>").join("") +
            "</tr></thead><tbody>" +
            data
              .map(
                (r) =>
                  "<tr>" +
                  r
                    .map(
                      (v, i) =>
                        "<td>" +
                        (i === 2
                          ? "<strong>" +
                            v +
                            '</strong><div style="height:5px;border-radius:5px;background:#0ca58a;width:' +
                            (100 * v) / peak +
                            '%"></div>'
                          : esc(String(v))) +
                        "</td>",
                    )
                    .join("") +
                  "</tr>",
              )
              .join("") +
            "</tbody></table></div><p>Số lượng hoàn thành tính cả đơn đặt từ hôm trước. Đơn mới còn mở chỉ tính đơn nhận trong ngày chưa hoàn thành và chưa bị từ chối.</p>"
          : "<p>Chưa có đơn mới hoặc đơn hoàn thành trong ngày.</p>") +
        "</section>"
      );
    }
    function summary(rowsInput = rows, selectedDay = selected) {
      const today = rowsInput.filter((e) => day(e.at) === selectedDay);
      const ended = new Set(
        rowsInput
          .filter((e) => ["done", "cancel"].includes(e.kind))
          .map((e) => e.job),
      );
      const pending = rowsInput.filter(
        (e) => e.kind === "start" && !ended.has(e.job),
      );
      const of = (k) => today.filter((e) => e.kind === k);
      const done = of("done"),
        messages = today
          .filter((e) => e.msg)
          .reduce((a, e) => a + (e.reply ? 2 : 1), 0);
      const events = of("order").concat(
        of("virtual").map((o) => ({
          actor: o.id,
          title: o.product,
          customer: "Mô phỏng",
          state: o.status,
          quantity: o.quantity,
          at: o.createdAt,
          placed: true,
          finished: !!o.finishedAt,
          finishedAt: o.finishedAt,
        })),
      );
      const orders = new Set(events.map((e) => e.actor)).size;
      const totals = [
        ["Việc hoàn thành", done.length],
        ["Việc còn mở", pending.length],
        ["Bước AI", of("work").length],
        ["Skill đã chạy", of("skill").length],
        ["Đơn có hoạt động", orders],
        ["Tin nhắn", messages],
      ];
      const distinct = (key) =>
        Array.from(
          new Map(
            events
              .filter((e) => e[key])
              .map((e) => [
                e.actor,
                key === "finished" && e.finishedAt
                  ? { ...e, at: e.finishedAt }
                  : e,
              ]),
          ).values(),
        ).sort((a, b) => a.at.localeCompare(b.at));
      const placed = distinct("placed"),
        finished = distinct("finished");
      totals.push(
        ["Đơn mới", placed.length],
        ["Đơn hoàn thành", finished.length],
        ["Sản phẩm hoàn thành", finished.reduce((n, e) => n + e.quantity, 0)],
      );
      return { today, pending, totals, done, placed, finished };
    }
    function draw() {
      if (!loaded) return;
      const box = $("tc-content");
      if (currentPage === "talk") {
        const id = $("tc-person").value;
        box.innerHTML =
          rows
            .filter(
              (e) =>
                day(e.at) === selected &&
                e.msg &&
                (!id || e.from === id || e.to === id),
            )
            .reverse()
            .map(bubble)
            .join("") ||
          "<p>Chưa có tin nhắn phù hợp. Thử gửi “Bạn đang làm gì?” hoặc giao một nhiệm vụ.</p>";
        return;
      }
      const { today, pending, totals, done, placed, finished } = summary();
      const orderBlock = (label, items) =>
        '<section class="card tc-block"><h2>' +
        label +
        " · " +
        items.length +
        " đơn · " +
        items.reduce((n, e) => n + e.quantity, 0) +
        " sản phẩm</h2>" +
        (items
          .map(
            (e) =>
              '<div class="tc-event"><div><strong>' +
              esc(e.actor) +
              "</strong><br><small>" +
              time(e.at) +
              "</small></div><div>" +
              esc(e.title) +
              " × " +
              e.quantity +
              "<br><small>" +
              esc(e.customer) +
              "</small></div><span>" +
              esc(e.state) +
              "</span></div>",
          )
          .join("") || "<p>Không có đơn trong ngày.</p>") +
        "</section>";
      const block = (title, list) =>
        '<section class="card tc-block"><h2>' +
        title +
        " · " +
        list.length +
        "</h2>" +
        (list
          .map(
            (e) =>
              '<div class="tc-event"><small>' +
              date(e.at) +
              " · " +
              time(e.at) +
              "</small><div><strong>" +
              esc(e.actor) +
              "</strong><div>" +
              esc(e.title) +
              "</div></div><span>" +
              esc(e.result) +
              "</span></div>",
          )
          .join("") || "<p>Không có hoạt động.</p>") +
        "</section>";
      box.innerHTML =
        '<section class="card tc-block"><h2>' +
        (selected === day() ? "Tạm tính" : "Tổng kết") +
        " ngày " +
        date(selected) +
        "</h2><p>" +
        new Set(done.map((e) => e.from)).size +
        " nhân viên hoàn thành " +
        done.length +
        " nhiệm vụ. Đã giao " +
        today.filter((e) => e.kind === "start").length +
        " việc mới và hủy " +
        today.filter((e) => e.kind === "cancel").length +
        " việc. " +
        (pending.length
          ? "Cần tiếp tục theo dõi " + pending.length + " việc còn mở."
          : "Không có việc tồn trong nhật ký.") +
        '</p><div class="tc-kpis">' +
        totals
          .map(([k, v]) => "<div><strong>" + v + "</strong>" + k + "</div>")
          .join("") +
        "</div></section>" +
        outputPanel(placed, finished) +
        orderBlock(
          "Đơn mới cần xử lý",
          placed.filter((e) => !["Hoàn thành", "Đã từ chối"].includes(e.state)),
        ) +
        orderBlock("Đơn hoàn thành", finished) +
        orderBlock("Đơn đặt trong ngày", placed) +
        block("Nhân viên đã hoàn thành", done) +
        block(
          "Việc cần tiếp tục",
          pending.map((e) => ({ ...e, result: "Còn mở" })),
        ) +
        block(
          "Lịch sử cập nhật đơn khách",
          today.filter((e) => e.kind === "order"),
        ) +
        block(
          "Hoạt động mô phỏng và quyết định",
          today.filter(
            (e) => !["order", "virtual", "done", "chat"].includes(e.kind),
          ),
        ) +
        '<section class="card tc-block"><details><summary>Chi tiết trao đổi nhân viên</summary>' +
        today
          .filter((e) => e.msg)
          .map(bubble)
          .join("") +
        "</details></section>";
    }
    function action(a, id) {
      if (a === "meet-ui") {
        $("meet-ui").hidden = !$("meet-ui").hidden;
      } else if (a === "meet-go") invite();
      else if (a === "meet-see") {
        $("meet-ui").hidden = true;
        scene?.focusArea("meeting");
      } else if (a === "tc-open") {
        closeModal();
        if (currentPage !== "home") navigate("home");
        const f = $("nv-form");
        f.dataset.pick = "first";
        editSpeaker(id);
        $("scene-card").scrollIntoView({ block: "center" });
      } else if (a === "nv-toggle") {
        if ($("nv-form").hidden) editSpeaker();
        else $("nv-form").hidden = true;
      } else if (a === "nv-auto") toggleVoice(!muted);
      else if (a === "nv-swap") {
        const x = $("nv-a"),
          y = $("nv-b");
        [x.value, y.value] = [y.value, x.value];
      } else if (a === "tc-digest") {
        selected = yesterday();
        navigate("daily");
      } else if (a === "tc-now") choose(day());
      else if (a === "tc-prev") choose(yesterday());
      else if (a === "tc-refresh") load();
      else if (a === "tc-export") {
        if (!loaded) return toast("Chờ nhật ký tải xong.", "error");
        const { today, pending, totals, placed, finished } = summary();
        exportCSV("NOVA_Tong_ket_" + selected + ".csv", [
          ["NOVA FACTORY", selected, "UTC+7"],
          ...totals,
          [],
          ...outputRows(placed, finished),
          [],
          [
            "Nhóm",
            "Giờ",
            "Mã đơn",
            "Sản phẩm",
            "Số lượng",
            "Khách hàng",
            "Trạng thái",
          ],
          ...[
            ...placed.map((e) => ["Đơn mới", e]),
            ...finished.map((e) => ["Hoàn thành", e]),
          ].map(([k, e]) => [
            k,
            time(e.at),
            e.actor,
            e.title,
            e.quantity,
            e.customer,
            e.state,
          ]),
          [],
          ["Còn mở", "Người phụ trách", "Nhiệm vụ"],
          ...pending.map((e) => [date(e.at), e.actor, e.title]),
          [],
          [
            "Giờ",
            "Loại",
            "Phụ trách",
            "Nội dung",
            "Kết quả",
            "Người gửi",
            "Người nhận",
            "Tin nhắn",
            "Phản hồi",
          ],
          ...today.map((e) => [
            time(e.at),
            labels[e.kind] || "Đơn mô phỏng",
            e.actor,
            e.title,
            e.result,
            person(e.from)?.name,
            person(e.to)?.name,
            e.msg,
            e.reply,
          ]),
        ]);
      } else return false;
      return true;
    }
    async function digest() {
      const d = yesterday();
      try {
        if (!(await flush())) return;
        const data = await portalCall("day", { day: d });
        if (day() !== latest) return;
        const { totals } = summary(data, d);
        const host = $("tc-digest");
        if (!host) return;
        host.hidden = false;
        host.innerHTML =
          '<div class="tc-tools"><div style="flex:1;min-width:205px"><strong>Tổng kết hôm qua · ' +
          date(d) +
          '</strong><div style="font-size:14px;margin-top:5px">' +
          totals.map(([k, v]) => k + " " + v).join(" · ") +
          "</div></div>" +
          button("Xem chi tiết", "tc-digest", "btn-soft") +
          "</div>";
      } catch {}
    }
    async function refreshOrders() {
      if (!loaded || selected !== day() || currentPage !== "daily") return;
      const token = seq;
      try {
        const data = await portalCall("day", { day: selected });
        if (
          token === seq &&
          loaded &&
          currentPage === "daily" &&
          JSON.stringify(rows) !== JSON.stringify(data)
        ) {
          rows = data;
          draw();
        }
      } catch {
        if (token === seq && $("tc-state"))
          $("tc-state").textContent =
            "Chưa đồng bộ được. Bấm Làm mới để thử lại.";
      }
    }
    function rollover() {
      if (latest !== day()) {
        const prev = latest;
        latest = day();
        if ($("tc-day")) $("tc-day").max = latest;
        if (currentPage === "talk" && selected === prev) choose(latest);
        else if (!["daily", "talk"].includes(currentPage)) selected = latest;
        else if (currentPage === "daily") {
          $("tc-day").max = latest;
          load();
        }
        digest();
        toast(
          "Đã sang ngày mới. Xem tổng kết ngày " +
            date(prev) +
            " trong mục Tổng kết ngày.",
        );
      }
      if (queue.length) flush();
    }
    setInterval(rollover, 30000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) rollover();
    });
    return {
      refreshOrders,
      digest,
      render,
      job,
      activity,
      action,
      toolbar,
      meetingPanel,
      meeting,
      ambient,
      editSpeaker,
      init: () => {
        toggleVoice(muted);
        for (const e of pendingVisits.splice(0))
          if (S.staffJobs.some((j) => j.id === e.job && j.status === "active"))
            scene.speak(e);
      },
      flush,
      summary,
    };
  })();

  function renderSidebar() {
    let html =
      '<a class="brand" href="#home" aria-label="NOVA FACTORY trang chủ"><span class="brand-mark"><svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 24V8l7 5v11M13 13l7-5v16M20 8l6 5v11" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span><span class="brand-name">NOVA FACTORY</span><span class="brand-caption" style="display:block">QUẢN TRỊ NHÀ MÁY</span></span></a><nav aria-label="Các chức năng nhà máy">';
    nav.forEach((n, i) => {
      if (n.group)
        html +=
          (i ? "</div>" : "") +
          '<p class="nav-caption">' +
          n.group +
          '</p><div class="nav-group">';
      html +=
        '<button class="nav-item ' +
        (currentPage === n.id ? "active" : "") +
        '" data-action="navigate" data-page="' +
        n.id +
        '" ' +
        (currentPage === n.id ? 'aria-current="page"' : "") +
        ">" +
        icon(n.icon) +
        "<span>" +
        n.label +
        "</span>" +
        (n.id === "inbox"
          ? '<span id="inbox-count" class="nav-count" hidden></span>'
          : n.id === "agents"
            ? '<span class="nav-count">' + D.agents.length + "</span>"
            : "") +
        "</button>";
    });
    html +=
      '</div></nav><div class="sidebar-bottom"><div class="side-system"><div class="side-system-top">' +
      icon("network", "sm") +
      "<span>" +
      D.departments.length +
      " phòng ban · " +
      D.staff.length +
      ' nhân viên</span></div><p>Không gian mô phỏng phối hợp giữa con người và AI.</p><button data-action="about">Tìm hiểu mô hình</button></div><p class="side-bottom-line">NOVA FACTORY · v12.0</p></div>';
    $("sidebar").innerHTML = html.replace(
      "</nav>",
      '</nav><div class="shop-access">' +
        button("Trang đặt hàng", "to-shop", "", "", "cube") +
        sessionButton() +
        "</div>",
    );
    updateInboxCount();
  }
  const sendV27 = createZaloPanel({
    D,
    $,
    Team,
    showModal,
    toast,
    getState: () => S,
  });
  function renderTopbar() {
    const count =
      metrics().low +
      S.equipment.filter((e) => e.health < 80).length +
      (S.workflow?.status === "waiting" ? 1 : 0);
    $("topbar").innerHTML =
      '<div class="topbar-left"><button class="icon-button menu-button" data-action="menu" aria-label="Mở điều hướng">' +
      icon("menu") +
      '</button><div class="breadcrumb"><span>Không gian làm việc</span>' +
      icon("chevron", "sm") +
      "<strong>" +
      esc(nav.find((n) => n.id === currentPage)?.label || "Nhà máy số") +
      '</strong></div></div><div class="topbar-actions"><button type="button" class="btn z27-open" data-action="zalo27" aria-label="Gửi về Zalo Bot"><span>Gửi về Zalo Bot</span></button><button class="global-search" data-action="search">' +
      icon("search", "sm") +
      '<span>Tìm kiếm trong nhà máy</span><kbd>Ctrl K</kbd></button><button class="icon-button" data-action="notifications" aria-label="Thông báo và cảnh báo">' +
      icon("bell") +
      '<span class="notification-count">' +
      count +
      '</span></button><span class="topbar-divider"></span><div class="user-chip"><div><div class="avatar-name">Quản trị viên</div><div class="avatar-role">' +
      esc(D.governance.roles[S.role]?.name || "Quản trị hệ thống") +
      '</div></div><button class="avatar" style="border:0" data-action="navigate" data-page="governance" aria-label="Quản lý vai trò mô phỏng">QT</button></div></div>';
  }
  function pageActions() {
    if (currentPage === "talk")
      return button(
        "Tổng kết ngày",
        "navigate",
        "btn-primary",
        'data-page="daily"',
        "chart",
      );
    if (currentPage === "daily")
      return (
        button("Trò chuyện", "navigate", "", 'data-page="talk"', "send") +
        button("Gửi về Zalo Bot", "zalo27", "btn-primary", "", "send") +
        button("Tải CSV", "tc-export", "btn-primary", "", "download")
      );
    if (currentPage === "inbox") return inboxActions();
    if (currentPage === "people")
      return (
        button("Xuất danh sách", "export-people", "", "", "download") +
        button(
          "Xem phòng ban",
          "navigate",
          "btn-primary",
          'data-page="departments"',
          "network",
        )
      );
    if (currentPage === "departments")
      return (
        button(
          "Xem nhân viên",
          "navigate",
          "",
          'data-page="people"',
          "people",
        ) +
        button(
          "Khám phá nhà máy",
          "navigate",
          "btn-primary",
          'data-page="home"',
          "cube",
        )
      );
    if (currentPage === "orders" || currentPage === "home")
      return (
        button("Xuất báo cáo", "export-report", "", "", "download") +
        button("Tạo đơn hàng", "new-order", "btn-primary", "", "plus")
      );
    if (currentPage === "inventory")
      return (
        button("Xuất tồn kho", "export-inventory", "", "", "download") +
        button("Nhập vật tư", "stock-modal", "btn-primary", "", "plus")
      );
    if (currentPage === "reports")
      return (
        button("In báo cáo", "print", "", "", "print") +
        button(
          "Tải báo cáo CSV",
          "export-report",
          "btn-primary",
          "",
          "download",
        )
      );
    if (currentPage === "equipment")
      return button(
        "Mô phỏng sự cố",
        "simulate-incident",
        "btn-primary",
        "",
        "bolt",
      );
    if (currentPage === "governance")
      return (
        button("Sao lưu dữ liệu", "export-data", "", "", "download") +
        button("Đặt lại bản demo", "reset-dialog", "", "", "rotate")
      );
    return button(
      "Về nhà máy số",
      "navigate",
      "",
      'data-page="home"',
      "factory",
    );
  }
  function renderPage() {
    if (scene) {
      scene.destroy();
      scene = null;
    }
    const info = pageInfo[currentPage] || pageInfo.home;
    $("main-content").innerHTML =
      '<section class="page-intro"><div><p class="eyebrow">' +
      info[0] +
      "</p><h1>" +
      info[1] +
      '</h1><p class="subtitle">' +
      info[2] +
      '</p></div><div class="page-actions">' +
      pageActions() +
      '</div></section><div id="page-body"></div>';
    if (["home", "inbox"].includes(currentPage)) {
      $("page-body").insertAdjacentHTML(
        "beforebegin",
        '<section class="card" style="margin-bottom:16px" id="tc-digest" hidden></section>',
      );
      Team.digest();
    }
    renderSidebar();
    renderTopbar();
    (
      ({
        daily: Team.render,
        talk: Team.render,
        inbox: renderInbox,
        home: renderHome,
        departments: ORG.renderDepartments,
        orders: renderOrders,
        inventory: renderInventory,
        equipment: renderEquipment,
        people: renderPeople,
        agents: renderAgents,
        architecture: renderArchitecture,
        governance: renderGovernance,
        reports: renderReports,
      })[currentPage] || renderHome
    )();
    renderAssistant();
  }
  function navigate(page) {
    if (!pageInfo[page]) page = "home";
    currentPage = page;
    query = "";
    filter = "";
    history.replaceState(null, "", "#" + page);
    $("sidebar").classList.remove("open");
    $("sidebar-backdrop").classList.remove("visible");
    renderPage();
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function homeMetrics() {
    const m = metrics();
    return (
      metric(
        "Hiệu suất tổng thể · OEE",
        number(m.oee * 100, 1),
        "%",
        '<span class="positive">A × P × Q</span><span>Hiệu suất tổng thể</span>',
        "chart",
      ) +
      metric(
        "Sản phẩm đạt chuẩn",
        number(m.good),
        "SP",
        '<span class="positive">' +
          number(m.q * 100, 1) +
          "%</span><span>Tỷ lệ chất lượng</span>",
        "package",
        "blue",
      ) +
      metric(
        "Phòng ban",
        D.departments.length,
        "bộ phận",
        '<span class="positive">' +
          D.staff.length +
          " nhân viên</span><span>Có hồ sơ & vị trí</span>",
        "people",
      ) +
      metric(
        "Công suất vận hành",
        number(S.running ? S.stats.powerKw : 2, 1),
        "kW",
        "<span>" +
          number(S.stats.energyKwh, 2) +
          " kWh · Phiên mô phỏng</span>",
        "bolt",
        "amber",
      )
    );
  }
  function plantCaption(id) {
    const f = window.NovaFactoryScene.park.find((v) => v.id === id);
    camera = id === "park" ? "park" : id === "nova" ? "iso" : f ? "plant" : id;
    if ($("park-caption"))
      $("park-caption").textContent =
        f?.name ||
        (camera === "offices"
          ? "NOVA · VĂN PHÒNG"
          : camera === "delivery"
            ? "HÀNH TRÌNH GIAO HÀNG"
            : camera === "warehouse"
              ? "KHO · 54 VỊ TRÍ PALLET"
              : camera === "lines"
                ? "SẢN XUẤT · 6 DÂY CHUYỀN"
                : camera === "fork"
                  ? "6 XE NÂNG XUẤT KHO"
                  : camera === "gate"
                    ? "6 BẾN GIAO NHẬN"
                    : camera === "park"
                      ? "KHU CÔNG NGHIỆP"
                      : "NOVA FACTORY");
    document
      .querySelectorAll("[data-action=view]")
      .forEach((el) =>
        el.classList.toggle("active", el.dataset.view === camera),
      );
    if ($("office-panel")) $("office-panel").hidden = camera !== "offices";
    if ($("lines-panel"))
      $("lines-panel").hidden = !["lines", "warehouse"].includes(camera);
    document
      .querySelectorAll("[data-action=line-eye]")
      .forEach((el) => el.setAttribute("aria-pressed", "false"));
    if ($("delivery-track")) $("delivery-track").hidden = camera !== "delivery";
    if ($("bay-panel"))
      $("bay-panel").hidden = !["gate", "fork", "delivery"].includes(camera);
    if ($("dock-info"))
      $("dock-info").hidden = ![
        "gate",
        "fork",
        "lines",
        "warehouse",
        "delivery",
      ].includes(camera);
    if (camera === "plant") camera = "park";
  }
  document.addEventListener("change", (e) => {
    if (e.target.id === "office-select")
      scene?.openOffice(e.target.value, scene?.officeAngle);
  });
  function renderHome() {
    $("page-body").innerHTML =
      '<section class="metrics" id="home-metrics" aria-label="Chỉ số nhà máy">' +
      homeMetrics() +
      '</section><section class="hero-grid"><article class="card scene-card" id="scene-card"><div class="card-header"><div><div class="card-title-row"><h2>Khu công nghiệp NOVA</h2><span class="badge badge-neutral">9 nhà máy</span></div><p class="card-subtitle">Chọn Văn phòng để tham quan các phòng ban hoặc chọn một khu vực trong mô hình.</p></div><div class="view-switch" aria-label="Góc nhìn mô hình">' +
      [
        ["park", "Toàn khu"],
        ["iso", "NOVA"],
        ["offices", "Văn phòng"],
        ["lines", "6 dây chuyền"],
        ["warehouse", "6 xe nhập"],
        ["fork", "6 xe xuất"],
        ["gate", "6 bến xe"],
        ["delivery", "Theo xe giao hàng"],
        ["top", "Trên cao"],
        ["front", "Chính diện"],
      ]
        .map(
          ([v, l]) =>
            '<button data-action="view" data-view="' +
            v +
            '" class="' +
            (camera === v ? "active" : "") +
            '">' +
            l +
            "</button>",
        )
        .join("") +
      '</div></div><div class="campus-toolbar"><span class="department-map-stats">' +
      icon("people", "sm") +
      D.staff.length +
      " nhân viên tại " +
      D.departments.length +
      " phòng ban</span><div>" +
      button("Quy trình 3D", "route", "btn-small btn-primary", "", "package") +
      button(
        "Thành phẩm 3D",
        "part-view",
        "btn-small btn-soft",
        "",
        "package",
      ) +
      button(
        allStaffShifts ? "Tất cả ca (demo)" : "Theo ca A/B",
        "staff-shifts",
        "btn-small btn-soft",
        'aria-pressed="' + allStaffShifts + '"',
        "people",
      ) +
      button(
        "Phòng ban",
        "navigate",
        "btn-small",
        'data-page="departments"',
        "network",
      ) +
      button(
        "Nhân viên",
        "navigate",
        "btn-small",
        'data-page="people"',
        "people",
      ) +
      '</div></div><div class="lens-bar"><select id="staff-lens" aria-label="Theo dõi nhân viên"><option value="">Toàn cảnh nhà máy</option>' +
      D.staff
        .map(
          (p) =>
            '<option value="' +
            esc(p.id) +
            '">' +
            esc(p.name + " · " + p.role) +
            "</option>",
        )
        .join("") +
      "</select>" +
      button("Cận cảnh", "lens-cycle", "btn-small btn-primary", "", "eye") +
      button("Về NOVA", "reset-view", "btn-small", "", "rotate") +
      '<button class="btn btn-small btn-soft" data-action="meet-ui">Phòng họp</button><button class="btn btn-small btn-primary" data-action="nv-toggle">Trò chuyện 3D</button><button class="btn btn-small" data-action="nv-auto" id="nv-auto">Tắt lời thoại</button></div>' +
      Team.meetingPanel() +
      Team.toolbar() +
      '<div id="office-panel" hidden><div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap;padding:9px 12px;background:#e9f2ef;margin:0 12px 8px;border-radius:10px"><select id="office-select" aria-label="Chọn văn phòng" style="min-height:36px;font:inherit;max-width:100%;flex:1;border:1px solid #bdd2ca;border-radius:8px;padding:0 8px"><option value="executive">Ban giám đốc</option><option value="sales">Kinh doanh & CSKH</option><option value="design">Nghiên cứu & thiết kế</option><option value="office">Điều hành sản xuất</option><option value="hr">Nhân sự & đào tạo</option><option value="finance">Tài chính & kế toán</option><option value="procurement">Mua hàng</option><option value="it">CNTT & dữ liệu</option><option value="hse">An toàn & môi trường</option><option value="administration">Hành chính & an ninh</option><option value="meeting">Phòng họp giao ban</option></select><button class="btn btn-small" data-action="office-angle" data-id="wide">Toàn phòng</button><button class="btn btn-small" data-action="office-angle" data-id="desk">Cận cảnh</button><button class="btn btn-small" data-action="office-angle" data-id="plan">Mặt bằng</button></div></div><div id="lines-panel" hidden style="margin:0 12px 10px"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px">' +
      NovaOrders.products
        .map(
          (v, i) =>
            '<button data-action="line-eye" data-id="' +
            i +
            '" style="border-left:4px solid ' +
            ["#087e80", "#3660ce", "#be6318", "#8752bd", "#b23b65", "#387641"][
              i
            ] +
            '"><b>0' +
            (i + 1) +
            " · " +
            v.sku +
            "</b><span>" +
            v.name +
            '</span><small id="line-info-' +
            i +
            '">Kho ' +
            v.sku +
            '</small><progress style="display:block;width:100%;height:6px;margin-top:5px;accent-color:#16846a" id="rack-meter-' +
            i +
            '" max="9" value="0"></progress></button>',
        )
        .join("") +
      '</div><small>Mỗi xe nhập phụ trách một mã. Chọn mã để xem gần. Mỗi kho có 3 tầng, mỗi tầng 3 vị trí pallet.</small></div><div id="bay-panel" hidden style="margin:0 12px 10px"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(148px,1fr));gap:5px">' +
      NovaOrders.products
        .map(
          (p, i) =>
            '<button class="btn btn-small" style="display:block;text-align:left;border-left:4px solid ' +
            ["#087e80", "#3660ce", "#be6318", "#8752bd", "#b23b65", "#387641"][
              i
            ] +
            '" data-action="bay-eye" data-id="' +
            i +
            '">Bến 0' +
            (i + 1) +
            " · " +
            p.sku +
            '<small id="bay-' +
            i +
            '" style="display:block;font-weight:400"></small></button>',
        )
        .join("") +
      '</div></div><div id="dock-info" hidden><strong id="delivery-track" hidden style="width:100%;color:#075e57"></strong><span>Tốc độ mô phỏng</span><button class="btn btn-small" data-action="staff-job-speed" data-speed="1">1×</button><button class="btn btn-small" data-action="staff-job-speed" data-speed="3">3×</button><span id="dock-state" role="status"></span><button class="btn btn-small btn-soft" data-action="dock-hold" aria-pressed="false">Giữ cổng mở</button><button class="btn btn-small" data-action="dock-log">Nhật ký xe</button><strong id="fork-state" style="width:100%"></strong><small>Kho khách và tuyến giao hàng là mô phỏng. Không cập nhật đơn hàng thực tế.</small></div><div class="scene-wrap"><div class="scene-stage" id="factory-scene"><div class="scene-loading">Đang dựng không gian nhà máy…</div></div><div class="scene-tag"><strong id="park-caption">KHU CÔNG NGHIỆP</strong><small id="scene-running-state"><span class="status-dot"></span>' +
      (S.running ? "Đang vận hành mô phỏng" : "Đã tạm dừng") +
      '</small></div><div class="scene-controls"><button class="icon-button" data-action="toggle-run" aria-label="' +
      (S.running ? "Tạm dừng mô phỏng" : "Tiếp tục mô phỏng") +
      '" title="Tạm dừng / tiếp tục">' +
      icon(S.running ? "pause" : "play") +
      '</button><button class="icon-button" data-action="reset-view" aria-label="Đặt lại góc nhìn" title="Đặt lại góc nhìn">' +
      icon("rotate") +
      '</button><button class="icon-button" data-action="fullscreen" aria-label="Mở rộng mô hình" title="Mở rộng">' +
      icon("expand") +
      '</button></div><div class="scene-bottom"><span class="scene-note" id="staff-live-count">Đang mô phỏng chuyển động nhân viên…</span><div class="layer-switch" aria-label="Lớp mô hình">' +
      [
        ["all", "Tất cả"],
        ["staff", "Nhân viên"],
        ["agents", "AI Agent"],
        ["logistics", "Logistics"],
        ["energy", "Năng lượng"],
      ]
        .map(
          ([v, l]) =>
            '<button data-action="layer" data-layer="' +
            v +
            '" class="' +
            (layer === v ? "active" : "") +
            '">' +
            l +
            "</button>",
        )
        .join("") +
      '</div></div></div><div class="scene-footer"><div class="scene-legends"><span class="legend-item"><i class="legend-square" style="background:#72b697"></i>Sản xuất</span><span class="legend-item"><i class="legend-square" style="background:#e2b867"></i>Kho vận</span><span class="legend-item"><i class="legend-square" style="background:#66a5b7"></i>AI Agent</span></div><button class="btn btn-plain" data-action="areas" style="font-size:.69rem">Xem ' +
      D.areas.length +
      ' khu vực</button><span class="scene-quality" id="scene-mode">Mô phỏng</span></div><div id="staff-task-live" hidden style="padding:10px 19px;border-top:1px solid #e0eae6;color:#176e65;font-size:.8rem;font-weight:600"></div></article><article class="card orchestrator" id="orchestrator">' +
      orchestratorHTML() +
      "</article></section>" +
      staffJobsPanel() +
      ORG.homeHTML() +
      '<section class="lower-grid"><article class="card"><div class="card-header"><div><h2>Nhật ký phối hợp</h2><p class="card-subtitle">Mỗi quyết định đều có dấu vết</p></div>' +
      button("Xem tất cả", "navigate", "btn-plain", 'data-page="governance"') +
      '</div><div class="card-body" id="home-activity">' +
      activityHTML(4) +
      '</div></article><article class="card"><div class="card-header"><div><h2>Nhịp sản xuất</h2><p class="card-subtitle">Phân bổ sản lượng minh họa trong ca</p></div><span class="badge badge-neutral">CA A</span></div><div class="card-body" id="home-chart">' +
      productionChart() +
      '</div></article></section><div class="section-heading"><h2>Các Agent chuyên trách</h2><span>' +
      D.agents.length +
      ' Agent chuyên trách</span></div><section class="agent-strip" id="home-agents">' +
      agentStrip() +
      "</section>";
    refreshStaffJobs();
    requestAnimationFrame(() => {
      if (!$("factory-scene")) return;
      try {
        scene = new window.NovaFactoryScene($("factory-scene"), {
          lineJobs: () => inbox.filter((o) => o.status === "Đang sản xuất"),
          allShifts: allStaffShifts,
          onPlant: plantCaption,
          onMeeting: Team.meeting,
          onConversation: Team.ambient,
          onSelect: showSelection,
          onTaskDone: staffJobDone,
          onReady: (result) => {
            sceneMode = result.mode;
            $("factory-scene")?.querySelector(".scene-loading")?.remove();
            const el = $("scene-mode");
            if (el)
              el.textContent =
                result.mode === "3d" ? "Mô hình 3D" : "Phối cảnh tương tác";
          },
        });
        scene.setView(camera);
        plantCaption(camera);
        scene.setRunning(S.running);
        scene.setSpeed(S.speed);
        scene.setLayer(layer);
        updateScene();
        Team.init();
      } catch (error) {
        $("factory-scene").innerHTML =
          '<div class="scene-loading">Mô hình chưa sẵn sàng. Các trang nghiệp vụ vẫn hoạt động.</div>';
        console.error("NOVA scene:", error.message);
      }
    });
  }
  function staffJobsPanel() {
    return (
      '<article class="card task-board"><div class="card-header"><div><h2>Điều phối công việc nhân viên</h2><p class="card-subtitle">Giao việc theo vị trí phụ trách và theo dõi chuyển động trên mô hình.</p></div>' +
      button("Giao nhiệm vụ", "staff-job-form", "btn-primary", "", "plus") +
      '</div><div class="card-body"><div id="staff-job-summary"></div><div id="staff-job-rows">' +
      staffJobRows() +
      "</div></div></article>"
    );
  }
  function jobPhase(j) {
    if (j.status === "done") return "Hoàn thành";
    if (j.status === "cancelled") return "Đã hủy";
    const p = D.staff.find((p) => p.id === j.personId);
    if (!allStaffShifts && p?.status === "Chờ vào ca") return "Chờ vào ca";
    if (!S.running) return "Tạm dừng vận hành";
    if (
      p?.departmentId === "maintenance" &&
      S.equipment.some((e) => e.health < 45)
    )
      return "Ưu tiên xử lý sự cố";
    return j.phase || "Chờ di chuyển";
  }
  function staffJobRows() {
    const jobs = S.staffJobs
      .slice()
      .sort((a, b) => (b.status === "active") - (a.status === "active"));
    if (!jobs.length)
      return (
        '<div class="task-empty"><span class="task-empty-icon">' +
        icon("orders") +
        "</span><div><strong>Chưa có nhiệm vụ được giao</strong><p>Chọn nhân viên và giao công việc đúng phòng ban để bắt đầu mô phỏng.</p></div></div>"
      );
    return (
      '<div class="table-scroll"><table><thead><tr><th>NHÂN VIÊN / PHÒNG BAN</th><th>NHIỆM VỤ</th><th>TIẾN ĐỘ</th><th>TRẠNG THÁI</th><th>THAO TÁC</th></tr></thead><tbody>' +
      jobs
        .map((j) => {
          const p = D.staff.find((p) => p.id === j.personId);
          if (!p) return "";
          const percent =
            j.status === "done"
              ? 100
              : Math.min(
                  99,
                  Math.round(
                    (100 * (j.elapsed || 0)) / (j.total || j.duration + 10),
                  ),
                );
          return (
            '<tr><td><div class="people-name">' +
            ORG.avatar(p) +
            "<div><strong>" +
            esc(p.name) +
            '</strong><div class="cell-sub">' +
            esc(p.department) +
            "</div></div></div></td><td>" +
            esc(j.title) +
            '</td><td><div class="task-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' +
            percent +
            '"><i style="width:' +
            percent +
            '%"></i></div><small>' +
            percent +
            "%</small></td><td>" +
            badge(jobPhase(j)) +
            '</td><td><div class="quick-tools">' +
            button(
              "Theo dõi",
              "focus-staff",
              "btn-small",
              'data-id="' + p.id + '"',
              "eye",
            ) +
            (j.status === "active"
              ? button(
                  "Hủy",
                  "staff-job-cancel",
                  "btn-small",
                  'data-id="' + esc(j.id) + '"',
                )
              : "") +
            "</div></td></tr>"
          );
        })
        .join("") +
      "</tbody></table></div>"
    );
  }
  function refreshStaffJobs() {
    const summary = $("staff-job-summary"),
      rows = $("staff-job-rows");
    if (!summary || !rows) return;
    const active = S.staffJobs.filter((j) => j.status === "active").length,
      done = S.staffJobs.filter((j) => j.status === "done").length;
    const html =
      '<div class="task-summary"><div><span>Đang giao</span><strong>' +
      active +
      "</strong></div><div><span>Hoàn thành</span><strong>" +
      done +
      '</strong></div><div><span>Tốc độ mô phỏng</span><div class="task-speed">' +
      [1, 2, 4]
        .map((n) =>
          button(
            n + "×",
            "staff-job-speed",
            "btn-small " + (S.speed === n ? "btn-primary" : "btn-soft"),
            'data-speed="' + n + '" aria-pressed="' + (S.speed === n) + '"',
          ),
        )
        .join("") +
      '</div></div></div><div class="task-note"><span>Tiến độ chạy ở trang Nhà máy số khi nhà máy đang vận hành.</span>' +
      button("Xóa việc đã kết thúc", "staff-job-clear", "btn-small") +
      "</div>";
    if (summary.innerHTML !== html && !summary.contains(document.activeElement))
      summary.innerHTML = html;
    if (!rows.contains(document.activeElement)) {
      const next = staffJobRows();
      if (rows.innerHTML !== next) rows.innerHTML = next;
    }
  }
  function showStaffJobForm(id) {
    if (!guard("write")) return;
    const available = D.staff.filter(
      (p) =>
        !S.staffJobs.some((j) => j.status === "active" && j.personId === p.id),
    );
    if (!available.length) {
      toast("Tất cả nhân viên đã có nhiệm vụ đang thực hiện.", "error");
      return;
    }
    if (id && !available.some((p) => p.id === id)) {
      toast("Nhân viên này đang có nhiệm vụ.", "error");
      return;
    }
    const p = available.find((p) => p.id === id) || available[0];
    showModal(
      "Giao nhiệm vụ nhân viên",
      '<form id="staff-job-form" class="task-form"><label for="staff-job-person">Nhân viên</label><select id="staff-job-person" name="person" required>' +
        available
          .map(
            (v) =>
              '<option value="' +
              v.id +
              '" ' +
              (p.id === v.id ? "selected" : "") +
              ">" +
              esc(v.name + " — " + v.department) +
              "</option>",
          )
          .join("") +
        '</select><div class="form-hint" id="staff-job-location">' +
        esc(
          p.department +
            " · " +
            (D.areas.find((a) => a.id === p.areaId)?.name || ""),
        ) +
        '</div><label for="staff-job-name">Công việc tại khu vực phụ trách</label><input name="title" id="staff-job-name" maxlength="140" required value="' +
        esc(p.task) +
        '"><label for="staff-job-duration">Thời gian thao tác (giây mô phỏng)</label><select name="duration" id="staff-job-duration"><option value="8">8 giây</option><option value="15" selected>15 giây</option><option value="30">30 giây</option><option value="60">60 giây</option></select><p class="form-hint">Nhân viên sẽ di chuyển trong khu làm việc, thực hiện nhiệm vụ và trở về. Thời gian di chuyển được cộng riêng.</p><button type="submit" class="btn btn-primary">' +
        icon("play", "sm") +
        " Giao việc & theo dõi</button></form>",
    );
  }
  function createStaffJob(form) {
    if (!guard("write")) return;
    const f = new FormData(form),
      p = D.staff.find((p) => p.id === f.get("person")),
      title = String(f.get("title") || "").trim(),
      duration = Number(f.get("duration"));
    if (
      !p ||
      !title ||
      title.length > 140 ||
      ![8, 15, 30, 60].includes(duration) ||
      S.staffJobs.some((j) => j.status === "active" && j.personId === p.id)
    ) {
      toast("Thông tin nhiệm vụ chưa hợp lệ hoặc nhân viên đang bận.", "error");
      return;
    }
    const job = {
      id: "JOB-" + Date.now() + "-" + p.id,
      personId: p.id,
      title,
      duration,
      elapsed: 0,
      status: "active",
      phase: "Chờ di chuyển",
      createdAt: now(),
    };
    S.staffJobs.unshift(job);
    let ended = 0;
    S.staffJobs = S.staffJobs.filter(
      (j) => j.status === "active" || ++ended <= 50,
    );
    audit(
      D.governance.roles[S.role].name,
      "Giao nhiệm vụ: " + title,
      p.id,
      "Đã giao",
      { skip: true },
    );
    Team.job(job, "start");
    closeModal();
    layer = "staff";
    const focus = () => {
      updateScene();
      scene?.setLayer("staff");
      scene?.focusStaff(p.id);
      $("scene-card")?.scrollIntoView({ block: "start", behavior: "smooth" });
      refreshStaffJobs();
      document
        .querySelectorAll("[data-action=layer]")
        .forEach((b) =>
          b.classList.toggle("active", b.dataset.layer === "staff"),
        );
    };
    if (currentPage !== "home") {
      navigate("home");
      requestAnimationFrame(() => requestAnimationFrame(focus));
    } else focus();
    toast(
      "Đã giao việc cho " +
        p.name +
        (S.running ? "" : ". Tiếp tục vận hành để bắt đầu."),
    );
  }
  function cancelStaffJob(id) {
    if (!guard("write")) return;
    const j = S.staffJobs.find((j) => j.id === id && j.status === "active");
    if (!j) return;
    j.status = "cancelled";
    j.endedAt = now();
    audit(
      D.governance.roles[S.role].name,
      "Hủy nhiệm vụ: " + j.title,
      j.personId,
      "Đã hủy",
      { skip: true },
    );
    Team.job(j, "cancel");
    updateScene();
    refreshStaffJobs();
    const rows = $("staff-job-rows");
    if (rows) {
      rows.innerHTML = staffJobRows();
    }
    toast("Đã hủy nhiệm vụ.");
  }
  function staffJobDone(j) {
    audit(
      "NOVA Điều phối",
      "Hoàn thành nhiệm vụ: " + j.title,
      j.personId,
      "Hoàn thành",
      { skip: true },
    );
    Team.job(j, "done");
    if ($("home-activity")) $("home-activity").innerHTML = activityHTML(4);
    refreshStaffJobs();
  }
  function activeWorkflow() {
    return S.workflow &&
      ["running", "waiting", "paused"].includes(S.workflow.status)
      ? S.workflow
      : null;
  }
  function selectedWorkflow() {
    return (
      D.workflows.find(
        (w) => w.id === (activeWorkflow()?.type || S.selectedFlow),
      ) || D.workflows[0]
    );
  }
  function orchestratorHTML() {
    const wf = selectedWorkflow(),
      instance = S.workflow,
      isCurrent = instance?.type === wf.id,
      active = activeWorkflow();
    const flowStatus = active
      ? active.status === "waiting"
        ? "Chờ người phụ trách phê duyệt"
        : active.status === "paused"
          ? "Quy trình đang tạm dừng"
          : "Các Agent đang phối hợp"
      : isCurrent && instance?.status === "completed"
        ? "Quy trình đã hoàn thành"
        : isCurrent && instance?.status === "failed"
          ? "Cần xử lý cảnh báo"
          : "Sẵn sàng điều phối";
    return (
      '<div class="orch-title"><span class="orch-logo">' +
      icon("network") +
      '</span><div><h2>NOVA Orchestrator</h2><p>TRUNG TÂM ĐIỀU PHỐI AI</p></div></div><div class="orch-status"><span class="status-dot"></span>' +
      flowStatus +
      '</div><div class="orch-select"><label for="workflow-select">Quy trình liên phòng ban</label><select id="workflow-select" ' +
      (active ? "disabled" : "") +
      ">" +
      D.workflows
        .map(
          (w) =>
            '<option value="' +
            w.id +
            '" ' +
            (wf.id === w.id ? "selected" : "") +
            ">" +
            w.name +
            "</option>",
        )
        .join("") +
      '</select></div><div class="flow-mini">' +
      wf.steps
        .map((step, i) => {
          let state = "";
          if (isCurrent) {
            if (i < instance.step || instance.status === "completed")
              state = "done";
            else if (i === instance.step && active)
              state = instance.status === "waiting" ? "waiting" : "current";
          }
          return (
            '<div class="flow-mini-step ' +
            state +
            '"><span class="flow-step-icon">' +
            (state === "done" ? icon("check") : icon(agentIcon[step.agent])) +
            "</span><span>" +
            esc(step.title) +
            "</span></div>"
          );
        })
        .join("") +
      '</div><div class="orch-progress"><span style="width:' +
      ((isCurrent ? Math.min(instance.step, wf.steps.length) : 0) /
        wf.steps.length) *
        100 +
      '%"></span></div><div class="orch-action">' +
      (active?.status === "waiting"
        ? button("Phê duyệt & tiếp tục", "approve", "", "", "check") +
          button("Từ chối đề xuất", "reject", "btn-secondary")
        : active
          ? button(
              active.status === "paused"
                ? "Tiếp tục quy trình"
                : "Tạm dừng quy trình",
              "pause-workflow",
              "",
              "",
              active.status === "paused" ? "play" : "pause",
            ) + button("Dừng quy trình", "cancel-workflow", "btn-secondary")
          : button("Chạy điều phối", "run-workflow", "", "", "play")) +
      '</div><p class="orch-foot">' +
      (active
        ? esc(active.id) +
          " · " +
          (active.context.orderId ||
            active.context.equipmentId ||
            "Toàn nhà máy")
        : "Kịch bản mô phỏng · Có phê duyệt của con người") +
      "</p>"
    );
  }
  function activityHTML(limit) {
    return (
      S.audit
        .slice(0, limit)
        .map((item) => {
          const a = D.agents.find((a) => a.name === item.actor),
            ico = a ? agentIcon[a.id] : "check";
          return (
            '<div class="activity-item"><span class="activity-symbol">' +
            icon(ico) +
            '</span><div class="activity-content"><strong>' +
            esc(item.action) +
            "</strong><p>" +
            esc(item.actor) +
            " · " +
            esc(item.target) +
            '</p></div><time class="activity-time">' +
            time(item.at) +
            "</time></div>"
          );
        })
        .join("") || '<p class="empty-state">Chưa có hoạt động.</p>'
    );
  }
  function productionChart() {
    const m = metrics(),
      ratios = [0.07, 0.1, 0.13, 0.15, 0.12, 0.16, 0.14, 0.13],
      values = ratios.map((v) => Math.round(v * m.good));
    values[7] = m.good - values.slice(0, 7).reduce((a, b) => a + b, 0);
    const max = Math.max(...values, 1);
    return (
      '<div class="chart-caption"><div><div class="chart-total">' +
      number(m.good) +
      '<span>sản phẩm đạt</span></div><p>8 khoảng thời gian · dữ liệu minh họa</p></div><span class="badge badge-teal">' +
      number(m.q * 100, 1) +
      '% đạt chuẩn</span></div><div class="bar-chart" role="img" aria-label="Biểu đồ phân bổ ' +
      m.good +
      ' sản phẩm trong ca mô phỏng">' +
      values
        .map(
          (v) =>
            '<div class="bar-column" title="' +
            v +
            ' sản phẩm"><div style="height:' +
            Math.max(5, (v / max) * 100) +
            '%"></div></div>',
        )
        .join("") +
      '</div><div class="chart-labels">' +
      ["06h", "07h", "08h", "09h", "10h", "11h", "12h", "13h"]
        .map((t) => "<span>" + t + "</span>")
        .join("") +
      '</div><div class="chart-foot"><span>Đơn hoàn thành <strong>' +
      m.completedOrders +
      "/" +
      S.orders.length +
      "</strong></span><span>" +
      m.activeOrders +
      " đơn đang theo dõi</span></div>"
    );
  }
  function agentStrip() {
    const active = activeWorkflow(),
      a = active ? selectedWorkflow().steps[active.step]?.agent : null;
    return D.agents
      .map(
        (ag) =>
          '<button class="agent-tile ' +
          (a === ag.id ? "active" : "") +
          '" data-action="agent-detail" data-id="' +
          ag.id +
          '"><span class="agent-avatar" style="--agent-color:' +
          ag.color +
          ";--agent-bg:" +
          ag.color +
          '13">' +
          icon(agentIcon[ag.id]) +
          "</span><strong>" +
          ag.shortName +
          "</strong><small>" +
          (a === ag.id ? "Đang xử lý" : "Sẵn sàng") +
          "</small></button>",
      )
      .join("");
  }
  function tableToolbar(placeholder, options, action = "") {
    return (
      '<div class="table-toolbar"><div class="table-search">' +
      icon("search") +
      '<label for="table-query" class="visually-hidden">Tìm kiếm</label><input id="table-query" placeholder="' +
      placeholder +
      '" value="' +
      esc(query) +
      '"></div><div class="table-filters">' +
      (options
        ? '<label class="visually-hidden" for="table-filter">Lọc dữ liệu</label><select id="table-filter">' +
          options
            .map(
              ([v, l]) =>
                '<option value="' +
                esc(v) +
                '" ' +
                (filter === v ? "selected" : "") +
                ">" +
                esc(l) +
                "</option>",
            )
            .join("") +
          "</select>"
        : "") +
      action +
      "</div></div>"
    );
  }
  function orderRows() {
    return (
      S.orders
        .filter(
          (o) =>
            (!filter || o.status === filter) &&
            normalize(o.id + " " + o.customer + " " + o.product).includes(
              normalize(query),
            ),
        )
        .map(
          (o) =>
            '<tr><td><div class="cell-strong">' +
            esc(o.id) +
            '</div><div class="cell-sub">' +
            esc(o.customer) +
            "</div></td><td><div>" +
            esc(o.product) +
            '</div><div class="cell-sub">' +
            number(o.quantity) +
            ' sản phẩm</div></td><td><div class="progress-row"><div class="progress-track"><span style="width:' +
            (o.completed / o.quantity) * 100 +
            '%"></span></div><span class="progress-number">' +
            Math.round((o.completed / o.quantity) * 100) +
            '%</span></div><div class="cell-sub">' +
            number(o.completed) +
            " / " +
            number(o.quantity) +
            " SP</div></td><td>" +
            date(o.due) +
            "</td><td>" +
            badge(o.priority) +
            "</td><td>" +
            badge(o.status) +
            '</td><td><div class="quick-tools">' +
            button(
              "Chi tiết",
              "order-detail",
              "btn-small",
              'data-id="' + esc(o.id) + '"',
            ) +
            (o.status !== "Hoàn thành"
              ? button(
                  "Điều phối",
                  "order-run",
                  "btn-small btn-soft",
                  'data-id="' + esc(o.id) + '"',
                )
              : "") +
            "</div></td></tr>",
        )
        .join("") ||
      '<tr><td colspan="7" class="empty-state">Không tìm thấy đơn hàng phù hợp.</td></tr>'
    );
  }
  function renderOrders() {
    const m = metrics();
    $("page-body").innerHTML =
      '<section class="metrics">' +
      metric(
        "Tổng đơn hàng",
        S.orders.length,
        "đơn",
        "Dữ liệu đang quản lý",
        "orders",
      ) +
      metric(
        "Đang theo dõi",
        m.activeOrders,
        "đơn",
        "Chờ vật tư, sản xuất hoặc duyệt",
        "clock",
        "amber",
      ) +
      metric(
        "Đã hoàn thành",
        m.completedOrders,
        "đơn",
        "Đã có xác nhận bàn giao",
        "check",
      ) +
      metric(
        "Sản phẩm đạt",
        number(m.good),
        "SP",
        "Tổng số lượng hoàn thành",
        "package",
        "blue",
      ) +
      '</section><article class="card">' +
      tableToolbar("Tìm mã đơn, khách hàng, sản phẩm…", [
        ["", "Tất cả trạng thái"],
        ...["Đang sản xuất", "Chờ duyệt", "Chờ vật tư", "Hoàn thành"].map(
          (s) => [s, s],
        ),
      ]) +
      '<div class="table-scroll"><table><thead><tr><th>MÃ ĐƠN / KHÁCH HÀNG</th><th>SẢN PHẨM</th><th>TIẾN ĐỘ</th><th>HẠN GIAO</th><th>ƯU TIÊN</th><th>TRẠNG THÁI</th><th>THAO TÁC</th></tr></thead><tbody id="table-rows">' +
      orderRows() +
      '</tbody></table></div><div class="table-bottom"><span>' +
      S.orders.length +
      " đơn trong phiên mô phỏng</span><span>Thay đổi được lưu trên trình duyệt này</span></div></article>";
  }
  function inventoryRows() {
    return (
      S.materials
        .filter(
          (m) =>
            (!filter ||
              (filter === "low" && m.stock < m.minStock) ||
              (filter === "ok" && m.stock >= m.minStock)) &&
            normalize(m.name + " " + m.id + " " + m.supplier).includes(
              normalize(query),
            ),
        )
        .map(
          (m) =>
            '<tr><td><div class="cell-strong">' +
            esc(m.name) +
            '</div><div class="cell-sub">' +
            esc(m.id) +
            "</div></td><td>" +
            esc(m.unit) +
            '</td><td><strong class="' +
            (m.stock < m.minStock ? "red" : "") +
            '">' +
            number(m.stock) +
            "</strong></td><td>" +
            number(m.minStock) +
            "</td><td>" +
            esc(m.supplier) +
            "</td><td>" +
            badge(m.stock < m.minStock ? "Cần bổ sung" : "Đủ vật tư") +
            "</td><td>" +
            button(
              "Nhập thêm",
              "stock-modal",
              "btn-small",
              'data-id="' + m.id + '"',
            ) +
            "</td></tr>",
        )
        .join("") ||
      '<tr><td colspan="7" class="empty-state">Không tìm thấy vật tư phù hợp.</td></tr>'
    );
  }
  function renderInventory() {
    const low = S.materials.filter((m) => m.stock < m.minStock),
      value = S.materials.reduce((n, m) => n + m.stock * m.price, 0);
    $("page-body").innerHTML =
      '<section class="metrics">' +
      metric(
        "Danh mục vật tư",
        S.materials.length,
        "loại",
        "Định mức theo từng mã vật tư",
        "inventory",
      ) +
      metric(
        "Dưới tồn tối thiểu",
        low.length,
        "loại",
        low.length
          ? '<span class="red">Cần tạo phiếu bổ sung</span>'
          : "Tồn kho đạt định mức",
        "alert",
        "amber",
      ) +
      metric(
        "Giá trị tồn kho",
        number(value / 1e6, 1),
        "triệu ₫",
        "Đơn giá và số lượng minh họa",
        "package",
        "blue",
      ) +
      metric(
        "Agent phụ trách",
        "01",
        "",
        "AI Kho vật tư · " + agent("inventory").owner,
        "agents",
      ) +
      "</section>" +
      (low.length
        ? '<div class="info-banner warn">' +
          icon("alert") +
          "<p><strong>AI Kho vật tư phát hiện tồn thấp:</strong> " +
          low
            .map(
              (m) =>
                esc(m.name) +
                " còn " +
                m.stock +
                " " +
                m.unit +
                " (tối thiểu " +
                m.minStock +
                ")",
            )
            .join("; ") +
          ".</p>" +
          button(
            "Bổ sung",
            "stock-modal",
            "btn-small",
            'data-id="' + low[0].id + '"',
          ) +
          "</div>"
        : "") +
      '<article class="card">' +
      tableToolbar("Tìm tên vật tư, mã hoặc nhà cung cấp…", [
        ["", "Tất cả vật tư"],
        ["low", "Cần bổ sung"],
        ["ok", "Đủ định mức"],
      ]) +
      '<div class="table-scroll"><table><thead><tr><th>VẬT TƯ</th><th>ĐƠN VỊ</th><th>TỒN HIỆN TẠI</th><th>TỒN TỐI THIỂU</th><th>NHÀ CUNG CẤP</th><th>TRẠNG THÁI</th><th>THAO TÁC</th></tr></thead><tbody id="table-rows">' +
      inventoryRows() +
      '</tbody></table></div><div class="table-bottom"><span>Vật tư thay đổi khi nhập kho hoặc chạy quy trình đơn hàng</span><span>Định mức demo: 1 phôi + 1 bộ linh kiện + 1 thùng / SP</span></div></article>';
  }
  function renderEquipment() {
    const healthy = S.equipment.filter((e) => e.health >= 80).length;
    $("page-body").innerHTML =
      '<section class="metrics">' +
      metric(
        "Thiết bị trong mô hình",
        S.equipment.length,
        "thiết bị",
        "CNC, robot, camera, AGV",
        "equipment",
      ) +
      metric(
        "Tình trạng ổn định",
        healthy,
        "/ " + S.equipment.length,
        "Ngưỡng sức khỏe từ 80%",
        "shield",
      ) +
      metric(
        "Cần theo dõi",
        S.equipment.length - healthy,
        "thiết bị",
        "Cảnh báo theo dữ liệu mô phỏng",
        "alert",
        "amber",
      ) +
      metric(
        "Lượt bảo trì",
        S.stats.maintenanceCount,
        "lượt",
        "Đã thực hiện trong phiên",
        "check",
        "blue",
      ) +
      '</section><section class="equipment-grid">' +
      S.equipment
        .map(
          (e) =>
            '<article class="card equipment-card"><div class="entity-head"><span class="entity-symbol">' +
            icon(e.id === "AGV-01" ? "truck" : "equipment") +
            "</span><div><h3>" +
            esc(e.name) +
            "</h3><p>" +
            e.id +
            '</p></div></div><div class="entity-info"><div class="entity-row"><span>Trạng thái</span>' +
            badge(e.status) +
            '</div><div class="entity-row"><span>Sức khỏe thiết bị</span><strong>' +
            e.health +
            '%</strong></div><div class="progress-track"><span style="width:' +
            e.health +
            "%;background:" +
            (e.health < 40
              ? "#cc6a5e"
              : e.health < 80
                ? "#d0ac59"
                : "#6db289") +
            '"></span></div><div class="entity-row"><span>Nhiệt độ mô phỏng</span><strong>' +
            e.temp +
            ' °C</strong></div><div class="entity-row"><span>Lịch bảo dưỡng</span><strong>' +
            date(e.nextMaintenance) +
            '</strong></div><div class="entity-row"><span>Agent theo dõi</span><strong>' +
            agent(e.agent).shortName +
            '</strong></div></div><div class="entity-foot">' +
            button(
              "Xem khu vực",
              "area-detail",
              "btn-small",
              'data-id="' + e.area + '"',
              "eye",
            ) +
            button(
              "Bảo trì",
              "maintain",
              "btn-small btn-soft",
              'data-id="' + e.id + '"',
              "equipment",
            ) +
            "</div></article>",
        )
        .join("") +
      "</section>";
  }
  function peopleRows() {
    return (
      D.staff
        .filter(
          (p) =>
            (!filter || p.agent === filter) &&
            normalize(p.name + " " + p.role + " " + p.id).includes(
              normalize(query),
            ),
        )
        .map(
          (p) =>
            '<tr><td><div class="people-name"><span class="avatar" style="background:' +
            agent(p.agent).color +
            "12;color:" +
            agent(p.agent).color +
            '">' +
            initials(p.name) +
            '</span><div><div class="cell-strong">' +
            esc(p.name) +
            '</div><div class="cell-sub">' +
            p.id +
            "</div></div></div></td><td>" +
            esc(p.role) +
            "</td><td>" +
            esc(p.department) +
            "</td><td>" +
            esc(p.shift) +
            "</td><td>" +
            badge(p.status) +
            "</td><td>" +
            button(
              "Hồ sơ",
              "staff-detail",
              "btn-small",
              'data-id="' + p.id + '"',
            ) +
            "</td></tr>",
        )
        .join("") ||
      '<tr><td colspan="6" class="empty-state">Không tìm thấy nhân sự phù hợp.</td></tr>'
    );
  }
  function renderPeople() {
    ORG.renderPeople();
  }

  function workflowStepsHTML() {
    const wf = selectedWorkflow(),
      instance = S.workflow,
      isCurrent = instance?.type === wf.id;
    return wf.steps
      .map((step, i) => {
        let status = "Chờ thực hiện";
        if (isCurrent) {
          if (i < instance.step || instance.status === "completed")
            status = "Hoàn thành";
          else if (i === instance.step)
            status =
              instance.status === "waiting"
                ? "Chờ duyệt"
                : instance.status === "running"
                  ? "Đang thực hiện"
                  : instance.status === "failed"
                    ? "Cần xử lý"
                    : "Chờ thực hiện";
        }
        return (
          '<div class="workflow-step-large ' +
          (status === "Đang thực hiện" ? "active" : "") +
          '"><span class="step-circle">' +
          (status === "Hoàn thành" ? icon("check", "sm") : i + 1) +
          "</span><div><h3>" +
          esc(step.title) +
          "</h3><p>" +
          esc(agent(step.agent).name) +
          " · " +
          esc(step.detail) +
          "</p></div>" +
          badge(status) +
          "</div>"
        );
      })
      .join("");
  }
  function renderAgents() {
    $("page-body").innerHTML =
      '<div class="info-banner">' +
      icon("info") +
      "<p>" +
      D.meta.dataNotice +
      ' Các bước duyệt, cập nhật đơn hàng, vật tư và nhật ký trong bản demo có thể thao tác trực tiếp.</p></div><section class="workflow-layout page-section"><article class="card orchestrator" id="orchestrator">' +
      orchestratorHTML() +
      '</article><article class="card"><div class="card-header"><div><h2 id="workflow-title">' +
      selectedWorkflow().name +
      '</h2><p class="card-subtitle">Một quy trình tại một thời điểm · Lưu kết quả từng bước</p></div>' +
      button("Nhật ký", "navigate", "btn-plain", 'data-page="governance"') +
      '</div><div class="workflow-log" id="workflow-steps">' +
      workflowStepsHTML() +
      '</div></article></section><div class="section-heading"><h2>Hồ sơ các AI Agent</h2><span>Phạm vi, công cụ và người chịu trách nhiệm</span></div><section class="agent-grid">' +
      D.agents
        .map(
          (a) =>
            '<article class="card agent-card"><div class="entity-head"><span class="entity-symbol" style="background:' +
            a.color +
            "12;color:" +
            a.color +
            '">' +
            icon(agentIcon[a.id]) +
            "</span><div><h3>" +
            a.name +
            "</h3><p>" +
            a.department +
            '</p></div></div><p class="description">' +
            a.description +
            '</p><div class="mini-stats"><div><strong>' +
            S.agentTasks[a.id] +
            "</strong><span>Tác vụ minh họa</span></div><div><strong>4</strong><span>Nhân sự phối hợp</span></div><div><strong>" +
            a.version +
            "</strong><span>Phiên bản đề xuất</span></div></div>" +
            button(
              "Xem nhiệm vụ & quyền",
              "agent-detail",
              "btn-plain",
              'data-id="' + a.id + '"',
            ) +
            "</article>",
        )
        .join("") +
      "</section>";
  }
  function renderArchitecture() {
    $("page-body").innerHTML =
      '<section class="architecture-hero"><div><p class="eyebrow">ĐỀ TÀI HỆ THỐNG PHẦN MỀM</p><h2>' +
      esc(D.meta.topic) +
      '</h2><p>Thiết kế một hệ thống phối hợp giữa con người, AI Agent và các dịch vụ nghiệp vụ của nhà máy.</p></div><div class="architecture-counts">' +
      [
        [D.agents.length, "AI Agent"],
        [D.departments.length, "Phòng ban"],
        [D.staff.length, "Nhân viên"],
        [D.areas.length, "Khu làm việc"],
      ]
        .map(
          ([v, t]) =>
            "<div><strong>" + v + "</strong><span>" + t + "</span></div>",
        )
        .join("") +
      '</div></section><div class="info-banner">' +
      icon("info") +
      "<p>" +
      D.architecture.notice +
      '</p></div><div class="section-heading"><h2>Kiến trúc hệ thống đề xuất</h2><span>Luồng yêu cầu và dữ liệu qua 5 lớp</span></div><section class="arch-layers">' +
      D.architecture.layers
        .map(
          (l, i) =>
            '<article class="arch-layer"><div><h3>' +
            icon(["grid", "agents", "factory", "network", "server"][i], "sm") +
            esc(l.name) +
            '</h3></div><div><div class="arch-items">' +
            l.items
              .map((s) => '<span class="arch-item">' + esc(s) + "</span>")
              .join("") +
            "</div><p>" +
            esc(l.detail) +
            "</p></div></article>",
        )
        .join("") +
      '</section><div class="section-heading"><h2>Lộ trình triển khai</h2><span>Từ bản trình diễn đến hệ thống thực</span></div><section class="deployment-grid">' +
      D.architecture.deployment
        .map(
          (v, i) =>
            '<article class="deployment-item">' +
            icon(
              ["network", "grid", "server", "agents", "shield", "chart"][i],
            ) +
            "<h3>" +
            esc(v.name) +
            "</h3>" +
            badge(v.status) +
            "<p>" +
            esc(v.detail) +
            "</p></article>",
        )
        .join("") +
      '</section><div class="section-heading"><h2>Các thành phần tích hợp</h2><span>Trạng thái trong bản hiện tại</span></div><section class="service-grid">' +
      D.architecture.services
        .map(
          (s) =>
            '<article class="service-item">' +
            icon(s.id === "llm" ? "agents" : "server") +
            "<div><h3>" +
            s.name +
            "</h3><p>" +
            s.kind +
            "</p></div>" +
            badge(s.status) +
            "</article>",
        )
        .join("") +
      '</section><div class="section-heading"><h2>Hợp đồng sự kiện minh họa</h2><span>Truy vết xuyên phòng ban bằng correlationId</span></div><pre class="code-block">' +
      esc(
        JSON.stringify(
          {
            event: "inventory.materials_reserved",
            correlationId: "WF-DEMO-001",
            orderId: "NF-0248",
            source: "inventory",
            destination: "production",
            payload: { materialId: "VT-001", quantity: 48, unit: "tấm" },
            approvalRequired: false,
            mode: "simulation",
          },
          null,
          2,
        ),
      ) +
      "</pre>";
  }
  function auditRows() {
    return (
      S.audit
        .filter((a) =>
          normalize([a.actor, a.action, a.target, a.result].join(" ")).includes(
            normalize(query),
          ),
        )
        .slice(0, 80)
        .map(
          (a) =>
            '<tr><td class="nowrap">' +
            time(a.at) +
            '<div class="cell-sub">' +
            date(a.at) +
            "</div></td><td>" +
            esc(a.actor) +
            "</td><td>" +
            esc(a.action) +
            "</td><td>" +
            esc(a.target) +
            "</td><td>" +
            badge(a.result) +
            "</td></tr>",
        )
        .join("") ||
      '<tr><td colspan="5" class="empty-state">Chưa có bản ghi phù hợp.</td></tr>'
    );
  }
  function renderGovernance() {
    const active = activeWorkflow();
    $("page-body").innerHTML =
      '<div class="info-banner">' +
      icon("shield") +
      "<p>" +
      D.governance.notice +
      " Việc đổi vai trò dưới đây chỉ để trải nghiệm các quyền thao tác của bản demo.</p></div>" +
      (active?.status === "waiting"
        ? '<div class="approval-box"><strong>Đang chờ phê duyệt: ' +
          esc(selectedWorkflow().steps[active.step].title) +
          "</strong><p>" +
          active.id +
          " · " +
          esc(active.context.orderId || "Toàn nhà máy") +
          '</p><div class="quick-tools">' +
          button(
            "Phê duyệt & tiếp tục",
            "approve",
            "btn-primary",
            "",
            "check",
          ) +
          button("Từ chối", "reject", "btn-danger") +
          "</div></div>"
        : "") +
      '<section class="governance-grid"><article class="card"><div class="card-header"><div><h2>Vai trò & phạm vi truy cập</h2><p class="card-subtitle">Trải nghiệm phân quyền trong bản demo</p></div>' +
      icon("people") +
      '</div><div class="card-body"><label class="visually-hidden" for="role-select">Vai trò mô phỏng</label><select id="role-select">' +
      D.governance.roles
        .map(
          (r, i) =>
            '<option value="' +
            i +
            '" ' +
            (S.role === i ? "selected" : "") +
            ">" +
            r.name +
            "</option>",
        )
        .join("") +
      "</select>" +
      D.governance.roles
        .map(
          (r, i) =>
            '<div class="role-card ' +
            (S.role === i ? "" : "hidden") +
            '"><h3>' +
            r.name +
            "</h3><p>" +
            r.description +
            '</p><div class="role-pills">' +
            r.permissions.map((p) => "<span>" + p + "</span>").join("") +
            "</div></div>",
        )
        .join("") +
      '<p class="form-hint mt-16">Kiểm toán viên chỉ đọc. Nhân viên vận hành có thể ghi sự cố; quyền chạy quy trình và phê duyệt dành cho các vai trò quản lý trong mô phỏng.</p></div></article><article class="card"><div class="card-header"><div><h2>Chính sách điều phối</h2><p class="card-subtitle">Con người quyết định tại các điểm kiểm soát</p></div>' +
      icon("shield") +
      '</div><div class="card-body">' +
      S.policies
        .slice(0, 2)
        .map(
          (p) =>
            '<div class="policy-row"><div><strong>' +
            p.title +
            "</strong><p>" +
            p.detail +
            '</p></div><button class="toggle" data-action="policy" data-id="' +
            p.id +
            '" role="switch" aria-checked="' +
            p.enabled +
            '" aria-label="' +
            p.title +
            '"></button></div>',
        )
        .join("") +
      '<div class="policy-row"><div><strong>Nhật ký mọi thay đổi</strong><p>Ghi lại người thực hiện, tác vụ, thời điểm và kết quả trong trình duyệt.</p></div>' +
      badge("Luôn bật") +
      '</div></div></article></section><article class="card"><div class="card-header"><div><h2>Nhật ký quyết định & kiểm toán</h2><p class="card-subtitle">' +
      S.audit.length +
      " bản ghi · dữ liệu cục bộ của phiên demo</p></div>" +
      button("Xuất nhật ký", "export-audit", "btn-small", "", "download") +
      "</div>" +
      tableToolbar("Tìm tác nhân, tác vụ hoặc mã quy trình…", null) +
      '<div class="table-scroll"><table><thead><tr><th>THỜI GIAN</th><th>TÁC NHÂN</th><th>HÀNH ĐỘNG</th><th>ĐỐI TƯỢNG</th><th>KẾT QUẢ</th></tr></thead><tbody id="table-rows">' +
      auditRows() +
      "</tbody></table></div></article>";
  }
  function renderReports() {
    const m = metrics();
    $("page-body").innerHTML =
      '<div class="info-banner">' +
      icon("info") +
      '<p>Báo cáo phiên mô phỏng, gồm số liệu mẫu ban đầu và các thao tác bạn đã thực hiện. OEE = Khả dụng × Hiệu năng × Chất lượng. Điện năng được tính bằng kW × giây / 3.600.</p></div><section class="metrics">' +
      metric(
        "OEE tổng thể",
        number(m.oee * 100, 1),
        "%",
        "A × P × Q",
        "chart",
      ) +
      metric(
        "Chất lượng",
        number(m.q * 100, 1),
        "%",
        number(m.good) + " SP đạt / " + number(m.total) + " SP",
        "quality",
      ) +
      metric(
        "Điện tiêu thụ",
        number(S.stats.energyKwh, 2),
        "kWh",
        "Điện năng tích lũy của mô phỏng",
        "bolt",
        "amber",
      ) +
      metric(
        "Quy trình hoàn tất",
        S.stats.completedWorkflows,
        "lượt",
        "Có nhật ký và kết quả từng bước",
        "network",
        "blue",
      ) +
      '</section><section class="report-grid"><article class="card"><div class="card-header"><div><h2>Sản lượng theo ca</h2><p class="card-subtitle">Phân bổ minh họa từ tổng sản lượng</p></div><span class="badge badge-neutral">Ca A</span></div><div class="card-body">' +
      productionChart() +
      '</div></article><article class="card"><div class="card-header"><div><h2>Chất lượng sản phẩm</h2><p class="card-subtitle">Tỷ lệ đạt và loại trong mô phỏng</p></div></div><div class="card-body"><div class="donut-layout"><div class="donut" style="--angle:' +
      m.q * 360 +
      'deg"><div><strong>' +
      number(m.q * 100, 1) +
      '%</strong><small>Đạt tiêu chuẩn</small></div></div><div class="report-legend"><div><i class="legend-square" style="background:#3b8d69"></i>Đạt<strong>' +
      number(m.good) +
      '</strong></div><div><i class="legend-square" style="background:#d8e2d8"></i>Loại<strong>' +
      number(S.stats.rejected) +
      '</strong></div></div></div></div></article><article class="card"><div class="card-header"><h2>Thành phần OEE</h2>' +
      badge("Công thức A × P × Q") +
      '</div><div class="card-body stat-list">' +
      [
        ["Khả dụng (Availability)", number(m.a * 100, 2) + "%"],
        ["Hiệu năng (Performance)", number(m.p * 100, 2) + "%"],
        ["Chất lượng (Quality)", number(m.q * 100, 2) + "%"],
        [
          "Chu kỳ lý tưởng mô phỏng",
          number(S.stats.idealCycleSeconds, 2) + " giây / SP",
        ],
        [
          "Thời gian chạy quy đổi",
          number(S.stats.runSeconds / 3600, 2) + " giờ",
        ],
      ]
        .map(
          ([l, v]) =>
            '<div class="entity-row"><span>' +
            l +
            "</span><strong>" +
            v +
            "</strong></div>",
        )
        .join("") +
      '</div></article><article class="card"><div class="card-header"><h2>Tổng hợp vận hành</h2>' +
      icon("factory") +
      '</div><div class="card-body stat-list">' +
      [
        ["Đơn đã bàn giao", m.completedOrders + " / " + S.orders.length],
        ["Vật tư dưới định mức", m.low + " loại"],
        ["Lượt bảo trì", S.stats.maintenanceCount + " lượt"],
        [
          "Điện năng / sản phẩm đạt",
          number(S.stats.energyKwh / Math.max(1, m.good), 3) + " kWh / SP",
        ],
        ["Dấu vết xử lý", S.audit.length + " bản ghi"],
      ]
        .map(
          ([l, v]) =>
            '<div class="entity-row"><span>' +
            l +
            "</span><strong>" +
            v +
            "</strong></div>",
        )
        .join("") +
      "</div></article></section>";
  }

  // Dialogs keep focus inside, support Escape, and escape all user-entered data.
  function showModal(title, content, footer = "", wide = false) {
    lastFocus = document.activeElement;
    $("modal-root").innerHTML =
      '<div class="modal-backdrop" data-modal-backdrop><section class="modal ' +
      (wide ? "wide" : "") +
      '" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-header"><h2 id="modal-title">' +
      esc(title) +
      '</h2><button class="icon-button" data-action="close-modal" aria-label="Đóng hộp thoại">' +
      icon("close") +
      '</button></div><div class="modal-content">' +
      content +
      "</div>" +
      (footer ? '<div class="modal-footer">' + footer + "</div>" : "") +
      "</section></div>";
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      $("modal-root").querySelector("input,select,button")?.focus();
    });
  }
  function closeModal() {
    const root = $("modal-root");
    root.innerHTML = "";
    document.body.style.overflow = "";
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }
  function showOrderForm(id) {
    if (!guard("create")) return;
    const order = S.orders.find((o) => o.id === id);
    showModal(
      order ? "Chỉnh sửa " + order.id : "Tạo đơn hàng sản xuất",
      '<form id="order-form" data-id="' +
        esc(id || "") +
        '"><div id="form-error"></div><div class="form-grid"><div class="form-field full"><label for="order-customer">Khách hàng</label><input id="order-customer" name="customer" required maxlength="80" placeholder="Tên công ty / khách hàng" value="' +
        esc(order?.customer || "") +
        '"></div><div class="form-field full"><label for="order-product">Sản phẩm</label><input id="order-product" name="product" required maxlength="100" placeholder="Ví dụ: Vỏ tủ điện N-24" value="' +
        esc(order?.product || "") +
        '"></div><div class="form-field"><label for="order-quantity">Số lượng sản phẩm</label><input id="order-quantity" name="quantity" type="number" min="' +
        Math.max(1, order?.completed || 1) +
        '" max="10000" step="1" required value="' +
        (order?.quantity || 20) +
        '"></div><div class="form-field"><label for="order-due">Hạn giao hàng</label><input id="order-due" name="due" type="date" required value="' +
        (order?.due || "2026-12-18") +
        '"></div><div class="form-field"><label for="order-priority">Mức ưu tiên</label><select id="order-priority" name="priority"><option ' +
        (order?.priority !== "Cao" ? "selected" : "") +
        ">Bình thường</option><option " +
        (order?.priority === "Cao" ? "selected" : "") +
        '>Cao</option></select></div><div class="form-field"><label for="order-color">Màu sản phẩm</label><select id="order-color" name="color">' +
        [
          ["#14b8a6", "Xanh ngọc"],
          ["#3b82f6", "Xanh dương"],
          ["#ef4444", "Đỏ"],
          ["#eab308", "Vàng"],
          ["#f8fafc", "Trắng"],
          ["#22c55e", "Xanh lá"],
        ]
          .map(
            ([v, n]) =>
              '<option value="' +
              v +
              '" ' +
              (order?.color === v ? "selected" : "") +
              ">" +
              n +
              "</option>",
          )
          .join("") +
        '</select></div><p class="form-hint full">Đơn mới được lưu vào phiên mô phỏng. Bạn có thể chọn “Điều phối” trong danh sách đơn để bắt đầu xử lý.</p></div></form>',
      button("Hủy", "close-modal") +
        '<button class="btn btn-primary" type="submit" form="order-form">' +
        icon("check", "sm") +
        (order ? "Lưu thay đổi" : "Tạo đơn hàng") +
        "</button>",
    );
  }
  function orderDetail(id) {
    const o = S.orders.find((o) => o.id === id);
    if (!o) return;
    showModal(
      "Đơn hàng " + o.id,
      '<div class="detail-hero"><span class="entity-symbol">' +
        icon("orders") +
        "</span><div><h3>" +
        esc(o.product) +
        "</h3><p>" +
        esc(o.customer) +
        " · " +
        date(o.due) +
        '</p></div></div><div class="stat-list">' +
        [
          ["Số lượng yêu cầu", number(o.quantity) + " SP"],
          ["Đã hoàn thành", number(o.completed) + " SP"],
          ["Tiến độ", number((o.completed / o.quantity) * 100) + "%"],
          ["Trạng thái", o.status],
          ["Ưu tiên", o.priority],
        ]
          .map(
            ([l, v]) =>
              '<div class="entity-row"><span>' +
              l +
              "</span><strong>" +
              esc(v) +
              "</strong></div>",
          )
          .join("") +
        '</div><div class="detail-section"><h4>Luồng phối hợp</h4><p>Kế hoạch → Kho vật tư → Gia công → Kiểm định → Phê duyệt → Logistics.</p></div>',
      button("Chỉnh sửa", "edit-order", "", 'data-id="' + o.id + '"') +
        (o.status !== "Hoàn thành"
          ? button(
              "Điều phối đơn này",
              "order-run",
              "btn-primary",
              'data-id="' + o.id + '"',
              "play",
            )
          : button("Đóng", "close-modal")),
    );
  }
  function stockModal(id) {
    if (!guard("write")) return;
    showModal(
      "Nhập bổ sung vật tư",
      '<form id="stock-form"><div id="form-error"></div><div class="form-grid"><div class="form-field full"><label for="stock-material">Vật tư</label><select name="material" id="stock-material">' +
        S.materials
          .map(
            (m) =>
              '<option value="' +
              m.id +
              '" ' +
              (id === m.id ? "selected" : "") +
              ">" +
              m.name +
              " · hiện có " +
              m.stock +
              " " +
              m.unit +
              "</option>",
          )
          .join("") +
        '</select></div><div class="form-field"><label for="stock-quantity">Số lượng nhập</label><input name="quantity" id="stock-quantity" type="number" min="1" max="100000" step="1" value="50" required></div><div class="form-field"><label for="stock-reference">Tham chiếu phiếu nhập</label><input name="reference" id="stock-reference" maxlength="80" placeholder="Ví dụ: PN-001" value="PN-' +
        String(S.audit.length + 1).padStart(4, "0") +
        '"></div><p class="form-hint full">Thao tác cập nhật tồn kho và lưu nhật ký nhập vật tư trong bản mô phỏng.</p></div></form>',
      button("Hủy", "close-modal") +
        '<button form="stock-form" type="submit" class="btn btn-primary">' +
        icon("plus", "sm") +
        "Xác nhận nhập</button>",
    );
  }
  function agentDetail(id) {
    const a = agent(id);
    showModal(
      a.name,
      '<div class="detail-hero"><span class="entity-symbol" style="color:' +
        a.color +
        ";background:" +
        a.color +
        '12">' +
        icon(agentIcon[a.id]) +
        "</span><div><h3>" +
        a.department +
        "</h3><p>" +
        a.owner +
        ' · Người chịu trách nhiệm</p></div></div><p class="text-small muted">' +
        a.description +
        "</p>" +
        ORG.skillButton(a.id) +
        '<div class="detail-grid mt-20"><div class="detail-box"><h4>Đầu vào</h4><ul>' +
        a.inputs.map((x) => "<li>" + x + "</li>").join("") +
        '</ul></div><div class="detail-box"><h4>Kết quả đầu ra</h4><ul>' +
        a.outputs.map((x) => "<li>" + x + "</li>").join("") +
        '</ul></div><div class="detail-box"><h4>Công cụ nghiệp vụ</h4><ul>' +
        a.tools.map((x) => "<li>" + x + "</li>").join("") +
        '</ul></div><div class="detail-box"><h4>Phạm vi được phép</h4><ul>' +
        a.permissions.map((x) => "<li>" + x + "</li>").join("") +
        '</ul></div></div><div class="detail-section"><h4>Nhân sự phối hợp</h4><div class="department-roster">' +
        D.staff
          .filter((p) => p.agent === id)
          .map(
            (p) =>
              '<button class="department-member" data-action="staff-detail" data-id="' +
              p.id +
              '">' +
              ORG.avatar(p) +
              "<span><strong>" +
              esc(p.name) +
              '</strong><span class="person-role">' +
              esc(p.role) +
              "</span></span>" +
              icon("chevron", "sm") +
              "</button>",
          )
          .join("") +
        "</div></div>",
      button(
        "Xem trên mô hình",
        "focus-agent",
        "btn-primary",
        'data-id="' + id + '"',
        "cube",
      ),
      true,
    );
  }
  function staffDetail(id) {
    ORG.staffDetail(id);
  }

  function areaDetail(id) {
    if (id === "meeting") {
      if (currentPage !== "home") navigate("home");
      closeModal();
      scene?.focusArea("meeting");
      $("meet-ui").hidden = false;
      return;
    }
    const a = D.areas.find((area) => area.id === id);
    if (!a) return;
    const owner = agent(a.agent),
      department = D.departments.find((d) => d.id === a.departmentId),
      members = D.staff.filter((p) => p.areaId === id);
    const equipment = S.equipment.filter((e) => a.equipment.includes(e.id));
    showModal(
      a.name,
      '<div class="department-detail-hero" style="--dept-color:' +
        department.color +
        '"><span class="dept-icon">' +
        icon(department.icon) +
        '</span><div><p class="eyebrow">' +
        esc(department.name) +
        "</p><h3>" +
        esc(a.name) +
        "</h3><p>" +
        esc(a.description) +
        '</p></div></div><div class="department-stats"><div><strong>' +
        members.length +
        "</strong><span>Nhân viên được bố trí</span></div><div><strong>" +
        members.filter((p) => p.status === "Đang làm việc").length +
        "</strong><span>Đang trong ca</span></div><div><strong>" +
        D.staff.filter((p) => p.departmentId === department.id).length +
        '</strong><span>Tổng nhân viên phòng</span></div></div><div class="detail-section"><h4>Nhân viên tại khu vực</h4>' +
        ORG.areaPeopleHTML(id) +
        "</div>" +
        (equipment.length
          ? '<div class="detail-section"><h4>Thiết bị</h4><div class="stat-list">' +
            equipment
              .map(
                (e) =>
                  '<div class="entity-row"><span>' +
                  esc(e.name) +
                  "</span>" +
                  badge(e.status) +
                  "</div>",
              )
              .join("") +
            "</div></div>"
          : "") +
        '<div class="detail-section"><h4>Đầu mối phối hợp</h4><p>' +
        esc(owner.owner) +
        " · " +
        esc(owner.name) +
        "</p></div>",
      button(
        "Xem phòng ban",
        "department-detail",
        "",
        'data-id="' + department.id + '"',
        "people",
      ) +
        button(
          "Tập trung mô hình",
          "focus-area",
          "btn-primary",
          'data-id="' + id + '"',
          "cube",
        ),
      true,
    );
  }

  function partRender(canvas, parts, yaw, tilt, zoom, fixed = false) {
    const W = canvas.width,
      H = canvas.height,
      ctx = canvas.getContext("2d"),
      img = ctx.createImageData(W, H),
      depth = new Float32Array(W * H).fill(-Infinity);
    const C = Math.cos(yaw),
      S = Math.sin(yaw),
      T = Math.sin(tilt),
      U = Math.cos(tilt);
    let min = Infinity,
      max = -Infinity;
    const data = parts.map((p) =>
      p.vertices.map(([x, y, z]) => {
        const d = x * S + z * C,
          h = d * T - y * U;
        min = Math.min(h, min);
        max = Math.max(h, max);
        return [x * C - z * S, h, d * U + y * T];
      }),
    );
    const scale = fixed
      ? H * 0.335
      : Math.min(W * 0.424, (H * 0.82) / (max - min)) * zoom;
    if (fixed) min = max = -0.72 * U;
    function tri(a, b, c, col) {
      const [x, y, z] = a,
        u = b[0] - x,
        v = b[1] - y,
        l = c[0] - x,
        m = c[1] - y,
        D = u * m - v * l;
      if (Math.abs(D) < 0.0001) return;
      const right = Math.min(W - 1, Math.ceil(Math.max(x, b[0], c[0]))),
        bottom = Math.min(H - 1, Math.ceil(Math.max(y, b[1], c[1]))),
        left = Math.max(0, Math.floor(Math.min(x, b[0], c[0])));
      for (
        let j = Math.max(0, Math.floor(Math.min(y, b[1], c[1])));
        j <= bottom;
        j++
      )
        for (let i = left; i <= right; i++) {
          const q = ((i - x) * m - (j - y) * l) / D,
            r = ((j - y) * u - (i - x) * v) / D;
          if (q < -0.00001 || r < -0.00001 || q + r > 1.00001) continue;
          const k = j * W + i,
            d = z + q * (b[2] - z) + r * (c[2] - z);
          if (d <= depth[k]) continue;
          depth[k] = d;
          img.data[k * 4] = col[0];
          img.data[k * 4 + 1] = col[1];
          img.data[k * 4 + 2] = col[2];
          img.data[k * 4 + 3] = 255;
        }
    }
    parts.forEach((p, i) => {
      const pts = data[i].map(([x, y, z]) => [
        W / 2 + x * scale,
        H / 2 + (y - (min + max) / 2) * scale,
        z,
      ]);
      for (const f of p.faces) {
        const a = f.indices;
        for (let k = 2; k < a.length; k++)
          tri(pts[a[0]], pts[a[k - 1]], pts[a[k]], f.color);
      }
    });
    ctx.putImageData(img, 0, 0);
  }
  function routeView(sku = "N-24", paint, k0 = 0, t0 = 0) {
    const recipes = {
      "N-24": [
        "Thép tấm cán nguội",
        "Cắt tấm và đột khe thông gió",
        "Chấn thân tủ, ghép các mép và hàn góc",
        "Làm sạch, phun sơn tĩnh điện và sấy",
        "Lắp cửa, bản lề, khóa và nhãn tủ",
        "Kiểm tra kích thước, khe cửa và khóa",
      ],
      "A-12": [
        "Thép hộp và tấm mặt bàn",
        "Cắt các thanh theo chiều dài khung",
        "Gá vuông và hàn các thanh giằng",
        "Làm sạch mối hàn, sơn và sấy khung",
        "Bắt mặt bàn và lắp chân tăng chỉnh",
        "Kiểm tra độ phẳng và độ vuông của khung",
      ],
      "D-08": [
        "Tấm kim loại làm vỏ hộp",
        "Cắt ô màn hình, khoan lỗ nút bấm",
        "Chấn vỏ và ghép các cạnh hộp",
        "Xử lý bề mặt, sơn vỏ và mặt trước",
        "Lắp mặt điều khiển, màn hình và nút bấm",
        "Kiểm tra vị trí lắp và chức năng nút bấm",
      ],
      "H-06": [
        "Thép tấm làm gá và gân",
        "Cắt biên dạng và khoan lỗ bắt vít",
        "Chấn góc vuông và hàn hai gân tăng cứng",
        "Mài mép, xử lý bề mặt chống gỉ",
        "Hoàn thiện gá liền khối, vệ sinh lỗ bắt vít",
        "Kiểm tra góc vuông và khoảng cách lỗ",
      ],
      "R-16": [
        "Phôi thép tấm dày",
        "Phay mặt và khoan bốn góc",
        "Gia công tâm và vị trí định tâm bích",
        "Mài phẳng, phủ bảo vệ tấm đế",
        "Định vị mặt bích trên đế robot",
        "Đo tâm bích và kiểm tra vị trí lỗ",
      ],
      CNC: [
        "Phôi kim loại nguyên khối",
        "Phay mặt chuẩn và khoan lỗ gá",
        "Doa lỗ tâm và gia công các cổng bên",
        "Tẩy ba via và vệ sinh bề mặt",
        "Lắp vành và các đầu nối theo mẫu",
        "Kiểm tra đường kính và vị trí các cổng",
      ],
    };
    const steps = [
      "Cấp phôi",
      "Cắt & khoan",
      "Tạo hình",
      "Bề mặt",
      "Hoàn thiện",
      "Kiểm tra",
      "Chèn đệm",
      "Đóng thùng",
      "Niêm phong",
      "Xuất xưởng",
    ];
    const notes = [
      ...recipes[sku],
      "Đặt lên đế carton và chèn đệm bảo vệ bốn góc",
      "Dựng thành carton và gập nắp thùng",
      "Dán băng keo, gắn tem và siết đai",
      "Kiện hàng đã sẵn sàng chuyển đến kho thành phẩm",
    ];
    const item = NovaOrders.products.find((p) => p.sku === sku);
    showModal(
      "Dây chuyền sản xuất · " + item.name,
      '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px">' +
        NovaOrders.products
          .map((p) =>
            button(
              p.sku,
              "route",
              p.sku === sku ? "btn-primary btn-small" : "btn-small",
              'data-id="' + p.sku + '"',
            ),
          )
          .join("") +
        '</div><div style="display:flex;flex-wrap:wrap;gap:12px"><div style="flex:2 1 320px;min-width:0"><div style="position:relative;background:linear-gradient(#e0ebef,#f5f9fa);border-radius:14px;overflow:hidden"><canvas id="route-c" width="620" height="440" style="width:100%;display:block;touch-action:none;cursor:grab"></canvas><strong id="route-badge" style="position:absolute;top:10px;left:12px;background:#143e43;color:white;border-radius:7px;padding:5px 10px;font-size:12px"></strong></div><input aria-label="Tiến trình sản xuất" id="route-pos" type="range" min="0" max="1000" style="width:100%;accent-color:#08765f"><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><button class="btn btn-primary" id="route-play">Tạm dừng</button><select id="route-speed" aria-label="Tốc độ" style="padding:7px;border-radius:6px"><option value=".5">0,5×</option><option selected value="1">1×</option><option value="2">2×</option></select><small>Kéo để xoay mẫu</small></div><h3 id="route-note" style="margin:10px 0;line-height:1.4"></h3></div><div style="flex:1 1 165px;display:grid;gap:4px;align-content:start;grid-template-columns:repeat(auto-fit,minmax(148px,1fr))">' +
        steps
          .map(
            (s, i) =>
              '<button class="btn btn-small" style="justify-content:flex-start" data-rstep="' +
              i +
              '">' +
              String(i + 1).padStart(2, "0") +
              "　" +
              s +
              "</button>",
          )
          .join("") +
        "</div></div><small>Mô phỏng rút gọn theo mẫu sản phẩm. Kết quả kiểm tra minh họa và thời gian phát không làm thay đổi đơn hàng.</small>",
      "",
      true,
    );
    const c = $("route-c"),
      bar = $("route-pos"),
      play = $("route-play"),
      speed = $("route-speed"),
      model = Object.create(window.NovaFactoryScene.prototype),
      buttons = [...document.querySelectorAll("[data-rstep]")];
    let pos = k0 + Math.min(0.99, t0 * 0.61),
      yaw = 0.52,
      tilt = 0.42,
      active = true,
      last = performance.now(),
      drag,
      prev = -1;
    function draw() {
      const k = Math.min(9, Math.floor(pos)),
        f = pos - k,
        t = Math.min(1, f / 0.61),
        shift = Math.max(0, (f - 0.61) / 0.39);
      const parts = model._process(sku, paint, k, t, true);
      model._dynamicMeshes = [];
      model._box(
        0,
        -0.14,
        0,
        3.8,
        0.19,
        1.65,
        "#324b5b",
        null,
        "production",
        true,
      );
      for (let j = -6; j <= 6; j++)
        model._box(
          (j - shift) * 0.29,
          -0.026,
          0,
          0.245,
          0.045,
          1.55,
          "#8198a6",
          null,
          "production",
          true,
        );
      for (let s of [-1, 1])
        model._box(
          0,
          -0.097,
          s * 0.84,
          3.8,
          0.16,
          0.065,
          "#efad44",
          null,
          "production",
          true,
        );
      partRender(c, [...parts, ...model._dynamicMeshes], yaw, tilt, 1, true);
      if (prev !== k) {
        buttons.forEach((el, i) => {
          el.classList.toggle("btn-primary", i === k);
          el.classList.toggle("btn-soft", i < k);
        });
        $("route-note").textContent = notes[k];
        $("route-badge").textContent = sku + "  /  " + steps[k];
        prev = k;
      }
      bar.value = pos * 100;
      play.textContent =
        pos >= 10 ? "Xem lại" : active ? "Tạm dừng" : "Tiếp tục";
    }
    buttons.forEach(
      (el, i) =>
        (el.onclick = () => {
          pos = i;
          active = true;
          last = performance.now();
          draw();
        }),
    );
    bar.oninput = () => {
      pos = bar.value / 100;
      active = false;
      draw();
    };
    play.onclick = () => {
      if (pos >= 10) pos = 0;
      active = !active;
      last = performance.now();
      draw();
    };
    c.onpointerdown = (e) => {
      c.setPointerCapture(e.pointerId);
      drag = [e.clientX, e.clientY, yaw, tilt];
    };
    c.onlostpointercapture = () => (drag = null);
    c.onpointermove = (e) => {
      if (drag) {
        yaw = drag[2] - (e.clientX - drag[0]) * 0.01;
        tilt = Math.max(
          0.08,
          Math.min(1.4, drag[3] + (e.clientY - drag[1]) * 0.01),
        );
        draw();
      }
    };
    function tick(now) {
      if (!c.isConnected) return;
      if (active && now - last >= 40) {
        pos = Math.min(
          10,
          pos + (Math.min(180, now - last) * Number(speed.value)) / 4000,
        );
        if (pos >= 10) active = false;
        last = now;
        draw();
      }
      requestAnimationFrame(tick);
    }
    draw();
    requestAnimationFrame(tick);
  }
  function inspectPart(id = "N-24", paint) {
    const src =
      NovaOrders.products.find((p) => p.sku === id) || NovaOrders.products[0];
    showModal(
      src.name + " · " + src.sku,
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px">' +
        NovaOrders.products
          .map((p) =>
            button(
              p.sku,
              "part-view",
              p === src ? "btn-small btn-primary" : "btn-small",
              'data-id="' + p.sku + '"',
            ),
          )
          .join("") +
        '</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(245px,100%),1fr));gap:14px"><div><strong>Mẫu 3D ' +
        (paint ? "· Màu đặt hàng" : "") +
        '</strong><canvas id="part-canvas" width="720" height="530" style="display:block;width:100%;background:radial-gradient(#f8fafb,#dce4e7);border-radius:12px;touch-action:none;cursor:grab;margin-top:8px"></canvas></div><div><strong>Ảnh trong cửa hàng</strong><img style="width:100%;aspect-ratio:720/530;object-fit:contain;background:#e7ebed;border-radius:12px;display:block;margin-top:8px" src="' +
        productImages[src.image] +
        '" alt="' +
        esc(src.name) +
        '"></div></div><p>' +
        esc(src.description) +
        '</p><p>Kéo trên mẫu để xoay. Cuộn để phóng to hoặc thu nhỏ.</p><button class="btn" id="part-reset">Góc ban đầu</button> <button class="btn" id="part-top">Nhìn từ trên</button> <button class="btn" id="part-turn">Xoay 90°</button>',
      "",
      true,
    );
    const canvas = $("part-canvas"),
      parts = Object.create(window.NovaFactoryScene.prototype)._part(
        src.sku,
        paint,
        true,
      );
    let a, t, z, start;
    const draw = () => partRender(canvas, parts, a, t, z);
    const reset = () => {
      a = 0.5;
      t = ["R-16", "CNC"].includes(src.sku)
        ? 0.72
        : src.sku === "N-24"
          ? 0.24
          : 0.39;
      z = 1;
      draw();
    };
    $("part-reset").onclick = reset;
    $("part-top").onclick = () => {
      t = Math.PI / 2;
      a = 0;
      draw();
    };
    $("part-turn").onclick = () => {
      a += Math.PI / 2;
      draw();
    };
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      start = [e.clientX, e.clientY, a, t];
    };
    canvas.onpointermove = (e) => {
      if (start) {
        a = start[2] - (e.clientX - start[0]) * 0.012;
        t = Math.max(
          0,
          Math.min(Math.PI / 2, start[3] + (e.clientY - start[1]) * 0.01),
        );
        draw();
      }
    };
    canvas.onlostpointercapture = () => (start = null);
    canvas.onwheel = (e) => {
      e.preventDefault();
      z = Math.min(2.6, Math.max(0.7, z - e.deltaY * 0.001));
      draw();
    };
    reset();
  }
  function showSelection(value) {
    if (value.type === "route")
      return routeView(value.id, value.paint, value.k, value.t);
    if (value.type === "part") return inspectPart(value.id, value.paint);
    if (value.type === "staff" && $("nv-form") && !$("nv-form").hidden) {
      Team.editSpeaker(value.id);
      return;
    }
    if (value.type === "agent") agentDetail(value.id);
    else if (value.type === "staff") staffDetail(value.id);
    else areaDetail(value.id);
  }
  function showAreas() {
    showModal(
      D.areas.length + " khu vực nhà máy",
      '<div class="detail-grid">' +
        D.areas
          .map(
            (a) =>
              '<button class="search-result" data-action="area-detail" data-id="' +
              a.id +
              '">' +
              icon(agentIcon[a.agent]) +
              "<span>" +
              esc(a.name) +
              "<small>" +
              esc(
                D.departments.find((d) => d.id === a.departmentId)?.name ||
                  agent(a.agent).department,
              ) +
              "</small></span></button>",
          )
          .join("") +
        "</div>",
      "",
      true,
    );
  }

  function notifications() {
    const items = S.materials
      .filter((m) => m.stock < m.minStock)
      .map((m) => ({
        title: "Tồn kho thấp: " + m.name,
        detail: "Còn " + m.stock + " " + m.unit + " · Tối thiểu " + m.minStock,
        action: "stock-modal",
        id: m.id,
        icon: "inventory",
      }));
    S.equipment
      .filter((e) => e.health < 80)
      .forEach((e) =>
        items.push({
          title: "Theo dõi " + e.name,
          detail: "Sức khỏe " + e.health + "% · " + e.status,
          action: "maintain",
          id: e.id,
          icon: "equipment",
        }),
      );
    if (S.workflow?.status === "waiting")
      items.unshift({
        title: "Quy trình đang chờ phê duyệt",
        detail:
          S.workflow.id +
          " · " +
          selectedWorkflow().steps[S.workflow.step].title,
        action: "approval-detail",
        icon: "shield",
      });
    showModal(
      "Thông báo & cảnh báo",
      '<div class="search-results">' +
        (items
          .map(
            (i) =>
              '<button class="search-result" data-action="' +
              i.action +
              '" data-id="' +
              (i.id || "") +
              '">' +
              icon(i.icon) +
              "<span>" +
              esc(i.title) +
              "<small>" +
              esc(i.detail) +
              "</small></span>" +
              icon("chevron", "sm") +
              "</button>",
          )
          .join("") ||
          '<p class="empty-state">Không có cảnh báo cần xử lý.</p>') +
        "</div>",
    );
  }
  function about() {
    showModal(
      "NOVA FACTORY · Mô hình đề tài",
      '<div class="detail-hero"><span class="entity-symbol">' +
        icon("factory") +
        '</span><div><h3>Nhà máy thông minh nhiều AI Agent</h3><p>Phiên bản 4.0 · Phòng ban, nhân viên và AI Agent</p></div></div><p class="text-small muted">' +
        D.meta.topic +
        '.</p><div class="detail-grid mt-20"><div class="detail-box"><h4>Có thể trải nghiệm</h4><ul><li>' +
        D.areas.length +
        " khu làm việc tương tác</li><li>" +
        D.departments.length +
        " phòng ban và " +
        D.staff.length +
        " nhân viên</li><li>" +
        D.agents.length +
        ' Agent chuyên trách</li><li>Tạo đơn, nhập kho, bảo trì</li><li>Quy trình có duyệt và nhật ký</li><li>Lưu dữ liệu và xuất báo cáo</li></ul></div><div class="detail-box"><h4>Phạm vi bản trình diễn</h4><ul><li>Dữ liệu và hành động được mô phỏng</li><li>Chưa gọi LLM hay điều khiển máy thật</li><li>Thay đổi lưu trên trình duyệt hiện tại</li><li>Kiến trúc máy chủ là bản thiết kế</li><li>Không cần nhập API key</li></ul></div></div>',
      button(
        "Xem kiến trúc hệ thống",
        "navigate",
        "btn-primary",
        'data-page="architecture"',
      ),
    );
  }

  // A single workflow instance owns the timer. Every step applies a real demo state mutation.
  function startWorkflow(type, context = {}) {
    if (!guard("run")) return false;
    if (activeWorkflow()) {
      toast(
        "Có quy trình đang thực hiện. Hãy hoàn tất hoặc dừng quy trình đó trước.",
        "error",
      );
      return false;
    }
    const wf = D.workflows.find((w) => w.id === type);
    if (!wf) return false;
    if (type === "order") {
      const chosen =
        S.orders.find((o) => o.id === context.orderId) ||
        S.orders.find(
          (o) => o.id === S.selectedOrder && o.status !== "Hoàn thành",
        ) ||
        S.orders.find((o) => o.status !== "Hoàn thành");
      if (!chosen) {
        toast("Tất cả đơn đã hoàn thành. Hãy tạo một đơn mới.", "error");
        return false;
      }
      if (chosen.status === "Hoàn thành") {
        toast("Đơn này đã hoàn thành.", "error");
        return false;
      }
      context = {
        ...context,
        orderId: chosen.id,
        batch: Math.max(0, chosen.quantity - chosen.completed),
      };
      S.selectedOrder = chosen.id;
    }
    if (type === "maintenance")
      context.equipmentId = context.equipmentId || "WELD-02";
    if (type === "quality") {
      const chosen = context.orderId
        ? S.orders.find((o) => o.id === context.orderId)
        : S.orders.find((o) => o.status === "Chờ duyệt" && o.completed > 0) ||
          S.orders.find((o) => o.completed > 0 && o.status !== "Hoàn thành");
      if (!chosen || chosen.completed <= 0) {
        toast(
          "Chưa có lô đã sản xuất để kiểm định. Hãy hoàn tất gia công trước.",
          "error",
        );
        return false;
      }
      context = { ...context, orderId: chosen.id };
    }
    S.selectedFlow = type;
    S.workflow = {
      id:
        "WF-" +
        String(S.history.length + 1).padStart(4, "0") +
        "-" +
        Date.now().toString().slice(-4),
      type,
      status: "running",
      step: 0,
      startedAt: now(),
      context,
      results: [],
    };
    audit(
      "NOVA Orchestrator",
      "Bắt đầu " + wf.name,
      S.workflow.id,
      "Đang thực hiện",
    );
    closeModal();
    if (["home", "agents"].includes(currentPage)) refreshLive();
    else navigate("agents");
    scheduleStep(650);
    toast("Đã khởi chạy: " + wf.name);
    return true;
  }
  function scheduleStep(delay = 1200) {
    clearTimeout(flowTimer);
    if (S.workflow?.status === "running")
      flowTimer = setTimeout(executeStep, delay);
  }
  function requiresApproval(step) {
    const key =
      step.action === "approve_energy" ? "human-energy" : "human-release";
    return step.approval && S.policies.find((p) => p.id === key)?.enabled;
  }
  function executeStep(approved = false) {
    const instance = S.workflow;
    if (!instance || instance.status !== "running") return;
    const wf = D.workflows.find((w) => w.id === instance.type),
      step = wf.steps[instance.step];
    if (!step) {
      completeWorkflow();
      return;
    }
    if (requiresApproval(step) && !approved) {
      instance.status = "waiting";
      audit(
        agent(step.agent).name,
        "Yêu cầu " + step.title.toLowerCase(),
        instance.id,
        "Chờ phê duyệt",
      );
      refreshLive();
      toast("Cần phê duyệt: " + step.title);
      return;
    }
    try {
      const result = applyStep(step, instance.context);
      instance.results.push({
        step: instance.step,
        action: step.action,
        at: now(),
        result,
      });
      S.agentTasks[step.agent]++;
      audit(
        agent(step.agent).name,
        step.title,
        instance.context.orderId || instance.context.equipmentId || instance.id,
        result,
        {
          next: wf.steps[instance.step + 1]?.agent,
          task: wf.steps[instance.step + 1]?.title,
        },
      );
      instance.step++;
      if (instance.step >= wf.steps.length) {
        completeWorkflow();
        return;
      }
      refreshLive();
      scheduleStep();
    } catch (error) {
      instance.status = "failed";
      instance.error = error.message;
      instance.endedAt = now();
      S.history.unshift(clone(instance));
      S.history = S.history.slice(0, 60);
      audit(
        "NOVA Orchestrator",
        "Dừng bước " + step.title,
        instance.id,
        error.message,
      );
      refreshLive();
      toast(error.message, "error");
    }
  }
  const materialBOM = [
    ["VT-001", 1],
    ["VT-005", 1],
    ["VT-004", 1],
  ];
  function releaseExcessReservation(order, quantity = order.quantity) {
    const remaining = Math.max(0, quantity - order.completed),
      reserved = Number(order.reserved || 0),
      excess = Math.max(0, reserved - remaining);
    if (excess) {
      materialBOM.forEach(([id, ratio]) => {
        S.materials.find((m) => m.id === id).stock += excess * ratio;
      });
      order.reserved = reserved - excess;
    }
    return excess;
  }
  function productionBlocker() {
    return S.equipment.find(
      (e) =>
        e.health <= 0 ||
        ["Hỏng", "Đã cô lập", "Đang bảo trì", "Chờ kiểm tra"].includes(
          e.status,
        ),
    );
  }
  function applyStep(step, ctx) {
    const order = S.orders.find((o) => o.id === ctx.orderId),
      machine = S.equipment.find(
        (e) => e.id === (ctx.equipmentId || "WELD-02"),
      );
    switch (step.action) {
      case "check_order":
        if (!order) throw new Error("Không tìm thấy đơn hàng.");
        return order.id + " · " + order.quantity + " sản phẩm";
      case "reserve_material": {
        releaseExcessReservation(order);
        const remaining = Math.max(0, order.quantity - order.completed),
          already = Number(order.reserved || 0),
          need = Math.max(0, remaining - already);
        const bom = materialBOM;
        const missing = bom
          .map(([id, ratio]) => ({
            m: S.materials.find((v) => v.id === id),
            qty: need * ratio,
          }))
          .filter((x) => x.m.stock < x.qty);
        if (missing.length) {
          order.status = "Chờ vật tư";
          throw new Error(
            "Thiếu vật tư: " +
              missing
                .map((x) => x.m.name + " cần " + x.qty + ", còn " + x.m.stock)
                .join("; ") +
              ". Nhập bổ sung rồi chạy lại.",
          );
        }
        bom.forEach(([id, ratio]) => {
          S.materials.find((v) => v.id === id).stock -= need * ratio;
        });
        order.reserved = already + need;
        ctx.batch = remaining;
        return need
          ? "Đã giữ vật tư cho " + need + " SP"
          : "Vật tư đã được giữ hoặc lô đã gia công";
      }
      case "schedule_production":
        if (productionBlocker())
          throw new Error(
            "Dây chuyền cần hoàn tất bảo trì và kiểm tra thiết bị trước khi sản xuất.",
          );
        order.status = "Đang sản xuất";
        ctx.scheduled = true;
        return "Đã phân bổ CNC-01, WELD-02 và ca A";
      case "produce": {
        if (productionBlocker())
          throw new Error(
            "Thiết bị chưa hoàn tất bảo trì và kiểm tra; không thể gia công.",
          );
        if (!S.running)
          throw new Error(
            "Nhà máy đang tạm dừng. Tiếp tục mô phỏng rồi chạy lại quy trình.",
          );
        const count = order.quantity - order.completed,
          virtualTime = (count * S.stats.idealCycleSeconds) / 0.95;
        order.completed = order.quantity;
        order.reserved = 0;
        order.status = "Chờ duyệt";
        S.stats.runSeconds += virtualTime;
        S.stats.plannedSeconds += virtualTime;
        S.stats.energyKwh += (S.stats.powerKw * virtualTime) / 3600;
        ctx.produced = count;
        return "Gia công xong " + count + " SP · cập nhật tiến độ đơn";
      }
      case "inspect_quality":
        order.qualityChecked = true;
        ctx.qc = true;
        return "QC-04 đã lập phiếu kiểm định cho " + order.quantity + " SP";
      case "approve_release":
        if (!order.qualityChecked)
          throw new Error("Lô chưa có kết quả kiểm định.");
        order.approved = true;
        return "Đã duyệt xuất lô " + order.id;
      case "ship_order":
        if (!order.approved) throw new Error("Chưa có xác nhận xuất lô.");
        order.shipped = true;
        order.status = "Hoàn thành";
        return "AGV-01 đã bàn giao lô; hoàn thành đơn";
      case "report_order":
        ctx.reported = true;
        return "Đã tổng hợp tiến độ, vật tư và kết quả bàn giao";
      case "detect_incident":
        ctx.wasRunning = S.running || S.resumeAfterMaintenance === true;
        machine.health = Math.min(machine.health, 38);
        machine.temp = 82;
        machine.status = "Cần kiểm tra";
        return machine.id + " · cảnh báo nhiệt độ 82 °C";
      case "isolate_machine":
        machine.status = "Đã cô lập";
        S.resumeAfterMaintenance =
          S.resumeAfterMaintenance === true || ctx.wasRunning === true;
        S.running = false;
        return "Đã cô lập " + machine.id + " trong mô phỏng";
      case "assign_technician":
        machine.status = "Đang bảo trì";
        ctx.technician = "Mai Khánh Linh";
        return "Phân công " + ctx.technician + " và nhóm bảo trì";
      case "repair_machine":
        machine.health = 98;
        machine.temp = 38;
        machine.status = "Chờ kiểm tra";
        S.stats.maintenanceCount++;
        S.stats.plannedSeconds += 1800;
        ctx.repaired = true;
        return "Đã bảo trì · sức khỏe 98% · thêm 30 phút dừng mô phỏng";
      case "validate_repair":
        if (!ctx.repaired) throw new Error("Chưa hoàn tất bảo trì.");
        ctx.validated = true;
        machine.status = "Đã kiểm tra";
        return "Thông số và mẫu kiểm tra đạt yêu cầu";
      case "resume_production": {
        if (!ctx.validated)
          throw new Error("Cần kiểm tra thiết bị trước khi chạy lại.");
        machine.status = "Đang chạy";
        const resume =
            ctx.wasRunning === true || S.resumeAfterMaintenance === true,
          blocked = productionBlocker();
        S.running = resume && !blocked;
        if (S.running || !resume) S.resumeAfterMaintenance = false;
        return blocked
          ? "Thiết bị đã phục hồi; dây chuyền tiếp tục dừng để xử lý " +
              blocked.id
          : S.running
            ? "Đã kiểm tra và khởi động lại dây chuyền"
            : "Thiết bị đã phục hồi; giữ trạng thái tạm dừng thủ công";
      }
      case "sample_batch":
        if (!order || order.completed <= 0)
          throw new Error("Chưa có sản phẩm đã gia công để lấy mẫu kiểm định.");
        ctx.sample = Math.min(10, order.completed);
        ctx.originalOrderStatus = order.status;
        return "Đã lấy " + ctx.sample + " mẫu từ " + order.id;
      case "trace_defect":
        ctx.cause = "Thông số tại công đoạn hàn";
        return "Truy vết WELD-02; đề xuất hiệu chỉnh thông số";
      case "adjust_machine":
        if (productionBlocker())
          throw new Error(
            "Cần hoàn tất bảo trì và kiểm tra thiết bị trước khi hiệu chỉnh chất lượng.",
          );
        machine.health = Math.max(machine.health, 90);
        machine.temp = Math.min(machine.temp, 55);
        machine.status = "Đang chạy";
        ctx.adjusted = true;
        return "Đã hiệu chỉnh công đoạn trong phạm vi mô phỏng";
      case "approve_quality":
        if (!ctx.sample || !ctx.adjusted)
          throw new Error("Chưa có mẫu sản phẩm và kết quả kiểm tra lại.");
        order.qualityChecked = true;
        order.approved = true;
        ctx.qualityApproved = true;
        return "Trưởng QC đã xác nhận kết quả kiểm định";
      case "release_batch":
        if (!ctx.qualityApproved) throw new Error("Chưa có phê duyệt QC.");
        if (order.completed >= order.quantity) {
          order.shipped = true;
          order.status = "Hoàn thành";
        }
        return "Đã giải phóng lô cho logistics";
      case "measure_energy":
        ctx.beforePower = S.stats.powerKw;
        ctx.beforeSpeed = S.speed;
        return "Công suất trước tối ưu: " + number(ctx.beforePower, 1) + " kW";
      case "propose_schedule":
        ctx.targetPower = Math.max(12, ctx.beforePower * 0.88);
        ctx.targetSpeed = Math.max(0.5, S.speed * 0.9);
        return "Đề xuất giảm tải 12% và tốc độ 10% trong mô phỏng";
      case "approve_energy":
        ctx.energyApproved = true;
        return "Phương án đã được người phụ trách xác nhận";
      case "apply_energy":
        if (!ctx.energyApproved) throw new Error("Chưa có xác nhận phương án.");
        S.stats.powerKw = ctx.targetPower;
        S.speed = ctx.targetSpeed;
        return "Công suất mục tiêu " + number(S.stats.powerKw, 1) + " kW";
      case "report_energy":
        ctx.savedPower = ctx.beforePower - S.stats.powerKw;
        return (
          "Mức giảm công suất mô phỏng: " + number(ctx.savedPower, 1) + " kW"
        );
      default:
        throw new Error("Bước quy trình chưa được hỗ trợ.");
    }
  }
  function completeWorkflow() {
    const w = S.workflow;
    w.status = "completed";
    w.endedAt = now();
    S.stats.completedWorkflows++;
    S.history.unshift(clone(w));
    S.history = S.history.slice(0, 60);
    audit(
      "NOVA Orchestrator",
      "Hoàn tất " + D.workflows.find((f) => f.id === w.type).name,
      w.id,
      "Hoàn thành",
    );
    clearTimeout(flowTimer);
    refreshLive();
    toast("Quy trình đã hoàn tất. Đơn hàng, kho và báo cáo đã được cập nhật.");
  }
  function approve() {
    if (!guard("approve")) return;
    if (S.workflow?.status !== "waiting") return;
    const step = selectedWorkflow().steps[S.workflow.step];
    audit(
      D.governance.roles[S.role].name,
      "Đã duyệt · " + step.title,
      S.workflow.id,
      "Đã phê duyệt",
    );
    S.workflow.status = "running";
    closeModal();
    executeStep(true);
  }
  function reject() {
    if (!guard("approve")) return;
    if (S.workflow?.status !== "waiting") return;
    S.workflow.status = "rejected";
    S.workflow.endedAt = now();
    S.history.unshift(clone(S.workflow));
    audit(
      D.governance.roles[S.role].name,
      "Từ chối đề xuất",
      S.workflow.id,
      "Từ chối",
    );
    closeModal();
    refreshLive();
    toast("Đã từ chối. Các bước sau không được thực hiện.");
  }
  function cancelWorkflow() {
    if (!guard("run")) return;
    const w = activeWorkflow();
    if (!w) return;
    clearTimeout(flowTimer);
    w.status = "cancelled";
    w.endedAt = now();
    S.history.unshift(clone(w));
    audit(
      "Người vận hành",
      "Dừng quy trình; giữ kết quả các bước đã xong",
      w.id,
      "Đã dừng",
    );
    refreshLive();
    toast("Đã dừng quy trình. Dữ liệu đã xử lý vẫn được giữ lại.");
  }
  function toggleWorkflowPause() {
    if (!guard("run")) return;
    if (!S.workflow) return;
    if (S.workflow.status === "running") {
      clearTimeout(flowTimer);
      S.workflow.status = "paused";
    } else if (S.workflow.status === "paused") {
      S.workflow.status = "running";
      scheduleStep();
    }
    save();
    refreshLive();
  }
  function updateScene() {
    if (!scene) return;
    const wf = activeWorkflow(),
      step = wf ? selectedWorkflow().steps[wf.step] : null;
    scene.setRunning(S.running);
    scene.setSpeed(S.speed);
    scene.update({
      staffJobs: S.staffJobs,
      activeAgents: step ? [step.agent] : [],
      running: S.running,
      speed: S.speed,
      incidentEquipment: S.equipment.find((e) => e.health < 45)?.area || null,
      equipment: S.equipment,
      workflow: wf ? { type: wf.type, step: wf.step, status: wf.status } : null,
    });
  }
  function refreshLive() {
    save();
    renderTopbar();
    if ($("orchestrator")) $("orchestrator").innerHTML = orchestratorHTML();
    if ($("home-metrics")) $("home-metrics").innerHTML = homeMetrics();
    if ($("home-activity")) $("home-activity").innerHTML = activityHTML(4);
    if ($("home-chart")) $("home-chart").innerHTML = productionChart();
    if ($("home-agents")) $("home-agents").innerHTML = agentStrip();
    if ($("workflow-steps")) {
      $("workflow-steps").innerHTML = workflowStepsHTML();
      $("workflow-title").textContent = selectedWorkflow().name;
    }
    if ($("scene-running-state"))
      $("scene-running-state").innerHTML =
        '<span class="status-dot"></span>' +
        (S.running ? "Đang vận hành mô phỏng" : "Đã tạm dừng");
    const pauseButton = document.querySelector(
      '.scene-controls [data-action="toggle-run"]',
    );
    if (pauseButton) {
      pauseButton.innerHTML = icon(S.running ? "pause" : "play");
      pauseButton.setAttribute(
        "aria-label",
        S.running ? "Tạm dừng mô phỏng" : "Tiếp tục mô phỏng",
      );
    }
    if (
      ["orders", "inventory", "equipment", "governance", "reports"].includes(
        currentPage,
      ) &&
      !$("modal-root").firstChild
    ) {
      const oldScroll = window.scrollY;
      ({
        orders: renderOrders,
        inventory: renderInventory,
        equipment: renderEquipment,
        governance: renderGovernance,
        reports: renderReports,
      })[currentPage]();
      window.scrollTo(0, oldScroll);
    }
    updateScene();
  }
  function setRunning(value) {
    if (!guard("write")) return false;
    const blocked = value ? productionBlocker() : null;
    if (blocked) {
      toast(
        "Cần hoàn tất bảo trì và kiểm tra " +
          blocked.id +
          " trước khi tiếp tục.",
        "error",
      );
      return false;
    }
    S.running = value;
    if (!value) {
      S.resumeAfterMaintenance = false;
      if (activeWorkflow()?.type === "maintenance")
        S.workflow.context.wasRunning = false;
    }
    audit(
      "Người vận hành",
      value ? "Tiếp tục mô phỏng nhà máy" : "Tạm dừng mô phỏng nhà máy",
      "Dây chuyền A",
      "Đã cập nhật",
    );
    refreshLive();
    return true;
  }
  function simulateIncident(machineId = "WELD-02") {
    if (!guard("write")) return false;
    const e = S.equipment.find((v) => v.id === machineId);
    if (!e) return false;
    S.resumeAfterMaintenance = S.running || S.resumeAfterMaintenance === true;
    e.health = 0;
    e.temp = 86;
    e.status = "Hỏng";
    S.running = false;
    audit(
      agent("energy").name,
      "Ghi nhận hỏng thiết bị",
      e.id,
      "Dây chuyền tạm dừng",
    );
    refreshLive();
    toast(
      e.name +
        " đã chuyển sang trạng thái hỏng. Chạy quy trình bảo trì để xử lý.",
      "error",
    );
    return true;
  }

  function csvCell(value) {
    let s = String(value ?? "");
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function download(name, content, type) {
    const a = document.createElement("a"),
      url = URL.createObjectURL(new Blob([content], { type }));
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function exportCSV(name, rows) {
    download(
      name,
      "\ufeff" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n"),
      "text/csv;charset=utf-8",
    );
    toast("Đã tạo tệp " + name);
  }
  function exportReport() {
    const m = metrics();
    exportCSV("NOVA_FACTORY_Bao_cao_phien.csv", [
      ["NOVA FACTORY", "BÁO CÁO PHIÊN MÔ PHỎNG"],
      [
        "Thời điểm xuất",
        new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }),
      ],
      ["Phạm vi", D.meta.dataNotice],
      [],
      ["Chỉ số", "Giá trị", "Đơn vị"],
      ["Sản phẩm đạt", m.good, "SP"],
      ["Sản phẩm loại", S.stats.rejected, "SP"],
      ["Khả dụng A", (m.a * 100).toFixed(2), "%"],
      ["Hiệu năng P", (m.p * 100).toFixed(2), "%"],
      ["Chất lượng Q", (m.q * 100).toFixed(2), "%"],
      ["OEE A*P*Q", (m.oee * 100).toFixed(2), "%"],
      ["Điện năng", S.stats.energyKwh.toFixed(3), "kWh"],
      ["Quy trình hoàn thành", S.stats.completedWorkflows, "lượt"],
      [],
      [
        "Mã đơn",
        "Khách hàng",
        "Sản phẩm",
        "Số lượng",
        "Hoàn thành",
        "Trạng thái",
      ],
      ...S.orders.map((o) => [
        o.id,
        o.customer,
        o.product,
        o.quantity,
        o.completed,
        o.status,
      ]),
    ]);
  }
  function teamLabel(id) {
    return (
      D.staff.filter((p) => p.departmentId === id).length +
      " nhân viên · Phòng ban"
    );
  }
  function showSearch() {
    showModal(
      "Tìm kiếm trong nhà máy",
      '<label class="visually-hidden" for="global-query">Tìm kiếm toàn hệ thống</label><input id="global-query" placeholder="Tìm đơn hàng, vật tư, nhân sự, Agent…" autocomplete="off"><div class="search-results" id="search-results"></div>',
    );
    updateSearch("");
    requestAnimationFrame(() => $("global-query")?.focus());
  }
  function updateSearch(text) {
    const q = normalize(text),
      all = [
        ...D.departments.map((d) => ({
          name: d.name,
          detail: teamLabel(d.id),
          action: "department-detail",
          id: d.id,
          icon: d.icon,
        })),
        ...nav.map((n) => ({
          name: n.label,
          detail: "Trang nghiệp vụ",
          action: "navigate",
          page: n.id,
          icon: n.icon,
        })),
        ...D.agents.map((a) => ({
          name: a.name,
          detail: a.department,
          action: "agent-detail",
          id: a.id,
          icon: "agents",
        })),
        ...S.orders.map((o) => ({
          name: o.id + " · " + o.product,
          detail: o.customer,
          action: "order-detail",
          id: o.id,
          icon: "orders",
        })),
        ...D.staff.map((p) => ({
          name: p.name,
          detail: p.role,
          action: "staff-detail",
          id: p.id,
          icon: "people",
        })),
        ...S.materials.map((m) => ({
          name: m.name,
          detail: m.id + " · tồn " + m.stock + " " + m.unit,
          action: "stock-modal",
          id: m.id,
          icon: "inventory",
        })),
      ];
    const match = all
      .filter((i) => normalize(i.name + " " + i.detail).includes(q))
      .slice(0, 10);
    $("search-results").innerHTML =
      match
        .map(
          (i) =>
            '<button class="search-result" data-action="' +
            i.action +
            '" ' +
            (i.page ? 'data-page="' + i.page + '"' : 'data-id="' + i.id + '"') +
            ">" +
            icon(i.icon) +
            "<span>" +
            esc(i.name) +
            "<small>" +
            esc(i.detail) +
            "</small></span></button>",
        )
        .join("") || '<p class="empty-state">Không tìm thấy kết quả.</p>';
  }
  function renderAssistant() {
    if (!assistantOpen) {
      $("assistant-root").innerHTML =
        '<button class="command-fab" data-action="assistant-open" aria-label="Mở trợ lý điều phối">' +
        icon("agents") +
        "<span>Trợ lý điều phối</span></button>";
      return;
    }
    $("assistant-root").innerHTML =
      '<section class="assistant-panel" aria-label="Trợ lý điều phối mô phỏng"><div class="assistant-header">' +
      icon("agents") +
      '<div><strong>NOVA Assistant</strong><small>Trợ lý theo kịch bản · Không gọi API</small></div><button class="icon-button" data-action="assistant-close" aria-label="Đóng trợ lý">' +
      icon("close", "sm") +
      '</button></div><div class="assistant-messages" id="chat-messages">' +
      chatMessages
        .map(
          (m) =>
            '<div class="chat-bubble ' +
            (m.type === "user" ? "user" : "") +
            '">' +
            esc(m.text) +
            "</div>",
        )
        .join("") +
      '</div><div class="assistant-quick">' +
      ["Kiểm tra kho", "Tạo đơn hàng 12 màu vàng", "Bảo trì máy 2"]
        .map(
          (t) =>
            '<button data-action="quick-command" data-command="' +
            t +
            '">' +
            t +
            "</button>",
        )
        .join("") +
      '</div><form class="assistant-form" id="command-form"><label class="visually-hidden" for="command-input">Lệnh điều phối</label><input id="command-input" placeholder="Nhập lệnh bằng tiếng Việt…" maxlength="240" autocomplete="off"><button type="submit" aria-label="Gửi lệnh">' +
      icon("send") +
      "</button></form></section>";
    const box = $("chat-messages");
    box.scrollTop = box.scrollHeight;
  }
  function command(raw) {
    const q = normalize(raw).trim(),
      match = q.match(/[+-]?\d+(?:[.,]\d+)?/),
      n = match ? Number(match[0].replace(",", ".")) : null;
    let result = "";
    if (/\b(tao\s+)?don hang\b/.test(q)) {
      if (!guard("create")) return "Vai trò này không có quyền tạo đơn.";
      const qty = n === null ? 12 : n;
      if (!Number.isInteger(qty) || qty < 1 || qty > 10000)
        return "Số lượng cần là số nguyên từ 1 đến 10.000.";
      const colorText =
        q.match(
          /\bmau\s+(xanh ngoc|xanh duong|xanh la|xanh|do|vang|trang)\b/,
        )?.[1] || "xanh ngoc";
      const colors = {
        "xanh ngoc": "#14b8a6",
        "xanh duong": "#3b82f6",
        xanh: "#3b82f6",
        "xanh la": "#22c55e",
        do: "#ef4444",
        vang: "#eab308",
        trang: "#f8fafc",
      };
      const o = {
        id: "NF-" + String(S.nextOrder++).padStart(4, "0"),
        customer: "Đơn qua trợ lý",
        product: "Sản phẩm mô phỏng",
        quantity: qty,
        completed: 0,
        due: "2026-12-18",
        priority: "Bình thường",
        status: "Chờ duyệt",
        color: colors[colorText],
        createdAt: now(),
      };
      S.orders.unshift(o);
      S.selectedOrder = o.id;
      audit("NOVA Assistant", "Tạo đơn hàng theo lệnh", o.id, "Đã tạo");
      refreshLive();
      result =
        "Đã tạo " +
        o.id +
        ": " +
        qty +
        " sản phẩm. Mở Đơn hàng và chọn Điều phối để chạy quy trình.";
    } else if (/\b(them|nhap) vat tu\b/.test(q)) {
      if (!guard("write")) return "Vai trò này không có quyền nhập vật tư.";
      if (!Number.isInteger(n) || n < 1 || n > 100000)
        return "Nhập số lượng nguyên từ 1 đến 100.000, ví dụ: thêm vật tư 50.";
      const m = S.materials[0];
      m.stock += n;
      audit(
        "NOVA Assistant",
        "Nhập bổ sung " + n + " " + m.unit,
        m.id,
        "Đã nhập",
      );
      refreshLive();
      result =
        "Đã thêm " +
        n +
        " tấm phôi thép. Tồn kho hiện tại: " +
        m.stock +
        " tấm.";
    } else if (q.includes("bao tri")) {
      const id = S.equipment[(n || 2) - 1]?.id;
      if (!id) return "Chọn thiết bị từ 1 đến 6.";
      result = startWorkflow("maintenance", { equipmentId: id })
        ? "Đã mở quy trình bảo trì " +
          id +
          ". Bạn theo dõi từng bước tại Điều phối AI Agent."
        : "Chưa thể chạy quy trình; xem thông báo trên màn hình.";
    } else if (/\bmay\s+\d+\s+hong\b/.test(q)) {
      const id = S.equipment[(n || 2) - 1]?.id;
      if (!id) return "Chọn máy từ 1 đến 6.";
      result = simulateIncident(id)
        ? "Đã tạo sự cố " +
          id +
          " và dừng dây chuyền trong mô phỏng. Gõ “bảo trì máy " +
          n +
          "” để xử lý."
        : "Không tạo sự cố; vai trò hiện tại không có quyền thực hiện.";
    } else if (q.includes("kiem tra kho")) {
      result =
        "Tồn kho: " +
        S.materials
          .map((m) => m.name + " " + m.stock + " " + m.unit)
          .join("; ") +
        ".";
    } else if (q.includes("tang toc") || q.includes("giam toc")) {
      if (!guard("write")) return "Vai trò này chỉ có quyền xem.";
      S.speed = Math.max(
        0.5,
        Math.min(3, S.speed + (q.includes("tang toc") ? 0.25 : -0.25)),
      );
      S.stats.powerKw = 12 + 20.4 * Math.pow(S.speed, 1.3);
      audit(
        "NOVA Assistant",
        "Điều chỉnh tốc độ",
        "Dây chuyền A",
        number(S.speed, 2) + "×",
      );
      refreshLive();
      result = "Tốc độ mô phỏng: " + number(S.speed, 2) + "×.";
    } else if (q === "dung" || q.includes("tam dung")) {
      result = setRunning(false)
        ? "Đã tạm dừng mô phỏng nhà máy."
        : "Chưa thể tạm dừng; xem thông báo quyền trên màn hình.";
    } else if (q === "chay" || q.includes("tiep tuc")) {
      result = setRunning(true)
        ? "Đã tiếp tục mô phỏng nhà máy."
        : "Chưa thể tiếp tục; cần quyền vận hành và thiết bị đã hoàn tất kiểm tra.";
    } else if (q.includes("nang luong")) {
      result = startWorkflow("energy")
        ? "Đã gửi yêu cầu tối ưu năng lượng. Quy trình sẽ chờ bạn duyệt trước khi áp dụng."
        : "Chưa khởi chạy tối ưu năng lượng; xem thông báo trên màn hình.";
    } else if (q.includes("chat luong")) {
      result = startWorkflow("quality")
        ? "Đã gửi yêu cầu kiểm soát chất lượng lô."
        : "Chưa khởi chạy kiểm định; cần lô đã sản xuất và quyền điều phối.";
    } else if (q.includes("bao cao")) {
      navigate("reports");
      result = "Đã mở báo cáo phiên. Bạn có thể xuất CSV hoặc in báo cáo.";
    } else
      result =
        "Tôi hỗ trợ: “tạo đơn hàng 12 màu vàng”, “thêm vật tư 50”, “kiểm tra kho”, “bảo trì máy 2”, “máy 2 hỏng”, “tăng tốc”, “giảm tốc”, “dừng”, “tiếp tục”, “tối ưu năng lượng”, “báo cáo”.";
    return result;
  }
  function submitCommand(raw) {
    if (!raw.trim()) return;
    chatMessages.push({ type: "user", text: raw });
    let response;
    try {
      response = command(raw);
    } catch (error) {
      response = "Chưa thực hiện được: " + error.message;
    }
    chatMessages.push({ type: "assistant", text: response });
    while (chatMessages.length > 42) chatMessages.shift();
    assistantOpen = true;
    renderAssistant();
    $("command-input")?.focus();
  }

  document.addEventListener("click", (event) => {
    const b = event.target.closest("[data-action]");
    if (!b) {
      if (event.target.hasAttribute("data-modal-backdrop")) closeModal();
      return;
    }
    const action = b.dataset.action,
      id = b.dataset.id;
    if (
      Team.action(action, id) ||
      ORG.handleClick(action, b) ||
      handleInbox(action, b)
    )
      return;
    switch (action) {
      case "route":
        routeView(id);
        break;
      case "part-view":
        inspectPart(id);
        break;
      case "navigate":
        closeModal();
        navigate(b.dataset.page);
        break;
      case "menu":
        $("sidebar").classList.toggle("open");
        $("sidebar-backdrop").classList.toggle("visible");
        break;
      case "new-order":
        showOrderForm();
        break;
      case "edit-order":
        showOrderForm(id);
        break;
      case "order-detail":
        orderDetail(id);
        break;
      case "order-run":
        startWorkflow("order", { orderId: id });
        break;
      case "stock-modal":
        stockModal(id);
        break;
      case "maintain":
        startWorkflow("maintenance", { equipmentId: id });
        break;
      case "simulate-incident":
        simulateIncident();
        break;
      case "agent-detail":
        agentDetail(id);
        break;
      case "area-detail":
        areaDetail(id);
        break;
      case "staff-detail":
        staffDetail(id);
        break;
      case "staff-job-form":
        showStaffJobForm(id);
        break;
      case "staff-job-cancel":
        cancelStaffJob(id);
        break;
      case "staff-job-clear":
        if (!guard("write")) break;
        S.staffJobs = S.staffJobs.filter((j) => j.status === "active");
        save();
        updateScene();
        b.blur();
        refreshStaffJobs();
        break;
      case "staff-job-speed":
        if (!guard("run")) break;
        S.speed = Number(b.dataset.speed);
        save();
        updateScene();
        b.blur();
        refreshStaffJobs();
        break;
      case "areas":
        showAreas();
        break;
      case "focus-area":
        closeModal();
        if (currentPage !== "home") {
          navigate("home");
          requestAnimationFrame(() =>
            requestAnimationFrame(() => scene?.focusArea(id)),
          );
        } else scene?.focusArea(id);
        break;
      case "focus-staff": {
        b.blur();
        closeModal();
        layer = "staff";
        const focus = () => {
          scene?.setLayer("staff");
          scene?.focusStaff(id);
          $("scene-card")?.scrollIntoView({
            block: "start",
            behavior: "smooth",
          });
          document
            .querySelectorAll("[data-action=layer]")
            .forEach((el) =>
              el.classList.toggle("active", el.dataset.layer === "staff"),
            );
        };
        if (currentPage !== "home") {
          navigate("home");
          requestAnimationFrame(() => requestAnimationFrame(focus));
        } else focus();
        break;
      }
      case "focus-agent":
        closeModal();
        if (currentPage !== "home") {
          navigate("home");
          requestAnimationFrame(() =>
            requestAnimationFrame(() => scene?.focusAgent(id)),
          );
        } else scene?.focusAgent(id);
        break;
      case "about":
        about();
        break;
      case "zalo27":
        sendV27();
        break;
      case "notifications":
        notifications();
        break;
      case "search":
        showSearch();
        break;
      case "close-modal":
        closeModal();
        break;
      case "dock-hold": {
        if (!scene || !guard("write")) break;
        const gate = scene._dockTick(0);
        gate.hold = !gate.hold;
        b.textContent = gate.hold ? "Về tự động" : "Giữ cổng mở";
        b.setAttribute("aria-pressed", String(gate.hold));
        if (!S.running) toast("Tiếp tục mô phỏng để cổng hoạt động.");
        break;
      }
      case "dock-log": {
        const log = scene?.dock?.log || [];
        showModal(
          "Nhật ký giao nhận",
          '<p class="form-hint">60 sự kiện gần nhất trong phiên mô phỏng này, theo giờ Việt Nam.</p><div class="iHistory">' +
            (log.length
              ? log
                  .map(
                    (e) =>
                      "<div><span>" +
                      esc(e.msg) +
                      "</span><small>" +
                      new Date(e.at).toLocaleTimeString("vi-VN", {
                        timeZone: "Asia/Ho_Chi_Minh",
                      }) +
                      "</small></div>",
                  )
                  .join("")
              : "<p>Đang chờ xe đầu tiên.</p>") +
            "</div>",
          button("Đóng", "close-modal"),
        );
        break;
      }
      case "office-angle":
        scene?.openOffice($("office-select").value, id);
        break;
      case "bay-eye":
        scene?.followDelivery(Number(id));
        break;
      case "line-eye":
        scene?.focusLine(Number(id));
        break;
      case "view":
        camera = b.dataset.view;
        plantCaption(camera);
        scene?.setView(camera);
        document
          .querySelectorAll("[data-action=view]")
          .forEach((el) =>
            el.classList.toggle("active", el.dataset.view === camera),
          );
        break;
      case "layer":
        layer = b.dataset.layer;
        scene?.setLayer(layer);
        document
          .querySelectorAll("[data-action=layer]")
          .forEach((el) =>
            el.classList.toggle("active", el.dataset.layer === layer),
          );
        break;
      case "reset-view":
        plantCaption("nova");
        camera = "iso";
        scene?.reset();
        layer = "all";
        scene?.setLayer(layer);
        document
          .querySelectorAll("[data-action=layer]")
          .forEach((el) =>
            el.classList.toggle("active", el.dataset.layer === layer),
          );
        document
          .querySelectorAll("[data-action=view]")
          .forEach((el) =>
            el.classList.toggle("active", el.dataset.view === "iso"),
          );
        break;
      case "fullscreen": {
        const card = $("scene-card");
        if (document.fullscreenElement) document.exitFullscreen?.();
        else if (card.requestFullscreen)
          card.requestFullscreen().catch(() => {
            card.classList.toggle("scene-fullscreen");
            scene?.resize();
          });
        else {
          card.classList.toggle("scene-fullscreen");
          scene?.resize();
        }
        break;
      }
      case "toggle-run":
        setRunning(!S.running);
        break;
      case "lens-cycle": {
        const i = D.staff.findIndex((p) => p.id === scene?._followStaff);
        const demo = [7, 32, 8, 25, 0, 23, 18, 44, 22, 12];
        const idx = demo[(demo.indexOf(i) + 1) % demo.length];
        layer = "staff";
        scene?.focusStaff(D.staff[idx].id);
        document
          .querySelectorAll("[data-action=layer]")
          .forEach((el) =>
            el.classList.toggle("active", el.dataset.layer === "staff"),
          );
        break;
      }
      case "staff-shifts":
        allStaffShifts = !allStaffShifts;
        scene?.update({ allShifts: allStaffShifts });
        b.textContent = allStaffShifts ? "Tất cả ca (demo)" : "Theo ca A/B";
        b.setAttribute("aria-pressed", String(allStaffShifts));
        toast(
          allStaffShifts
            ? "Minh họa tất cả 64 nhân viên cùng làm việc."
            : "Hiển thị nhân viên làm việc theo ca mẫu.",
        );
        break;
      case "run-workflow":
        startWorkflow(S.selectedFlow);
        break;
      case "pause-workflow":
        toggleWorkflowPause();
        break;
      case "cancel-workflow":
        cancelWorkflow();
        break;
      case "approve":
        approve();
        break;
      case "reject":
        reject();
        break;
      case "approval-detail":
        closeModal();
        navigate("governance");
        break;
      case "policy":
        if (!guard("governance")) break;
        {
          const p = S.policies.find((p) => p.id === id);
          p.enabled = !p.enabled;
          audit(
            "Quản trị hệ thống",
            (p.enabled ? "Bật" : "Tắt") + " chính sách",
            p.title,
            "Đã cập nhật",
          );
          refreshLive();
        }
        break;
      case "export-report":
        exportReport();
        break;
      case "export-inventory":
        exportCSV("NOVA_FACTORY_Ton_kho.csv", [
          ["Mã", "Vật tư", "Đơn vị", "Tồn", "Tối thiểu", "Nhà cung cấp"],
          ...S.materials.map((m) => [
            m.id,
            m.name,
            m.unit,
            m.stock,
            m.minStock,
            m.supplier,
          ]),
        ]);
        break;
      case "export-audit":
        exportCSV("NOVA_FACTORY_Nhat_ky.csv", [
          ["Thời gian", "Tác nhân", "Hành động", "Đối tượng", "Kết quả"],
          ...S.audit.map((a) => [a.at, a.actor, a.action, a.target, a.result]),
        ]);
        break;
      case "export-data":
        download(
          "NOVA_FACTORY_Snapshot.json",
          JSON.stringify(
            { notice: D.meta.dataNotice, exportedAt: now(), state: S },
            null,
            2,
          ),
          "application/json",
        );
        toast("Đã xuất bản sao dữ liệu mô phỏng.");
        break;
      case "print":
        window.print();
        break;
      case "reset-dialog":
        if (!guard("governance")) break;
        showModal(
          "Đặt lại dữ liệu mô phỏng",
          '<p class="text-small muted">Đơn hàng, vật tư và nhật ký bạn đã tạo trong bản demo sẽ được thay bằng dữ liệu mẫu ban đầu. Bạn có thể sao lưu JSON trước khi đặt lại.</p>',
          button("Hủy", "close-modal") +
            button("Sao lưu trước", "export-data") +
            button("Đặt lại bản demo", "reset-demo", "btn-danger"),
        );
        break;
      case "reset-demo":
        if (!guard("governance")) break;
        clearTimeout(flowTimer);
        for (const j of S.staffJobs.filter((j) => j.status === "active"))
          Team.job({ ...j, endedAt: now() }, "cancel");
        S = freshState();
        save();
        closeModal();
        renderPage();
        toast("Đã khôi phục dữ liệu mẫu.");
        break;
      case "assistant-open":
        assistantOpen = true;
        renderAssistant();
        $("command-input")?.focus();
        break;
      case "assistant-close":
        assistantOpen = false;
        renderAssistant();
        break;
      case "quick-command":
        submitCommand(b.dataset.command);
        break;
    }
  });
  $("sidebar-backdrop").addEventListener("click", () => {
    $("sidebar").classList.remove("open");
    $("sidebar-backdrop").classList.remove("visible");
  });
  document.addEventListener("change", (event) => {
    if (ORG.handleChange(event)) return;
    if (event.target.id === "staff-lens") {
      if (event.target.value) {
        layer = "staff";
        scene?.focusStaff(event.target.value);
      } else {
        camera = "iso";
        scene?.reset();
        layer = "all";
        scene?.setLayer(layer);
      }
      document
        .querySelectorAll("[data-action=layer]")
        .forEach((el) =>
          el.classList.toggle("active", el.dataset.layer === layer),
        );
      return;
    }
    if (event.target.id === "staff-job-person") {
      const p = D.staff.find((p) => p.id === event.target.value);
      if (p) {
        $("staff-job-name").value = p.task;
        $("staff-job-location").textContent =
          p.department +
          " · " +
          (D.areas.find((a) => a.id === p.areaId)?.name || "");
      }
    }
    if (event.target.id === "workflow-select") {
      S.selectedFlow = event.target.value;
      save();
      refreshLive();
    }
    if (event.target.id === "table-filter") {
      filter = event.target.value;
      updateTable();
    }
    if (event.target.id === "role-select") {
      S.role = Number(event.target.value);
      audit(
        "Người dùng demo",
        "Chuyển vai trò mô phỏng",
        D.governance.roles[S.role].name,
        "Đã cập nhật",
      );
      renderTopbar();
      renderGovernance();
      toast("Vai trò mô phỏng: " + D.governance.roles[S.role].name);
    }
  });
  document.addEventListener("input", (event) => {
    if (ORG.handleInput(event)) return;
    if (event.target.id === "table-query") {
      query = event.target.value;
      updateTable();
    }
    if (event.target.id === "global-query") updateSearch(event.target.value);
  });
  function updateTable() {
    const render = {
      inbox: inboxRows,
      orders: orderRows,
      inventory: inventoryRows,
      people: peopleRows,
      governance: auditRows,
    }[currentPage];
    if (render && $("table-rows")) $("table-rows").innerHTML = render();
  }
  document.addEventListener("submit", (event) => {
    if (event.target.id === "staff-job-form") {
      event.preventDefault();
      createStaffJob(event.target);
      return;
    }
    if (event.target.id === "command-form") {
      event.preventDefault();
      const val = $("command-input").value;
      submitCommand(val);
      return;
    }
    if (event.target.id === "order-form") {
      event.preventDefault();
      if (!guard("create")) return;
      const form = event.target,
        f = new FormData(form),
        qty = Number(f.get("quantity")),
        id = form.dataset.id,
        existing = S.orders.find((o) => o.id === id),
        customer = String(f.get("customer") || "").trim(),
        product = String(f.get("product") || "").trim();
      if (
        !customer ||
        !product ||
        !Number.isInteger(qty) ||
        qty < Math.max(1, existing?.completed || 1) ||
        qty > 10000
      ) {
        $("form-error").innerHTML =
          '<p class="form-error">Kiểm tra tên khách hàng, sản phẩm và số lượng từ ' +
          Math.max(1, existing?.completed || 1) +
          " đến 10.000.</p>";
        return;
      }
      if (existing && activeWorkflow()?.context.orderId === id) {
        $("form-error").innerHTML =
          '<p class="form-error">Đơn đang được xử lý. Hãy hoàn tất hoặc dừng quy trình trước khi chỉnh sửa.</p>';
        return;
      }
      const released = existing ? releaseExcessReservation(existing, qty) : 0;
      const o = existing || {
        id: "NF-" + String(S.nextOrder++).padStart(4, "0"),
        completed: 0,
        createdAt: now(),
        status: "Chờ duyệt",
      };
      Object.assign(o, {
        customer,
        product,
        quantity: qty,
        due: f.get("due"),
        priority: f.get("priority"),
        color: f.get("color"),
      });
      if (existing && o.completed < qty && o.status === "Hoàn thành") {
        o.status = "Chờ duyệt";
        o.approved = false;
        o.shipped = false;
        o.qualityChecked = false;
      }
      if (!existing) S.orders.unshift(o);
      S.selectedOrder = o.id;
      audit(
        "Người vận hành",
        existing ? "Chỉnh sửa đơn hàng" : "Tạo đơn hàng",
        o.id,
        "Đã lưu" +
          (released ? " · Hoàn vật tư giữ dư cho " + released + " SP" : ""),
      );
      closeModal();
      refreshLive();
      toast("Đã lưu " + o.id + " · " + qty + " sản phẩm.");
    }
    if (event.target.id === "stock-form") {
      event.preventDefault();
      if (!guard("write")) return;
      const f = new FormData(event.target),
        qty = Number(f.get("quantity")),
        m = S.materials.find((m) => m.id === f.get("material"));
      if (!m || !Number.isInteger(qty) || qty <= 0 || qty > 100000) {
        $("form-error").innerHTML =
          '<p class="form-error">Số lượng phải là số nguyên từ 1 đến 100.000.</p>';
        return;
      }
      m.stock += qty;
      audit(
        "Người vận hành",
        "Nhập " +
          qty +
          " " +
          m.unit +
          " · " +
          String(f.get("reference") || "Phiếu nhập"),
        m.id + " " + m.name,
        "Đã nhập kho",
      );
      closeModal();
      refreshLive();
      toast(
        "Đã nhập " + qty + " " + m.unit + ". Tồn hiện tại: " + m.stock + ".",
      );
    }
  });
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      showSearch();
    }
    if (event.key === "Escape") {
      if ($("modal-root").firstChild) closeModal();
      else if (assistantOpen) {
        assistantOpen = false;
        renderAssistant();
      } else {
        $("sidebar").classList.remove("open");
        $("sidebar-backdrop").classList.remove("visible");
      }
    }
    if (event.key === "Tab" && $("modal-root").firstChild) {
      const list = [
        ...$("modal-root").querySelectorAll(
          "button:not([disabled]),input,select,textarea,a[href]",
        ),
      ].filter((el) => el.offsetParent !== null);
      if (!list.length) return;
      const first = list[0],
        last = list[list.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  window.addEventListener("hashchange", () => {
    const page = location.hash.slice(1);
    if (PORTAL_DEMO && ["", "shop", "tracking"].includes(page)) {
      location.reload();
      return;
    }
    if (page !== currentPage) navigate(page || "inbox");
  });
  window.addEventListener("beforeunload", save);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) save();
  });
  let previousTick = performance.now(),
    saveTicks = 0;
  setInterval(() => {
    const tick = performance.now(),
      dt = Math.min(2, (tick - previousTick) / 1000);
    previousTick = tick;
    if (document.hidden) return;
    if (scene && !scene._visible) scene.advanceStaffJobs(dt);
    if (!scene && S.running)
      for (const j of S.staffJobs) {
        if (
          j.status !== "active" ||
          (!allStaffShifts &&
            D.staff.find((p) => p.id === j.personId)?.status !==
              "Đang làm việc")
        )
          continue;
        j.total ??= j.duration + 8;
        j.elapsed += dt * S.speed;
        j.phase = "Đang thực hiện";
        if (j.elapsed >= j.total) {
          j.status = "done";
          j.phase = "Hoàn thành";
          j.endedAt = now();
          staffJobDone(j);
        }
      }
    refreshStaffJobs();
    S.stats.energyKwh += ((S.running ? S.stats.powerKw : 2) * dt) / 3600;
    if (++saveTicks % 5 === 0) {
      save();
      if ($("home-metrics")) $("home-metrics").innerHTML = homeMetrics();
    }
  }, 1000);
  Team.flush();
  currentPage = pageInfo[location.hash.slice(1)]
    ? location.hash.slice(1)
    : "home";
  renderPage();
  syncInbox();
  if (!storageAvailable)
    toast(
      "Trình duyệt đang chặn lưu cục bộ. Bạn vẫn có thể sử dụng và xuất dữ liệu phiên.",
      "error",
    );
})();
