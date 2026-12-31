"use strict";
const NovaOrders = (() => {
  const products = [
    ["N-24", "Vỏ tủ điện", "Tủ một cửa, có khóa và khe thoáng", "N24"],
    ["A-12", "Khung máy", "Khung chịu lực, chân tăng chỉnh", "A12"],
    ["D-08", "Vỏ hộp điều khiển", "Mặt gá màn hình và nút điều khiển", "D08"],
    ["H-06", "Giá đỡ kỹ thuật", "Gá chữ L có gân tăng cứng", "H06"],
    ["R-16", "Tấm đế robot", "Bích tròn trên đế vuông", "R16"],
    ["CNC", "Gia công theo yêu cầu", "Chi tiết theo thông số riêng", "CNC"],
  ].map(([sku, name, description, image]) => ({
    sku,
    name,
    description,
    image,
  }));
  const colors = {
    "#f8fafc": "Trắng",
    "#14b8a6": "Xanh ngọc",
    "#3b82f6": "Xanh dương",
    "#ef4444": "Đỏ",
    "#eab308": "Vàng",
    "#22c55e": "Xanh lá",
    "#64748b": "Xám",
  };
  const today = () =>
    new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  const norm = (v) =>
    String(v || "")
      .replace(/[\s.()-]/g, "")
      .replace(/^\+84/, "0");
  const valid = (c, m) => {
    if (!c) throw Error(m);
  };
  function make(f, id) {
    const product = products.find((p) => p.sku === f.sku);
    const { color, due } = f,
      quantity = Number(f.quantity),
      phone = norm(f.phone);
    valid(
      ["string", "number"].includes(typeof f.quantity) &&
        typeof f.phone === "string",
      "Kiểm tra lại số lượng và số điện thoại.",
    );
    const field = (k, min, max, label) => {
      const v = typeof f[k] === "string" ? f[k].trim() : "";
      valid(
        v.length >= min &&
          v.length <= max &&
          !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v),
        label + " cần từ " + min + " đến " + max + " ký tự.",
      );
      return v;
    };
    valid(
      product &&
        typeof color === "string" &&
        Object.prototype.hasOwnProperty.call(colors, color),
      "Chọn sản phẩm và màu hoàn thiện.",
    );
    valid(
      Number.isInteger(quantity) && quantity > 0 && quantity <= 10000,
      "Số lượng cần từ 1 đến 10.000.",
    );
    valid(
      /^0\d{9,10}$/.test(phone),
      "Kiểm tra số điện thoại Việt Nam gồm 10–11 chữ số.",
    );
    valid(
      typeof due === "string" &&
        /^\d{4}-\d\d-\d\d$/.test(due) &&
        isFinite(Date.parse(due)) &&
        new Date(due).toISOString().slice(0, 10) === due &&
        due >= today() &&
        due < "2100-01-01",
      "Ngày giao mong muốn phải từ hôm nay trở đi.",
    );
    const customer = field("customer", 2, 80, "Tên khách hàng"),
      address = field("address", 5, 240, "Địa chỉ"),
      note = field(
        "note",
        product.sku === "CNC" ? 8 : 0,
        500,
        "Yêu cầu kỹ thuật",
      );
    const createdAt = new Date().toISOString();
    return {
      web: true,
      id,
      sku: f.sku,
      product: product.name + (f.sku === "CNC" ? "" : " " + f.sku),
      customer,
      phone,
      address,
      note,
      quantity,
      due,
      color,
      priority: "Bình thường",
      completed: 0,
      status: "Chờ xác nhận",
      createdAt,
      updatedAt: createdAt,
      revision: 1,
      log: [{ at: createdAt, status: "Chờ xác nhận" }],
    };
  }
  function lookup(o, f) {
    valid(
      o && o.phone === norm(f.phone),
      "Mã đơn hoặc số điện thoại chưa đúng.",
    );
    const {
      id,
      sku,
      product,
      quantity,
      due,
      color,
      status,
      completed,
      log,
      reason,
      createdAt,
    } = o;
    return {
      id,
      sku,
      product,
      quantity,
      due,
      color,
      status,
      completed,
      log,
      reason,
      createdAt,
    };
  }
  const transitions = {
    "Chờ xác nhận": ["Đã xác nhận", "Đã từ chối"],
    "Đã xác nhận": ["Chờ vật tư", "Đang sản xuất"],
    "Chờ vật tư": ["Đang sản xuất"],
    "Đang sản xuất": ["Chờ duyệt", "Chờ vật tư"],
    "Chờ duyệt": ["Hoàn thành"],
  };
  const teams = {
    "Chờ xác nhận": "Kinh doanh & CSKH",
    "Đã xác nhận": "Kế hoạch sản xuất",
    "Chờ vật tư": "Kho nguyên vật liệu",
    "Đang sản xuất": "Gia công & lắp ráp",
    "Chờ duyệt": "Kiểm soát chất lượng",
  };
  function change(old, f) {
    valid(
      old && old.revision === f.revision,
      "Đơn đã thay đổi. Hãy tải lại để xem trạng thái mới.",
    );
    if (
      old.status === "Đang sản xuất" &&
      ["Đang sản xuất", "Chờ duyệt"].includes(f.status)
    ) {
      const n = f.completed;
      valid(
        Number.isInteger(n) && n >= old.completed && n <= old.quantity,
        "Số lượng đã làm phải từ " +
          old.completed +
          " đến " +
          old.quantity +
          ".",
      );
      if (f.status === "Chờ duyệt")
        valid(n === old.quantity, "Chỉ gửi duyệt khi đã sản xuất đủ số lượng.");
      else
        valid(
          n > old.completed,
          "Hãy nhập tổng số sản phẩm đã làm mới nhất, lớn hơn số đã lưu.",
        );
      const at = new Date().toISOString();
      return {
        ...old,
        completed: n,
        status: f.status,
        updatedAt: at,
        revision: old.revision + 1,
        log: [...old.log, { at, status: f.status, completed: n }],
      };
    }
    valid(
      !["Hoàn thành", "Đã từ chối"].includes(old.status) &&
        old.status !== f.status,
      "Đơn đã kết thúc hoặc chưa thay đổi trạng thái.",
    );
    const o = { ...old };
    valid(
      o.status === f.status || (transitions[o.status] || []).includes(f.status),
      "Không thể chuyển trạng thái đơn này.",
    );
    if (f.status === "Đã từ chối") {
      valid(
        typeof f.reason === "string" &&
          f.reason.trim().length >= 3 &&
          f.reason.length <= 240,
        "Hãy nhập lý do từ chối.",
      );
      o.reason = f.reason.trim();
    }
    if (f.status !== old.status) {
      o.updatedAt = new Date().toISOString();
      o.log = [...o.log, { at: o.updatedAt, status: f.status }];
    }
    o.status = f.status;
    if (["Chờ duyệt", "Hoàn thành"].includes(o.status))
      o.completed = o.quantity;
    if (o.status === "Hoàn thành") {
      o.shipped = true;
      o.approved = true;
    }
    if (
      Number.isInteger(f.reserved) &&
      f.reserved >= 0 &&
      f.reserved <= o.quantity
    )
      o.reserved = f.reserved;
    if (f.qualityChecked === true) o.qualityChecked = true;
    o.revision++;
    return o;
  }
  // Rebuild each simulated shift from fixed VN slots and the first real arrival.
  // No writes to the customer ledger, even across tabs or after midnight.
  const firstShift = "2026-12-17";
  function virtualOrders(day, orders, at = Date.now()) {
    const start = Date.parse(day + "T00:00:00+07:00"),
      end = start + 86400000;
    if (day < firstShift || !Number.isFinite(start) || start > at) return [];
    let stop = end;
    for (const o of orders) {
      const t = Date.parse(o.createdAt);
      if (t >= start && t < stop) stop = t;
    }
    const rows = [];
    for (const [i, minute] of [480, 630, 840].entries()) {
      const placed = start + minute * 60000;
      if (placed > at || placed >= stop) break;
      const seed = Math.floor(start / 86400000) + i * 7;
      const item = products[seed % 5],
        quantity = 10 * (2 + (seed % 9));
      const elapsed = Math.floor((at - placed) / 60000);
      const status =
        elapsed >= 20
          ? "Hoàn thành"
          : elapsed >= 17
            ? "Chờ duyệt"
            : elapsed >= 2
              ? "Đang sản xuất"
              : "Đã xác nhận";
      rows.push({
        virtual: true,
        sku: item.sku,
        due: day,
        customer: "Mô phỏng",
        phone: "",
        id: "MP-" + day.replaceAll("-", "") + "-0" + (i + 1),
        product: item.name + " " + item.sku,
        quantity,
        status,
        completed: Math.min(
          quantity,
          Math.max(0, Math.floor((quantity * (elapsed - 2)) / 15)),
        ),
        createdAt: new Date(placed).toISOString(),
        finishedAt:
          elapsed >= 20 ? new Date(placed + 1200000).toISOString() : null,
      });
    }
    return rows;
  }
  function shiftHistory(orders, at = Date.now()) {
    const byDate = new Map(),
      result = [];
    for (const o of orders) {
      const d = new Date(Date.parse(o.createdAt) + 25200000)
        .toISOString()
        .slice(0, 10);
      if (!byDate.has(d)) byDate.set(d, []);
      byDate.get(d).push(o);
    }
    for (
      let t = Date.parse(firstShift + "T00:00:00+07:00");
      t <= at;
      t += 86400000
    ) {
      const d = new Date(t + 25200000).toISOString().slice(0, 10);
      result.push(...virtualOrders(d, byDate.get(d) || [], at));
    }
    return result;
  }
  return {
    shiftHistory,
    virtualOrders,
    teams,
    products,
    colors,
    make,
    change,
    lookup,
    today,
    norm,
  };
})();

const PORTAL_DEMO = true;
const PORTAL_LOCAL = false;
const portalID = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) =>
    n.toString(16).padStart(2, "0"),
  )
    .join("")
    .toUpperCase();
const ledgerKey = "nova-portal-records-v4";
async function portalCall(op, f = {}) {
  if (PORTAL_DEMO) {
    let items;
    try {
      items = JSON.parse(localStorage.getItem(ledgerKey) || "[]");
    } catch {
      throw Error("Hãy cho phép lưu dữ liệu trình duyệt để dùng bản demo.");
    }
    const store = () => {
      try {
        localStorage.setItem(ledgerKey, JSON.stringify(items));
      } catch {
        throw Error("Không thể lưu đơn trên trình duyệt này.");
      }
    };
    if (op === "record" || op === "day") {
      const key = "nova-v18-events",
        log = JSON.parse(localStorage.getItem(key) || "[]");
      if (op === "record") {
        localStorage.setItem(
          key,
          JSON.stringify(
            Array.from(
              new Map([...log, ...f.events].map((e) => [e.id, e])).values(),
            ),
          ),
        );
        return true;
      }
      const t = Date.parse(f.day + "T00:00:00+07:00"),
        start = new Date(t).toISOString(),
        end = new Date(t + 86400000).toISOString();
      const all = items.filter((o) => o.createdAt < end),
        closed = new Set(
          log
            .filter((e) => e.at < end && ["done", "cancel"].includes(e.kind))
            .map((e) => e.job),
        );
      const rows = log.filter(
        (e) =>
          e.at < end &&
          (e.at >= start || (e.kind === "start" && !closed.has(e.job))),
      );
      const changes = all.flatMap((o) => {
        const history = o.log.filter((l) => l.at < end);
        const state = history.at(-1)?.status;
        const finished = history.find((l) => l.status === "Hoàn thành");
        return o.log
          .filter((l) => l.at >= start && l.at < end)
          .map((l) => ({
            at: l.at,
            actor: o.id,
            title: o.product,
            customer: o.customer,
            quantity: o.quantity,
            state,
            placed: l.at === o.createdAt && l.status === "Chờ xác nhận",
            finished: l === finished,
            result:
              l.status +
              (Number.isInteger(l.completed)
                ? " · " + l.completed + "/" + o.quantity + " sản phẩm"
                : ""),
            kind: "order",
          }));
      });
      const simulated = NovaOrders.virtualOrders(f.day, all).map((o) => ({
        ...o,
        kind: "virtual",
        at: o.createdAt,
      }));

      return [...rows, ...changes, ...simulated].sort((a, b) =>
        a.at.localeCompare(b.at),
      );
    }
    if (op === "list") return items;
    if (op === "create") {
      let order = items.find((v) => v.request === f.request);
      if (!order) {
        order = NovaOrders.make(f, "NF-" + portalID().slice(0, 12));
        order.request = f.request;
        items.unshift(order);
        store();
      }
      return NovaOrders.lookup(order, f);
    }
    const i = items.findIndex((v) => v.id === f.id);
    if (op === "lookup") return NovaOrders.lookup(items[i], f);
    if (op === "change") {
      items[i] = NovaOrders.change(items[i], f);
      store();
      return items[i];
    }
  }
  let res;
  try {
    res = await fetch("/api/" + op, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Nova": "1" },
      body: JSON.stringify(f),
      cache: "no-store",
    });
  } catch {
    throw Error("Chưa kết nối được máy chủ. Kiểm tra kết nối rồi thử lại.");
  }
  if (res.status === 401 && !["login", "lookup", "create"].includes(op)) {
    location.replace("/admin");
    throw Error("Phiên quản trị đã hết hạn.");
  }
  const d = await res.json();
  if (!res.ok) throw Error(d.error || "Không thể xử lý yêu cầu.");
  return d;
}
function switchPortal(admin) {
  if (PORTAL_DEMO) {
    location.href = admin ? "index.html#inbox" : "shop.html#shop";
  } else location.assign(admin ? "/admin#inbox" : "/");
}

function novaProgress(o) {
  if (o.status === "Đã từ chối") return "";
  const team = NovaOrders.teams[o.status];
  return (
    '<section class="nova-track">' +
    (team ? "<div>Phụ trách · <strong>" + team + "</strong></div>" : "") +
    "<div>Đã sản xuất <strong>" +
    o.completed +
    " / " +
    o.quantity +
    ' sản phẩm</strong></div><progress aria-label="Tiến độ sản xuất" value="' +
    o.completed +
    '" max="' +
    o.quantity +
    '"></progress></section>'
  );
}
function novaEvent(row) {
  return (
    row.status +
    (Number.isInteger(row.completed) ? " · " + row.completed + " sản phẩm" : "")
  );
}

const productImages = {
  A12: "images/A12.webp",
  CNC: "images/CNC.webp",
  D08: "images/D08.webp",
  H06: "images/H06.webp",
  N24: "images/N24.webp",
  R16: "images/R16.webp",
};
