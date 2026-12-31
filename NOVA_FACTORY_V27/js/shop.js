"use strict";
const $ = (id) => document.getElementById(id);
const paths = {
  box: "M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5M12 12v10M7.6 4.6l9 5",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6",
  shield:
    "M12 2c3 2 6 3 9 3v6q0 7-9 11-9-4-9-11V5q5 0 9-3ZM8.5 11.5l2.5 2.5 5-5",
  factory: "M3 21V9l6 4V9l6 4 1-10h4l1 18ZM7 17h1m3 0h1m3 0h1",
  grid: "M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z",
  list: "M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13",
  sliders:
    "M3 6h3m5 0h10M6 6a2.5 2.5 0 1 1 5 0 2.5 2.5 0 0 1-5 0ZM3 18h10m5 0h3M13 18a2.5 2.5 0 1 1 5 0 2.5 2.5 0 0 1-5 0Z",
  minus: "M5 12h14",
  plus: "M5 12h14M12 5v14",
  check: "M5 12l4 4L19 6",
  x: "M5 5l14 14M5 19 19 5",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2",
  send: "M21 3 3 10l7 3 3 8 8-18-11 10",
  clipboard: "M9 5H5v16h14V5h-4M9 3h6v4H9zM8 11h8m-8 5h5",
  copy: "M9 9h12v12H9ZM15 6V3H3v12h3",
  refresh: "M4 10a8 8 0 0 1 14-4l2 3m0-6v6h-6m6 5a8 8 0 0 1-14 4l-2-3m0 6v-6h6",
};
const icon = (i) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[i] +
  '"/></svg>';
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const date = (v) => v.split("-").reverse().join("/");
const stamp = (v) =>
  new Date(v).toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    dateStyle: "short",
    timeStyle: "short",
  });
const { products, colors, today } = NovaOrders;
let chosen = products[0],
  pending = null,
  lookupSeq = 0;
const options = $("options"),
  delivery = $("delivery"),
  lookup = $("lookup");
document
  .querySelectorAll("[data-i]")
  .forEach((el) => (el.innerHTML = icon(el.dataset.i)));
if (PORTAL_DEMO) $("demoNotice").hidden = false;
if (PORTAL_DEMO)
  $("adminLink").onclick = (e) => {
    e.preventDefault();
    switchPortal(true);
  };
$("productList").innerHTML = products
  .map(
    (p) =>
      '<button type="button" class="product" aria-pressed="false" data-sku="' +
      p.sku +
      '"><span class="img"><img src="' +
      productImages[p.image] +
      '" alt=""></span><span class="code">' +
      p.sku +
      '</span><span class="radio">' +
      icon("check") +
      '</span><span class="productText"><strong>' +
      p.name +
      "</strong><small>" +
      p.description +
      "</small></span></button>",
  )
  .join("");
$("colors").innerHTML = Object.entries(colors)
  .map(
    ([color, name], i) =>
      '<label title="' +
      name +
      '"><input aria-label="' +
      name +
      '" type="radio" name="color" value="' +
      color +
      '" ' +
      (i === 0 ? "checked" : "") +
      '><span style="--swatch:' +
      color +
      '">' +
      icon("check") +
      "</span></label>",
  )
  .join("");
const selectedColor = () => options.elements.color.value;
$("colors").onchange = () =>
  ($("colorName").textContent = colors[selectedColor()]);
function selectProduct(p) {
  chosen = p;
  for (const el of document.querySelectorAll(".product"))
    el.setAttribute("aria-pressed", String(el.dataset.sku === p.sku));
  $("selectedName").textContent = p.name;
  $("selectedSKU").textContent = p.sku;
  $("jumpName").textContent = "Cấu hình · " + p.sku;
  const custom = p.sku === "CNC";
  $("noteLabel").textContent = custom ? "(bắt buộc)" : "(tùy chọn)";
  $("note").required = custom;
  $("note").minLength = custom ? 8 : 0;
  $("note").placeholder = custom
    ? "Mô tả chi tiết cần gia công, kích thước, vật liệu…"
    : "Kích thước, vật liệu, độ dày…";
  $("note").setCustomValidity("");
}
for (const b of document.querySelectorAll(".product"))
  b.onclick = () =>
    selectProduct(products.find((p) => p.sku === b.dataset.sku));
function toggleRows(list) {
  $("productList").classList.toggle("rows", list);
  $("grid").setAttribute("aria-pressed", String(!list));
  $("list").setAttribute("aria-pressed", String(list));
}
$("grid").onclick = () => toggleRows(false);
$("list").onclick = () => toggleRows(true);
function quantityState() {
  $("less").disabled = Number($("quantity").value) <= 1;
  $("more").disabled = Number($("quantity").value) >= 10000;
}
$("less").onclick = () => {
  $("quantity").stepDown();
  quantityState();
};
$("more").onclick = () => {
  $("quantity").stepUp();
  quantityState();
};
$("quantity").oninput = quantityState;
function reset() {
  delivery.reset();
  options.reset();
  pending = null;
  $("due").min = today();
  $("due").value = new Date(Date.parse(today()) + 604800000)
    .toISOString()
    .slice(0, 10);
  selectProduct(products[0]);
  quantityState();
  $("colors").onchange();
}
reset();
function jumpState() {
  $("jump").classList.toggle(
    "visible",
    !$("shop").hidden &&
      $("config").getBoundingClientRect().top > innerHeight - 90,
  );
}
$("jump").onclick = () => $("config").scrollIntoView({ block: "start" });
addEventListener("scroll", jumpState, { passive: true });
addEventListener("resize", jumpState);
function route() {
  if (PORTAL_DEMO && !["", "#shop", "#tracking"].includes(location.hash)) {
    location.reload();
    return;
  }
  if (
    !PORTAL_DEMO &&
    /^#(inbox|home|departments|people|agents|orders|equipment|inventory|reports|governance|architecture)$/.test(
      location.hash,
    )
  ) {
    location.replace("/admin" + location.hash);
    return;
  }
  const track = location.hash === "#tracking";
  $("shop").hidden = track;
  $("tracking").hidden = !track;
  (track ? $("trackingTab") : $("productsTab")).setAttribute(
    "aria-current",
    "page",
  );
  (track ? $("productsTab") : $("trackingTab")).removeAttribute("aria-current");
  $("title").textContent = track ? "Tra cứu đơn hàng" : "Đặt hàng sản xuất";
  $("tagline").textContent = track
    ? "Theo dõi từ lúc tiếp nhận đến khi hoàn thành."
    : "Chọn sản phẩm và tùy chỉnh theo yêu cầu của bạn.";
  document.title = "NOVA Factory · " + $("title").textContent;
  window.scrollTo(0, 0);
  jumpState();
}
addEventListener("hashchange", route);
route();
document.querySelectorAll('a[href^="#"]').forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault();
      if (location.hash === a.hash) route();
      else location.hash = a.hash;
    }),
);
function summary(o) {
  const p = products.find((v) => v.sku === o.sku);
  return (
    '<div class="summary"><img src="' +
    productImages[p.image] +
    '" alt=""><div><strong>' +
    p.name +
    " · " +
    p.sku +
    "</strong><p>" +
    Number(o.quantity).toLocaleString("vi-VN") +
    " sản phẩm · " +
    esc(colors[o.color]) +
    "<br>Ngày mong muốn " +
    date(o.due) +
    "</p></div></div>"
  );
}
function fields(form) {
  return Object.fromEntries(new FormData(form));
}
$("note").oninput = () => $("note").setCustomValidity("");
options.onsubmit = (e) => {
  e.preventDefault();
  $("due").min = today();
  if (chosen.sku === "CNC" && $("note").value.trim().length < 8)
    $("note").setCustomValidity(
      "Nhập ít nhất 8 ký tự mô tả chi tiết cần gia công.",
    );
  if (!options.reportValidity()) return;
  $("review").innerHTML = summary({ ...fields(options), sku: chosen.sku });
  delivery.querySelector(".err").textContent = "";
  $("contact").showModal();
};
$("back").onclick = $("close").onclick = () => $("contact").close();
function busy(form, v) {
  form.querySelectorAll("button").forEach((b) => (b.disabled = v));
  form.setAttribute("aria-busy", String(v));
}
$("contact").oncancel = (e) => {
  if (delivery.getAttribute("aria-busy") === "true") e.preventDefault();
};
delivery.onsubmit = async (e) => {
  e.preventDefault();
  if (delivery.getAttribute("aria-busy") === "true") return;
  const f = { ...fields(options), ...fields(delivery), sku: chosen.sku };
  const err = delivery.querySelector(".err");
  err.textContent = "";
  try {
    NovaOrders.make(f, "");
    const serial = JSON.stringify(f);
    if (pending?.serial !== serial) pending = { serial, request: portalID() };
    busy(delivery, true);
    $("close").disabled = true;
    const result = await portalCall("create", {
      ...f,
      request: pending.request,
    });
    pending = null;
    $("contact").close();
    $("newId").textContent = result.id;
    $("copy").innerHTML = '<i data-i="copy">' + icon("copy") + "</i>Sao chép";
    $("success").showModal();
    $("trackId").value = result.id;
    $("trackPhone").value = f.phone;
    renderReceipt(result);
    reset();
  } catch (error) {
    err.textContent = error.message;
  } finally {
    busy(delivery, false);
    $("close").disabled = false;
  }
};
$("copy").onclick = async () => {
  let ok = false;
  try {
    await navigator.clipboard.writeText($("newId").textContent);
    ok = true;
  } catch {
    const r = document.createRange();
    r.selectNodeContents($("newId"));
    const s = getSelection();
    s.removeAllRanges();
    s.addRange(r);
    try {
      ok = document.execCommand("copy");
    } catch {}
  }
  $("copy").textContent = ok ? "Đã sao chép" : "Chọn và sao chép mã";
};
$("success").oncancel = (e) => {
  e.preventDefault();
  $("openTrack").click();
};
$("openTrack").onclick = () => {
  $("success").close();
  location.hash = "tracking";
  lookup.requestSubmit();
};
$("another").onclick = () => {
  $("success").close();
  window.scrollTo(0, 0);
};
function renderReceipt(o) {
  $("receipt").innerHTML =
    '<div class="result"><div class="head"><h2>' +
    esc(o.id) +
    '</h2><span class="pill ' +
    (o.reason ? "denied" : "") +
    '">' +
    esc(o.status) +
    "</span></div>" +
    summary(o) +
    novaProgress(o) +
    "<h3>Lịch sử xử lý</h3>" +
    o.log
      .map(
        (v, i) =>
          '<div class="event ' +
          (i === o.log.length - 1 ? "now" : "") +
          '"><span>' +
          esc(novaEvent(v)) +
          "</span><small>" +
          stamp(v.at) +
          "</small></div>",
      )
      .join("") +
    (o.reason
      ? '<p class="reason">Lý do từ chối · ' + esc(o.reason) + "</p>"
      : "") +
    '<button class="btn outline" id="refresh"><i data-i="refresh">' +
    icon("refresh") +
    "</i>Cập nhật tiến độ</button></div>";
  $("refresh").onclick = () => lookup.requestSubmit();
}
const empty = $("receipt").innerHTML;
lookup.oninput = () => {
  lookupSeq++;
  busy(lookup, false);
  $("receipt").innerHTML = empty;
  lookup.querySelector(".err").textContent = "";
};
lookup.onsubmit = async (e) => {
  e.preventDefault();
  const serial = ++lookupSeq;
  const f = fields(lookup);
  f.id = f.id.trim().toUpperCase();
  const err = lookup.querySelector(".err");
  err.textContent = "";
  busy(lookup, true);
  try {
    const result = await portalCall("lookup", f);
    if (lookupSeq !== serial) return;
    renderReceipt(result);
    if (innerWidth <= 830 && !$("tracking").hidden)
      $("receipt").scrollIntoView({ block: "nearest" });
  } catch (error) {
    if (lookupSeq === serial) {
      err.textContent = error.message;
      $("receipt").innerHTML = empty;
    }
  } finally {
    if (lookupSeq === serial) busy(lookup, false);
  }
};
