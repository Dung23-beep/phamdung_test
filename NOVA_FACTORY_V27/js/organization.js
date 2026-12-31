/* Department directory and employee profiles for the NOVA demonstration. */
(function () {
  "use strict";
  window.createNovaOrganization = function (ui) {
    const {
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
    } = ui;
    const $ = (id) => document.getElementById(id);
    const normal = (text) =>
      String(text || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d");
    const departments = () => D.departments || [];
    const dept = (id) => departments().find((item) => item.id === id);
    const team = (id) => D.staff.filter((person) => person.departmentId === id);
    const area = (id) => D.areas.find((item) => item.id === id);
    const agent = (id) => D.agents.find((item) => item.id === id);
    let departmentQuery = "",
      departmentGroup = "",
      peopleQuery = "",
      peopleDepartment = "",
      peopleStatus = "";
    let peopleView = "cards",
      peoplePage = 1;
    const pageSize = 16;

    function avatar(person, size = "") {
      const n = Number(String(person.id).replace(/\D/g, "")) || 1,
        color = dept(person.departmentId)?.color || "#278c80",
        skin = ["#edc8a6", "#d9a580", "#f1d7b7", "#c89570"][n % 4],
        hair = ["#253b43", "#4d3b32", "#273f3d", "#57493d"][n % 4];
      const helmet = [
        "production",
        "inventory",
        "maintenance",
        "logistics",
        "energy",
        "hse",
        "quality",
      ].includes(person.departmentId);
      const headwear = helmet
        ? '<path fill="#f4bb35" d="M13 27a19 19 0 0 1 38 0Z"/><path stroke="#cc8a1e" stroke-width="4" stroke-linecap="round" d="M11 27H53"/><path stroke="#ffe190" stroke-width="5" d="M32 9V23"/>'
        : '<path fill="' +
          hair +
          '" d="M16 29Q12 8 31 9Q50 7 48 31L41 20Q34 26 23 23Z"/>';
      return (
        '<span class="staff-avatar ' +
        size +
        '" style="--avatar-color:' +
        color +
        '" title="' +
        esc(person.name) +
        '"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="' +
        color +
        '" opacity=".13"/><path fill="' +
        color +
        '" d="M5 67Q6 48 32 48T59 67Z"/><path fill="#f6fafc" d="M22 49L32 62L42 49Z"/><rect x="26" y="39" width="12" height="15" rx="6" fill="' +
        skin +
        '"/><ellipse cx="32" cy="30" rx="15" ry="17" fill="' +
        skin +
        '"/>' +
        headwear +
        '<g fill="#273647"><circle cx="26" cy="31" r="1.65"/><circle cx="38" cy="31" r="1.65"/></g><path d="M28 38Q32 41 36 38" stroke="#975747" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg></span>'
      );
    }

    function memberButton(person) {
      const lead = dept(person.departmentId)?.headId === person.id;
      return (
        '<button class="department-member" data-action="staff-detail" data-id="' +
        esc(person.id) +
        '">' +
        avatar(person) +
        "<span><strong>" +
        esc(person.name) +
        '</strong><span class="person-role">' +
        esc(person.role) +
        '</span><span class="person-meta">' +
        esc(person.id) +
        " · " +
        (lead ? "Đầu mối phòng ban" : esc(person.status)) +
        "</span></span>" +
        icon("chevron", "sm") +
        "</button>"
      );
    }

    function homeHTML() {
      return (
        '<div class="section-heading"><div><h2>Phòng ban & đội ngũ</h2><p class="card-subtitle">' +
        departments().length +
        " phòng ban · " +
        D.staff.length +
        " nhân viên · " +
        D.areas.length +
        " khu làm việc</p></div>" +
        button(
          "Xem tất cả phòng ban",
          "navigate",
          "btn-small",
          'data-page="departments"',
        ) +
        '</div><section class="department-home-grid" aria-label="Các phòng ban trong nhà máy">' +
        departments()
          .map((item) => {
            const staff = team(item.id);
            return (
              '<button class="department-tile" data-action="department-detail" data-id="' +
              item.id +
              '" style="--dept-color:' +
              item.color +
              '"><span class="dept-icon">' +
              icon(item.icon) +
              "</span><span><strong>" +
              esc(item.shortName) +
              "</strong><small>" +
              staff.length +
              " nhân viên · " +
              esc(item.group) +
              '</small></span><span class="department-avatars">' +
              staff
                .slice(0, 2)
                .map((p) => avatar(p, "small"))
                .join("") +
              "</span></button>"
            );
          })
          .join("") +
        "</section>"
      );
    }

    const skills = window.NovaSkills;
    function skillButton(id, orderId = "") {
      const s = skills[id];
      if (!s) return "";
      return (
        '<button type="button" class="nova-skill" data-action="open-skill" data-id="' +
        esc(id) +
        '" data-order="' +
        esc(orderId) +
        '">' +
        icon("agents", "sm") +
        "<span><small>SKILL · " +
        esc(agent(dept(id).agent).name) +
        "</small><strong>" +
        esc(s.name) +
        "</strong></span>" +
        icon("chevron", "sm") +
        "</button>"
      );
    }
    function openSkill(id, orderId) {
      const s = skills[id],
        d = dept(id);
      if (!s || !d) return;
      const o = orderId ? ui.getOrder(orderId) : null;
      const prefill = o
        ? {
            sales: [o.quantity],
            planning: [o.quantity],
            production: [o.quantity, o.completed],
            logistics: [o.quantity],
          }[id]
        : null;
      const fields = s.fields
        .map(
          (f, i) =>
            '<label class="form-field">' +
            esc(f.title) +
            '<input required type="number" min="' +
            f.min +
            '" max="' +
            (f.max ?? (f.title.includes("đồng") ? 1000000000 : 1000000)) +
            '" step="' +
            f.step +
            '" value="' +
            (prefill?.[i] ?? f.value) +
            '"></label>',
        )
        .join("");
      const source = prefill
        ? "Lấy " +
          (id === "production" ? "số lượng và số đã hoàn thành" : "số lượng") +
          " từ đơn " +
          o.id +
          ". Các ô khác dùng số liệu mẫu."
        : "Dữ liệu mẫu có thể chỉnh sửa.";
      const back = o
        ? button(
            "Về đơn hàng",
            "inbox-detail",
            "",
            'data-id="' + esc(o.id) + '"',
          )
        : button(
            "Về phòng ban",
            "department-detail",
            "",
            'data-id="' + id + '"',
          );
      showModal(
        s.name,
        '<div class="skill-panel"><p class="eyebrow">' +
          esc(d.name) +
          " · " +
          esc(agent(d.agent).name) +
          "</p><p>" +
          esc(source) +
          ' Kết quả chỉ để tham khảo, không thay đổi đơn hàng.</p><form id="skill-form">' +
          fields +
          '<div id="skill-result" role="status" aria-live="polite"></div></form></div>',
        back +
          button("Đặt lại", "reset-skill") +
          '<button type="submit" form="skill-form" class="btn btn-primary">Chạy skill</button>',
      );
      const form = $("skill-form"),
        out = $("skill-result");
      form.oninput = form.onreset = () => {
        out.replaceChildren();
      };
      form.onsubmit = (e) => {
        e.preventDefault();
        if (!ui.guard("run")) return;
        try {
          const values = Array.from(
            form.querySelectorAll("input"),
            (el) => el.valueAsNumber,
          );
          const [value, note] = s.run(...values);
          out.innerHTML =
            "<strong>" + esc(value) + "</strong><span>" + esc(note) + "</span>";
          ui.audit(agent(d.agent).name, s.name, d.name, value + " · " + note);
        } catch (error) {
          out.textContent = error.message;
        }
        out.scrollIntoView({ block: "nearest" });
      };
    }
    function departmentCard(item) {
      const members = team(item.id),
        head = D.staff.find((p) => p.id === item.headId);
      return (
        '<article class="department-card" style="--dept-color:' +
        item.color +
        '">' +
        '<div class="department-card-header"><span class="dept-icon">' +
        icon(item.icon) +
        '</span><span class="dept-type">' +
        esc(item.group) +
        '</span><span class="dept-headcount">' +
        members.length +
        " người</span></div>" +
        "<h3>" +
        esc(item.name) +
        "</h3><p>" +
        esc(item.description) +
        '</p><div class="department-avatars">' +
        members.map((p) => avatar(p, "small")).join("") +
        "<span>" +
        members.filter((p) => p.status === "Đang làm việc").length +
        " đang làm việc</span></div>" +
        skillButton(item.id) +
        '<div class="department-card-footer"><span class="dept-lead"><small>Đầu mối</small><strong>' +
        esc(head?.name || "Đang phân công") +
        "</strong></span>" +
        button(
          "Chi tiết",
          "department-detail",
          "btn-small btn-soft",
          'data-id="' + item.id + '"',
        ) +
        "</div></article>"
      );
    }

    function renderDepartmentResults() {
      const match = departments().filter(
        (item) =>
          (!departmentGroup || item.group === departmentGroup) &&
          normal(
            item.name +
              " " +
              skills[item.id].name +
              " " +
              item.description +
              " " +
              team(item.id)
                .map((p) => p.name)
                .join(" "),
          ).includes(normal(departmentQuery)),
      );
      if ($("department-results"))
        $("department-results").innerHTML =
          match.map(departmentCard).join("") ||
          '<div class="empty-state">Không có phòng ban phù hợp. Thử tên phòng hoặc tên nhân viên khác.</div>';
      if ($("department-result-count"))
        $("department-result-count").textContent =
          match.length + " / " + departments().length + " phòng ban";
      document
        .querySelectorAll('[data-action="department-group"]')
        .forEach((el) => {
          const active = el.dataset.group === departmentGroup;
          el.classList.toggle("active", active);
          el.setAttribute("aria-pressed", String(active));
        });
    }

    function renderDepartments() {
      const groups = [...new Set(departments().map((d) => d.group))];
      $("page-body").innerHTML =
        '<section class="metrics">' +
        metric(
          "Phòng ban",
          departments().length,
          "bộ phận",
          "Điều hành, sản xuất và hỗ trợ",
          "network",
        ) +
        metric(
          "Nhân viên",
          D.staff.length,
          "người",
          "Mỗi phòng có đội ngũ phụ trách",
          "people",
          "blue",
        ) +
        metric(
          "Đang làm việc",
          D.staff.filter((p) => p.status === "Đang làm việc").length,
          "người",
          "Trạng thái trong ca mô phỏng",
          "clock",
        ) +
        metric(
          "Khu làm việc",
          D.areas.length,
          "khu",
          "Văn phòng và các xưởng sản xuất",
          "factory",
          "amber",
        ) +
        "</section>" +
        '<section class="organization-overview"><div><p class="eyebrow">CƠ CẤU NHÀ MÁY</p><h2>16 phòng ban, 16 kỹ năng nghiệp vụ</h2><p>Chọn skill của từng phòng, nhập số liệu và chạy thử. Các phép tính sử dụng quy tắc nghiệp vụ.</p></div><div class="department-avatars">' +
        departments()
          .slice(0, 5)
          .map((d) =>
            avatar(
              D.staff.find((p) => p.id === d.headId),
              "large",
            ),
          )
          .join("") +
        "</div></section>" +
        '<div class="org-toolbar"><div class="org-search">' +
        icon("search") +
        '<label class="visually-hidden" for="department-query">Tìm phòng, skill hoặc nhân viên</label><input id="department-query" placeholder="Tìm phòng, skill hoặc nhân viên…" value="' +
        esc(departmentQuery) +
        '"></div><div class="org-filter-group" aria-label="Lọc khối phòng ban">' +
        ["", ...groups]
          .map(
            (group) =>
              '<button data-action="department-group" data-group="' +
              esc(group) +
              '" aria-pressed="' +
              (group === departmentGroup) +
              '" class="' +
              (group === departmentGroup ? "active" : "") +
              '">' +
              esc(group || "Tất cả") +
              " <span>" +
              departments().filter((d) => !group || d.group === group).length +
              "</span></button>",
          )
          .join("") +
        "</div></div>" +
        '<div class="section-heading"><h2>Danh sách phòng ban</h2><span id="department-result-count"></span></div><section id="department-results" class="department-grid" aria-label="Danh sách phòng ban"></section>';
      renderDepartmentResults();
    }

    function departmentDetail(id) {
      const item = dept(id);
      if (!item) return;
      const members = team(id),
        head = D.staff.find((p) => p.id === item.headId),
        linked = agent(item.agent);
      showModal(
        item.name,
        '<div class="department-detail-hero" style="--dept-color:' +
          item.color +
          '"><span class="dept-icon">' +
          icon(item.icon) +
          '</span><div><p class="eyebrow">' +
          esc(item.group) +
          "</p><h3>" +
          esc(item.name) +
          "</h3><p>" +
          esc(item.description) +
          "</p></div></div>" +
          skillButton(id) +
          '<div class="department-stats"><div><strong>' +
          members.length +
          "</strong><span>Nhân viên</span></div><div><strong>" +
          members.filter((p) => p.status === "Đang làm việc").length +
          "</strong><span>Trong ca</span></div><div><strong>" +
          item.areaIds.length +
          "</strong><span>Khu làm việc</span></div></div>" +
          '<div class="detail-grid"><div class="detail-box"><h4>Nhiệm vụ chính</h4><ul class="department-responsibilities">' +
          item.responsibilities.map((r) => "<li>" + esc(r) + "</li>").join("") +
          '</ul></div><div class="detail-box"><h4>Đầu mối & nơi làm việc</h4><button class="btn btn-plain" data-action="staff-detail" data-id="' +
          head.id +
          '">' +
          esc(head.name) +
          "</button><p>" +
          esc(head.role) +
          '</p><div class="department-related">' +
          item.areaIds
            .map(
              (id) =>
                '<button data-action="focus-area" data-id="' +
                id +
                '">' +
                icon("cube", "sm") +
                esc(area(id)?.name || id) +
                "</button>",
            )
            .join("") +
          "</div></div></div>" +
          '<div class="detail-section"><h4>Đội ngũ ' +
          esc(item.shortName) +
          '</h4><div class="department-roster">' +
          members.map(memberButton).join("") +
          "</div></div>" +
          '<div class="detail-section"><h4>Phối hợp liên phòng ban</h4><div class="department-related">' +
          (item.collaboratesWith || [])
            .map((id) => dept(id))
            .filter(Boolean)
            .map(
              (d) =>
                '<button data-action="department-detail" data-id="' +
                d.id +
                '">' +
                icon(d.icon, "sm") +
                esc(d.shortName) +
                "</button>",
            )
            .join("") +
          "</div></div>",
        button(
          "Nhân viên phòng này",
          "department-people",
          "",
          'data-id="' + id + '"',
          "people",
        ) +
          button(
            "Hồ sơ AI Agent",
            "agent-detail",
            "",
            'data-id="' + linked.id + '"',
            "agents",
          ) +
          button(
            "Đến khu làm việc",
            "focus-area",
            "btn-primary",
            'data-id="' + item.areaIds[0] + '"',
            "cube",
          ),
        true,
      );
    }

    function personCard(person) {
      const d = dept(person.departmentId),
        lead = d?.headId === person.id;
      return (
        '<article class="person-card" style="--dept-color:' +
        d.color +
        '"><div class="person-card-top">' +
        avatar(person, "large") +
        '<div><span class="person-meta">' +
        person.id +
        "</span>" +
        badge(lead ? "Trưởng bộ phận" : person.status) +
        "</div></div><h3>" +
        esc(person.name) +
        '</h3><p class="person-role">' +
        esc(person.role) +
        '</p><button class="person-department" data-action="department-detail" data-id="' +
        d.id +
        '">' +
        icon(d.icon, "sm") +
        esc(d.shortName) +
        '</button><p class="person-task">' +
        esc(person.task) +
        '</p><div class="person-meta">' +
        icon("clock", "sm") +
        "<span>" +
        esc(person.shift) +
        '</span></div><div class="person-actions">' +
        button(
          "Hồ sơ",
          "staff-detail",
          "btn-small",
          'data-id="' + person.id + '"',
        ) +
        button(
          "Vị trí",
          "focus-staff",
          "btn-small btn-soft",
          'data-id="' + person.id + '"',
          "cube",
        ) +
        "</div></article>"
      );
    }
    function matchingPeople() {
      return D.staff.filter(
        (p) =>
          (!peopleDepartment || p.departmentId === peopleDepartment) &&
          (!peopleStatus || p.status === peopleStatus) &&
          normal(
            p.name + " " + p.role + " " + p.id + " " + p.department,
          ).includes(normal(peopleQuery)),
      );
    }
    function peopleTable(people) {
      return (
        '<div class="card table-scroll"><table><thead><tr><th>NHÂN VIÊN</th><th>CHỨC DANH</th><th>PHÒNG BAN</th><th>CA LÀM VIỆC</th><th>TRẠNG THÁI</th><th>THAO TÁC</th></tr></thead><tbody>' +
        people
          .map(
            (p) =>
              '<tr><td><div class="people-name">' +
              avatar(p) +
              '<div><div class="cell-strong">' +
              esc(p.name) +
              '</div><div class="cell-sub">' +
              p.id +
              "</div></div></td><td>" +
              esc(p.role) +
              '</td><td><button class="btn btn-plain" data-action="department-detail" data-id="' +
              p.departmentId +
              '">' +
              esc(dept(p.departmentId).shortName) +
              "</button></td><td>" +
              esc(p.shift) +
              "</td><td>" +
              badge(p.status) +
              '</td><td><div class="quick-tools">' +
              button(
                "Hồ sơ",
                "staff-detail",
                "btn-small",
                'data-id="' + p.id + '"',
              ) +
              button(
                "Vị trí",
                "focus-staff",
                "btn-small btn-soft",
                'data-id="' + p.id + '"',
              ) +
              "</div></td></tr>",
          )
          .join("") +
        "</tbody></table></div>"
      );
    }
    function renderPeopleResults() {
      const match = matchingPeople(),
        totalPages = Math.max(1, Math.ceil(match.length / pageSize));
      peoplePage = Math.max(1, Math.min(peoplePage, totalPages));
      const from = (peoplePage - 1) * pageSize,
        slice = match.slice(from, from + pageSize),
        results = $("people-results");
      if (!results) return;
      results.className = peopleView === "cards" ? "people-grid" : "";
      results.innerHTML = match.length
        ? peopleView === "cards"
          ? slice.map(personCard).join("")
          : peopleTable(slice)
        : '<div class="empty-state card">Không tìm thấy nhân viên. Hãy thay đổi tên, phòng ban hoặc trạng thái.</div>';
      $("people-result-count").textContent =
        match.length +
        " nhân viên" +
        (peopleDepartment ? " · " + dept(peopleDepartment).name : "");
      $("people-pagination").innerHTML =
        "<span>" +
        (match.length
          ? from +
            1 +
            "–" +
            Math.min(from + pageSize, match.length) +
            " / " +
            match.length +
            " nhân viên"
          : "0 nhân viên") +
        "</span><div>" +
        button(
          "Trước",
          "people-page",
          "btn-small",
          'data-page="' +
            (peoplePage - 1) +
            '" ' +
            (peoplePage === 1 ? "disabled" : ""),
        ) +
        "<span>Trang " +
        peoplePage +
        " / " +
        totalPages +
        "</span>" +
        button(
          "Tiếp",
          "people-page",
          "btn-small",
          'data-page="' +
            (peoplePage + 1) +
            '" ' +
            (peoplePage === totalPages ? "disabled" : ""),
        ) +
        "</div>";
      document.querySelectorAll('[data-action="people-view"]').forEach((el) => {
        const active = el.dataset.view === peopleView;
        el.classList.toggle("active", active);
        el.setAttribute("aria-pressed", String(active));
      });
    }
    function renderPeople() {
      $("page-body").innerHTML =
        '<section class="metrics">' +
        metric(
          "Tổng nhân viên",
          D.staff.length,
          "người",
          "Hồ sơ mẫu của toàn nhà máy",
          "people",
        ) +
        metric(
          "Đang làm việc",
          D.staff.filter((p) => p.status === "Đang làm việc").length,
          "người",
          "Trạng thái trong ca mô phỏng",
          "clock",
        ) +
        metric(
          "Phòng ban",
          departments().length,
          "bộ phận",
          "Có người phụ trách và AI Agent",
          "network",
          "blue",
        ) +
        metric(
          "Ca tiếp theo",
          D.staff.filter((p) => p.status === "Chờ vào ca").length,
          "người",
          "Ca B · 14:00–22:00",
          "people",
          "amber",
        ) +
        "</section>" +
        '<div class="people-toolbar"><div class="org-search">' +
        icon("search") +
        '<label class="visually-hidden" for="people-query">Tìm nhân viên</label><input id="people-query" value="' +
        esc(peopleQuery) +
        '" placeholder="Tìm tên, chức danh hoặc mã nhân viên…"></div><label class="visually-hidden" for="people-department">Lọc nhân viên theo phòng ban</label><select id="people-department"><option value="">Tất cả phòng ban</option>' +
        departments()
          .map(
            (d) =>
              '<option value="' +
              d.id +
              '" ' +
              (d.id === peopleDepartment ? "selected" : "") +
              ">" +
              esc(d.name) +
              "</option>",
          )
          .join("") +
        '</select><label class="visually-hidden" for="people-status">Lọc trạng thái nhân viên</label><select id="people-status"><option value="">Tất cả trạng thái</option>' +
        ["Đang làm việc", "Chờ vào ca"]
          .map(
            (s) =>
              "<option " +
              (s === peopleStatus ? "selected" : "") +
              ">" +
              s +
              "</option>",
          )
          .join("") +
        '</select><div class="view-toggle" aria-label="Kiểu danh sách nhân viên"><button data-action="people-view" data-view="cards" aria-label="Xem nhân viên dạng thẻ" aria-pressed="' +
        (peopleView === "cards") +
        '">' +
        icon("grid") +
        '</button><button data-action="people-view" data-view="table" aria-label="Xem nhân viên dạng bảng" aria-pressed="' +
        (peopleView === "table") +
        '">' +
        icon("orders") +
        "</button></div></div>" +
        '<div class="section-heading"><h2>Đội ngũ NOVA FACTORY</h2><span id="people-result-count"></span></div><section id="people-results" aria-label="Danh sách nhân viên"></section><div class="people-pagination" id="people-pagination"></div><p class="form-hint">Hồ sơ và hình đại diện là dữ liệu minh họa. Chọn “Vị trí” để xem nhân viên tại khu làm việc trong mô hình.</p>';
      renderPeopleResults();
    }

    function staffDetail(id) {
      const p = D.staff.find((person) => person.id === id);
      if (!p) return;
      const d = dept(p.departmentId),
        lead = D.staff.find((person) => person.id === d.headId),
        location = area(p.areaId);
      showModal(
        "Hồ sơ nhân viên · " + p.id,
        '<div class="department-detail-hero" style="--dept-color:' +
          d.color +
          '">' +
          avatar(p, "hero") +
          '<div><p class="eyebrow">' +
          esc(d.shortName) +
          "</p><h3>" +
          esc(p.name) +
          "</h3><p>" +
          esc(p.role) +
          "</p>" +
          badge(p.status) +
          '</div></div><div class="stat-list">' +
          [
            ["Mã nhân viên", p.id],
            ["Phòng ban", d.name],
            ["Khu làm việc", location?.name || "Chưa bố trí"],
            ["Ca làm việc", p.shift],
            ["Đầu mối phòng ban", lead.name],
            ["AI Agent phối hợp", agent(p.agent).name],
          ]
            .map(
              ([l, v]) =>
                '<div class="entity-row"><span>' +
                esc(l) +
                "</span><strong>" +
                esc(v) +
                "</strong></div>",
            )
            .join("") +
          '</div><div class="detail-section"><h4>Công việc đang phụ trách</h4><p>' +
          esc(p.task) +
          '</p></div><div class="detail-section"><h4>Nghiệp vụ & kỹ năng</h4><div class="role-pills">' +
          p.skills.map((s) => "<span>" + esc(s) + "</span>").join("") +
          '</div></div><p class="form-hint">Hồ sơ minh họa. Chế độ Tất cả ca (demo) trên mô hình cho phép cả 64 nhân viên thực hiện nhiệm vụ; chế độ theo ca giữ nguyên trạng thái mẫu.</p>',
        button("Trò chuyện", "tc-open", "", 'data-id="' + p.id + '"', "send") +
          button(
            "Giao nhiệm vụ",
            "staff-job-form",
            "",
            'data-id="' + p.id + '"',
            "plus",
          ) +
          button(
            "Xem phòng ban",
            "department-detail",
            "",
            'data-id="' + d.id + '"',
            "network",
          ) +
          button(
            "Tìm trên mô hình",
            "focus-staff",
            "btn-primary",
            'data-id="' + p.id + '"',
            "cube",
          ),
      );
    }

    function areaPeopleHTML(id) {
      const assigned = D.staff.filter((p) => p.areaId === id);
      if (!assigned.length)
        return '<p class="text-small muted">Nhân viên được điều phối từ phòng ban phụ trách khi có công việc.</p>';
      return (
        '<div class="department-roster">' +
        assigned.map(memberButton).join("") +
        "</div>"
      );
    }
    function openPeople(id) {
      if (!dept(id)) return;
      peopleDepartment = id;
      peopleQuery = "";
      peopleStatus = "";
      peoplePage = 1;
      closeModal();
      navigate("people");
    }
    function handleClick(action, element) {
      if (action === "open-skill") {
        openSkill(element.dataset.id, element.dataset.order);
        return true;
      }
      if (action === "reset-skill") {
        $("skill-form")?.reset();
        return true;
      }
      if (action === "department-detail") {
        departmentDetail(element.dataset.id);
        return true;
      }
      if (action === "department-group") {
        departmentGroup = element.dataset.group || "";
        renderDepartmentResults();
        return true;
      }
      if (action === "department-people") {
        openPeople(element.dataset.id);
        return true;
      }
      if (action === "people-view") {
        peopleView = element.dataset.view;
        renderPeopleResults();
        return true;
      }
      if (action === "people-page") {
        peoplePage = Number(element.dataset.page) || 1;
        renderPeopleResults();
        $("people-results")?.scrollIntoView({
          block: "start",
          behavior: "smooth",
        });
        return true;
      }
      if (action === "export-people") {
        const list = matchingPeople();
        exportCSV("NOVA_FACTORY_Nhan_vien.csv", [
          [
            "Mã",
            "Họ tên",
            "Chức danh",
            "Phòng ban",
            "Khu làm việc",
            "Ca",
            "Trạng thái",
            "Công việc",
          ],
          ...list.map((p) => [
            p.id,
            p.name,
            p.role,
            p.department,
            area(p.areaId)?.name,
            p.shift,
            p.status,
            p.task,
          ]),
        ]);
        return true;
      }
      return false;
    }
    function handleInput(event) {
      if (event.target.id === "department-query") {
        departmentQuery = event.target.value;
        renderDepartmentResults();
        return true;
      }
      if (event.target.id === "people-query") {
        peopleQuery = event.target.value;
        peoplePage = 1;
        renderPeopleResults();
        return true;
      }
      return false;
    }
    function handleChange(event) {
      if (event.target.id === "people-department") {
        peopleDepartment = event.target.value;
        peoplePage = 1;
        renderPeopleResults();
        return true;
      }
      if (event.target.id === "people-status") {
        peopleStatus = event.target.value;
        peoplePage = 1;
        renderPeopleResults();
        return true;
      }
      return false;
    }
    return {
      skillButton,
      avatar,
      homeHTML,
      renderDepartments,
      renderPeople,
      departmentDetail,
      staffDetail,
      areaPeopleHTML,
      handleClick,
      handleInput,
      handleChange,
    };
  };
})();
