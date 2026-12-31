function createZaloPanel({ D, $, Team, showModal, toast, getState }) {
  function formatV27(d) {
    if (!d || !/^20\d\d-\d\d-\d\d$/.test(d.day))
      throw Error("Ngày không hợp lệ");
    const lines = [
      "NOVA FACTORY V27 · " + d.day.split("-").reverse().join("/"),
      "Dữ liệu mô phỏng từ tệp HTML",
    ];
    function nums(a, n) {
      if (
        !Array.isArray(a) ||
        a.length !== n ||
        a.some((v) => !Number.isSafeInteger(v) || v < 0 || v > 1e10)
      )
        throw Error("Số liệu không hợp lệ");
      return a;
    }
    if (d.orders) {
      const [a, b, c] = nums(d.orders, 3);
      lines.push(
        d.mp
          ? "Đơn nhập và đơn mô phỏng MP"
          : "Đơn nhập trong V27 (không gồm MP)",
        "Đơn mới: " + a,
        "Đơn hoàn thành: " + b,
        "Sản phẩm hoàn thành: " + c,
      );
    }
    if (d.jobs) {
      const [a, b, c] = nums(d.jobs, 3);
      lines.push("Việc đã xong: " + a + " · Còn mở: " + b, "Bước AI: " + c);
    }
    if (d.production) {
      const [a, b, c] = nums(d.production, 3);
      lines.push(
        "Lệnh sản xuất hiện tại: " + a + " hoàn thành / " + b + " lệnh",
        "Lệnh chờ duyệt: " + c,
      );
    }
    if (d.stock) {
      if (!Array.isArray(d.stock) || d.stock.length > 30) throw Error();
      lines.push("Kho dưới ngưỡng hiện tại: " + d.stock.length);
      for (const item of d.stock) {
        const [i, a, b] = nums(item, 3),
          m = D.materials[i];
        if (!m) throw Error();
        lines.push(m.name + ": " + a + "/" + b + " " + m.unit);
      }
    }
    if (d.machines) {
      if (!Array.isArray(d.machines) || d.machines.length > 30) throw Error();
      lines.push("Thiết bị cần chú ý hiện tại: " + d.machines.length);
      for (const item of d.machines) {
        const [i, a, b] = nums(item, 3),
          m = D.equipment[i];
        if (!m) throw Error();
        lines.push(m.id + ": " + a + "% · " + b + " °C");
      }
    }
    if (lines.length === 2) throw Error("Chọn ít nhất một mục.");
    return lines.join("\n");
  }
  let z27session = null;
  async function z27call(token, op, payload = {}, signal) {
    if (!/^\d+:[a-zA-Z0-9._-]+$/.test(token))
      throw Error("Dán đầy đủ Bot Token, gồm phần số, dấu : và phần khóa.");
    let res;
    try {
      res = await fetch(
        "https://bot-api.zaloplatforms.com/bot" + token + "/" + op,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          credentials: "omit",
          cache: "no-store",
          redirect: "error",
          referrerPolicy: "no-referrer",
          signal: signal || AbortSignal.timeout(15000),
        },
      );
    } catch (e) {
      if (signal?.aborted) throw e;
      throw Error(
        op === "sendMessage"
          ? "Chưa có xác nhận. Kiểm tra Zalo trước khi gửi lại để tránh trùng tin."
          : "Không kết nối trực tiếp được. Kiểm tra mạng hoặc chọn Gửi qua Admin bên dưới nếu trình duyệt chặn kết nối.",
      );
    }
    const j = await res.json().catch(() => null);
    if (
      op === "getUpdates" &&
      (res.status === 408 ||
        res.status === 204 ||
        /timeout|timed out/i.test(j?.description || ""))
    )
      return null;
    if (!res.ok || !j?.ok)
      throw Error(
        res.status === 401
          ? "Zalo từ chối token."
          : res.status === 409
            ? "Có phiên nhận tin khác. Đóng phiên chờ khác rồi thử lại."
            : "Zalo chưa xác nhận " +
              op +
              " (HTTP " +
              res.status +
              "). Thử gửi qua Admin.",
      );
    return j.result;
  }
  function z27setup() {
    const root = $("z27"),
      panel = $("z27-panel"),
      send = $("z27-direct"),
      status = $("z27-status");
    let active = false,
      controller;
    const say = (text) => {
      status.textContent = text;
    };
    function paired() {
      panel.innerHTML =
        '<div class="zrow"><strong id="z27-name"></strong><button class="btn" id="z27-unlink">Ngắt kết nối</button></div>';
      $("z27-name").textContent =
        "Đã ghép " + z27session.name + " · …" + z27session.chat.slice(-4);
      $("z27-unlink").onclick = () => {
        if (active) return;
        z27session = null;
        setup();
        say("Đã xóa kết nối trong tab này.");
      };
      send.hidden = false;
      send.style.display = "flex";
    }
    function setup() {
      send.hidden = true;
      send.style.display = "none";
      const pin =
        "NOVA " +
        Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) =>
          b.toString(16).padStart(2, "0"),
        ).join("");
      panel.innerHTML =
        '<b>Kết nối trong tab này</b><p>Token chỉ dùng trong phiên hiện tại. Dùng bot riêng chưa bật webhook.</p><div class="zrow"><input id="z27-token" type="password" autocomplete="off" placeholder="Bot Token" aria-label="Bot Token"><button class="btn" id="z27-check">Kiểm tra token</button></div><p>Sao chép mã, bấm Bắt đầu nhận mã rồi gửi mã vào chat riêng với bot khi đồng hồ chạy.</p><div class="zrow"><code id="z27-pin">' +
        pin +
        '</code><button class="btn" id="z27-copy">Sao chép mã</button></div><button class="btn" id="z27-pair">Bắt đầu nhận mã</button>';
      const input = $("z27-token"),
        pair = $("z27-pair"),
        verify = $("z27-check");
      $("z27-copy").onclick = async () => {
        try {
          await navigator.clipboard.writeText(pin);
          if (!active) say("Đã sao chép mã.");
        } catch {
          const r = document.createRange();
          r.selectNodeContents($("z27-pin"));
          getSelection().removeAllRanges();
          getSelection().addRange(r);
          say("Nhấn Ctrl+C để sao chép mã.");
        }
      };
      async function check(listen) {
        if (active) {
          if (listen) controller?.abort();
          return;
        }
        let timer, watch;
        const token = input.value.trim();
        active = true;
        input.readOnly = true;
        verify.disabled = true;
        pair.disabled = true;
        try {
          say("Đang xác minh Bot Token…");
          const me = await z27call(token, "getMe");
          if (!root.isConnected) return;
          if (!me?.id) throw Error("Chưa nhận được thông tin bot.");
          const name = me.account_name || String(me.id);
          if (!listen) {
            say("Đã xác minh " + name + ".");
            return;
          }
          const hook = await z27call(token, "getWebhookInfo");
          if (hook?.url)
            throw Error(
              "Bot đã bật webhook. Hãy dùng bot riêng chưa bật webhook.",
            );
          if (!root.isConnected) return;
          const end = Date.now() + 60000;
          controller = new AbortController();
          pair.disabled = false;
          timer = setTimeout(() => controller.abort(), 60000);
          const tick = () => {
            if (!root.isConnected) controller.abort();
            pair.textContent =
              "Dừng chờ · " +
              Math.max(0, Math.ceil((end - Date.now()) / 1000)) +
              " giây";
          };
          tick();
          watch = setInterval(tick, 500);
          say("Đang chờ. Hãy gửi mã ngay cho " + name + ".");
          while (Date.now() < end && !controller.signal.aborted) {
            const result = await z27call(
              token,
              "getUpdates",
              { timeout: 25 },
              controller.signal,
            );
            if (!root.isConnected || controller.signal.aborted) return;
            const msg = [result]
              .flat()
              .map((r) => r?.message)
              .find(
                (m) =>
                  m?.chat?.chat_type === "PRIVATE" &&
                  m.chat.id &&
                  !m.from?.is_bot &&
                  typeof m.text === "string" &&
                  m.text.trim().replace(/\s+/g, " ").toLowerCase() ===
                    pin.toLowerCase(),
              );
            if (msg) {
              z27session = { name, token, chat: String(msg.chat.id) };
              input.value = "";
              paired();
              say("Kết nối thành công. Kiểm tra báo cáo rồi bấm gửi.");
              return;
            }
            if (result?.message)
              say(
                "Đã nhận tin khác. Hãy gửi đúng mã vào chat riêng với " +
                  name +
                  ".",
              );
            await new Promise((r) => setTimeout(r, 800));
          }
          say("Đã dừng chờ. Chưa nhận được mã khớp.");
        } catch (e) {
          say(
            controller?.signal.aborted
              ? "Đã dừng chờ. Bạn có thể thử lại."
              : e.message,
          );
        } finally {
          clearInterval(watch);
          clearTimeout(timer);
          controller = null;
          active = false;
          input.readOnly = false;
          pair.disabled = false;
          verify.disabled = false;
          pair.textContent = "Bắt đầu nhận mã";
        }
      }
      verify.onclick = () => check(false);
      pair.onclick = () => check(true);
    }
    if (z27session) paired();
    else setup();
    send.onclick = async () => {
      if (active || !z27session || !$("z27-send").hasAttribute("href"))
        return say("Chọn ít nhất một mục báo cáo.");
      active = true;
      send.disabled = true;
      send.textContent = "Đang gửi…";
      try {
        await z27call(z27session.token, "sendMessage", {
          chat_id: z27session.chat,
          text: $("z27-preview").textContent,
        });
        say("Zalo đã xác nhận nhận báo cáo.");
        toast("Đã gửi báo cáo V27 qua Zalo");
      } catch (e) {
        say(e.message);
        toast(e.message, "error");
      } finally {
        active = false;
        send.disabled = false;
        send.textContent = "Gửi về Zalo Bot";
      }
    };
  }
  async function sendV27() {
    const S = getState();
    const day = $("tc-day")?.value || NovaOrders.today();
    const admin =
      "https://nova-factory-agents-kq.kh-ng-gian-l-1097.chatgpt.site/admin";
    showModal(
      "Gửi về Zalo Bot",
      '<section id="z27"><div id="z27-panel"></div><p role="status" id="z27-status"></p><b>Báo cáo ngày ' +
        day.split("-").reverse().join("/") +
        '</b><div id="z27-options"></div><pre id="z27-preview">Đang tổng hợp dữ liệu…</pre><button class="btn" id="z27-direct" hidden>Gửi về Zalo Bot</button><p>Nếu trình duyệt chặn gửi trực tiếp, hãy  <a target="_blank" rel="noopener noreferrer" href="' +
        admin +
        '">Đăng nhập Admin</a> trước, sau đó quay lại đây. Bạn sẽ xác nhận báo cáo V27 trên web trước khi gửi.</p><a class="btn" id="z27-send" target="_blank" rel="noopener noreferrer">Gửi qua Admin</a></section>',
    );
    const box = $("z27-options"),
      pre = $("z27-preview"),
      send = $("z27-send");
    z27setup();
    const labels = [
      "Đơn và sản lượng",
      "Công việc và AI",
      "Lệnh sản xuất",
      "Kho vật tư",
      "Thiết bị",
      "Gồm đơn mô phỏng MP",
    ];
    box.innerHTML = labels
      .map(
        (l, i) =>
          '<label><input type="checkbox" ' +
          (i < 5 ? "checked" : "") +
          ">" +
          l +
          "</label>",
      )
      .join("");
    try {
      await Team.flush();
      const rows = await portalCall("day", { day });
      function preview() {
        const [orders, jobs, production, stock, machines, mp] = [
          ...box.querySelectorAll("input"),
        ].map((i) => i.checked);
        const { totals } = Team.summary(
          mp ? rows : rows.filter((r) => r.kind !== "virtual"),
          day,
        );
        const d = { day };
        if (orders) {
          d.mp = mp;
          d.orders = totals.slice(-3).map((x) => x[1]);
        }
        if (jobs) d.jobs = totals.slice(0, 3).map((x) => x[1]);
        if (production)
          d.production = [
            S.orders.filter((o) => o.status === "Hoàn thành").length,
            S.orders.length,
            S.orders.filter((o) => o.status === "Chờ duyệt").length,
          ];
        if (stock)
          d.stock = S.materials
            .filter((m) => m.stock < m.minStock)
            .map((m) => [
              D.materials.findIndex((x) => x.id === m.id),
              m.stock,
              m.minStock,
            ]);
        if (machines)
          d.machines = S.equipment
            .filter(
              (m) =>
                m.health < 80 || !["Đang chạy", "Sẵn sàng"].includes(m.status),
            )
            .map((m) => [
              D.equipment.findIndex((x) => x.id === m.id),
              Math.round(m.health),
              Math.round(m.temp),
            ]);
        try {
          pre.textContent = formatV27(d);
          send.href =
            admin + "#nova27=" + encodeURIComponent(JSON.stringify(d));
        } catch (e) {
          pre.textContent = e.message || "Kiểm tra dữ liệu.";
          send.removeAttribute("href");
        }
      }
      box.onchange = preview;
      preview();
    } catch (e) {
      pre.textContent = "Không đọc được dữ liệu. " + e.message;
    }
  }

  return sendV27;
}
