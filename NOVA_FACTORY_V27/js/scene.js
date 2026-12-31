/* NOVA FACTORY — self-contained, interactive factory scene.
 * Geometry is shared by the WebGL and Canvas renderers. No external assets.
 * This is a visual simulation; business data belongs to the application.
 */
(function () {
  "use strict";

  const TAU = Math.PI * 2,
    NOVA_RINGS = {};
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const rgb = (hex) => {
    const value = parseInt(hex.replace("#", ""), 16);
    return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
  };
  const tint = (color, amount) =>
    color.map((v) => Math.round(mix(v, 240, amount)));
  const colorString = (c) => "rgb(" + c.map(Math.round).join(",") + ")";
  const unit = (v) => {
    const length = Math.hypot(v[0], v[1], v[2]) || 1;
    return v.map((n) => n / length);
  };
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];

  const PARK = [
    ["nova", "NOVA FACTORY", 0, -6.75, 102, "#006958"],
    ["metal", "Luyện kim", -88.5, -69.5, 59, "#ac553c"],
    ["solar", "Pin mặt trời", 0, -69.5, 102, "#246d9a"],
    ["food", "Thực phẩm", 190.5, -69.5, 59, "#4b8d65"],
    ["plastic", "Nhựa kỹ thuật", -88.5, -6.5, 59, "#b67f35"],
    ["electronics", "Điện tử", 190.5, -6.5, 59, "#4669a6"],
    ["textile", "Dệt may", -88.5, 56.5, 59, "#617093"],
    ["auto", "Lắp ráp ô tô", 0, 56.5, 102, "#ad4843"],
    ["pack", "Bao bì", 190.5, 56.5, 59, "#208381"],
  ].map(([id, name, x, z, w, color]) => ({ id, name, x, z, w, color }));

  const AREAS = [
    {
      id: "meeting",
      name: "Phòng họp giao ban",
      label: "Phòng họp",
      x: -38,
      z: -26,
      w: 17,
      d: 15.5,
      color: "#166b75",
      agent: "executive",
    },
    {
      id: "office",
      name: "Văn phòng điều hành",
      label: "Kế hoạch",
      x: -17.35,
      z: -10.1,
      w: 12.9,
      d: 9.8,
      color: "#1a8d85",
      agent: "planning",
    },
    {
      id: "materials",
      name: "Kho nguyên liệu",
      label: "Kho nguyên liệu",
      x: -20.0,
      z: 0.7,
      w: 6.1,
      d: 9.2,
      color: "#b78b3d",
      agent: "inventory",
    },
    {
      id: "cnc",
      name: "Khu cắt CNC",
      label: "Cắt CNC",
      x: -13.1,
      z: 0.7,
      w: 6.6,
      d: 9.2,
      color: "#6b94b0",
      agent: "production",
    },
    {
      id: "welding",
      name: "Khu hàn robot",
      label: "Hàn robot",
      x: -6.5,
      z: 0.7,
      w: 6.2,
      d: 9.2,
      color: "#ca8a51",
      agent: "production",
    },
    {
      id: "paint",
      name: "Buồng sơn",
      label: "Sơn",
      x: -0.3,
      z: 0.7,
      w: 5.7,
      d: 9.2,
      color: "#8d90bd",
      agent: "quality",
    },
    {
      id: "quality",
      name: "Kiểm định AI",
      label: "Kiểm định AI",
      x: 5.6,
      z: 0.7,
      w: 5.7,
      d: 9.2,
      color: "#3ca5af",
      agent: "quality",
    },
    {
      id: "packaging",
      name: "Khu đóng gói",
      label: "Đóng gói",
      x: 11.5,
      z: 0.7,
      w: 5.7,
      d: 9.2,
      color: "#8092b5",
      agent: "logistics",
    },
    {
      id: "finished",
      name: "Kho thành phẩm",
      label: "Kho thành phẩm",
      x: 22.4,
      z: 1.4,
      w: 15.6,
      d: 13.3,
      color: "#6b9b87",
      agent: "logistics",
    },
    {
      id: "maintenance",
      name: "Xưởng bảo trì",
      label: "Bảo trì",
      x: -0.7,
      z: -8.2,
      w: 10.5,
      d: 5.8,
      color: "#528f9b",
      agent: "maintenance",
    },
    {
      id: "energy",
      name: "Trạm năng lượng",
      label: "Năng lượng",
      x: 16.8,
      z: -8.2,
      w: 11.8,
      d: 5.8,
      color: "#b3a056",
      agent: "energy",
    },
    {
      id: "executive",
      name: "Ban giám đốc",
      label: "Ban giám đốc",
      x: -20.4,
      z: -26,
      w: 16.6,
      d: 15.5,
      color: "#416d80",
      agent: "executive",
      office: true,
    },
    {
      id: "sales",
      name: "Kinh doanh & CSKH",
      label: "Kinh doanh",
      x: -3.4,
      z: -26,
      w: 16.6,
      d: 15.5,
      color: "#c38470",
      agent: "sales",
      office: true,
    },
    {
      id: "design",
      name: "Nghiên cứu & thiết kế",
      label: "R&D · Thiết kế",
      x: 13.6,
      z: -26,
      w: 16.6,
      d: 15.5,
      color: "#9a89b5",
      agent: "design",
      office: true,
    },
    {
      id: "procurement",
      name: "Mua hàng",
      label: "Mua hàng",
      x: -36,
      z: -10.2,
      w: 18,
      d: 10.45,
      color: "#b19358",
      agent: "procurement",
      office: true,
    },
    {
      id: "hr",
      name: "Nhân sự & đào tạo",
      label: "Nhân sự",
      x: -36,
      z: 1.65,
      w: 18,
      d: 10.45,
      color: "#bf8a9d",
      agent: "hr",
      office: true,
    },
    {
      id: "finance",
      name: "Tài chính & kế toán",
      label: "Tài chính",
      x: -36,
      z: 13.5,
      w: 18,
      d: 10.45,
      color: "#6b9c88",
      agent: "finance",
      office: true,
    },
    {
      id: "it",
      name: "CNTT & dữ liệu",
      label: "CNTT · Dữ liệu",
      x: 30,
      z: -26,
      w: 15.4,
      d: 15.5,
      color: "#6e92ad",
      agent: "it",
      office: true,
    },
    {
      id: "hse",
      name: "An toàn & môi trường",
      label: "An toàn · HSE",
      x: 45.02,
      z: -26,
      w: 13.9,
      d: 15.5,
      color: "#87a364",
      agent: "hse",
      office: true,
    },
    {
      id: "administration",
      name: "Hành chính & an ninh",
      label: "Hành chính",
      x: 58,
      z: -26,
      w: 11.3,
      d: 15.5,
      color: "#899ba6",
      agent: "administration",
      office: true,
    },
  ].map((area) => {
    const data = (window.NOVA_DATA?.areas || []).find((a) => a.id === area.id);
    return data ? Object.assign({}, area, { name: data.name }) : area;
  });

  const AGENTS = [
    {
      id: "planning",
      name: "AI Kế hoạch",
      x: -17.35,
      z: -10.1,
      y: 5.2,
      color: "#168b83",
    },
    {
      id: "inventory",
      name: "AI Kho vật tư",
      x: -20.3,
      z: 2.4,
      y: 4.5,
      color: "#b58b3e",
    },
    {
      id: "production",
      name: "AI Gia công",
      x: -9.4,
      z: 2.5,
      y: 4.8,
      color: "#d18a4a",
    },
    {
      id: "quality",
      name: "AI Chất lượng",
      x: 4.6,
      z: 1.6,
      y: 4.8,
      color: "#2b9eaf",
    },
    {
      id: "maintenance",
      name: "AI Bảo trì",
      x: -0.5,
      z: -8.0,
      y: 4.7,
      color: "#518ba1",
    },
    {
      id: "logistics",
      name: "AI Logistics",
      x: 18.7,
      z: 4.5,
      y: 4.7,
      color: "#7e89bc",
    },
    {
      id: "energy",
      name: "AI Năng lượng",
      x: 17.2,
      z: -8.5,
      y: 4.8,
      color: "#a99b45",
    },
  ];

  AREAS.filter((area) => area.office).forEach((area) =>
    AGENTS.push({
      id: area.agent,
      name: "AI " + area.label,
      x: area.x,
      z: area.z,
      y: 4.0,
      color: area.color,
    }),
  );
  AGENTS.forEach((agent) => {
    const data = (window.NOVA_DATA?.agents || []).find(
      (a) => a.id === agent.id,
    );
    if (data) {
      agent.name = data.name;
      agent.color = data.color;
    }
  });
  const INDUSTRIAL_POSITIONS = {
    materials: [
      [-22.4, -0.42],
      [-21.8, -4.5],
      [-22.2, 5.8],
      [-18.6, 5.8],
    ],
    cnc: [
      [-15.3, 8.45],
      [-11, 8.45],
      [-14, 8.36],
      [-10.8, 8.4],
    ],
    welding: [
      [-9, 8.45],
      [-7.5, 8.45],
      [-8.5, 8.45],
      [-7, 8.45],
    ],
    paint: [
      [-6.5, 8.45],
      [-5.2, 8.4],
      [-4, 8.4],
      [-3, 8.4],
    ],
    quality: [
      [0.1, 8.45],
      [2.5, 8.45],
      [3.9, 8.45],
      [5.5, 8.4],
    ],
    packaging: [
      [7, 8.45],
      [10.8, 8.45],
      [9.5, 8.4],
      [13.4, 8.4],
    ],
    finished: [
      [26.5, 10.1],
      [27.6, 10.1],
      [28.5, 10.1],
      [29.7, 10.1],
    ],
    maintenance: [
      [-4.65, -4.98],
      [-1.8, -5.2],
      [1.5, -5.1],
      [4.4, -5.2],
    ],
    energy: [
      [12.6, -5.6],
      [15.2, -5.4],
      [18.3, -5.6],
      [21.1, -5.3],
    ],
  };

  function injectStyles() {
    if (document.getElementById("nova-factory-scene-styles")) return;
    const style = document.createElement("style");
    style.id = "nova-factory-scene-styles";
    style.textContent =
      ".nfs-root{position:absolute;inset:0;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse at 46% 32%,#f8fbfa 0%,#edf3f1 66%,#e3ece9 100%);touch-action:none;outline:none;user-select:none}" +
      ".nfs-root:focus-visible{outline:2px solid #278d83;outline-offset:-3px}" +
      ".nfs-canvas,.nfs-effects,.nfs-labels{position:absolute;inset:0;width:100%;height:100%;display:block}" +
      ".nfs-canvas{z-index:0;cursor:grab}.nfs-root.nfs-dragging .nfs-canvas{cursor:grabbing}" +
      ".nfs-effects{z-index:1;pointer-events:none}.nfs-labels{z-index:2;pointer-events:none}" +
      '.nfs-label{position:absolute;left:0;top:0;max-width:148px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transform:translate(-50%,-50%);display:flex;align-items:center;gap:5px;border:1px solid rgba(255,255,255,.92);border-radius:5px;background:rgba(255,255,255,.93);padding:4px 7px;color:#526671;font:500 12px/1.2 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;box-shadow:0 2px 6px #243b4a0e;pointer-events:auto;cursor:pointer;transition:background .15s,color .15s,opacity .15s}' +
      ".nfs-label:hover,.nfs-label:focus-visible{background:#e9f6f3;color:#176e65;border-color:#62b5aa;outline:none;z-index:4}" +
      ".nfs-label.is-selected{background:#173f48;border-color:#173f48;color:white;font-weight:650;z-index:5}" +
      ".nfs-label-marker{width:5px;height:5px;border-radius:2px;background:var(--nfs-accent);flex:0 0 auto}" +
      ".nfs-agent-label{background:#f9fffd;border-color:#a5cdc5;color:#205d59;font-size:12px;letter-spacing:.01em;box-shadow:0 2px 8px #1b63551b}" +
      ".nfs-staff-label{background:#173f48;color:#fff;border-color:#173f48;z-index:6;max-width:230px}.nfs-staff-label .nfs-label-marker{border-radius:50%;background:#a9dac3}" +
      ".nfs-agent-label .nfs-label-marker{border-radius:1px;transform:rotate(45deg)}" +
      ".nfs-hint{position:absolute;bottom:11px;left:12px;z-index:3;pointer-events:none;color:#667d7c;background:#ffffffcb;border:1px solid #e0eae6;border-radius:5px;padding:5px 8px;font:500 12px/1.3 system-ui,sans-serif;max-width:calc(100% - 72px)}" +
      ".nfs-compass{position:absolute;right:13px;bottom:12px;z-index:3;width:34px;height:34px;border:1px solid #d7e4df;border-radius:50%;background:#ffffffcb;display:grid;place-items:center;color:#6d817c;font:650 9px/1 system-ui,sans-serif;pointer-events:none}" +
      '.nfs-compass-inner{position:relative;width:20px;height:25px;text-align:center;transform-origin:50% 50%}.nfs-compass-inner:after{content:"";position:absolute;left:7px;top:11px;border-left:3px solid transparent;border-right:3px solid transparent;border-bottom:9px solid #2c7d72}' +
      "@media(max-width:600px){.nfs-label{font-size:12px;padding:4px 5px;gap:4px;max-width:114px}.nfs-hint{font-size:11px;left:8px;bottom:8px}.nfs-compass{right:8px;bottom:8px}.nfs-agent-label{font-size:11px}}" +
      "@media(prefers-reduced-motion:reduce){.nfs-label{transition:none}}";
    document.head.appendChild(style);
  }

  class NovaFactoryScene {
    constructor(container, options) {
      if (!container || container.nodeType !== 1)
        throw new TypeError("NOVA scene needs a container element.");
      injectStyles();
      this.container = container;
      this.options = options || {};
      this.disposed = false;
      this.running = true;
      this.speed = 1;
      this.layer = "all";
      this.view = "iso";
      this.activeAgents = new Set();
      this.selection = null;
      this.incidentEquipment = null;
      this.time = 0;
      this.staffTime = 0;
      this.staffJobs = [];
      this.allShifts = this.options.allShifts !== false;
      this.workflowInfo = null;
      this._visible = true;
      this._raf = 0;
      this._lastFrame = 0;
      this._renderedAt = 0;
      this._dirty = true;
      this._cameraMoved = false;
      this._listeners = [];
      this._pointerMap = new Map();
      this._faces = [];
      this._staticMeshes = [];
      this._dynamicMeshes = [];
      this._projectedStatic = [];
      this._cachedCameraKey = "";
      this._reducedMotion = !!(
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
      this._camera = {
        azimuth: 0.42,
        elevation: 0.86,
        zoom: 1,
        x: 0,
        z: -4.0,
        panX: 0,
        panY: 0,
      };
      this._staff = [];
      this._staffPoints = [];
      this._hoverStaff = null;
      this._buildStaffLayout();
      this._goal = Object.assign({}, this._camera);
      this._originalPosition = container.style.position;
      if (getComputedStyle(container).position === "static")
        container.style.position = "relative";

      this.root = document.createElement("div");
      this.root.className = "nfs-root";
      this.root.tabIndex = 0;
      this.root.setAttribute(
        "aria-label",
        "Mô hình nhà máy NOVA. Kéo để xoay, cuộn để thu phóng, dùng phím mũi tên để đổi góc nhìn.",
      );
      this.canvas = document.createElement("canvas");
      this.canvas.className = "nfs-canvas";
      this.canvas.style.imageRendering = "auto";
      this.canvas.setAttribute("role", "img");
      this.canvas.setAttribute(
        "aria-label",
        "Nhà máy NOVA với " +
          AREAS.length +
          " khu vực, " +
          (window.NOVA_DATA?.departments.length || AGENTS.length) +
          " phòng ban và " +
          this._staff.length +
          " nhân sự 3D mô phỏng.",
      );
      this.effects = document.createElement("canvas");
      this.effects.className = "nfs-effects";
      this.effects.setAttribute("aria-hidden", "true");
      this.effectContext = this.effects.getContext("2d");
      this.labels = document.createElement("div");
      this.labels.className = "nfs-labels";
      this.hint = document.createElement("div");
      this.hint.className = "nfs-hint";
      this.compass = document.createElement("div");
      this.compass.className = "nfs-compass";
      this.compass.innerHTML = '<span class="nfs-compass-inner">N</span>';
      this.root.append(
        this.canvas,
        this.effects,
        this.labels,
        this.hint,
        this.compass,
      );
      container.appendChild(this.root);

      this._initRenderer();
      this._buildFactory();
      this._buildLabels();
      this._bindControls();
      this._resizeObserver = new ResizeObserver(() => this.resize());
      this._resizeObserver.observe(container);
      if ("IntersectionObserver" in window) {
        this._intersectionObserver = new IntersectionObserver(
          (entries) => {
            this._visible = entries[0].isIntersecting;
            if (this._visible) {
              this._dirty = true;
              this._requestFrame();
            } else if (this._raf) {
              cancelAnimationFrame(this._raf);
              this._raf = 0;
            }
          },
          { threshold: 0.01 },
        );
        this._intersectionObserver.observe(container);
      }
      this._on(document, "visibilitychange", () => {
        if (!document.hidden) {
          this._dirty = true;
          this._requestFrame();
        }
      });
      this.resize();
      this._requestFrame();
      queueMicrotask(() => {
        if (!this.disposed && typeof this.options.onReady === "function") {
          this.options.onReady({ mode: this.mode });
        }
      });
    }

    _initRenderer() {
      this.gl = null;
      this.context = null;
      try {
        const gl = this.canvas.getContext("webgl", {
          antialias: false,
          alpha: true,
          powerPreference: "high-performance",
        });
        if (gl) {
          const vertex = gl.createShader(gl.VERTEX_SHADER);
          gl.shaderSource(
            vertex,
            "attribute vec3 aPosition;attribute vec3 aColor;uniform mat4 camera;varying vec3 vColor;void main(){gl_Position=camera*vec4(aPosition,1.0);vColor=aColor;}",
          );
          gl.compileShader(vertex);
          const fragment = gl.createShader(gl.FRAGMENT_SHADER);
          gl.shaderSource(
            fragment,
            "precision mediump float;varying vec3 vColor;void main(){gl_FragColor=vec4(vColor,1.0);}",
          );
          gl.compileShader(fragment);
          const program = gl.createProgram();
          gl.attachShader(program, vertex);
          gl.attachShader(program, fragment);
          gl.linkProgram(program);
          if (!gl.getProgramParameter(program, gl.LINK_STATUS))
            throw new Error("Renderer unavailable");
          gl.deleteShader(vertex);
          gl.deleteShader(fragment);
          this.gl = gl;
          this._glProgram = program;
          this._glBuffer = gl.createBuffer();
          this._fixedBuffer = gl.createBuffer();
          this._worldBuffer = gl.createBuffer();
          if (gl.getExtension("OES_element_index_uint"))
            this._indexBuffer = gl.createBuffer();
          this._matrixLocation = gl.getUniformLocation(program, "camera");
          this._identity = new Float32Array([
            1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1,
          ]);
          this._glPosition = gl.getAttribLocation(program, "aPosition");
          this._glColor = gl.getAttribLocation(program, "aColor");
          gl.enable(gl.DEPTH_TEST);
          gl.depthFunc(gl.LEQUAL);
          gl.clearColor(0, 0, 0, 0);
          this.mode = "3d";
          this._on(this.canvas, "webglcontextlost", (event) => {
            event.preventDefault();
            this._switchToCanvas();
          });
        }
      } catch (_) {
        this.gl = null;
      }
      if (!this.gl) this._switchToCanvas(true);
      this.root.dataset.mode = this.mode;
      this.container.dataset.sceneMode = this.mode;
      this.hint.textContent =
        "Mô hình 3D" + " · Kéo để xoay · Cuộn để thu phóng";
    }

    _switchToCanvas(initial) {
      if (this.disposed) return;
      if (!this.context) {
        const replacement = document.createElement("canvas");
        replacement.className = "nfs-canvas";
        replacement.style.imageRendering = "auto";
        replacement.setAttribute("role", "img");
        replacement.setAttribute(
          "aria-label",
          this.canvas.getAttribute("aria-label"),
        );
        this.canvas.replaceWith(replacement);
        this.canvas = replacement;
        this.context = replacement.getContext("2d");
      }
      this.gl = null;
      this.mode = "isometric";
      this.root.dataset.mode = this.mode;
      this.container.dataset.sceneMode = this.mode;
      if (this.hint)
        this.hint.textContent = "Phối cảnh · Kéo để xoay · Cuộn để thu phóng";
      if (!initial) {
        this.width = 0;
        this.height = 0;
        this.resize();
        if (typeof this.options.onReady === "function")
          this.options.onReady({ mode: this.mode });
      }
    }

    _on(target, event, handler, options) {
      target.addEventListener(event, handler, options);
      this._listeners.push(() =>
        target.removeEventListener(event, handler, options),
      );
    }

    _mesh(vertices, faces, color, pick, group, dynamic) {
      const palette = rgb(color);
      const mesh = {
        vertices: vertices,
        zone: this._zone,
        occlusion: this._occlusion,
        faces: faces.map((indices) => {
          const p = vertices[indices[0]],
            q = vertices[indices[1]],
            r = vertices[indices[2]];
          const normal = unit(
            cross(
              [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
              [r[0] - p[0], r[1] - p[1], r[2] - p[2]],
            ),
          );
          const light = clamp(
            0.79 + 0.24 * normal[1] + 0.1 * normal[2] - 0.08 * normal[0],
            0.6,
            1.09,
          );
          return {
            indices: indices,
            normal: normal,
            color: palette.map((v) => clamp(v * light, 0, 255)),
          };
        }),
        pick: pick || null,
        group: group || null,
      };
      (dynamic ? this._dynamicMeshes : this._staticMeshes).push(mesh);
      return mesh;
    }

    _box(x, y, z, w, h, d, color, pick, group, dynamic, rotation) {
      const points = [
        [-w / 2, -h / 2, -d / 2],
        [w / 2, -h / 2, -d / 2],
        [w / 2, h / 2, -d / 2],
        [-w / 2, h / 2, -d / 2],
        [-w / 2, -h / 2, d / 2],
        [w / 2, -h / 2, d / 2],
        [w / 2, h / 2, d / 2],
        [-w / 2, h / 2, d / 2],
      ];
      const a = rotation || 0,
        c = Math.cos(a),
        s = Math.sin(a);
      const vertices = points.map((p) => [
        x + p[0] * c + p[2] * s,
        y + p[1],
        z - p[0] * s + p[2] * c,
      ]);
      const mesh = this._mesh(
        vertices,
        [
          [4, 5, 6, 7],
          [1, 0, 3, 2],
          [5, 1, 2, 6],
          [0, 4, 7, 3],
          [3, 7, 6, 2],
          [0, 1, 5, 4],
        ],
        color,
        pick,
        group,
        dynamic,
      );
      mesh.ground = y + h / 2 <= 0.34 && h < 1 && (w > 1 || d > 1);
      return mesh;
    }

    _cylinder(
      x,
      y,
      z,
      radius,
      height,
      color,
      pick,
      group,
      dynamic,
      segments,
      topRadius,
    ) {
      const count = Math.max(12, Math.min(32, segments || 16)),
        top = topRadius == null ? radius : topRadius,
        vertices = [],
        faces = [];
      for (let j = 0; j < 2; j++) {
        for (let i = 0; i < count; i++) {
          const a = (i / count) * TAU + Math.PI / 4,
            rad = j ? top : radius;
          vertices.push([
            x + Math.cos(a) * rad,
            y + (j ? height / 2 : -height / 2),
            z + Math.sin(a) * rad,
          ]);
        }
      }
      for (let i = 0; i < count; i++)
        faces.push([i, i + count, ((i + 1) % count) + count, (i + 1) % count]);
      faces.push(
        Array.from({ length: count }, (_, i) => count + count - 1 - i),
      );
      return this._mesh(vertices, faces, color, pick, group, dynamic);
    }

    _rod(a, b, width, color, pick, group, dynamic) {
      const axis = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      let side = unit(
        cross(axis, Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]),
      );
      let up = unit(cross(side, axis));
      side = side.map((v) => (v * width) / 2);
      up = up.map((v) => (v * width) / 2);
      const point = (p, s, t) => p.map((v, i) => v + side[i] * s + up[i] * t);
      const vertices = [
        point(a, -1, -1),
        point(a, 1, -1),
        point(a, 1, 1),
        point(a, -1, 1),
        point(b, -1, -1),
        point(b, 1, -1),
        point(b, 1, 1),
        point(b, -1, 1),
      ];
      return this._mesh(
        vertices,
        [
          [0, 1, 2, 3],
          [7, 6, 5, 4],
          [4, 5, 1, 0],
          [3, 2, 6, 7],
          [1, 5, 6, 2],
          [4, 0, 3, 7],
        ],
        color,
        pick,
        group,
        dynamic,
      );
    }

    _officeStations(area) {
      return [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([dx, dz]) => ({
        x: area.x + dx * area.w * 0.235,
        z: area.z + dz * (area.d > 12 ? 2.43 : 1.84),
      }));
    }

    _buildStaffLayout() {
      const used = {};
      const data = window.NOVA_DATA?.staff || [];
      this._staff = data.map((person, index) => {
        const area =
          AREAS.find((a) => a.id === person.areaId) ||
          AREAS.find((a) => a.agent === person.agent) ||
          AREAS[0];
        const slot = used[area.id] || 0;
        used[area.id] = slot + 1;
        const office = area.office || area.id === "office";
        const station = office ? this._officeStations(area)[slot % 4] : null;
        const position = station
          ? [station.x, station.z + 0.63]
          : (INDUSTRIAL_POSITIONS[area.id] || [[area.x, area.z]])[slot % 4];
        const assigned = AGENTS.find((a) => a.id === person.agent) || AGENTS[0];
        return {
          id: person.id,
          name: person.name,
          role: person.role,
          areaId: area.id,
          agentId: person.agent,
          x: position[0],
          z: position[1],
          homeX: position[0],
          homeZ: position[1],
          office: office,
          color: assigned.color,
          index: index,
          slot: slot,
          departmentId: person.departmentId,
          task: person.task,
          seated: office && person.status !== "Chờ vào ca",
          onShift: person.status !== "Chờ vào ca",
        };
      });
    }

    _officeRoom(area) {
      const { id, x, z, color } = area,
        W = area.w / 2 - 0.1,
        D = area.d / 2 - 0.1;
      const pick = { type: "area", id },
        tail = [pick, id, false],
        P = Math.PI;
      const b = (a, h, t, w, y, d, c, r = 0) =>
        this._box(x + a, h, z + t, w, y, d, c, ...tail, r);
      const c = (a, h, t, r, y, col, top = r) =>
        this._cylinder(x + a, h, z + t, r, y, col, ...tail, 12, top);
      const rod = (a, j, w, col) =>
        this._rod(
          [x + a[0], a[1], z + a[2]],
          [x + j[0], j[1], z + j[2]],
          w,
          col,
          ...tail,
        );
      const ivory = "#f4f2e9",
        dark = "#233642",
        ink = "#163040",
        edge = "#78878c",
        ash = "#d6ddda",
        oak = id === "executive" ? "#b78055" : "#dfb987",
        wood = "#986b49",
        aqua = "#46c7b5",
        gold = "#eda649",
        deep = id === "executive",
        large = D > 6,
        meeting = id === "meeting";
      const plant = (u, v, size = 1) => {
        c(u, 0.23, v, 0.37 * size, 0.014, "#b3af9e");
        c(
          u,
          0.22 + 0.264 * size,
          v,
          0.22 * size,
          0.52 * size,
          ivory,
          0.304 * size,
        );
        c(u, 0.22 + 0.525 * size, v, 0.278 * size, 0.02, "#574336");
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4,
            dx = Math.cos(a) * size,
            dz = Math.sin(a) * size,
            h = 0.22 + size * (1.14 + (0.59 * (i % 4)) / 3);
          const pt = (s, y) => [x + u + dx * s, y, z + v + dz * s];
          const A = pt(0.02, 0.22 + 0.48 * size),
            B = pt(0.24, h),
            C = pt(0.52, h - 0.14 * size),
            verts = [
              A,
              [B[0] - dz * 0.102, h - 0.14 * size, B[2] + dx * 0.102],
              B,
              [B[0] + dz * 0.102, h - 0.14 * size, B[2] - dx * 0.102],
              C,
            ];
          const faces = [
            [0, 1, 2],
            [0, 2, 3],
            [1, 4, 2],
            [2, 4, 3],
          ];
          this._mesh(
            verts,
            [...faces, ...faces.map((v) => v.slice().reverse())],
            ["#3c8968", "#24644c", "#7fa942"][i % 3],
            ...tail,
          );
        }
      };
      const screen = (u, h, v, w, ht, kind) => {
        b(u, h, v, w, ht, 0.08, dark);
        const rec = (i, j, r, l, col) =>
          b(
            u + i * w,
            h + j * ht,
            v + (r === 0.928 ? 0.046 : 0.064),
            r * w,
            l * ht,
            0.012,
            col,
          );
        rec(0, 0, 0.928, 0.866, kind === "drawing" ? ink : "#dbe9ec");
        rec(0, 0.355, 0.92, 0.13, kind === "drawing" ? "#34647c" : color);
        if (kind === "drawing") {
          for (const s of [-1, 1]) {
            rec(s * 0.24, -0.04, 0.009, 0.44, "#87dae6");
            rec(0, -0.04 + s * 0.213, 0.48, 0.014, "#87dae6");
            rec(s * 0.115, -0.04, 0.01, 0.26, "#d8f4f1");
          }
          rec(0, -0.04, 0.73, 0.009, gold);
        } else if (kind === "list") {
          for (let j = 0; j < 5; j++) {
            rec(-0.37, 0.19 - j * 0.12, 0.074, 0.062, j === 2 ? gold : aqua);
            rec(-0.124, 0.19 - j * 0.12, 0.31, 0.036, edge);
            rec(0.256, 0.19 - j * 0.12, 0.246, 0.036, "#98b3ba");
          }
        } else {
          for (let j = 0; j < 6; j++) {
            const l = [0.17, 0.26, 0.21, 0.37, 0.29, 0.51][j];
            rec(
              -0.113 + j * 0.096,
              -0.33 + l * 0.5,
              0.068,
              l,
              j === 5 ? gold : "#278e89",
            );
          }
          for (let j = 0; j < 4; j++)
            rec(
              -0.316,
              0.18 - j * 0.144,
              0.186,
              0.067,
              j === 0 ? "#5b87a3" : "#adc0c7",
            );
        }
      };
      // Low cutaway perimeter with window framing, shades and sill.
      b(0, -0.07, 0, 2 * W + 0.27, 0.54, 2 * D + 0.27, "#93a3a7");
      b(0, 0.198, 0, 2 * W, 0.044, 2 * D, deep ? "#d0ae87" : "#e3dfd4");
      for (let n = 0; n < Math.floor(D * 2); n++)
        b(
          0,
          0.221,
          -D + n + 0.5,
          W * 2,
          0.003,
          0.014,
          deep ? "#b39677" : "#d3d0c6",
        );
      b(0, 0.224, 0, 1.9, 0.006, D * 2 - 0.28, "#d2d5cd");
      this._occlusion = [x, z - D, W, 0.15];
      b(0, 1.95, -D, 2 * W, 0.001 + 3.46, 0.2, ivory);
      b(0, 3.71, -D, 2 * W + 0.13, 0.11, 0.29, dark);
      b(0, 1.94, -D + 0.13, 4.48, 3.43, 0.1, deep ? "#72503b" : color);
      for (let i = 0; i < 21; i++)
        b(
          -2.08 + i * 0.208,
          1.94,
          -D + 0.203,
          0.061,
          3.38,
          0.048,
          deep ? "#996a4a" : "#496774",
        );
      b(0, 3.496, -D + 0.29, 3.5, 0.055, 0.104, "#ffe3a5");
      screen(
        0,
        2.14,
        -D + 0.29,
        3.57,
        1.92,
        id === "design" ? "drawing" : "chart",
      );
      b(0, 1.08, -D + 0.36, 0.74, 0.068, 0.082, "#121e2b");
      for (const s of [-1, 1]) {
        const u = (s * (W + 2.26)) / 2,
          span = W - 2.73;
        b(u, 2.04, -D + 0.123, span, 2.49, 0.061, dark);
        for (let j = -1; j <= 1; j++) {
          const px = u + (j * (span - 0.08)) / 3;
          b(px, 2.05, -D + 0.161, span / 3 - 0.105, 2.32, 0.041, "#b4d5df");
          b(px, 1.57, -D + 0.188, span / 3 - 0.11, 1.36, 0.009, "#9cbfcb");
          b(px, 1.23, -D + 0.2, span / 3 - 0.1, 0.65, 0.008, "#85aab8");
          b(px, 2.19, -D + 0.226, span / 3 - 0.066, 0.047, 0.04, "#536879");
        }
        for (let j = 0; j < 4; j++)
          b(
            u,
            3.28 - j * 0.119,
            -D + 0.261,
            span + 0.08,
            0.058,
            0.18,
            "#e2e6df",
          );
        b(u, 0.823, -D + 0.244, span + 0.16, 0.09, 0.39, ivory);
        this._occlusion = [x + s * W, z, 0.11, D];
        b(s * W, 0.806, 0, 0.166, 1.17, 2 * D, "#edf0eb");
        b(s * W, 1.421, 0, 0.193, 0.064, 2 * D, oak);
        b(s * W, 0.29, 0, 0.19, 0.16, 2 * D, "#67747a");
        b((s * (W + 1.23)) / 2, 0.44, D, W - 1.23, 0.43, 0.144, "#b4c9cc");
        b((s * (W + 1.23)) / 2, 0.689, D, W - 1.23, 0.06, 0.165, dark);
        for (let j = 0; j < 4; j++)
          b(
            s * (1.23 + ((W - 1.23) * j) / 3),
            0.46,
            D,
            0.061,
            0.53,
            0.17,
            dark,
          );
      }
      this._occlusion = null;
      b(0, 0.239, D - 0.58, 2.35, 0.023, 0.95, "#65767a");
      const sofa = (u, v) => {
        b(u, 0.237, v - 0.54, 3.42, 0.02, 2.25, "#aab7b5");
        b(u, 0.255, v - 0.54, 3.26, 0.016, 2.1, "#cad0c6");
        for (const s of [-1, 1]) {
          b(u + s * 1.28, 0.392, v, 0.09, 0.26, 0.68, dark);
          b(u + s * 1.39, 0.661, v, 0.213, 0.65, 0.96, color);
          b(
            u + s * 0.633,
            0.62,
            v - 0.088,
            1.245,
            0.215,
            0.79,
            deep ? "#a66b45" : "#e8d9bb",
          );
          b(
            u + s * 0.633,
            0.918,
            v + 0.312,
            1.244,
            0.567,
            0.206,
            deep ? "#9a5b39" : "#d4c2a8",
          );
          b(
            u + s * 0.97,
            0.912,
            v + 0.108,
            0.377,
            0.38,
            0.17,
            s === 1 ? color : ivory,
            s * 0.16,
          );
        }
        b(u, 0.459, v, 2.75, 0.186, 0.887, dark);
        b(u, 0.624, v - 1.11, 1.65, 0.077, 0.637, oak);
        for (let s of [-1, 1])
          b(u + s * 0.62, 0.435, v - 1.11, 0.057, 0.36, 0.487, dark);
        b(u - 0.38, 0.688, v - 1.11, 0.44, 0.05, 0.32, color, 0.12);
        c(u + 0.46, 0.737, v - 1.1, 0.078, 0.151, ivory);
      };
      const storage = (u, v, server = false) => {
        b(u, 1.03, v, 2.54, 1.61, 0.59, server ? ink : wood);
        b(u, 1.87, v, 2.63, 0.098, 0.671, server ? dark : oak);
        for (let j = -1; j <= 1; j++) {
          const a = u + j * 0.827;
          b(a, 0.642, v + 0.309, 0.79, 0.74, 0.047, server ? dark : ivory);
          b(a, 0.85, v + 0.34, 0.222, 0.04, 0.04, edge);
          if (server) {
            for (let i = 0; i < 5; i++) {
              b(a, 1.14 + i * 0.135, v + 0.32, 0.738, 0.094, 0.086, "#526578");
              b(
                a + 0.22,
                1.14 + i * 0.135,
                v + 0.375,
                0.065,
                0.042,
                0.012,
                i === 1 ? gold : aqua,
              );
            }
          } else {
            b(a, 1.412, v + 0.316, 0.795, 0.69, 0.052, "#655445");
            for (let i = 0; i < 5; i++) {
              const dx = a - 0.302 + i * 0.131;
              b(
                dx,
                1.35,
                v + 0.396,
                0.111,
                0.545,
                0.196,
                [color, ash, ivory, "#617988", gold][(i + j + 1) % 5],
              );
              b(dx, 1.44, v + 0.501, 0.063, 0.13, 0.014, ivory);
            }
          }
        }
      };
      if (W > 6.2) {
        plant(W - 0.86, 0, 1.31);
        if (large) plant(-W + 0.86, -0.6, 1.18);
      }
      if (meeting) {
        b(0, 0.239, 0, 9.74, 0.022, 5.14, "#93a4a5");
        b(0, 0.255, 0, 9.43, 0.022, 4.86, "#b4c3c3");
        for (const s of [-1, 1]) {
          b(s * (W - 0.74), 0.68, 2.52, 0.91, 0.91, 2.9, ivory);
          b(s * (W - 0.74), 1.16, 2.52, 0.95, 0.077, 2.99, oak);
          for (let j = 0; j < 3; j++)
            c(s * (W - 0.74), 1.35, 2.66 + j * 0.29, 0.075, 0.314, "#8bc3cc");
        }
        b(0, 1.02, 0, 7.28, 0.148, 1.8, oak);
        b(0, 1.101, 0, 6.42, 0.024, 0.16, dark);
        for (const s of [-1, 1]) {
          b(s * 2.33, 0.62, 0, 0.27, 0.86, 1.48, dark);
          storage(s * 5.28, -D + 0.78);
          plant(s * (W - 0.83), -D + 0.88, 1.35);
          plant(s * (W - 0.91), D - 1.02, 1.14);
          sofa(s * 5.48, D - 1.1);
          c(s * 1.09, 1.13, 0, 0.136, 0.063, ink);
        }
        for (let i = 0; i < 6; i++) {
          const u = ((i % 3) - 1) * 2.15,
            s = i < 3 ? -1 : 1;
          b(u, 0.59, s * 1.38, 0.62, 0.125, 0.58, dark);
          b(u, 0.42, s * 1.38, 0.09, 0.35, 0.09, edge);
          b(u, 0.965, s * 1.67, 0.607, 0.765, 0.113, deep ? wood : color);
          b(u, 0.295, s * 1.38, 0.61, 0.047, 0.067, dark);
          b(u, 0.295, s * 1.38, 0.067, 0.047, 0.59, dark);
          b(u, 1.114, s * 0.62, 0.56, 0.036, 0.369, "#dbe5ed");
          b(u, 1.284, s * 0.46, 0.56, 0.343, 0.042, ink);
          b(u, 1.298, s * 0.46 + s * 0.024, 0.498, 0.27, 0.012, "#54b5b3");
          c(u + 0.46, 1.22, s * 0.68, 0.066, 0.24, "#a4ced4");
        }
        return;
      }
      for (const s of [-1, 1]) {
        const u = s * (W - 1.96);
        storage(u, -D + 0.74, id === "it");
        plant(s * (W - 0.68), D - 0.72, 1.12);
        if (W > 6.8) plant(s * 2.18, -D + 1.03, 0.92);
      }
      if (large) {
        sofa(-W * 0.55, D - 1.15);
        if (["sales", "hr", "executive", "design"].includes(id)) {
          const u = W * 0.545,
            v = D - 1.99;
          c(u, 0.253, v, 1.59, 0.036, "#9dafa6");
          c(u, 0.59, v, 0.122, 0.69, dark);
          c(u, 0.937, v, 0.87, 0.087, oak);
          for (let j = 0; j < 4; j++) {
            const a = (j * P) / 2,
              dx = Math.cos(a),
              dz = Math.sin(a);
            c(
              u + dx * 1.16,
              0.54,
              v + dz * 1.16,
              0.308,
              0.59,
              j % 2 ? color : "#f0dbb5",
            );
          }
          c(u, 0.998, v, 0.2, 0.041, ivory);
          c(u, 1.14, v, 0.109, 0.27, color, 0.084);
          b(u - 0.42, 1, v + 0.106, 0.356, 0.028, 0.29, ivory, 0.2);
        } else {
          const u = W * 0.55,
            v = D - 1.26;
          b(u, 0.72, v, 2.58, 0.966, 0.685, ash);
          b(u, 1.243, v, 2.67, 0.081, 0.728, oak);
          b(u - 0.56, 1.55, v, 0.59, 0.54, 0.453, ink);
          b(u - 0.56, 1.548, v - 0.23, 0.372, 0.34, 0.034, edge);
          for (let i = 0; i < 3; i++)
            c(u + 0.21 + i * 0.245, 1.378, v, 0.084, 0.19, ivory);
        }
      }
      if (id === "hse") {
        b(W - 0.31, 1.313, -0.2, 0.48, 1.37, 1.06, ivory);
        b(W - 0.31, 1.55, 0.348, 0.093, 0.36, 0.05, "#cd4d40");
        b(W - 0.31, 1.55, 0.35, 0.36, 0.091, 0.052, "#cd4d40");
      }
      if (["finance", "administration", "procurement", "office"].includes(id)) {
        const a = -W + 0.663;
        b(a, 0.716, 0, 0.83, 0.972, 1.08, "#617480");
        b(a, 1.282, 0, 0.9, 0.2, 1.12, ivory);
        b(a, 1.463, -0.184, 0.746, 0.185, 0.638, "#cee1df");
        b(a, 1.016, 0.556, 0.596, 0.126, 0.067, dark);
        b(a, 1.016, 0.67, 0.45, 0.027, 0.277, ivory);
      }
      this._officeStations(area).forEach((pt, j) => {
        const u = pt.x - x,
          v = pt.z - z;
        this._occlusion = [pt.x, pt.z - 0.35, 1.48, 0.67, true];
        const desk = deep ? 3.15 : 2.78;
        b(u, 0.237, v - 0.045, desk + 0.51, 0.019, 2.57, "#c4c8bf");
        b(u, 0.871, v - 0.359, desk, 0.125, 1.286, deep ? "#b88054" : oak);
        b(u, 0.799, v - 0.359, desk - 0.14, 0.04, 1.154, dark);
        for (const s of [-1, 1]) {
          b(
            u + s * (desk / 2 - 0.153),
            0.534,
            v - 0.34,
            0.082,
            0.586,
            1.04,
            edge,
          );
          b(
            u + s * (desk / 2 - 0.153),
            0.269,
            v - 0.34,
            0.135,
            0.038,
            1.085,
            dark,
          );
        }
        b(u - 0.919, 0.528, v - 0.238, 0.53, 0.534, 0.725, ash);
        for (let i = 0; i < 2; i++) {
          b(
            u - 0.919,
            0.406 + i * 0.249,
            v + 0.138,
            0.495,
            0.221,
            0.029,
            ivory,
          );
          b(u - 0.919, 0.452 + i * 0.249, v + 0.158, 0.157, 0.023, 0.022, edge);
        }
        b(u, 1.009, v - 0.59, 0.094, 0.214, 0.101, dark);
        b(u, 0.962, v - 0.586, 0.463, 0.046, 0.28, edge);
        screen(
          u,
          1.447,
          v - 0.633,
          1.23,
          0.717,
          ["design", "it"].includes(id) ? "drawing" : j % 2 ? "list" : "chart",
        );
        b(u, 0.954, v + 0.046, 0.706, 0.035, 0.267, dark);
        for (let i = 0; i < 4; i++)
          b(u, 0.978, v - 0.043 + 0.059 * i, 0.63, 0.012, 0.042, ash);
        b(u + 0.574, 0.945, v + 0.028, 0.336, 0.014, 0.36, "#55686b");
        b(u + 0.578, 0.978, v + 0.035, 0.119, 0.052, 0.184, ivory);
        if (id === "design") {
          b(u - 0.964, 0.966, v - 0.274, 0.581, 0.043, 0.469, "#f5f5f5");
          c(u - 0.964, 1.06, v - 0.274, 0.173, 0.15, edge);
          c(u - 0.964, 1.151, v - 0.274, 0.095, 0.04, ink);
        } else {
          b(u - 0.958, 0.956, v - 0.235, 0.467, 0.04, 0.575, color, 0.12);
          b(u - 0.96, 0.983, v - 0.222, 0.411, 0.028, 0.5, ivory, 0.12);
          b(u - 0.939, 1.004, v - 0.217, 0.269, 0.018, 0.026, dark, 0.12);
        }
        c(u + 0.965, 1.053, v - 0.23, 0.104, 0.23, ivory);
        c(u + 0.965, 1.171, v - 0.23, 0.083, 0.012, "#594337");
        b(u + 1.09, 1.067, v - 0.23, 0.076, 0.087, 0.035, ivory);
        if (id === "it" || id === "office")
          screen(u + 0.962, 1.388, v - 0.72, 0.574, 0.706, "list");
        if (id === "sales" || id === "hr") {
          b(u + 1.03, 0.97, v - 0.678, 0.317, 0.07, 0.413, ink);
          b(u + 1.03, 1.03, v - 0.746, 0.369, 0.075, 0.107, edge);
        }
        if (!["office", "it"].includes(id)) {
          c(u - 1.12, 0.964, v - 0.717, 0.136, 0.046, ink);
          rod(
            [u - 1.12, 0.97, v - 0.717],
            [u - 1.26, 1.45, v - 0.719],
            0.035,
            dark,
          );
          rod(
            [u - 1.26, 1.45, v - 0.719],
            [u - 0.924, 1.78, v - 0.61],
            0.036,
            dark,
          );
          c(
            u - 0.924,
            1.713,
            v - 0.61,
            0.125,
            0.146,
            deep ? gold : color,
            0.073,
          );
          c(u - 0.924, 1.634, v - 0.61, 0.098, 0.019, "#fff4cb");
        }
        if (!deep) b(u, 1.091, v - 1.008, desk, 0.31, 0.045, color);
      });
      this._occlusion = null;
    }
    _estate() {
      const box = (...v) => this._box(...v);
      const asphalt = "#526373",
        paint = "#f4edc7",
        steel = "#394f62",
        glass = "#5e92a5",
        paper = "#e7edef";
      box(51, -1.21, -6.75, 357, 0.26, 191, "#91b39a");
      // Two-way streets with continuous sidewalks and marked crossings.
      for (const z of [-98, -41, 28, 85]) {
        box(51, -0.89, z, 352, 0.25, 6.4, asphalt);
        for (let x = -119; x <= 221; x += 6)
          if (Math.abs(Math.abs(x) - 55) > 4)
            box(x, -0.742, z, 3, 0.035, 0.19, paint);
      }
      for (const x of [-122, -55, 157, 224]) {
        box(x, -0.92, -6.5, 6.4, 0.26, 189, asphalt);
        for (let z = -93; z < 84; z += 5.5)
          if (Math.abs(z + 41) > 4 && Math.abs(z - 28) > 4)
            box(x, -0.743, z, 0.17, 0.034, 2.8, paint);
        for (const z of [-41, 28])
          for (let i = -2; i <= 2; i++)
            box(x + i, -0.68, z + 4.25, 0.54, 0.04, 1.48, paper);
      }
      for (const f of PARK) {
        this._zone = f.id === "nova" ? "nova-shell" : null;
        const pick = { type: "plant", id: f.id },
          c = f.color,
          half = f.w / 2,
          side = f.x < 0 ? -1 : 1;
        const b = (x, y, z, w, h, d, col) =>
          box(f.x + side * x, y, f.z + z, w, h, d, col, pick, "estate");
        const cyl = (x, y, z, r, h, col, top = r) =>
          this._cylinder(
            f.x + side * x,
            y,
            f.z + z,
            r,
            h,
            col,
            pick,
            "estate",
            false,
            12,
            top,
          );
        if (f.id !== "nova") {
          b(0, -0.78, 0, f.w, 0.52, 48, "#c1ceb9");
          b(0, -0.44, 0, f.w - 3, 0.15, 44, "#c7cfd0");
          b(0, -0.31, 15, f.w - 6, 0.08, 10, "#86969c");
          b(0, -0.32, 21.6, 8, 0.08, 7.9, "#86969c");
          for (const sign of [-1, 1]) {
            b(sign * (half - 1.4), -0.29, 0, 1.8, 0.24, 46, "#60906a");
            b(
              sign * (half / 2 + 2),
              -0.16,
              22.9,
              half - 5,
              0.52,
              0.47,
              "#edf0e6",
            );
            b(sign * 4.1, 0.58, 22.9, 0.55, 2.35, 0.55, steel);
          }
        }
        const hall = (x, z, w, d, h, col, style) => {
          b(x, h / 2 - 0.34, z, w, h, d, style === 1 ? "#a7bac5" : "#d4dee0");
          b(x, h - 0.42, z, w + 0.35, 0.91, d + 0.35, col);
          b(x, h - 1.69, z + d / 2 + 0.04, w - 0.4, 0.7, 0.18, glass);
          for (const side of [-1, 1]) {
            b(
              x + side * (w / 2 + 0.02),
              h - 1.75,
              z,
              0.2,
              0.86,
              d - 0.55,
              glass,
            );
            for (let n = 0; n < 4; n++)
              b(
                x + (side * w) / 2,
                h / 2 - 0.36,
                z + d * (n / 3 - 0.5),
                0.36,
                h,
                0.4,
                "#8294a3",
              );
          }
          for (let i = 0; i < Math.floor(w / 6); i++) {
            const dx = x - w / 2 + 3.1 + i * 6;
            b(dx, 1.56, z + d / 2 + 0.14, 4.15, 3.86, 0.32, steel);
            b(dx, 1.48, z + d / 2 + 0.34, 3.35, 3.25, 0.09, "#8599a4");
            b(dx, 3.7, z + d / 2 + 0.57, 4.56, 0.24, 1.22, col);
            b(dx, -0.225, z + d / 2 + 2, 0.16, 0.06, 3.6, "#f5d87e");
          }
          b(x, h + 0.16, z, w + 0.5, 0.38, d + 0.44, col);
          const bays = Math.max(2, Math.floor(w / 5));
          for (let k = 0; k < bays; k++) {
            const dx = x + w * ((k + 0.5) / bays - 0.5);
            if (style === 1) {
              b(dx, h + 0.46, z, w / bays - 0.52, 0.22, d - 2.5, "#2d4d67");
              for (let j = -1; j <= 1; j++)
                b(
                  dx,
                  h + 0.59,
                  z + j * d * 0.24,
                  w / bays - 0.6,
                  0.09,
                  0.13,
                  "#8fafb9",
                );
            } else if (style === 2) {
              b(dx, h + 0.55, z, 2.6, 0.5, d - 1.45, "#acbbc1");
              b(dx, h + 0.86, z, 1.6, 0.16, d - 2, "#ebf4ee");
            } else {
              b(dx, h + 0.43, z, 0.14, 0.2, d - 0.6, "#acc1c6");
              if (k % 2 === 0)
                b(dx, h + 0.81, z - 2, 2.6, 1.12, 2.8, "#d6e3e3");
            }
          }
        };
        const line = (x, z, n) => {
          for (let k = 0; k < n; k++) {
            const dx = x + 4.2 * k;
            cyl(dx, 3.75, z, 1.83, 8.2, paper);
            cyl(dx, 8, z, 1.9, 0.68, c);
            cyl(dx, 8.72, z, 1.81, 0.8, "#b5c7cc", 0.55);
            cyl(dx, 1.3, z, 1.89, 0.34, c);
          }
          b(
            x + 2.1 * (n - 1),
            6.55,
            z + 2,
            4.2 * (n - 1) + 0.3,
            0.36,
            0.45,
            steel,
          );
        };
        switch (f.id) {
          case "nova":
            hall(0, -3, 48, 30, 8.4, c, 2);
            hall(-35, -6, 17, 25, 5.7, steel, 1);
            hall(39, -18, 26, 10, 5.7, c, 0);
            b(-11, -0.31, 19, 64, 0.08, 8, "#99a9ac");
            this._zone = null;
            continue;
          case "metal":
            hall(-8, -5, 32, 25, 9, c, 2);
            hall(17, 1, 14, 13, 5, steel, 0);
            for (let i = 0; i < 3; i++) {
              const x = 12 + i * 5;
              cyl(x, 7, -12, 1.48, 14.75, "#a4b4b9", 1.07);
              for (let y = 11; y <= 15; y += 2)
                cyl(x, y, -12, 1.24, 0.93, "#c2583a");
            }
            break;
          case "solar":
            hall(-18, -5, 44, 25, 7.5, c, 1);
            hall(21, -6, 30, 23, 6, steel, 1);
            for (let i = 0; i < 3; i++)
              b(44, 0.95, -13 + 6 * i, 6, 2.6, 4.4, "#7b99a6");
            break;
          case "food":
            hall(-11, -6, 25, 26, 7, c, 0);
            line(6, -13, 5);
            line(6, -6, 5);
            hall(14, 4, 21, 8, 4.7, c, 2);
            break;
          case "plastic":
            hall(-12, -5, 22, 25, 6.5, c, 2);
            hall(13, -8, 22, 19, 8, c, 0);
            line(5, 6, 5);
            break;
          case "electronics":
            hall(0, -9, 47, 18, 8, c, 1);
            hall(-12, 6, 22, 8, 4.6, steel, 0);
            hall(13, 6, 19, 8, 4.6, c, 0);
            break;
          case "textile":
            for (let k = -1; k <= 1; k++)
              hall(17 * k, -5, 14, 26, k === 0 ? 7 : 6, c, 2);
            break;
          case "auto":
            hall(-20, -6, 48, 23, 8.5, c, 2);
            hall(24, -8, 34, 19, 6.5, c, 1);
            for (let i = 0; i < 8; i++)
              b(9 + i * 4.5, 0.49, 5, 2.2, 1.58, 4.4, [steel, paper, c][i % 3]);
            break;
          case "pack":
            hall(-9, -6, 33, 24, 6.7, c, 0);
            hall(18, -10, 15, 15, 5.3, c, 2);
            for (let i = 0; i < 3; i++)
              for (let j = 0; j < 2; j++)
                b(
                  11 + i * 5.4,
                  0.99,
                  2 + j * 4,
                  5,
                  2.65,
                  3.1,
                  [c, steel, "#b8854d"][i],
                );
            break;
        }
        // Gatehouse, small fleet, planting and lighting.
        b(7, 1.1, 21, 4.3, 2.8, 3.4, paper);
        b(7, 1.59, 21, 4.46, 0.98, 3.55, glass);
        b(7, 2.62, 21, 4.9, 0.36, 4, c);
        for (let i = 0; i < 4; i++) {
          const x = half - 6 - i * 3;
          b(x, 0.16, 13, 1.9, 0.94, 4, [paper, steel, c, paper][i]);
          b(x, 0.84, 13, 1.75, 0.68, 2.27, glass);
          b(x, 0.29, -20, 0.1, 1.3, 0.1, steel);
        }
        for (let i = 0; i < 6; i++) {
          const x = -half + 4 + (i * (half - 10)) / 5;
          cyl(x, 0.67, 21, 0.16, 2, "#88684d");
          cyl(x, 2.54, 21, 1.48, 3.5, i % 2 ? "#548567" : "#397457", 0.48);
        }
        for (const x of [-half + 3, half - 3]) {
          b(x, 2.73, 17, 0.17, 6.1, 0.17, steel);
          b(x, 5.86, 17, 1.84, 0.23, 0.66, paper);
        }
      }
    }
    _parkTraffic(t) {
      if (!this._streets) {
        this._streets = [[173, 91.5, 6]].map(([w, h, count]) => {
          const r = 4.2,
            dx = 2 * (w - r),
            dz = 2 * (h - r),
            arc = (r * Math.PI) / 2;
          const turns = [
            [w - r, h - r],
            [w - r, -h + r],
            [-w + r, -h + r],
            [-w + r, h - r],
          ];
          const length = 2 * (dx + dz) + 4 * arc;
          function point(dist) {
            let d = dist % length;
            for (let k = 0; k < 4; k++) {
              const span = k % 2 ? dz : dx,
                angle = ((k + 1) * Math.PI) / 2,
                [x, z] = turns[k];
              if (d <= span)
                return [
                  x +
                    (d - span) * Math.sin(angle) +
                    r * Math.cos(Math.PI - angle),
                  z +
                    (d - span) * Math.cos(angle) +
                    r * Math.sin(Math.PI - angle),
                  angle,
                ];
              d -= span;
              if (d < arc) {
                const a = Math.PI - angle - d / r;
                return [x + r * Math.cos(a), z + r * Math.sin(a), Math.PI - a];
              }
              d -= arc;
            }
            return [-w + r, h, Math.PI / 2];
          }
          return { point, length, count };
        });
      }
      for (const [i, route] of this._streets.entries()) {
        for (let k = 0; k < route.count; k++) {
          const [x, z, a] = route.point(
            t * (i ? 4.2 : 6.6) + (route.length * (k + 0.31)) / route.count,
          );
          const b = (dz, y, l, h, w, col) =>
            this._box(
              51 + x + Math.sin(a) * dz,
              y,
              z - 6.5 + Math.cos(a) * dz,
              w,
              h,
              l,
              col,
              null,
              "estate",
              true,
              a,
            );
          b(0, -0.18, 6, 0.66, 2.1, "#2e4656");
          b(-0.81, 1.18, 4.5, 2.25, 2.03, "#e8ebeb");
          b(2.26, 0.88, 1.52, 1.82, 2.03, k % 2 ? "#dc7941" : "#187475");
          b(2.58, 1.33, 1, 0.68, 2.06, "#29435a");
        }
      }
    }
    _dockStatic() {
      const B = (...p) => this._box(...p, { type: "gate", id: "dock" }, "dock");
      // Customer receiving lanes, isolated from traffic in the surrounding industrial park.
      B(114, -0.09, 1.25, 78, 0.52, 38, "#9bb7a1");
      B(135, 0.06, 1.25, 39, 0.23, 38, "#adbfc4");
      for (const l of this._lines()) {
        const z = l.bay;
        B(114.45, 0.18, z, 77.9, 0.02, 5.91, "#526777");
        for (const r of [-1, 1]) {
          B(114.45, 0.203, z + r * 2.72, 77.9, 0.026, 0.09, "#f8e5a3");
          B(128.3, 2.7, z + r * 2.75, 0.27, 5, 0.27, l.color);
          B(128.3, 1, z + r * 2.75, 0.32, 0.34, 0.33, "#efc547");
          B(146.2, 2.78, z + r * 2.95, 15.1, 5.2, 0.13, "#a8bec8");
        }
        for (let x = 78; x < 116; x += 4)
          B(x, 0.21, z, 2, 0.029, 0.13, "#f2f4ed");
        B(128.3, 5.23, z, 0.64, 0.42, 5.74, l.color);
        B(146.2, 5.44, z, 15.4, 0.36, 6.03, "#36556b");
        B(138.65, 5.15, z, 0.28, 0.55, 5.9, l.color);
        B(153.67, 2.73, z, 0.2, 5.04, 5.9, "#263d4b");
        B(123.2, 0.23, z, 8, 0.06, 4.3, l.color);
      }
      for (const z of [-18.2, 20.7])
        for (let x = 79; x < 152; x += 7) {
          B(x, 2.2, z, 0.14, 4.4, 0.14, "#455d6d");
          B(x, 4.51, z, 0.52, 0.16, 0.65, "#fff0b3");
        }
      for (const z of [-22, 24]) {
        B(133, 2.69, z, 32, 5.82, 4.4, "#cedadb");
        B(133, 5.68, z, 32.6, 0.33, 4.9, "#2a596a");
        for (let i = 0; i < 7; i++)
          B(
            120 + i * 4.3,
            3.7,
            z + (z < 0 ? 2.23 : -2.23),
            3,
            0.94,
            0.1,
            "#457187",
          );
      }
      B(50, -0.15, 1.25, 49, 0.65, 37, "#afc1c4");
      B(70.3, -0.13, 1.25, 11, 0.61, 37, "#6d8190");
      for (const l of this._lines()) {
        const z = l.bay,
          dz = z - l.z,
          L = Math.hypot(11, dz),
          a = -Math.atan2(dz, 11);
        const belt = (x, y, d, w, h, len, col) =>
          this._box(
            x,
            y,
            d,
            w,
            h,
            len,
            col,
            { type: "gate", id: "dock" },
            "dock",
            false,
            a,
          );
        belt(33, 0.633, (z + l.z) / 2, L, 0.24, 1.78, "#435d69");
        for (const s of [-1, 1])
          belt(
            33 + s * 0.88 * Math.sin(a),
            0.756,
            (z + l.z) / 2 + s * 0.88 * Math.cos(a),
            L,
            0.074,
            0.08,
            l.color,
          );
        for (let n = 0; n < 17; n++)
          belt(
            27.5 + (11 * n) / 16,
            0.773,
            l.z + (dz * n) / 16,
            0.115,
            0.046,
            1.63,
            "#98aeb7",
          );
        B(39, 0.63, z, 1.97, 0.33, 1.88, "#546d78");
        B(39, 0.59, z + 0.95, 1.97, 0.2, 0.05, l.color);
        B(26.53, 0.29, l.z, 1.9, 0.18, 1.93, "#455f6e");
        for (const s of [-1, 1])
          B(26.4, 2.71, l.z + s * 0.971, 0.13, 5.02, 0.07, l.color);
        B(44, 0.183, z, 8.06, 0.015, 5.87, "#d8e1de");
        B(61.8, 0.185, z, 27.3, 0.018, 5.84, "#526777");
        for (let s of [-1, 1]) {
          B(44, 0.2, z + s * 2.86, 8, 0.019, 0.07, l.color);
          B(61.8, 0.21, z + s * 2.72, 27.3, 0.025, 0.09, "#f8e5a3");
          B(49.16, 0.65, z + s * 2.35, 0.18, 0.94, 0.18, "#fdbd39");
          B(49.16, 0.89, z + s * 2.35, 0.19, 0.16, 0.19, "#263845");
          B(64, 0.92, z + s * 2.56, 0.34, 1.48, 0.34, "#173a4a");
        }

        for (let j = 0; j < 7; j++)
          B(56.7 + 2.7 * j, 0.22, z, 1.31, 0.021, 0.098, "#edeadf");
        B(62.8, 0.23, z, 0.12, 0.021, 4.9, "#f5f7eb");
        B(50.23, 0.208, z, 0.14, 0.019, 4.92, l.color);
      }
    }
    _lines() {
      return (this.lanes ??= [
        "N-24",
        "A-12",
        "D-08",
        "H-06",
        "R-16",
        "CNC",
      ].map((sku, i) => ({
        sku,
        i,
        destination: "Kho khách 0" + (i + 1) + " · " + sku,
        bay: -14 + i * 6.1,
        z: -3.9 + 2.14 * i,
        color: [
          "#087e80",
          "#3660ce",
          "#be6318",
          "#8752bd",
          "#b23b65",
          "#387641",
        ][i],
        items: [],
        count: 0,
        received: 0,
        dispatched: 0,
      })));
    }
    _advanceLines(dt) {
      const lines = this._lines();
      for (const l of lines) {
        const make = (k, t) => {
          const jobs = (this.options.lineJobs?.() || []).filter(
              (o) => o.sku === l.sku,
            ),
            o = jobs[l.count % jobs.length];
          const serial = l.count++ * 6 + l.i;
          return {
            sku: l.sku,
            lane: l.i,
            serial,
            tag: "K" + String(serial + 1).padStart(3, "0"),
            paint: o?.color,
            order: o?.id,
            k,
            t,
          };
        };
        if (!l.items.length)
          l.items = [
            make(9, 1),
            make(6, 0.15 * l.i),
            make(3, 0.12 * l.i),
            make(0, 0.09 * l.i),
          ];
        let prev = 12;
        for (const p of l.items) {
          if (p.k < 9) {
            const time = p.t + dt / (4 + l.i * 0.24);
            p.t = Math.min(time, prev - p.k >= 2 ? 1 : 0.61);
            if (p.t >= 1) {
              p.t = 0;
              p.k++;
            }
          }
          prev = p.k;
        }
        if (prev >= 3) l.items.push(make(0, 0));
      }
    }
    _buildLines() {
      for (const l of this._lines()) {
        const z = l.z,
          pick = { type: "lane", id: l.i },
          color = l.color;
        const B = (x, y, d, w, h, len, c) =>
          this._box(x, y, z + d, w, h, len, c, pick, "production");
        B(-1.4, 0.66, 0, 33.1, 0.47, 1.82, "#536b7b");
        B(-1.4, 0.94, 0, 33.1, 0.12, 1.78, "#203b4d");
        for (let j = 0; j < 39; j++)
          B(-17.65 + j * 0.85, 1.01, 0, 0.058, 0.024, 1.76, "#8fa8b5");
        for (const s of [-1, 1]) {
          B(-1.4, 0.91, 0.921 * s, 33.1, 0.17, 0.065, color);
          for (let x = -17; x < 15; x += 4)
            B(x, 0.35, s * 0.73, 0.14, 0.36, 0.13, "#5c7888");
        }
        for (const x of [-13, -9.6, -6.2, 0.6, 7.4]) {
          for (let r of [-1, 1])
            B(x, 1.7, r * 0.974, 0.153, 2.99, 0.119, "#79959f");
          B(x, 3.21, 0, 0.36, 0.18, 2.01, color);
          B(x, 3.04, 0, 0.24, 0.16, 0.45, "#314a58");
          if (x === 0.6) B(x, 2.923, 0, 0.18, 0.07, 0.3, "#5ff4eb");
        }
        B(14.04, 0.71, 0, 2.14, 0.55, 1.9, color);
        for (let s of [-1, 1]) {
          B(17.25, 0.229, s * 0.984, 4.35, 0.083, 0.085, color);
          for (let x of [19.32, 21.35, 23.45, 25.47])
            B(x, 3.5, s * 0.978, 0.082, 6.61, 0.079, "#405d71");
          B(22.4, 6.8, s * 0.978, 6.28, 0.105, 0.09, color);
        }
        for (let k = 0; k < 3; k++) {
          const y = 0.43 + k * 2.24;
          for (let side of [-1, 1])
            B(22.4, y - 0.079, side * 0.765, 6.22, 0.143, 0.159, "#6b8292");
          for (let s of [-1, 1])
            B(22.4, y - 0.09, s * 0.972, 6.29, 0.128, 0.065, color);
          for (let x of [19.52, 20.98, 21.63, 23.1, 23.76, 25.2])
            B(x, y - 0.008, 0, 0.102, 0.016, 1.64, "#cdd8df");
        }
        for (let x of [15.45, 25.83]) B(x, 0.212, 0, 0.072, 0.02, 2.03, color);
      }
    }
    _drawLines() {
      for (const l of this._lines()) {
        for (const p of l.items) {
          const k = p.k,
            t = Math.min(p.t / 0.61, 1),
            v = Math.max(0, (p.t - 0.61) / 0.39),
            u = v * v * (3 - 2 * v);
          const x = -16.4 + 3.4 * (k + (k === 9 ? 0 : u)),
            z = l.z,
            up = k === 9 ? 0.14 : k === 8 ? 0.14 * u : 0;
          const b = (...a) =>
            this._box(...a, { type: "lane", id: l.i }, "production", true);
          if (up > 0) {
            b(x, 1.023 + up * 0.8, z, 1.8, 0.38 * up, 1.78, "#bd915c");
            for (const off of [-0.79, 0, 0.79])
              b(
                x,
                1.023 + up * 0.305,
                z + off,
                1.75,
                0.61 * up,
                0.125,
                "#956f46",
              );
          }
          const key = k + ":" + Math.round(t * 40);
          if (key !== p.key) {
            p.key = key;
            p.geo = this._process(l.sku, p.paint, k, t, false);
          }
          for (const m of p.geo)
            this._dynamicMeshes.push({
              ...m,
              vertices: m.vertices.map(([a, y, d]) => [
                x + a,
                1.023 + y + up,
                z + d,
              ]),
            });
          if (k === 9) b(x, 0.865, z + 0.935, 0.72, 0.16, 0.03, l.color);
          if (k === 2 && t < 1) {
            const y = 2.87 - 0.36 * Math.sin(t * Math.PI);
            this._rod(
              [-9.6, 3.1, z],
              [-9.62, y, z + 0.23],
              0.105,
              "#e59e35",
              null,
              "welding",
              true,
            );
            b(-9.62, y, z + 0.23, 0.18, 0.14, 0.15, "#405868");
          }
        }
      }
    }
    _stepLift(v, dt) {
      const job = v.queue[0];
      if (!job || dt <= 0) return;
      job.start ??= Object.fromEntries(
        Object.keys(job.target).map((k) => [k, v[k]]),
      );
      job.age = (job.age || 0) + dt;
      const u = Math.min(1, job.age / job.d),
        s = u * u * (3 - 2 * u);
      for (const k in job.target)
        v[k] = job.start[k] + s * (job.target[k] - job.start[k]);
      if (u === 1) {
        job.done?.();
        v.queue.shift();
      }
    }
    _inbound(l, dt, record, name) {
      const v = (l.lift ??= {
        x: 16.8,
        z: l.z,
        h: 0.57,
        reach: 0,
        queue: [],
        load: null,
      });
      const rows = (l.rows ??= [[], [], []]);
      for (const row of rows)
        if (!row.hold)
          row.forEach(
            (p, i) => (p.rx = Math.min(24.5 - 2.1 * i, p.rx + dt * 2.45)),
          );
      const tier = rows.findIndex((row) => row.length < 3);
      if (dt > 0 && !v.queue.length && l.items[0]?.k === 9 && tier >= 0) {
        const p = l.items[0],
          row = rows[tier],
          y = 0.43 + tier * 2.24;
        const go = (label, d, target, done) =>
          v.queue.push({ label, d, target, done });
        go("Căn càng", 0.68, { x: 15.88, h: 1.023 });
        go("Nhận kiện", 0.75, { reach: -1.68 }, () => {
          l.items.shift();
          delete p.geo;
          v.load = p;
          record("Xe nâng 0" + (l.i + 1) + " nhận " + name(p));
        });
        go("Nâng pallet", 0.42, { h: 1.25 });
        go("Thu càng", 0.78, { reach: 0 });
        go("Chuyển vào kho", 1.74, { x: 18.62, h: y + 0.17 });
        go("Đưa vào tầng " + (tier + 1), 0.85, { reach: 1.68 });
        go("Hạ pallet", 0.42, { h: y }, () => {
          p.rx = 20.3;
          p.tier = tier;
          p.arrived = ++this.freight.total;
          row.push(p);
          v.load = null;
          l.received++;
          record("Nhập kho " + l.sku + " · Tầng " + (tier + 1) + " · " + p.tag);
        });
        go("Rút càng", 0.76, { reach: 0 });
        go("Về đầu nhận", 1.57, { x: 16.8, h: 0.57 });
      }
      this._stepLift(v, dt);
      v.status =
        v.queue[0]?.label ||
        (rows.every((r) => r.length === 3) ? "Kho đầy" : "Chờ kiện");
      const ui = document.getElementById("line-info-" + l.i);
      if (ui) {
        const text =
          "Xe 0" +
          (l.i + 1) +
          " · " +
          v.status +
          " · Kho " +
          rows.flat().length +
          "/9";
        if (ui.textContent !== text) ui.textContent = text;
        const meter = document.getElementById("rack-meter-" + l.i);
        if (meter) meter.value = l.received - l.dispatched;
      }
    }
    _dispatch(l, dt, d, record) {
      const P = Math.PI;
      const v = (l.out ??= {
        x: 43.7,
        z: l.bay,
        a: -P / 2,
        h: 0.65,
        queue: [],
        cargo: [],
        receipt: [],
        deck: 0,
        door: 0,
        phase: "approach",
        age: 0,
        d: 19,
        open: 0,
        trips: 0,
        table: 0.8,
        slide: 0,
        feedX: 24.5,
        progress: 0,
      });
      const log = (msg) =>
        record("Bến 0" + (l.i + 1) + " · " + l.sku + " · " + msg);
      const go = (label, d, target, done) =>
        v.queue.push({ label, d, target, done });
      const next = (phase, msg) => {
        v.age = 0;
        v.phase = phase;
        if (msg) log(msg);
      };
      const travel = (from, to, sec) => {
        const u = Math.min(1, v.age / sec);
        v.d = from + (to - from) * u * u * (3 - 2 * u);
        return u >= 1;
      };
      if (dt > 0) {
        v.age += dt;
        switch (v.phase) {
          case "approach":
            if (travel(19, 16, 2 + l.i * 0.14)) next("waitIn", "Xe chờ vào");
            break;
          case "waitIn":
            if (v.open === 1) next("enter");
            break;
          case "enter":
            if (travel(16, 0, 6.2)) next("load", "Đã vào vị trí");
            break;
          case "load":
            v.door = Math.min(1, v.door + dt / 1.05);
            if (
              v.cargo.length === 8 &&
              !v.load &&
              !v.queue.length &&
              v.deck === 0
            )
              next("close", "Đầy 8/8 kiện");
            break;
          case "close":
            v.door = Math.max(0, v.door - dt / 1.05);
            if (!v.door) next("waitOut");
            break;
          case "waitOut":
            if (v.open === 1) next("exit");
            break;
          case "exit":
            if (travel(0, 18.5, 6.4)) {
              this.freight.shipped += v.cargo.length;
              log("Đã qua cổng · 8/8 kiện · Đến " + l.destination);
              next("road");
            }
            break;
          case "road":
            v.d = 18.5 + Math.min(v.age, 10) * 5.4;
            if (v.age >= 10) next("brake");
            break;
          case "brake": {
            const s = Math.min(v.age / 2, 1);
            v.d = 72.5 + 5.4 * (2 * s - s * s);
            if (s === 1) next("receive", "Đã tới " + l.destination);
            break;
          }
          case "receive":
            v.door = Math.min(1, v.age / 1.15);
            if (v.age >= 1.5) next("unload");
            break;
          case "unload":
            if (v.age >= 6.8) {
              v.trips++;
              d.completed++;
              d.delivered += v.cargo.length;
              v.receipt = v.cargo;
              log(
                "Đã giao tại " +
                  l.destination +
                  " · " +
                  v.receipt.map((p) => p.tag).join(", "),
              );
              v.cargo = [];
              next("delivered");
            }
            break;
          case "delivered":
            v.door = Math.max(0, 1 - v.age / 1.15);
            if (v.age >= 3.6) next("leave");
            break;
          case "leave":
            if (travel(77.9, 94.2, 5.4)) next("rest");
            break;
          case "rest":
            if (v.age > 3) {
              v.receipt = [];
              v.d = 19;
              next("approach", "Xe mới đến lấy hàng");
            }
            break;
        }
        const request =
          d.hold ||
          v.phase === "waitIn" ||
          v.phase === "waitOut" ||
          (v.phase === "enter" && v.d > 2.45) ||
          (v.phase === "exit" && v.d < 15.4);
        v.open = clamp(v.open + ((request ? 1 : -1) * dt) / 1.65, 0, 1);
        if (
          v.phase === "load" &&
          v.door === 1 &&
          !v.queue.length &&
          v.cargo.length < 8
        ) {
          const p = l.rows
            .map((r) => r[0])
            .filter((p) => p && p.rx >= 24.499)
            .sort((a, b) => a.arrived - b.arrived)[0];
          if (p) {
            const y = 0.43 + p.tier * 2.24,
              row = l.rows[p.tier];
            go(
              "Căn bàn nâng",
              0.35 + 0.17 * Math.abs(v.table - y),
              { table: y },
              () => {
                row.hold = true;
                v.feed = row.shift();
                l.dispatched++;
                log("Xuất kho " + p.tag);
              },
            );
            go("Chuyển pallet", 0.82, { feedX: 26.53 }, () => {
              row.hold = false;
            });
            go("Hạ về băng tải", 0.32 + 0.21 * Math.abs(y - 0.8), {
              table: 0.8,
            });
            go("Cấp hàng", 3.16, { progress: 1, x: 40.68, h: 0.8 }, () => {
              v.load = v.feed;
              v.feed = null;
              v.progress = 0;
              v.feedX = 24.5;
            });
            go("Nâng kiện", 0.37, { h: 1.04 });
            go("Lùi khỏi băng tải", 1.17, { x: 43.75 });
            go("Quay về phía xe tải", 1.72, { a: P / 2, h: 1.26 });
            const idx = v.cargo.length,
              depth = 56.71 - 2 * Math.floor(idx / 2),
              side = idx % 2 ? 0.97 : -0.97;
            go("Căn vị trí " + (idx + 1), 1.45, { x: 47.24, z: l.bay + side });
            go("Nâng sàn", 0.9, { deck: 0.965, h: 0.325 });
            go("Đưa kiện vào thùng", 0.85 + (depth - 50) * 0.25, {
              x: depth - 1.68,
            });
            go("Đặt kiện " + (idx + 1), 0.44, { h: 0.18 }, () => {
              v.cargo.push(v.load);
              log("Đã xếp " + v.load.tag + " · " + v.cargo.length + "/8");
              v.load = null;
            });
            go("Rút càng", 0.68 + (depth - 50) * 0.24, { x: 47.24, h: 0.18 });
            go("Hạ sàn", 0.9, { deck: 0, h: 0.44 });
            go("Rời cửa thùng", 1.1, { x: 43.75, z: l.bay, h: 0.67 });
            go("Quay lại điểm nhận", 1.58, { a: -P / 2 });
          }
        }
        this._stepLift(v, dt);
      }
      v.pose = { x: 52.6 + v.d, y: 0.18, z: l.bay, yaw: P / 2 };
      v.status =
        v.phase === "load"
          ? v.queue[0]?.label || "Chờ hàng"
          : {
              approach: "Đang đến",
              waitIn: "Chờ vào",
              enter: "Lùi vào bến",
              close: "Đóng thùng",
              waitOut: "Chờ ra",
              exit: "Rời bến",
              road: "Đang giao hàng",
              brake: "Đến kho khách",
              receive: "Mở cửa nhận",
              unload: "Dỡ hàng",
              delivered: "Đã giao 8 kiện",
              leave: "Xe rời điểm giao",
              rest: "Chờ chuyến mới",
            }[v.phase];
      const el = document.getElementById("bay-" + l.i);
      if (el) {
        const s = v.status + " · " + v.cargo.length + "/8";
        if (el.textContent !== s) el.textContent = s;
      }
      return v;
    }
    _dockTick(dt) {
      const d = (this.dock ??= {
        hold: false,
        log: [],
        delivered: 0,
        completed: 0,
      });
      const f = (this.freight ??= { total: 0, shipped: 0 });
      this._advanceLines(dt);
      const record = (msg) => {
        d.log.unshift({ msg, at: new Date().toISOString() });
        d.log.length = Math.min(60, d.log.length);
      };
      for (const l of this.lanes) {
        this._inbound(
          l,
          dt,
          record,
          (p) => p.tag + " · " + p.sku + (p.order ? " · " + p.order : ""),
        );
        this._dispatch(l, dt, d, record);
      }
      const count = (fn) => this.lanes.filter((l) => fn(l.out)).length;
      const loading = count((v) => v.phase === "load"),
        open = count((v) => v.open === 1);
      const el = document.getElementById("dock-state"),
        info = document.getElementById("fork-state");
      if (el) {
        const msg =
          "Xe tại bến " +
          loading +
          "/6   ·   Cổng mở " +
          open +
          "/6   ·   " +
          d.completed +
          " chuyến đã giao";
        if (el.textContent !== msg) {
          el.textContent = msg;
          el.dataset.signal = open ? "green" : loading ? "amber" : "red";
        }
      }
      if (info) {
        const msg =
          "Xe nâng nhập " +
          this.lanes.filter((l) => l.lift.queue.length).length +
          "/6   ·   Xe nâng xuất " +
          count((v) => v.queue.length > 0) +
          "/6   ·   Trong kho " +
          this.lanes.reduce((a, l) => a + l.received - l.dispatched, 0) +
          "/54   ·   Đã xuất " +
          f.shipped +
          " kiện";
        if (info.textContent !== msg) info.textContent = msg;
      }
      this._updateTracker();
      return d;
    }
    _drawFreight() {
      const pick = { type: "gate", id: "fork" },
        args = [pick, "finished", true];
      const dark = "#233640",
        steel = "#718592";
      const pallet = (p, x, y, z, yaw = 0) => {
        const s = Math.sin(yaw),
          c = Math.cos(yaw);
        const parts = (p.model ??= this._process(p.sku, p.paint, 9, 1));
        if (!p.simple)
          p.simple = parts.filter((_, i) => i < 5 || i >= parts.length - 6);
        for (const part of this._scale < 37 ? p.simple : parts)
          this._dynamicMeshes.push({
            ...part,
            pick,
            zone: null,
            vertices: part.vertices.map(([u, h, v]) => [
              x + c * u + s * v,
              y + 0.14 + h,
              z - s * u + c * v,
            ]),
          });
        this._box(x, y + 0.113, z, 1.8, 0.054, 1.78, "#bd915c", ...args, yaw);
        for (const u of [-0.79, 0, 0.79])
          this._box(
            x + s * u,
            y + 0.043,
            z + c * u,
            1.75,
            0.086,
            0.125,
            "#956f46",
            ...args,
            yaw,
          );
      };
      for (const l of this.lanes) {
        const v = l.lift,
          pickL = { type: "lane", id: l.i },
          z = l.z;
        const B = (x, y, d, w, h, len, col) =>
          this._box(v.x + x, y, z + d, w, h, len, col, pickL, "finished", true);
        const mast = Math.max(2.36, v.h + 1.94);
        for (const s of [-1, 1]) {
          B(0, 0.39, s * 0.966, 1.48, 0.29, 0.127, l.color);
          for (let u of [-0.51, 0.51]) {
            B(u, 0.344, s * 0.974, 0.32, 0.31, 0.139, dark);
            B(u, 1.3, s * 0.965, 0.092, 2.12, 0.085, steel);
            B(
              u,
              (mast + 1.87) / 2,
              s * 0.965,
              0.062,
              mast - 1.87,
              0.058,
              "#304b5b",
            );
          }
          B(0, v.h + 0.17, s * 0.946, 1.28, 0.257, 0.072, l.color);
          B(
            v.reach * 0.5,
            v.h + 0.032,
            s * 0.37,
            1.54 + Math.abs(v.reach),
            0.06,
            0.117,
            dark,
          );
          B(v.reach, v.h + 0.055, s * 0.37, 1.72, 0.043, 0.122, "#c3d2d9");
          B(0, mast, s * 0.965, 1.34, 0.116, 0.097, l.color);
          B(0.34, 1.41, s * 0.994, 0.36, 0.48, 0.07, l.color);
          B(
            0.34,
            1.51,
            s * 1.04,
            0.24,
            0.08,
            0.03,
            v.load ? "#ffd536" : "#69edd1",
          );
        }
        for (let u of [-0.51, 0.51]) B(u, mast, 0, 0.12, 0.135, 1.99, l.color);
        B(
          0,
          mast + 0.04,
          0.82,
          0.31,
          0.09,
          0.16,
          v.queue.length ? "#ffb530" : "#b2d3db",
        );
        if (v.load) pallet(v.load, v.x + v.reach, v.h, z, 0);
        for (const row of l.rows)
          for (const p of row) pallet(p, p.rx, 0.43 + p.tier * 2.24, z, 0);
      }

      for (const l of this.lanes) {
        const f = l.out,
          a = f.a,
          S = Math.sin(a),
          C = Math.cos(a),
          gold = l.color,
          teal = "#187e7d";
        const xyz = (u, h, v) => [
          f.x + C * u + S * v,
          h + f.deck,
          f.z - S * u + C * v,
        ];
        const b = (u, h, v, w, len, d, col) =>
          this._box(...xyz(u, h, v), w, len, d, col, ...args, a);
        // Electric counterbalance forklift with mast, carriage and low-profile forks.
        b(0, 0.58, -0.09, 1.32, 0.47, 1.85, gold);
        b(0, 0.92, -0.68, 1.3, 0.39, 0.62, gold);
        b(0, 0.84, -0.987, 1.1, 0.18, 0.04, dark);
        b(0, 0.83, -0.21, 0.7, 0.14, 0.66, dark);
        b(0, 1.12, -0.46, 0.73, 0.53, 0.14, dark);
        b(0, 2.11, -0.1, 1.38, 0.115, 1.58, gold);
        for (const r of [-1, 1]) {
          for (const v of [-0.73, 0.51])
            b(r * 0.595, 1.44, v, 0.075, 1.28, 0.075, dark);
          for (const v of [-0.66, 0.51]) {
            const wheel = (rad, offset, col) => {
              const vs = [],
                faces = [];
              for (const dx of [0, 0.155])
                for (let i = 0; i < 14; i++) {
                  const q = (i * Math.PI) / 7;
                  vs.push(
                    xyz(
                      r * (offset + dx),
                      0.478 + rad * Math.cos(q),
                      v + rad * Math.sin(q),
                    ),
                  );
                }
              for (let i = 0; i < 14; i++) {
                let j = (i + 1) % 14;
                faces.push([i, j, j + 14, i + 14]);
              }
              faces.push(Array.from({ length: 14 }, (_, i) => 14 + i));
              if (r < 0) faces.forEach((row) => row.reverse());
              this._mesh(vs, faces, col, ...args);
            };
            wheel(0.29, 0.57, "#172632");
            wheel(0.145, 0.585, steel);
          }
          b(r * 0.49, 1.37, 0.69, 0.1, 2.16, 0.1, dark);
          b(r * 0.49, 1.26 + f.h * 0.35, 0.731, 0.05, 1.71, 0.075, steel);
          b(r * 0.36, f.h + 0.036, 1.64, 0.14, 0.066, 1.7, dark);
          b(r * 0.36, f.h + 0.39, 0.812, 0.15, 0.75, 0.08, steel);
          b(r * 0.44, 0.96, -1, 0.21, 0.1, 0.04, "#fc5b35");
        }
        if (f.h > 1.4)
          for (const r of [-1, 1])
            b(r * 0.49, 1.25 + f.h * 0.5, 0.69, 0.075, f.h + 0.15, 0.08, steel);
        b(0, f.h + 0.59, 0.764, 1.13, 0.16, 0.1, dark);
        b(0, 2.4, 0.69, 1.1, 0.12, 0.11, dark);
        b(0, 1.11, 0.36, 0.42, 0.32, 0.14, dark);
        b(0, 1.24, -0.12, 0.48, 0.58, 0.36, teal);
        this._cylinder(
          ...xyz(0, 1.69, -0.08),
          0.183,
          0.31,
          "#d4a27a",
          ...args,
          12,
        );
        this._cylinder(...xyz(0, 1.872, -0.08), 0.226, 0.12, gold, ...args, 12);
        for (let r of [-1, 1])
          this._rod(
            xyz(r * 0.233, 1.42, -0.11),
            xyz(r * 0.163, 1.27, 0.33),
            0.108,
            teal,
            ...args,
          );
        this._cylinder(
          ...xyz(0.43, 2.24, -0.58),
          0.087,
          0.18,
          this.time % 1 < 0.5 ? "#ffcf30" : "#e97b12",
          ...args,
          12,
        );
        if (f.load) pallet(f.load, ...xyz(0, f.h, 1.68), a + Math.PI / 2);

        this._box(
          26.53,
          f.table - 0.063,
          l.z,
          1.96,
          0.125,
          1.88,
          l.color,
          ...args,
        );
        if (f.feed) {
          const t = f.progress;
          pallet(
            f.feed,
            f.feedX + (39 - f.feedX) * t,
            f.table,
            l.z + (l.bay - l.z) * t,
            0,
          );
        }
        const deck = f.deck;
        this._box(
          47.59,
          0.17 + deck * 0.5,
          l.bay,
          3.91,
          0.04 + deck,
          4.32,
          "#607480",
          ...args,
        );
        this._box(
          47.59,
          0.184 + deck,
          l.bay,
          3.92,
          0.04,
          4.36,
          "#adbfc4",
          ...args,
        );
        for (const r of [-1, 1])
          this._box(
            47.59,
            0.218 + deck,
            l.bay + r * 2.12,
            3.91,
            0.025,
            0.08,
            "#ffbd43",
            ...args,
          );
        const unload = f.phase === "unload" ? clamp(f.age / 6.8, 0, 1) : 0;
        const drop = unload * unload * (3 - 2 * unload);
        f.cargo.forEach((p, i) =>
          pallet(
            p,
            f.pose.x + 4.11 - 2 * Math.floor(i / 2) - drop * 8.58,
            1.145,
            l.bay + (i % 2 ? 0.97 : -0.97),
            Math.PI,
          ),
        );
        const receiving = [
          "receive",
          "unload",
          "delivered",
          "leave",
          "rest",
        ].includes(f.phase);
        if (receiving) {
          const h = f.phase === "receive" ? Math.min(1, f.age / 1.2) : 1;
          this._box(
            123.16,
            0.2 + 0.445 * h,
            l.bay,
            8.48,
            0.89 * h + 0.03,
            4.21,
            "#7995a4",
            ...args,
          );
          for (let j = 0; j < 18; j++)
            this._box(
              119.17 + j * 0.47,
              0.23 + 0.89 * h,
              l.bay,
              0.16,
              0.047,
              4.15,
              "#d5e1e5",
              ...args,
            );
        }
        f.receipt.forEach((p, i) =>
          pallet(
            p,
            126.03 - 2 * Math.floor(i / 2),
            1.145,
            l.bay + (i % 2 ? 0.97 : -0.97),
            Math.PI,
          ),
        );
      }
    }
    _drawDock() {
      if (!this.dock) this._dockTick(0);
      for (const l of this.lanes) this._drawBay(l);
    }
    _drawBay(l) {
      const g = l.out,
        pick = { type: "delivery", id: l.i },
        slate = "#204350",
        yellow = "#ffbf47";
      const b = (x, y, z, w, h, d, c) =>
        this._box(x, y, z, w, h, d, c, pick, "dock", true);
      const col = g.open === 1 ? "#37eb9f" : g.open > 0 ? "#ffae19" : "#eb4439";
      for (const s of [-1, 1])
        b(64, 1.85, l.bay + s * 2.56, 0.28, 0.29, 0.28, col);
      const angle = g.open * 1.54;
      for (let j = 0; j < 10; j++) {
        const pt = (i) => [
          64,
          1.23 + Math.sin(angle) * i * 0.49,
          l.bay - 2.5 + Math.cos(angle) * i * 0.49,
        ];
        this._rod(
          pt(j),
          pt(j + 1),
          0.11,
          j % 2 ? "#eff4fa" : "#e76c26",
          pick,
          "dock",
          true,
        );
      }
      if (g.phase === "rest") return;
      const { x, y, z, yaw } = g.pose,
        c = Math.cos(yaw),
        s = Math.sin(yaw);
      const T = (u, h, v, w, l, d, col) =>
        this._box(
          x + c * u + s * v,
          y + h,
          z - s * u + c * v,
          w,
          l,
          d,
          col,
          pick,
          "dock",
          true,
          yaw,
        );
      const cab = l.color,
        white = "#edf2f0",
        cut = ["load", "receive", "unload"].includes(g.phase);
      T(0, 0.63, 2.54, 3.73, 0.34, 10.96, "#2b3f48");
      T(0, 2.04, 6.77, 3.98, 2.52, 2.52, cab);
      T(0, 3.5, 6.64, 3.95, 0.47, 2.43, white);
      T(0, 2.51, 8.05, 3.61, 1.05, 0.06, "#193c51");
      T(0, 2.52, 8.09, 0.065, 1.08, 0.03, "#597888");
      T(0, 1.29, 8.06, 2.65, 0.79, 0.07, slate);
      for (let i = 0; i < 4; i++)
        T(0, 1.02 + i * 0.165, 8.105, 2.42, 0.045, 0.04, "#95aeb5");
      T(0, 0.75, 8.05, 4.06, 0.27, 0.2, "#afc1c8");
      T(0, 0.89, 1.16, 4.28, 0.15, 8.32, white);
      if (!cut) T(0, 3.82, 1.16, 4.31, 0.15, 8.35, white);
      T(0, 2.36, 5.34, 4.24, 2.85, 0.1, white);
      const lift = g.door;
      if (lift < 1)
        T(0, 2.35 + 1.39 * lift, -3, 4.16, 2.78 * (1 - lift), 0.1, "#92aab8");
      const reverse = ["approach", "enter"].includes(g.phase);
      for (const side of [-1, 1]) {
        if (!cut || side > 0) {
          T(side * 2.08, 2.37, 1.16, 0.115, 2.81, 8.31, white);
          T(side * 2.15, 1.81, 1.16, 0.042, 0.66, 8.29, cab);
          T(side * 2.15, 1.34, 1.16, 0.04, 0.085, 8.28, yellow);
          for (let i = 0; i < 6; i++)
            T(side * 2.15, 2.97, -2.53 + 1.4 * i, 0.04, 1.43, 0.046, "#cfdadb");
        } else T(side * 2.08, 1, 1.16, 0.08, 0.08, 8.29, cab);
        T(side * 2.01, 2.5, 7.02, 0.045, 0.98, 1.65, "#285068");
        T(side * 1.71, 1.27, 8.09, 0.53, 0.35, 0.08, "#fffacd");
        T(
          side * 1.84,
          0.77,
          -3.04,
          0.29,
          0.22,
          0.1,
          reverse ? "#fff9e5" : "#de3b30",
        );
        T(side * 2.14, 2.51, 7.86, 0.26, 0.45, 0.19, slate);
        for (const axle of [-1.82, -0.51, 4.62, 6.94]) {
          const points = [],
            faces = [];
          for (const offset of [1.48, 1.98])
            for (let k = 0; k < 12; k++) {
              const angle = (k * TAU) / 12 + g.d / 0.47,
                u = side * offset,
                v = axle + 0.47 * Math.cos(angle);
              points.push([
                x + c * u + s * v,
                y + 0.47 + 0.47 * Math.sin(angle),
                z - s * u + c * v,
              ]);
            }
          for (let j = 0; j < 12; j++) {
            const k = (j + 1) % 12;
            faces.push([j, k, k + 12, j + 12]);
          }
          const cap = Array.from({ length: 12 }, (_, j) => j + 12);
          faces.push(side === 1 ? cap.reverse() : cap);
          this._mesh(points, faces, "#22323d", pick, "dock", true);
          T(side * 2, 0.47, axle, 0.055, 0.32, 0.32, "#99aeb6");
        }
      }
    }
    _campus() {
      this._dockStatic();
      this._estate();
      const B = (...v) => this._box(...v),
        C = (...v) => this._cylinder(...v);
      const steel = "#455f71",
        white = "#edf1ef",
        amber = "#f9ac38",
        blue = "#197e86";
      // One rectangular plot with a pedestrian-safe opening onto the shared street.
      B(7.5, -0.78, -6.5, 117, 0.52, 61.8, "#c1ceb9");
      B(7.5, -0.44, -6.5, 113, 0.15, 59.4, "#c7cfd0");
      B(0, -0.27, 20, 8, 0.14, 10.8, "#86969c");
      B(7, 1.1, 21, 4.3, 2.8, 3.4, white);
      B(7, 1.59, 21, 4.46, 0.98, 3.55, "#5e92a5");
      B(7, 2.62, 21, 4.9, 0.36, 4, blue);
      const fence = (x, z, length, vertical = false) => {
        const rail = (offset, y, w, h, d, col) =>
          this._box(
            x + (vertical ? 0 : offset),
            y,
            z + (vertical ? offset : 0),
            vertical ? d : w,
            h,
            vertical ? w : d,
            col,
            null,
            "nova-fence",
          );
        rail(0, -0.02, length, 0.78, 0.36, "#dce4dc");
        for (const y of [0.46, 1.32]) rail(0, y, length, 0.12, 0.16, steel);
        const n = Math.ceil(length / 3.2);
        for (let i = 0; i <= n; i++)
          rail(length * (i / n - 0.5), 0.49, 0.23, 1.96, 0.23, steel);
        for (let i = 0; i < n * 3; i++)
          if (i % 3)
            rail(
              length * (i / (n * 3) - 0.5),
              0.88,
              0.075,
              0.91,
              0.075,
              "#61777a",
            );
      };
      fence(7.25, -36, 113.5);
      fence(-49.5, -6, 60, true);
      fence(64, -26.6, 18.8, true);
      fence(64, 21.9, 4.2, true);
      fence(7.25, 24, 113.5);
      B(-47.2, -0.14, -6, 1.8, 0.5, 57, "#5b8968");
      for (let i = 0; i < 8; i++) {
        const x = -26 + i * 6.8;
        if (Math.abs(x) < 9) continue;
        C(x, 0.55, 21, 0.17, 2, "#88684d", null, null, false, 6);
        C(
          x,
          2.3,
          21,
          1.38,
          3.2,
          i % 2 ? "#478066" : "#608a5f",
          null,
          null,
          false,
          7,
          0.4,
        );
      }
      this._zone = "nova-inside";
      for (const x of [-40, -36, -32, 31, 35, 39]) {
        const color = x < 0 ? "#bd603c" : "#227676";
        B(x, 0.78, 21.7, 3.55, 2.4, 3.4, color);
        for (let n = 0; n < 6; n++)
          B(x - 1.45 + 0.57 * n, 0.78, 23.45, 0.075, 2.2, 0.09, "#83939a");
      }
      for (const x of [-46, -27, -11, 4, 24, 40]) {
        B(x, 1.75, 19.75, 0.115, 4.5, 0.115, steel);
        B(x, 4, 19.17, 0.115, 0.12, 1.27, steel);
        B(x, 3.98, 18.6, 0.46, 0.13, 0.82, "#ffecb4");
      }
      for (const side of [-1]) {
        for (let j = 0; j < 9; j++) {
          const z = -26 + j * 4.6,
            x = side * (side > 0 ? 47.25 : 47.15);
          C(x, 0.48, z, 0.15, 1.9, "#805e48", null, null, false, 6);
          C(
            x,
            1.8,
            z,
            1.06,
            2.65,
            j % 2 ? "#588a63" : "#427456",
            null,
            null,
            false,
            8,
            0.33,
          );
        }
      }
      // Steel frames, gantry crane, machine safety lines and loading bay.
      for (const x of [-23.8, -9.2, 8.8]) {
        for (const z of [-11.42, 10.85]) {
          B(x, 2.87, z, 0.28, 5.5, 0.28, steel);
          for (let i = 0; i < 4; i++)
            B(x, 0.4 + i * 0.28, z, 0.32, 0.27, 0.32, i % 2 ? steel : amber);
        }
        B(x, 5.55, -0.28, 0.18, 0.24, 22.4, steel);
        for (let i = 0; i < 4; i++)
          B(x, 5.31, -8.8 + i * 5.65, 0.38, 0.095, 2.4, "#fff8d8");
      }
      for (const z of [-11.42, 10.85]) B(3.05, 5.8, z, 54.1, 0.25, 0.26, steel);
      for (const z of [-2.6, 2.7]) B(-8.9, 4.55, z, 16, 0.27, 0.2, amber);
      B(-12, 4.8, 0, 0.78, 0.41, 5.9, amber);
      B(-12, 4.28, 0, 0.82, 0.6, 0.89, steel);
      for (const z of [-4.08, 5.66, 7.2])
        B(-4, 0.194, z, 38, 0.025, 0.1, "#e6b13e");
      for (let x = -22; x < 15; x += 1.55)
        B(x, 0.196, 6.41, 0.82, 0.025, 0.09, "#ffffff");
      for (const x of [10, 12.5]) {
        C(x, 2.07, -13.67, 0.87, 4.6, white, null, null, false, 14);
        C(x, 4.56, -13.67, 0.9, 0.47, blue, null, null, false, 14, 0.42);
      }
      this._boardroom();
    }
    _boardroom() {
      this._officeRoom(AREAS.find((r) => r.id === "meeting"));
      this._box(10, -0.1, -16.7, 101, 0.55, 1.96, "#bbc9c7");
      for (const r of AREAS.filter((r) => r.office || r.id === "meeting")) {
        const front = r.z + r.d / 2;
        if (r.z < -20)
          this._box(
            r.x,
            -0.1,
            (front - 16.7) / 2,
            2.46,
            0.55,
            -16.7 - front,
            "#d4dfdc",
          );
        else this._box(-31, -0.1, front + 0.667, 12.62, 0.55, 1.26, "#cedbd6");
      }
      this._box(-25.86, -0.1, 1.97, 1.72, 0.55, 37.6, "#c2d1cf");
      for (const x of [-9, 8])
        this._box(x, -0.1, -10.6, 1.84, 0.55, 12.3, "#c3d3d1");
    }
    _exitRoute(p) {
      const r = AREAS.find((a) => a.id === p.areaId),
        path = [[p.x, p.z]];
      const lane = p.slot % 2 ? 0.36 : -0.36;
      if (p.office) {
        const x = r.x + lane;
        path.push([x, p.z], [x, r.z + r.d / 2 + 0.62]);
      } else if (p.z > 0) {
        if (p.areaId === "finished") path.push([29.75, p.z], [29.75, 6.65]);
        else path.push([p.x, 6.55]);
      } else path.push([p.x, -4.56]);
      return path;
    }
    _toSpine(p) {
      const path = this._exitRoute(p),
        [x, z] = path.at(-1);
      if (p.office && p.areaId !== "office") {
        if (z < -17) path.push([x, -16.7]);
        else if (x < -27 || x > 27)
          path.push([x > 0 ? 31.9 : -26, z], [x > 0 ? 31.9 : -26, -16.7]);
        else path.push([x, -16.7]);
      } else {
        if (z > 0) {
          const alley = p.areaId === "finished" ? 29.74 : -23.63;
          path.push([alley, z], [alley, -4.55]);
        }
        const gate = x < 0 ? -9 : 8;
        path.push([gate, -4.55], [gate, -16.7]);
      }
      return path;
    }
    _meetingRoute(p, i) {
      const r = AREAS.find((v) => v.id === "meeting"),
        path = this._toSpine(p),
        x = r.x + 2.15 * ((i % 3) - 1),
        rear = i < 3;
      const door = r.x + (i % 2 ? 0.52 : -0.52);
      path.push([door, -16.7], [door, r.z + 3.4]);
      if (rear) {
        const side = r.x + (i === 2 ? 4.46 : -4.46);
        path.push(
          [side, r.z + 3.4],
          [side, r.z - 2.65],
          [x, r.z - 2.65],
          [x, r.z - 1.38],
        );
      } else path.push([x, r.z + 3.4], [x, r.z + 1.38]);
      return { path, yaw: rear ? 0 : Math.PI };
    }
    _visit(p, path, yaw, delay, seated) {
      const start = this.staffTime;
      const chair = (p.previousPose?.sit || 0) > 0.45;
      const span = this._travelTime(p, this._routeLength(path));
      p.visit = {
        path,
        yaw,
        delay,
        seated,
        start,
        span,
        chair,
        initial: p.lastYaw ?? Math.PI,
        prior: p.previousPose,
        offset: p.cycleOffset ?? p.index * 2.17,
      };
      return delay + span + (seated ? 0.65 : 0);
    }
    _visitPose(p) {
      const v = p.visit,
        back = v.leave !== undefined,
        t = Math.max(0, this.staffTime - (back ? v.leave : v.start) - v.delay);
      const wait = back && v.seated ? 0.65 : 0;
      const pose = this._walk(
        p,
        v.path,
        clamp(t - wait, 0, v.span),
        v.span,
        back,
        back ? v.yaw : v.initial,
        back ? v.initial : v.yaw,
        v.chair,
      );
      if (v.seated)
        pose.sit = Math.max(
          pose.sit,
          back ? clamp(1 - t / 0.65, 0, 1) : clamp((t - v.span) / 0.65, 0, 1),
        );
      const walking = t > wait && t < wait + v.span;
      const activity = back
        ? "Trở về vị trí"
        : walking
          ? v.seated
            ? "Đến phòng họp"
            : "Đến gặp đồng nghiệp"
          : v.seated
            ? "Họp giao ban"
            : "Trao đổi công việc";
      p.lastYaw = pose.yaw;
      return {
        ...pose,
        duty: true,
        activity,
        phase: "visit",
        walking,
        active: false,
      };
    }
    _depart(group) {
      if (group.leaving) return;
      group.leaving = true;
      group.people.forEach((p, i) => {
        p.visit.leave = this.staffTime;
        p.visit.delay = i * 0.48;
      });
    }
    _releaseVisits(group) {
      if (!group?.leaving) return false;
      for (const p of group.people) {
        const v = p.visit;
        if (
          v &&
          this.staffTime - v.leave >= v.delay + v.span + (v.seated ? 0.65 : 0)
        ) {
          p.cycleOffset = v.offset - (this.staffTime - v.start);
          if (p.transition) p.transition.start += this.staffTime - v.start;
          p.previousPose = v.prior;
          p.lastYaw = v.initial;
          p.visit = null;
        }
      }
      return group.people.every((p) => !p.visit);
    }
    _rendezvous(e) {
      const pair = [e.from, e.to].map((id) =>
        this._staff.find((p) => p.id === id),
      );
      if (
        !this.running ||
        this._reducedMotion ||
        this._visitPair ||
        this._meeting ||
        this._meetingQueue ||
        pair.some(
          (p) => !p || p.visit || p.dispatch || (!p.onShift && !this.allShifts),
        )
      )
        return false;
      const [a, b] = pair,
        local = a.areaId === b.areaId && (a.office || a.z * b.z > 0);
      const paths = pair.map((p) =>
        local ? this._exitRoute(p) : this._toSpine(p),
      );
      const r = AREAS.find((x) => x.id === a.areaId);
      const x = local
        ? a.office
          ? r.x
          : r.id === "finished"
            ? 15.45
            : clamp((a.x + b.x) / 2, r.x - r.w / 2 + 1, r.x + r.w / 2 - 1)
        : clamp((paths[0].at(-1)[0] + paths[1].at(-1)[0]) / 2, -38, 38);
      const z = local ? paths[0].at(-1)[1] : -16.7;
      const left = paths[0].at(-1)[0] <= paths[1].at(-1)[0];
      const times = pair.map((p, i) => {
        const side = (i === 0) === left ? -1 : 1;
        paths[i].push([x + side * 0.76, z]);
        return this._visit(p, paths[i], (-side * Math.PI) / 2, i * 0.24, false);
      });
      this._visitPair = {
        people: pair,
        ready: this.staffTime + Math.max(...times),
        e,
      };
      return true;
    }
    convene(ids, topic) {
      if (
        this._meeting ||
        this._meetingQueue ||
        ids.length < 2 ||
        ids.length > 6 ||
        new Set(ids).size !== ids.length
      )
        return false;
      const people = ids.map((id) => this._staff.find((p) => p.id === id));
      if (
        people.some((p) => !p || p.dispatch || (!this.allShifts && !p.onShift))
      )
        return false;
      if (this._visitPair) {
        this._meetingQueue = { ids, topic };
        const el = document.getElementById("meeting-state");
        if (el) el.textContent = "Đang chờ nhân viên kết thúc trao đổi…";
        return true;
      }
      const times = people.map((p, i) => {
        const slot = [0, 5, 2, 3, 1, 4][i],
          { path, yaw } = this._meetingRoute(p, slot);
        return this._visit(p, path, yaw, 0.94 * i, true);
      });
      this._meeting = {
        people,
        topic,
        ready: this.staffTime + Math.max(...times),
        turn: 0,
      };
      this.setView("iso");
      this._requestFrame();
      return true;
    }
    _visitTick() {
      const g = this._visitPair,
        m = this._meeting;
      if (g) {
        if (this._releaseVisits(g)) this._visitPair = null;
        else if (!g.leaving && this.staffTime >= g.ready) {
          if (
            g.e.kind === "start" &&
            !this.staffJobs.some(
              (j) => j.status === "active" && j.id === g.e.job,
            )
          )
            this._depart(g);
          else if (!g.spoken && !this._speech) {
            g.spoken = true;
            if (g.e.ambient)
              this.options.onConversation(...g.people.map((p) => p.id));
            else this.speak({ ...g.e, arrived: true });
          } else if (g.spoken && !this._speech) this._depart(g);
        }
      }
      if (!this._visitPair && !m && this._meetingQueue) {
        const { ids, topic } = this._meetingQueue;
        this._meetingQueue = null;
        if (!this.convene(ids, topic))
          this.options.onMeeting?.("unavailable", {});
        return;
      }
      if (!this._visitPair && !m && this._jobTalks?.length) {
        const e = this._jobTalks.shift();
        if (this.staffJobs.some((j) => j.id === e.job && j.status === "active"))
          this.speak(e);
      }
      if (m) {
        if (this._releaseVisits(m)) {
          const el = document.getElementById("meeting-state");
          if (el) el.textContent = "";
          this._meeting = null;
          this.options.onMeeting?.("end", m);
          return;
        }
        if (
          !m.leaving &&
          this.staffTime >= m.ready &&
          !this._speech &&
          this.staffTime >= (m.next || 0)
        ) {
          if (m.turn === 0) {
            this.focusArea("meeting");
            this.options.onMeeting?.("start", m);
          }
          if (m.turn < m.people.length) {
            this.options.onMeeting?.("turn", m);
            m.turn++;
            m.next = this.staffTime + 2.5;
          } else {
            this.options.onMeeting?.("finish", m);
            this._depart(m);
          }
        }
      }
      const status = document.getElementById("meeting-state");
      if (status && !this._meetingQueue)
        status.textContent = m
          ? m.leaving
            ? "Đang trở về"
            : this.staffTime < m.ready
              ? "Đang đến phòng họp · " +
                Math.ceil((m.ready - this.staffTime) / this.speed) +
                " giây"
              : "Đang họp · " + m.topic
          : "";
    }
    _buildFactory() {
      this._campus();
      const box = (...args) => this._box(...args);
      const cyl = (...args) => this._cylinder(...args);
      const pick = (id) => ({ type: "area", id: id });
      const floorY = 0.12;
      box(0, -0.42, -17.0, 84, 0.13, 3.2, "#b8ccc4");
      [-26, 31.9].forEach((x) => box(x, -0.4, -0.8, 2.2, 0.13, 32, "#b8ccc4"));
      box(3.35, -0.39, 0.6, 56.7, 0.45, 25.2, "#bfcfcd");
      box(3.05, -0.1, 0, 56.1, 0.45, 24.5, "#e4ece8");
      box(3.05, 0.14, 0, 54.5, 0.08, 23, "#edf1ef");
      // Three rear department buildings and the low perimeter preserve the cutaway view.
      for (let x = -21.35; x < 25; x += 6.1) {
        if (x < -6 || Math.abs(Math.abs(x) - 9) < 2) continue;
        this._occlusion = [x, -11.8, 3.05, 0.25];
        box(x, 1.0, -11.8, 6.1, 1.8, 0.3, "#d7e3df");
        box(x, 1.95, -11.8, 6.1, 0.2, 0.5, "#b0c5c0");
      }
      this._occlusion = null;
      box(-24.3, 0.65, 0, 0.25, 1.1, 23.8, "#d9e4df");
      box(-24.3, 1.25, 0, 0.48, 0.12, 24, "#bed0ca");
      [-24.1, -10.55, 7, 30.2].forEach((x) => {
        box(x, 2.1, -11.5, 0.24, 4.1, 0.24, "#8ba9a5");
        box(x, 4.2, -11.5, 0.45, 0.18, 0.45, "#d1ded9");
      });
      box(10.05, 4.14, -11.5, 40.4, 0.18, 0.2, "#93afaa");

      // Distinct, colored floors for every functional area.
      AREAS.forEach((area) => {
        const palette = tint(rgb(area.color), 0.86)
          .map((v) => v.toString(16).padStart(2, "0"))
          .join("");
        box(
          area.x,
          floorY,
          area.z,
          area.w - 0.12,
          0.05,
          area.d - 0.12,
          "#" + palette,
          pick(area.id),
          area.id,
        );
        box(
          area.x,
          floorY + 0.04,
          area.z + area.d / 2 - 0.09,
          area.w - 0.12,
          0.05,
          0.09,
          area.color,
          pick(area.id),
          area.id,
        );
      });

      // Office departments have open roofs, desks, screens and visible people.
      AREAS.filter((area) => area.office || area.id === "office").forEach(
        (area) => this._officeRoom(area),
      );

      // Maintenance bay with workbench, tool storage and a roof monitor.
      box(
        -0.8,
        1.24,
        -8.8,
        8.8,
        2.15,
        3.7,
        "#e5efeb",
        pick("maintenance"),
        "maintenance",
      );
      box(
        -0.8,
        2.39,
        -8.8,
        9.3,
        0.18,
        4.1,
        "#537b88",
        pick("maintenance"),
        "maintenance",
      );
      box(
        -1.8,
        1.1,
        -6.89,
        4.4,
        1.86,
        0.08,
        "#365462",
        pick("maintenance"),
        "maintenance",
      );
      for (let x = -3.7; x < 0.5; x += 0.7)
        box(
          x,
          1.1,
          -6.82,
          0.055,
          1.86,
          0.035,
          "#68828c",
          pick("maintenance"),
          "maintenance",
        );
      box(
        2.55,
        1.2,
        -6.88,
        1.25,
        1.5,
        0.08,
        "#9ec8cb",
        pick("maintenance"),
        "maintenance",
      );
      box(
        -3.9,
        0.65,
        -5.8,
        1.7,
        0.8,
        0.65,
        "#b6cbc6",
        pick("maintenance"),
        "maintenance",
      );
      box(
        -3.9,
        1.08,
        -5.8,
        1.8,
        0.1,
        0.72,
        "#cf9d53",
        pick("maintenance"),
        "maintenance",
      );

      // Electrical cabinets and a small solar array.
      [13.3, 16.2, 19.1].forEach((x) => {
        box(x, 1.43, -8.7, 2.15, 2.5, 2.2, "#536f77", pick("energy"), "energy");
        box(
          x,
          2.77,
          -8.7,
          2.32,
          0.16,
          2.36,
          "#9db5ad",
          pick("energy"),
          "energy",
        );
        box(
          x,
          1.6,
          -7.56,
          1.66,
          1.35,
          0.1,
          "#9fbbb6",
          pick("energy"),
          "energy",
        );
        box(
          x,
          1.66,
          -7.48,
          0.46,
          0.6,
          0.08,
          "#314a56",
          pick("energy"),
          "energy",
        );
        box(
          x + 0.47,
          2.32,
          -7.46,
          0.16,
          0.12,
          0.09,
          "#7dcfa2",
          pick("energy"),
          "energy",
        );
      });
      box(
        21.6,
        1.1,
        -8.6,
        0.25,
        1.9,
        0.25,
        "#7e9b94",
        pick("energy"),
        "energy",
      );
      box(21.6, 2.1, -8.6, 1.5, 0.18, 2.7, "#426c88", pick("energy"), "energy");
      for (let z = -9.6; z < -7.4; z += 0.6)
        box(
          21.6,
          2.2,
          z,
          1.45,
          0.03,
          0.04,
          "#a5c3c8",
          pick("energy"),
          "energy",
        );

      // Raw-material shelving with individual stock crates.
      const rack = (x, z, w, levels, area) => {
        this._occlusion = [x, z, w / 2 + 0.1, 0.8];
        const height = levels * 1.05 + 0.25;
        [-w / 2, w / 2].forEach((dx) =>
          [-0.65, 0.65].forEach((dz) =>
            box(
              x + dx,
              height / 2 + 0.15,
              z + dz,
              0.13,
              height,
              0.13,
              "#65838c",
              pick(area),
              area,
            ),
          ),
        );
        for (let l = 0; l < levels; l++) {
          const y = 0.31 + l * 1.05;
          box(x, y, z, w + 0.2, 0.11, 1.6, "#c2d4cf", pick(area), area);
          for (let j = 0; j < Math.floor(w / 1.0); j++) {
            const px = x - w / 2 + 0.52 + j * 1.0;
            box(
              px,
              y + 0.4,
              z,
              0.78,
              0.7,
              1.05,
              l % 2 ? "#cda871" : "#d8b67b",
              pick(area),
              area,
            );
            box(
              px,
              y + 0.43,
              z + 0.54,
              0.17,
              0.39,
              0.025,
              "#ecd9b4",
              pick(area),
              area,
            );
          }
        }
        this._occlusion = null;
      };
      rack(-20.3, -2.6, 3.8, 3, "materials");
      rack(-20.4, 3.9, 3.6, 2, "materials");
      this._buildLines();
      // Low-poly landscaping outside the working area.
      [
        [-47.8, -27],
        [-47.8, -18],
        [-47.8, 3],
        [33, -33],
        [46, -33],
        [57, -33],
        [-26, -25],
        [26, -25],
      ].forEach(([x, z], index) => {
        box(x, -0.25, z, 2.4, 0.12, 2.3, "#c3d8c8");
        cyl(x, 0.66, z, 0.15, 1.7, "#a28e68", null, null, false, 5);
        cyl(
          x,
          2.0,
          z,
          1.1,
          2.1,
          index % 2 ? "#699e7f" : "#79ac8c",
          null,
          null,
          false,
          7,
          0.1,
        );
        cyl(
          x,
          2.7,
          z,
          0.83,
          1.7,
          index % 2 ? "#87b494" : "#90bb9a",
          null,
          null,
          false,
          7,
          0.03,
        );
      });
      for (const worker of this._staff) {
        if (
          worker.office ||
          !["energy", "maintenance"].includes(worker.departmentId)
        )
          continue;
        const area = AREAS.find((a) => a.id === worker.areaId),
          [a, b] = this._staffRoute(worker, area).at(-1);
        const ang =
          area.id === "maintenance" && worker.slot === 0
            ? Math.PI / 2
            : Math.PI;
        this._occlusion = [
          a + 0.66 * Math.sin(ang),
          b + 0.66 * Math.cos(ang),
          0.27,
          0.09,
          true,
        ];
        const control = (dx, h, d, w, height, depth, c) =>
          box(
            a + dx * Math.cos(ang) + d * Math.sin(ang),
            h,
            b - dx * Math.sin(ang) + d * Math.cos(ang),
            w,
            height,
            depth,
            c,
            pick(area.id),
            area.id,
            false,
            ang,
          );
        control(0, 0.67, 0.666, 0.09, 1.02, 0.09, "#58787e");
        control(0, 1.36, 0.666, 0.54, 0.49, 0.103, "#263e50");
        control(0, 1.415, 0.61, 0.45, 0.285, 0.012, "#679eaa");
        for (let i = 0; i < 3; i++)
          control(
            -0.052,
            1.5 - i * 0.066,
            0.601,
            0.29 - 0.056 * i,
            0.014,
            0.01,
            "#c0ede2",
          );
        for (let i = 0; i < 4; i++)
          control(
            -0.165 + 0.11 * i,
            1.2,
            0.602,
            0.063,
            0.05,
            0.027,
            i === 3 ? "#efb75f" : "#acc9c6",
          );
      }
      this._occlusion = null;
      // Walkway between reception and the workshop.
      box(-15.6, -0.28, 15.2, 3.5, 0.1, 6.2, "#e1e8de");
      box(-15.6, 0.25, 10.2, 4.2, 0.16, 3.0, "#d4e1da");
      [-17.6, -13.6].forEach((x) =>
        box(x, 1.2, 11.2, 0.12, 2.2, 0.12, "#6c918a"),
      );
      box(-15.6, 2.35, 11.2, 4.4, 0.22, 0.45, "#4d8078");
      this._zone = null;
    }

    _staffRoute(person, room) {
      const i = person.slot,
        hx = person.homeX,
        hz = person.homeZ;
      if (person.office) {
        // Each desk has a chair and a centre aisle; avoid walking through desks.
        const side = hx < room.x ? -1 : 1;
        const aisleX = room.x + side * 0.64;
        const stationZ = room.z + (i < 2 ? -0.68 : 0.58);
        const standX =
          room.x + side * Math.min(room.w * 0.12, room.w * 0.23 - 1.61);
        if (room.id === "office" && i < 2)
          return [
            [hx, hz],
            [aisleX, hz],
          ];
        return [
          [hx, hz],
          [aisleX, hz],
          [aisleX, stationZ],
          [standX, stationZ],
        ];
      }
      if (["cnc", "welding", "paint", "quality", "packaging"].includes(room.id))
        return [
          [hx, hz],
          [hx + 0.72, 8.46],
          [hx + 0.72, 8.29],
        ];
      if (room.id === "finished")
        return [
          [hx, hz],
          [hx + 0.52, hz + 0.55],
        ];
      const routes = {
        materials: [
          [
            [-22.88, -0.7],
            [-22.88, -1.65],
          ],
          [
            [-21.65, -4.1],
            [-20.22, -4.19],
          ],
          [
            [-22.55, 4.95],
            [-22.55, 3.85],
          ],
          [
            [-17.4, 6.2],
            [-17.4, 7.2],
          ],
        ],
        maintenance: [
          [
            [-5.28, -4.98],
            [-5.28, -5.7],
          ],
          [[-1.8, -5.8]],
          [[1.5, -5.8]],
          [[4.4, -5.9]],
        ],
        energy: [
          [
            [12.6, -6.1],
            [13.3, -6.4],
          ],
          [
            [15.2, -6.1],
            [16.2, -6.4],
          ],
          [
            [18.3, -6.1],
            [19.1, -6.4],
          ],
          [
            [21.1, -6.1],
            [21.6, -6.5],
          ],
        ],
      };
      const route = routes[room.id]?.[i] || [[room.x, room.z + room.d * 0.27]];
      return [[hx, hz], ...route];
    }

    // Use one arc-length table for both directions, foot contacts and task timing.
    _pathInfo(route) {
      if (route.info) return route.info;
      const clean = route.filter(
        (p, i) =>
          !i ||
          Math.hypot(p[0] - route[i - 1][0], p[1] - route[i - 1][1]) > 0.0001,
      );
      const pts = [clean[0]],
        dist = [0],
        len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      const add = (p) => {
        const d = len(pts.at(-1), p);
        if (d > 0.00001) {
          pts.push(p);
          dist.push(dist.at(-1) + d);
        }
      };
      const lerp = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
      for (let i = 1; i < clean.length - 1; i++) {
        const a = clean[i - 1],
          b = clean[i],
          c = clean[i + 1],
          r = Math.min(0.38, len(a, b) * 0.43, len(b, c) * 0.43);
        const u = lerp(b, a, r / len(a, b)),
          v = lerp(b, c, r / len(b, c));
        add(u);
        for (let j = 1; j <= 8; j++) {
          const q = j / 8;
          add(lerp(lerp(u, b, q), lerp(b, v, q), q));
        }
      }
      add(clean.at(-1));
      const length = dist.at(-1);
      const point = (d) => {
        if (d <= 0) return pts[0];
        if (d >= length) return pts.at(-1);
        let i = 1;
        while (dist[i] < d) i++;
        return lerp(
          pts[i - 1],
          pts[i],
          (d - dist[i - 1]) / (dist[i] - dist[i - 1]),
        );
      };
      return (route.info = { length, point });
    }
    _routeLength(route) {
      return this._pathInfo(route).length;
    }
    _travelTime(p, length) {
      const v =
        (p.areaId === "packaging" ||
        p.areaId === "finished" ||
        p.areaId === "materials"
          ? 1.09
          : 1.25) +
        0.038 * (p.index % 6);
      return length / v + (p.office ? 1.65 : 1.09);
    }
    _walk(
      p,
      route,
      elapsed,
      duration,
      reverse,
      startAngle,
      endAngle,
      chair = false,
    ) {
      const { point, length } = this._pathInfo(route),
        ease = (u) => {
          u = clamp(u, 0, 1);
          return u * u * (3 - 2 * u);
        };
      const prep = chair && !reverse ? 0.95 : 0.38,
        finish = chair && reverse ? 0.95 : 0.38;
      const span = Math.max(0.01, duration - prep - finish),
        t = clamp(elapsed - prep, 0, span);
      const ramp = Math.min(0.32, span * 0.38),
        d =
          (length *
            (t < ramp
              ? (t * t) / (2 * ramp)
              : t > span - ramp
                ? span - ramp - (span - t) ** 2 / (2 * ramp)
                : t - ramp / 2)) /
          (span - ramp);
      const sample = (u) => point(reverse ? length - u : u);
      const a = sample(d - 0.31),
        b = sample(d + 0.31),
        [x, z] = sample(d);
      const turn = (from, to, w) =>
        from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * w;
      let yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
      yaw = turn(startAngle, yaw, ease((elapsed - (prep - 0.42)) / 0.55));
      yaw = turn(
        yaw,
        endAngle,
        ease((elapsed - (duration - finish - 0.15)) / 0.53),
      );
      const sit = chair
        ? reverse
          ? ease((elapsed - duration + 0.58) / 0.58)
          : 1 - ease(elapsed / 0.58)
        : 0;
      const stride = length / Math.max(2, Math.round(length / 0.595)),
        steps = d / Math.max(0.01, stride);
      const gait = ease(Math.min(d, length - d) / 0.32);
      return {
        x,
        z,
        yaw,
        sit,
        gait,
        steps,
        stride,
        turning: Math.sin(Math.PI * sit),
        walkDistance: reverse ? length - d : d,
      };
    }
    _staffPose(person, room) {
      if (person.visit) return this._visitPose(person);
      const t = this.staffTime,
        duty = this.allShifts || person.onShift,
        route = person.route || (person.route = this._staffRoute(person, room));
      const len = this._routeLength(route),
        travel = this._travelTime(person, len);
      const active = this.activeAgents.has(person.agentId),
        job = this.staffJobs.find(
          (j) => j.personId === person.id && j.status === "active",
        );
      const i = person.slot;
      const face = person.office
        ? Math.PI
        : ({
            materials: [Math.PI, -Math.PI / 2, Math.PI / 2, -Math.PI / 2],
            finished: [Math.PI / 2, -Math.PI / 2, Math.PI / 2],
            quality: [Math.PI, Math.PI, Math.PI / 2],
            packaging: [Math.PI / 2],
            paint: [Math.PI / 2],
            welding: [Math.PI, Math.PI],
            cnc: [Math.PI, Math.PI],
            maintenance: [Math.PI / 2, Math.PI, Math.PI, Math.PI],
          }[room.id]?.[i] ?? Math.PI);
      const home = person.office
        ? Math.PI
        : ({
            materials: [Math.PI, -Math.PI / 2, Math.PI, Math.PI],
            finished: [Math.PI / 2, -Math.PI / 2, Math.PI / 2],
            packaging: [Math.PI / 2],
            cnc: [1.57, -1.57],
            quality: [1.57, -1.57, 0],
            paint: [1.57],
          }[room.id]?.[i] ?? Math.PI);
      const stationary = (away = false) => {
        const [x, z] = away ? route.at(-1) : route[0];
        return {
          x,
          z,
          yaw: away ? face : home,
          sit: person.office && !away ? 1 : 0,
          gait: 0,
          walkDistance: away ? len : 0,
        };
      };
      const walk = (e, back) =>
        this._walk(
          person,
          route,
          e,
          travel,
          back,
          back ? face : home,
          back ? home : face,
          person.office,
        );
      const stay = 7 + (person.index % 5) * 0.86,
        away = 4.5 + (person.index % 4) * 0.87,
        cycle = stay + away + 2 * travel;
      if (
        person.motionKey &&
        person.motionKey !== "normal" &&
        !job &&
        duty &&
        person.motionKey !== "dispatch"
      )
        person.cycleOffset = -t;
      const partnerHere =
        this._speech &&
        (this._speech.a === person || this._speech.b === person);
      if (
        partnerHere &&
        !job &&
        !person.dispatch &&
        !person.transition &&
        ["home", "work"].includes(person.lastWorkPhase)
      ) {
        person.cycleOffset =
          (person.cycleOffset ?? person.index * 2.17) -
          Math.max(0, t - (person.lastWorkTime ?? t));
      }
      person.lastWorkTime = t;
      const elapsed =
        (((t + (person.cycleOffset ?? person.index * 2.17)) % cycle) + cycle) %
        cycle;
      let pose = stationary(),
        phase = duty ? "home" : "off";
      const machine =
        duty &&
        person.departmentId === "maintenance" &&
        i > 0 &&
        this.incidentEquipment
          ? AREAS.find((a) => a.id === this.incidentEquipment)
          : null;
      if (machine || person.dispatch) {
        if (
          machine &&
          (person.dispatch?.machine !== machine.id ||
            person.dispatch?.returning)
        ) {
          const sx = machine.x + (i - 2) * 0.92,
            sz = machine.z - machine.d / 2 + 0.45;
          const path = [
            [person.x, person.z],
            [person.x, -4.56],
            [sx, -4.56],
            [sx, sz],
          ];
          person.dispatch = {
            machine: machine.id,
            path,
            start: t,
            yaw: person.lastYaw ?? home,
          };
        }
        if (!machine && !person.dispatch.returning) {
          const path = [
            [person.x, person.z],
            [person.x, -4.56],
            [person.homeX, -4.56],
            [person.homeX, person.homeZ],
          ];
          person.dispatch = {
            path,
            start: t,
            yaw: person.lastYaw ?? 0,
            returning: true,
          };
        }
        const dispatch = person.dispatch,
          span = this._routeLength(dispatch.path) / 1.58 + 0.97;
        pose = this._walk(
          person,
          dispatch.path,
          t - dispatch.start,
          span,
          false,
          dispatch.yaw,
          machine ? 0 : home,
        );
        phase = machine
          ? t - dispatch.start < span
            ? "dispatch"
            : "repair"
          : "return";
        if (!machine && t - dispatch.start >= span) {
          person.dispatch = null;
          person.cycleOffset = -t;
          phase = "home";
          pose = stationary();
        }
      } else if (duty && job) {
        if (job.entry == null) {
          job.entry = 0;
          if (
            person.motionKey === "normal" &&
            person.previousPose &&
            job.elapsed < 0.5
          ) {
            const start = person.previousPose.walkDistance || 0;
            let lo = 0,
              hi = travel;
            for (let k = 0; k < 12; k++) {
              const mid = (lo + hi) * 0.5;
              if (walk(mid, false).walkDistance < start) lo = mid;
              else hi = mid;
            }
            job.entry = start < 0.02 ? 0 : len - start < 0.02 ? travel : lo;
          }
        }
        const e = (job.elapsed || 0) + job.entry;
        if (e < travel) {
          pose = walk(e, false);
          phase = "task-out";
        } else if (e < travel + job.duration) {
          pose = stationary(true);
          phase = "task-work";
        } else {
          pose = walk(e - travel - job.duration, true);
          phase = "task-back";
        }
      } else if (duty) {
        if (elapsed < stay) phase = "home";
        else if (elapsed < stay + travel) {
          phase = "out";
          pose = walk(elapsed - stay, false);
        } else if (elapsed < stay + travel + away) {
          phase = "work";
          pose = stationary(true);
        } else {
          phase = "back";
          pose = walk(elapsed - stay - travel - away, true);
        }
      }
      // Rejoin the same aisle from the current location on assignment or cancellation.
      const key = person.dispatch
        ? "dispatch"
        : !duty
          ? "off"
          : job
            ? job.id || "task"
            : "normal";
      if (key !== person.motionKey) {
        if (
          person.motionKey &&
          person.previousPose &&
          key !== "dispatch" &&
          person.motionKey !== "dispatch"
        ) {
          const last = person.previousPose;
          if (
            Math.hypot(pose.x - last.x, pose.z - last.z) > 0.09 ||
            Math.abs((pose.sit || 0) - (last.sit || 0)) > 0.05 ||
            Math.cos(pose.yaw - last.yaw) < 0.8
          )
            person.transition = {
              from: last,
              start: t,
              duration: Math.min(
                3.4,
                0.65 +
                  Math.abs(
                    (last.walkDistance || 0) - (pose.walkDistance || 0),
                  ) /
                    1.45,
              ),
            };
        } else person.transition = null;
        person.motionKey = key;
      }
      if (person.transition) {
        const tr = person.transition,
          u = clamp((t - tr.start) / tr.duration, 0, 1),
          w = u * u * (3 - 2 * u);
        if (u >= 1 || this._reducedMotion) person.transition = null;
        else {
          const prev = tr.from,
            from = prev.walkDistance || 0,
            to = pose.walkDistance || 0;
          const dd = mix(from, to, w),
            info = this._pathInfo(route),
            [x, z] = info.point(dd);
          const pa = info.point(dd - 0.23),
            pb = info.point(dd + 0.23);
          const yaw =
            Math.atan2(pb[0] - pa[0], pb[1] - pa[1]) +
            (to < from ? Math.PI : 0);
          const blend = (a, b, f) =>
            a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * f;
          pose = {
            ...pose,
            x,
            z,
            walkDistance: dd,
            yaw:
              Math.abs(to - from) < 0.1
                ? blend(prev.yaw, pose.yaw, w)
                : blend(
                    blend(prev.yaw, yaw, clamp(u * 4, 0, 1)),
                    pose.yaw,
                    clamp(u * 4 - 3, 0, 1),
                  ),
            sit: mix(
              prev.sit || 0,
              pose.sit || 0,
              pose.sit === 1 ? clamp((u - 0.75) * 4, 0, 1) : w,
            ),
            gait: Math.sin(Math.PI * u),
            stride: 0.56,
            steps: Math.abs(dd - from) / 0.56,
          };
        }
      }
      person.lastWorkPhase = phase;
      person.previousPose = pose;
      person.lastYaw = pose.yaw;
      const walking =
        ["out", "back", "dispatch", "return", "task-out", "task-back"].includes(
          phase,
        ) || !!person.transition;
      const activity =
        phase === "off"
          ? "Chờ vào ca"
          : phase === "dispatch"
            ? "Đến máy cần bảo trì"
            : phase === "repair"
              ? "Đang bảo trì " + machine.name
              : phase === "return"
                ? "Trở về xưởng bảo trì"
                : phase === "out"
                  ? "Đến vị trí làm việc"
                  : phase === "back"
                    ? "Trở về vị trí phụ trách"
                    : phase === "task-out"
                      ? "Đến vị trí: " + job.title
                      : phase === "task-back"
                        ? "Trở về sau nhiệm vụ: " + job.title
                        : phase === "task-work"
                          ? job.title
                          : person.task;
      return {
        ...pose,
        phase,
        walking,
        duty,
        activity,
        active: active || !!job,
      };
    }
    _human(person, pose, selected) {
      const { x, z, yaw, duty, phase } = pose,
        n = person.index,
        dpt = person.departmentId,
        office = person.office;
      const pick = { type: "staff", id: person.id },
        group = person.areaId;
      const sit = pose.sit || 0,
        g = pose.gait || 0,
        steps = pose.steps || 0,
        stride = pose.stride || 0.59;
      const t = this.staffTime,
        clock = t * (0.93 + (n % 7) * 0.024) + n * 2.51;
      const sin = Math.sin,
        cos = Math.cos,
        pi = Math.PI,
        cs = cos(yaw),
        sn = sin(yaw);
      const high =
          this._scale > 43 &&
          (selected || (!this._followStaff && this._scale > 74)),
        mid = high || this._scale > 18;
      const m = high ? 16 : mid ? 7 : 5,
        floor = office ? 0.223 : 0.185;
      const slim = [
        0, 2, 4, 6, 9, 11, 13, 16, 18, 20, 22, 24, 26, 29, 31, 33, 34, 38, 41,
        42, 44, 46, 47, 48, 50, 53, 56, 58, 60, 62,
      ].includes(n);
      const size = (slim ? 0.951 : 1.007) + (((n * 13) % 9) - 4) * 0.009;
      const build = (slim ? 0.923 : 1.02) + (((n * 7) % 11) - 5) * 0.018;
      const hardHat = !office || dpt === "hse",
        suit = ["executive", "finance", "sales", "administration"].includes(
          dpt,
        );
      const dark = ["#20232b", "#312621", "#282729", "#392c26", "#171d22"][
        n % 5
      ];
      const skin = [
        "#e1a47f",
        "#c88761",
        "#efbc99",
        "#cc8e68",
        "#df9f7d",
        "#e9b28c",
        "#bf805f",
      ][(n * 3) % 7];
      const clothes = office
        ? suit
          ? ["#243d58", "#394d66", "#364454"][n % 3]
          : ["#7192b1", "#f2f3ed", person.color, "#769faa", "#c0d4df"][n % 5]
        : {
            production: "#29638b",
            maintenance: "#2c5981",
            inventory: "#177b7a",
            logistics: "#426984",
            quality: "#deebed",
            energy: "#325976",
          }[dpt] || "#487287";
      const pants = office ? (suit ? clothes : "#314358") : "#203b52",
        shoe = office ? "#302b2c" : "#252c33";
      const vest = ["inventory", "logistics", "energy", "hse"].includes(dpt);
      const pace = sin(pi * steps) * g,
        sway = sin(pi * steps + 0.16) * g;
      const breathing = 0.005 * sin(clock * 2.15),
        shift = (1 - g) * (1 - sit) * sin(clock * 0.87) * 0.018;
      const torsoX = shift - 0.031 * sway,
        turn = pose.turning || 0;
      const hipY =
        mix(
          (0.962 - 0.036 * g * (1 - cos(steps * TAU)) * 0.5) * size,
          0.535,
          sit,
        ) -
        0.028 * turn;
      const hipZ = 0.035 * sit + 0.086 * turn;
      const parcel = phase !== "visit" && duty && [7, 22, 23].includes(n),
        keyboard = duty && office && sit > 0.01;
      const panel =
        duty &&
        !office &&
        ["energy", "maintenance", "production"].includes(dpt) &&
        (phase === "work" || phase === "task-work" || phase === "repair") &&
        !pose.walking;
      const tablet =
        phase !== "visit" &&
        duty &&
        !parcel &&
        !panel &&
        !keyboard &&
        (!["maintenance", "production", "energy"].includes(dpt) ||
          phase === "home");
      const reading = tablet && !pose.walking;
      const down = tablet ? Math.max(g, pose.walking ? 0.45 : 0) : 0;
      const flow = clock * (pose.active ? 1.24 : 1),
        tap = Math.max(0, sin(flow * 2.75)) ** 3;
      const lean =
        0.025 +
        0.038 * g +
        0.068 * sit +
        0.23 * turn +
        (panel ? 0.095 + 0.04 * tap : reading ? 0.04 : 0);
      const twist = 0.125 * pace + 0.028 * sin(clock * 1.5);
      const shoulderY = hipY + 0.498 * size + breathing,
        shoulderZ = hipZ + lean;
      const headY = hipY + 0.719 * size + breathing,
        headZ = shoulderZ + 0.022 + 0.046 * turn;
      const convo = this._speech,
        partner =
          convo?.a === person ? convo.b : convo?.b === person ? convo.a : null;
      const speaking = partner && convo.parts[convo.index].who === person;
      const turnTo = partner
        ? Math.atan2(partner.x - x, partner.z - z) - yaw
        : 0;
      const glance =
        partner && !pose.walking
          ? clamp(Math.atan2(sin(turnTo), cos(turnTo)), -0.84, 0.84) *
            Math.min(1, convo.age * 4 + 0.15)
          : sin(clock * 1.11) * 0.085 +
            0.25 * sin(clock * 0.63) * Math.max(0, cos(clock * 0.91)) * (1 - g);
      const pitch =
        partner && !pose.walking
          ? 0.04 + (speaking ? 0.047 : 0.088) * sin(clock * (speaking ? 4 : 3))
          : 0.045 +
            0.115 * sit +
            (reading ? 0.34 : panel ? 0.15 : 0) +
            0.023 * sin(clock * 2.22) +
            0.19 * turn;
      const headTop = floor + headY + (hardHat ? 0.18 : 0.151) * size;
      this._staffPoints.push({
        id: person.id,
        name: person.name,
        x,
        y: headTop,
        z,
        areaId: group,
        color: person.color,
        activity: pose.activity,
        phase,
        walking: pose.walking,
        duty,
      });
      if (this._showExterior()) return;
      const screen = this._project(x, 1, z);
      if (
        screen.x < -1.5 * this._scale ||
        screen.x > this.width + 1.5 * this._scale ||
        screen.y < -2 * this._scale ||
        screen.y > this.height + 2 * this._scale
      )
        return;
      if (
        this._followStaff &&
        !selected &&
        this._scale > 48 &&
        (x - this._camera.x) * this._sinA + (z - this._camera.z) * this._cosA >
          0.33 &&
        Math.abs(screen.x - this.width * 0.5) < this._scale * 0.68
      )
        return;
      // At overview scale a person is under 20 CSS pixels tall.
      if (this._scale < 10 && !selected) {
        const part = (u, h, v, w, l, d, col) =>
          this._box(
            x + cs * u + sn * v,
            floor + h,
            z - sn * u + cs * v,
            w,
            l,
            d,
            col,
            pick,
            group,
            true,
            yaw,
          );
        part(
          torsoX,
          hipY + 0.245,
          hipZ + lean * 0.5,
          0.43,
          0.56,
          0.29,
          vest ? "#e6af41" : clothes,
        );
        part(torsoX, headY, headZ, 0.28, 0.3, 0.28, skin);
        part(
          torsoX,
          headY + 0.12,
          headZ,
          0.31,
          0.13,
          0.32,
          hardHat ? "#f4c350" : dark,
        );
        for (const side of [-1, 1]) {
          part(
            side * 0.105,
            hipY * 0.5,
            hipZ + sit * 0.35 + side * pace * 0.14,
            0.16,
            hipY,
            0.18,
            pants,
          );
          part(
            side * 0.264,
            hipY + 0.25,
            shoulderZ + 0.06 - side * pace * 0.19,
            0.11,
            0.48,
            0.13,
            clothes,
          );
        }
        return;
      }
      const world = ([u, h, v]) => [
        x + cs * u + sn * v,
        floor + h,
        z - sn * u + cs * v,
      ];
      const vector = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
      const add = (a, b, k = 1) => [
        a[0] + k * b[0],
        a[1] + k * b[1],
        a[2] + k * b[2],
      ];
      const lerp = (a, b, w) => [
        mix(a[0], b[0], w),
        mix(a[1], b[1], w),
        mix(a[2], b[2], w),
      ];
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const basis = (origin, y = 0, p = 0, r = 0) => {
        const cy = cos(y),
          sy = sin(y),
          cp = cos(p),
          sp = sin(p),
          cr = cos(r),
          sr = sin(r);
        return (u, h, v) => {
          const dx = u * cr - h * sr,
            dy = u * sr + h * cr,
            dz = dy * sp + v * cp;
          return [
            origin[0] + dx * cy + dz * sy,
            origin[1] + dy * cp - v * sp,
            origin[2] - dx * sy + dz * cy,
          ];
        };
      };
      const flat = (u, h, v) => [u, h, v];
      const head = basis([torsoX, headY, headZ], glance, pitch, -0.044 * sway);
      const torso = basis(
        [torsoX, hipY, hipZ],
        twist,
        Math.atan2(lean, 0.5 * size),
        -0.037 * sway,
      );
      // Elliptic cross sections, with smooth shading around the circumference.
      const surface = (color, rows, frame = flat, sides = m) => {
        const vertices = [],
          faces = [],
          colors = [],
          pal = rgb(color);
        let trig = NOVA_RINGS[sides];
        if (!trig) {
          trig = Array.from({ length: sides }, (_, i) => [
            cos((i * TAU) / sides),
            sin((i * TAU) / sides),
          ]);
          NOVA_RINGS[sides] = trig;
        }
        for (let j = 0; j < rows.length; j++) {
          const [h, w, d, u = 0, v = 0] = rows[j],
            k = j * sides;
          for (let a = 0; a < sides; a++) {
            const [cx, sz] = trig[a];
            vertices.push(world(frame(u + w * cx, h, v + d * sz)));
            if (j) {
              const b = (a + 1) % sides;
              faces.push([k - sides + a, k + a, k + b, k - sides + b]);
            }
          }
        }
        const last = vertices.length - sides;
        faces.push(
          trig.map((_, i) => last + sides - 1 - i),
          trig.map((_, i) => i),
        );
        if (mid) {
          for (let k = 0; k < vertices.length; k++) {
            const j = k % sides;
            const tangent = vector(
              vertices[j === sides - 1 ? k - sides + 1 : k + 1],
              vertices[j === 0 ? k + sides - 1 : k - 1],
            );
            const up = vector(
              vertices[k >= last ? k : k + sides],
              vertices[k < sides ? k : k - sides],
            );
            const normal = unit(cross(up, tangent));
            const diffuse = Math.max(
              0,
              -0.46 * normal[0] + 0.78 * normal[1] + 0.43 * normal[2],
            );
            const fill = Math.max(0, dot(normal, this._normalView));
            const l = 0.62 + 0.17 * normal[1] + 0.38 * diffuse + 0.16 * fill;
            const rim =
              Math.pow(1 - fill, 3) * Math.max(0, normal[1] + 0.32) * 28;
            colors.push([
              Math.min(255, pal[0] * l + rim),
              Math.min(255, pal[1] * l + rim),
              Math.min(255, pal[2] * l + rim + 3),
            ]);
          }
        }
        const mesh = this._mesh(vertices, faces, color, pick, group, true);
        if (mid) mesh.smooth = colors;
      };
      const oval = (
        color,
        center,
        w,
        h,
        d,
        frame = flat,
        sides = high ? 10 : 6,
      ) => {
        const [a, b, c] = center;
        const rows = (
          high ? [-0.99, -0.78, -0.39, 0, 0.39, 0.78, 0.99] : [-0.94, 0, 0.94]
        ).map((u) => {
          const r = Math.sqrt(1 - u * u);
          return [b + h * u, w * r, d * r, a, c];
        });
        surface(color, rows, frame, sides);
      };
      const block = (col, center, w, h, d, frame = flat) => {
        const [a, b, c] = center,
          vs = [];
        for (const dy of [-1, 1])
          for (const [dx, dz] of [
            [1, 1],
            [-1, 1],
            [-1, -1],
            [1, -1],
          ])
            vs.push(
              world(
                frame(a + (dx * w) / 2, b + (dy * h) / 2, c + (dz * d) / 2),
              ),
            );
        this._mesh(
          vs,
          [
            [0, 4, 5, 1],
            [1, 5, 6, 2],
            [2, 6, 7, 3],
            [3, 7, 4, 0],
            [7, 6, 5, 4],
            [0, 1, 2, 3],
          ],
          col,
          pick,
          group,
          true,
        );
      };
      const limb = (a, b, col, profile, sides = m) => {
        const delta = vector(b, a),
          len = Math.hypot(...delta) || 0.00001,
          y = unit(delta);
        const xx = unit(
            cross(y, Math.abs(y[2]) > 0.92 ? [0, 1, 0] : [0, 0, 1]),
          ),
          zz = cross(xx, y);
        const frame = (u, h, v) => [
          a[0] + y[0] * h + xx[0] * u + zz[0] * v,
          a[1] + y[1] * h + xx[1] * u + zz[1] * v,
          a[2] + y[2] * h + xx[2] * u + zz[2] * v,
        ];
        surface(
          col,
          profile.map(([f, w, d = w]) => [f * len, w * build, d * build]),
          frame,
          sides,
        );
      };
      const line = (a, b, c, w) =>
        limb(
          a,
          b,
          c,
          [
            [0, w],
            [1, w],
          ],
          6,
        );
      const joint = (root, end, pole, l1, l2) => {
        const delta = vector(end, root),
          axis = unit(delta),
          L = Math.max(0.0001, Math.hypot(...delta));
        const d = clamp((l1 * l1 - l2 * l2 + L * L) / (2 * L), 0, L);
        const normal = unit(add(pole, axis, -dot(axis, pole)));
        return add(
          add(root, axis, d),
          normal,
          Math.sqrt(Math.max(0, l1 * l1 - d * d)),
        );
      };
      if (mid) {
        for (const [r, dy, col] of [
          [0.332, 0.0, "#e4eae5"],
          [0.254, 0.001, "#d8e1dc"],
          [0.184, 0.002, "#ccd8d3"],
        ]) {
          const shadow = this._cylinder(
            x,
            floor + 0.003 + dy,
            z,
            r,
            0.001,
            col,
            pick,
            group,
            true,
            16,
          );
          shadow.ground = true;
        }
      }
      for (const s of [-1, 1]) {
        // Each planted foot travels backwards in local space at the walking speed.
        const f = ((steps + (s === 1 ? 0 : 1) + 0.5) % 2) / 2;
        const u = clamp((f - 0.5) * 2, 0, 1),
          rise = sin(pi * u);
        const reach =
          (f < 0.5 ? 0.5 - 2 * f : -0.5 + u * u * (3 - 2 * u)) * stride * g;
        const heel = 0.119 * rise * g;
        const hip = [
          torsoX * 0.72 + s * 0.092 * build,
          hipY,
          hipZ + s * 0.035 * pace,
        ];
        const ankle = [
          s * (0.104 * build + 0.022 * (1 - g)),
          0.086 + heel,
          mix(reach + s * 0.04 * (1 - g), 0.418, sit) + turn * 0.095,
        ];
        const knee = joint(
          hip,
          ankle,
          [s * 0.087, 0, 1],
          size * 0.447,
          size * 0.44,
        );
        knee[1] = mix(knee[1], 0.463, sit);
        if (!mid) {
          surface(pants, [
            [ankle[1], 0.075, 0.078, ankle[0], ankle[2]],
            [knee[1], 0.083, 0.086, knee[0], knee[2]],
            [hipY + 0.03, 0.109, 0.118, hip[0], hip[2]],
          ]);
        } else {
          limb(hip, knee, pants, [
            [-0.07, 0.085, 0.099],
            [0.12, 0.104, 0.115],
            [0.54, 0.092, 0.097],
            [0.87, 0.074, 0.079],
            [1.08, 0.072, 0.076],
          ]);
          limb(knee, ankle, pants, [
            [-0.09, 0.071, 0.078],
            [0.24, 0.079, 0.086],
            [0.74, 0.064, 0.065],
            [0.9, 0.071, 0.067],
            [1, 0.065, 0.066],
          ]);
          if (high && !office) {
            limb(knee, ankle, "#879da9", [
              [0.71, 0.069],
              [0.76, 0.069],
            ]);
            block(
              "#344f65",
              add(lerp(hip, knee, 0.48), [s * 0.084, 0, 0]),
              0.036,
              0.132,
              0.135,
            );
          }
        }
        const foot = basis(ankle, s * 0.09, 0.39 * g * rise * (1 - u * 1.5));
        surface(
          shoe,
          [
            [-0.082, 0.062, 0.132, 0, 0.057],
            [-0.042, 0.072, 0.143, 0, 0.061],
            [0.015, 0.066, 0.107, 0, 0.029],
            [0.054, 0.056, 0.064, 0, -0.005],
          ],
          foot,
          mid ? 10 : 5,
        );
        if (high)
          surface(
            "#191f25",
            [
              [-0.085, 0.065, 0.137, 0, 0.059],
              [-0.067, 0.071, 0.144, 0, 0.06],
            ],
            foot,
            12,
          );
      }
      surface(
        pants,
        [
          [-0.079, 0.165 * build, 0.108],
          [0.004, 0.191 * build, 0.132],
          [0.106, 0.163 * build, 0.113],
        ],
        torso,
      );
      const jacket = vest ? (n % 3 === 1 ? "#e69a36" : "#bcd454") : clothes;
      surface(
        jacket,
        [
          [0.045, 0.185 * build, 0.13],
          [0.139, 0.163 * build, 0.113],
          [0.318, 0.189 * build, 0.136],
          [0.45, 0.217 * build, 0.124],
          [0.506, 0.185 * build, 0.097],
          [0.538, 0.084, 0.074],
        ],
        torso,
      );
      if (mid) {
        if (vest || !office) {
          for (const h of vest ? [0.135, 0.211] : [0.196])
            surface(
              "#d8e3e3",
              [
                [h, 0.185 * build, 0.13],
                [h + 0.035, 0.187 * build, 0.131],
              ],
              torso,
            );
          if (vest)
            for (const s of [-1, 1])
              block(
                "#e6eddd",
                [s * 0.112, 0.357, 0.116],
                0.043,
                0.231,
                0.009,
                torso,
              );
        }
        surface(
          "#24313b",
          [
            [0.022, 0.196 * build, 0.137],
            [0.062, 0.194 * build, 0.136],
          ],
          torso,
        );
        block("#a3afb2", [0, 0.045, 0.139], 0.054, 0.032, 0.008, torso);
        if (suit) {
          surface(
            "#f4f6f4",
            [
              [0.271, 0.008, 0.005, 0, 0.136],
              [0.45, 0.069, 0.01, 0, 0.125],
              [0.505, 0.079, 0.026, 0, 0.095],
            ],
            torso,
            8,
          );
          if (!slim)
            surface(
              "#954844",
              [
                [0.276, 0.015, 0.005, 0, 0.143],
                [0.438, 0.019, 0.008, 0, 0.139],
                [0.492, 0.012, 0.008, 0, 0.134],
              ],
              torso,
              7,
            );
        }
        if (high) {
          if (!suit)
            line(
              torso(0, 0.08, 0.127),
              torso(0, 0.49, 0.123),
              "#475a61",
              0.004,
            );
          for (const s of [-1, 1]) {
            line(
              torso(s * 0.078, 0.522, 0.066),
              torso(s * 0.076, 0.456, 0.129),
              suit ? "#5b6e80" : clothes,
              0.019,
            );
            if (!suit)
              line(
                torso(s * 0.076, 0.456, 0.129),
                torso(-0.06, 0.336, 0.144),
                "#254956",
                0.005,
              );
          }
          block("#faf8ee", [-0.066, 0.307, 0.145], 0.086, 0.059, 0.008, torso);
          block("#19897e", [-0.066, 0.327, 0.151], 0.086, 0.012, 0.004, torso);
          block("#527990", [-0.087, 0.302, 0.152], 0.023, 0.024, 0.005, torso);
          for (let k = 0; k < 2; k++)
            block(
              "#819299",
              [-0.049, 0.307 - 0.011 * k, 0.152],
              0.038,
              0.004,
              0.004,
              torso,
            );
        }
      }
      const neck = [torsoX, shoulderY, shoulderZ];
      limb(neck, head(0, -0.047, 0), skin, [
        [0, 0.066],
        [0.6, 0.056],
        [1, 0.059],
      ]);
      // Chin, jaw, cheekbones, brow and forehead.
      surface(
        skin,
        mid
          ? [
              [-0.119, 0.033, 0.047, 0, 0.043],
              [-0.102, 0.064, 0.078, 0, 0.026],
              [-0.071, 0.083, 0.095, 0, 0.011],
              [-0.024, 0.091, 0.104, 0, 0.003],
              [0.016, 0.092, 0.101, 0, 0.001],
              [0.067, 0.089, 0.101, 0, -0.004],
              [0.105, 0.071, 0.079, 0, -0.011],
              [0.128, 0.024, 0.034, 0, -0.016],
            ]
          : [
              [-0.115, 0.049, 0.068, 0, 0.03],
              [-0.015, 0.103, 0.109],
              [0.097, 0.095, 0.103],
            ],
        head,
        high ? 20 : m,
      );
      if (mid) {
        for (const s of [-1, 1])
          oval(skin, [s * 0.09, -0.018, -0.005], 0.015, 0.031, 0.018, head);
        if (high) {
          const blink = Math.pow(Math.max(0, cos(1.76 * clock)), 180);
          for (const s of [-1, 1]) {
            const ex = s * 0.037;
            oval(
              "#f8eee2",
              [ex, -0.006, 0.095],
              0.017,
              0.006 * (1 - blink) + 0.0006,
              0.005,
              head,
              8,
            );
            oval(
              "#302728",
              [ex, -0.006, 0.1005],
              0.0057,
              0.0064 * (1 - blink) + 0.0006,
              0.0027,
              head,
              8,
            );
            line(
              head(s * 0.017, 0.012, 0.103),
              head(s * 0.043, 0.017, 0.094),
              dark,
              0.0041,
            );
            line(
              head(s * 0.043, 0.017, 0.094),
              head(s * 0.061, 0.012, 0.082),
              dark,
              0.003,
            );
            if (n % 6 === 1) {
              const rim = [];
              for (let i = 0; i <= 10; i++) {
                const a = (i * TAU) / 10;
                rim.push(
                  head(
                    ex + 0.026 * cos(a),
                    -0.006 + 0.018 * sin(a),
                    0.112 - 0.007 * s * cos(a),
                  ),
                );
              }
              for (let i = 0; i < 10; i++)
                line(rim[i], rim[i + 1], "#374452", 0.00185);
              line(
                head(s * 0.061, 0, 0.102),
                head(s * 0.098, 0, 0),
                "#374452",
                0.0021,
              );
            }
          }
          if (n % 6 === 1)
            line(
              head(-0.012, 0, 0.119),
              head(0.012, 0, 0.119),
              "#374452",
              0.002,
            );
          surface(
            skin,
            [
              [-0.052, 0.012, 0.009, 0, 0.103],
              [-0.043, 0.014, 0.018, 0, 0.111],
              [-0.023, 0.009, 0.012, 0, 0.104],
              [0.009, 0.006, 0.005, 0, 0.099],
            ],
            head,
            10,
          );
          for (const s of [-1, 1])
            line(
              head(
                0,
                -0.071 - (speaking ? 0.009 * Math.abs(sin(clock * 11)) : 0),
                0.108,
              ),
              head(s * 0.024, -0.068, 0.102),
              "#9e5448",
              0.0034,
            );
          if (n % 5 === 3 && !slim)
            surface(
              "#694e42",
              [
                [-0.122, 0.032, 0.04, 0, 0.048],
                [-0.108, 0.062, 0.079, 0, 0.025],
                [-0.09, 0.073, 0.091, 0, 0.014],
              ],
              head,
              12,
            );
        }
      }
      if (hardHat) {
        const cap = [8, 12, 16, 20, 24].includes(n)
          ? "#f6f7ed"
          : dpt === "maintenance"
            ? "#f18e33"
            : "#ffbb2a";
        surface(
          cap,
          [
            [0.037, 0.115, 0.134, 0, -0.004],
            [0.086, 0.109, 0.126, 0, -0.006],
            [0.137, 0.085, 0.099, 0, -0.009],
            [0.16, 0.042, 0.055, 0, -0.01],
          ],
          head,
          m,
        );
        surface(
          cap,
          [
            [0.035, 0.124, 0.155, 0, 0.013],
            [0.05, 0.125, 0.155, 0, 0.013],
          ],
          head,
          m,
        );
        if (mid)
          surface(
            "#485564",
            [
              [0.022, 0.104, 0.119],
              [0.036, 0.107, 0.12],
            ],
            head,
            m,
          );
        if (high) oval(cap, [0, 0.141, -0.003], 0.024, 0.029, 0.098, head);
      } else {
        surface(
          dark,
          [
            [0.044, 0.098, 0.104, 0, -0.004],
            [0.083, 0.111, 0.117, 0, -0.007],
            [0.128, 0.086, 0.093, 0.009, -0.004],
            [0.146, 0.039, 0.058, 0.012, -0.003],
          ],
          head,
        );
        if (mid) {
          oval(dark, [0, 0.015, -0.066], 0.098, 0.106, 0.063, head);
          oval(dark, [0.03, 0.071, 0.064], 0.073, 0.039, 0.05, head);
          for (const s of [-1, 1])
            oval(dark, [s * 0.086, 0.035, 0.004], 0.016, 0.047, 0.058, head);
          if (slim) {
            if (n % 2)
              oval(dark, [0, 0.012, -0.137], 0.069, 0.069, 0.072, head);
            else oval(dark, [0, -0.066, -0.089], 0.11, 0.144, 0.062, head);
          }
        }
      }
      const lift = 0.014 * sin(clock * 1.2) + 0.012 * g * sin(steps * TAU);
      const prop = basis(
        [
          torsoX - 0.29 * down,
          hipY + 0.237 + lift - 0.32 * down,
          shoulderZ + 0.34 - down * (0.29 + 0.115 * pace),
        ],
        twist * 0.35 - down * 1.46,
        tablet ? -0.59 * (1 - down) : 0,
      );
      if (parcel) {
        block("#b98d59", [0, 0, 0], 0.419, 0.28, 0.296, prop);
        block("#e5c69a", [0, 0, 0], 0.054, 0.284, 0.3, prop);
        if (mid)
          block("#fff5df", [0.107, 0.015, 0.151], 0.112, 0.072, 0.004, prop);
      } else if (tablet) {
        block("#263c4c", [0, 0, 0], 0.255, 0.18, 0.018, prop);
        block("#95c9d3", [0, 0, -0.011], 0.231, 0.159, 0.005, prop);
        if (mid) {
          for (let j = 0; j < 3; j++)
            block(
              "#eefaf8",
              [-0.021, 0.043 - j * 0.033, -0.015],
              0.147 - j * 0.021,
              0.01,
              0.004,
              prop,
            );
          block("#546977", [0.098, 0.058, 0.011], 0.024, 0.016, 0.006, prop);
        }
      }
      for (const s of [-1, 1]) {
        const shoulder = torso(s * 0.205 * build, 0.47, 0);
        const relaxed = add(shoulder, [
          s * 0.062,
          -0.596 + 0.071 * pace * pace,
          0.065 + s * 0.243 * pace,
        ]);
        let target = relaxed;
        if (parcel) target = prop(s * 0.218, -0.04, -0.02);
        else if (keyboard) {
          const k = sin(flow * 12 + s * 1.8);
          target = lerp(
            relaxed,
            [
              s * 0.136 + 0.039 * sin(flow * 2 + s),
              0.786 + 0.009 * k,
              0.535 + 0.026 * cos(flow * 3 + s),
            ],
            sit,
          );
        } else if (tablet)
          target =
            s < 0
              ? prop(-0.127 + 0.11 * down, -0.031 + 0.105 * down, -0.009)
              : lerp(
                  prop(
                    0.09 - 0.056 * tap,
                    0.015 + 0.036 * sin(flow * 1.5),
                    -0.085 + 0.056 * tap,
                  ),
                  relaxed,
                  Math.min(1, down * 2),
                );
        else if (panel)
          target = [
            s * 0.136,
            1.14 + 0.086 * sin(flow * 1.9 + s),
            0.412 + 0.127 * (s > 0 ? tap : 0),
          ];
        if (phase === "visit" && !pose.walking && speaking && s > 0)
          target = [
            0.29 + 0.065 * sin(flow * 3),
            hipY + 0.32 + 0.09 * cos(flow * 3),
            0.425,
          ];
        if (phase === "off" && office) target = [s * 0.176, 0.6, 0.268];
        const elbow = joint(
          shoulder,
          target,
          [s * 0.41, -0.65, -1],
          0.315 * size,
          0.321 * size,
        );
        const wrist = lerp(elbow, target, 0.82);
        if (!mid) {
          limb(shoulder, elbow, clothes, [
            [-0.1, 0.077],
            [1.14, 0.059],
          ]);
          limb(elbow, wrist, clothes, [
            [-0.12, 0.064],
            [1, 0.045],
          ]);
          limb(wrist, target, skin, [
            [-0.15, 0.051],
            [1.55, 0.042],
          ]);
        } else {
          limb(shoulder, elbow, clothes, [
            [-0.17, 0.045],
            [-0.064, 0.079],
            [0.18, 0.084],
            [0.66, 0.068],
            [1.1, 0.061],
          ]);
          limb(elbow, wrist, clothes, [
            [-0.12, 0.061],
            [0.32, 0.064],
            [0.89, 0.048],
            [1.04, 0.05],
          ]);
          limb(elbow, wrist, office ? "#dbe4e8" : "#a9bac4", [
            [0.89, 0.05],
            [1, 0.05],
          ]);
          const handCol = parcel || panel ? "#6c777a" : skin;
          limb(
            wrist,
            target,
            handCol,
            [
              [-0.18, 0.029],
              [0.45, 0.038],
              [1.18, 0.041],
              [1.39, 0.028],
            ],
            8,
          );
          oval(
            handCol,
            add(target, [-s * 0.031, 0.006, 0.012]),
            0.016,
            0.029,
            0.017,
          );
          if (high) {
            for (let k = 0; k < 4; k++) {
              const start = add(target, [s * (k - 1.5) * 0.015, 0, 0]),
                end = add(
                  start,
                  vector(target, wrist),
                  0.68 - 0.074 * Math.abs(k - 1),
                );
              end[1] -= keyboard ? 0.015 : 0.009;
              line(start, end, handCol, 0.009);
            }
          }
        }
      }
    }
    _part(sku, paint, detail = false) {
      const key = sku + (paint || "") + detail,
        cache = (this.partsCache ??= new Map());
      if (cache.has(key)) return cache.get(key);
      const m = Object.create(this);
      m._dynamicMeshes = [];
      m._zone = "nova-inside";
      const tail = [{ type: "part", id: sku, paint }, "production", true];
      const b = (...p) => m._box(...p, ...tail),
        c = (...p) => m._cylinder(...p, ...tail, detail ? 32 : 12);
      const disk = (x, y, z, r, h, col, front = false) => {
        const n = detail ? 24 : 8,
          v = [];
        for (let i = 0; i < n; i++) {
          let a = (-i * 2 * Math.PI) / n,
            u = r * Math.cos(a),
            w = r * Math.sin(a);
          v.push(front ? [x + u, y - w, z] : [x + u, y, z + w]);
        }
        m._mesh(v, [v.map((_, i) => i)], col, ...tail);
      };
      const steel = "#b3c1ca",
        black = "#182e39",
        hole = "#0c1e28",
        white = paint || "#e3e9ed",
        mint = "#10ad9e",
        pair = [-1, 1];
      const front = (x, y, z, r, l, col) => {
        const n = detail ? 24 : 8,
          v = [],
          f = [];
        for (let j of [0, 1])
          for (let i = 0; i < n; i++) {
            let a = (i * Math.PI * 2) / n;
            v.push([x + r * Math.cos(a), y + r * Math.sin(a), z + j * l]);
          }
        for (let i = 0; i < n; i++) {
          let k = (i + 1) % n;
          f.push([i, k, k + n, i + n]);
        }
        f.push(Array.from({ length: n }, (_, i) => n + i));
        m._mesh(v, f, col, ...tail);
      };
      const bore = (y, r, h) => {
        c(0, y + h / 2, 0, r, h, "#465863");
        c(0, y + h + 0.002, 0, r * 0.97, 0.005, hole);
      };
      if (sku === "N-24") {
        b(0, 0.73, 0, 1, 1.46, 0.53, white);
        b(0, 0.73, 0.271, 0.98, 1.42, 0.025, black);
        b(0, 0.73, 0.301, 0.967, 1.4, 0.05, white);
        b(0, 1.26, 0.332, 0.219, 0.062, 0.015, black);
        b(-0.071, 1.26, 0.342, 0.038, 0.032, 0.009, mint);
        front(-0.406, 0.73, 0.328, 0.044, 0.038, steel);
        b(-0.406, 0.73, 0.37, 0.018, 0.055, 0.01, hole);
        for (let s of pair)
          b(0.49, 0.73 + s * 0.51, 0.28, 0.045, 0.15, 0.073, steel);
        for (let i = 0; i < 7; i++)
          b(0.503, 0.22 + i * 0.051, 0, 0.012, 0.021, 0.36, black);
      } else if (sku === "A-12") {
        const frame = paint || black;
        b(0, 0.923, 0, 1.56, 0.092, 0.98, steel);
        for (let s of pair) {
          for (let y of [0.25, 0.83]) {
            b(0, y, s * 0.39, 1.44, 0.078, 0.075, frame);
            b(s * 0.68, y, 0, 0.08, 0.078, 0.78, frame);
          }
          for (let t of pair) {
            let x = s * 0.68,
              z = t * 0.39;
            c(x, 0.041, z, 0.072, 0.082, black);
            c(x, 0.112, z, 0.03, 0.063, steel);
            b(x, 0.505, z, 0.092, 0.743, 0.092, frame);
            b(x, 0.27, z, 0.095, 0.018, 0.095, mint);
            disk(x, 0.971, z, 0.025, 0, hole);
          }
        }
      } else if (sku === "D-08") {
        b(0, 0.465, 0, 1.47, 0.93, 0.61, "#294453");
        b(0, 0.465, 0.318, 1.443, 0.89, 0.046, white);
        b(-0.205, 0.482, 0.36, 0.69, 0.444, 0.043, black);
        b(-0.205, 0.482, 0.385, 0.607, 0.365, 0.011, "#101c25");
        for (let s of pair) {
          front(0.356, 0.48 + s * 0.127, 0.34, 0.106, 0.054, hole);
          front(
            0.356,
            0.48 + s * 0.127,
            0.394,
            0.081,
            0.042,
            s > 0 ? mint : "#ffa933",
          );
          for (let t of pair)
            disk(0.636 * s, 0.466 + t * 0.366, 0.344, 0.023, 0, steel, true);
        }
        for (let i = 0; i < 6; i++)
          b(0.738, 0.443, -0.18 + i * 0.07, 0.011, 0.405, 0.028, hole);
      } else if (sku === "H-06") {
        let col = paint || steel;
        b(0, 0.057, 0, 1.23, 0.114, 1.1, col);
        b(0, 0.644, -0.49, 1.23, 1.08, 0.12, col);
        for (let x of [-0.39, 0, 0.39])
          for (let y of [0.75, 1.0]) {
            disk(x, y, -0.427, 0.077, 0, "#768997", true);
            disk(x, y - 0.009, -0.422, 0.058, 0, "#425661", true);
          }
        for (let s of pair) {
          const v = [];
          for (let x of [s * 0.259 - 0.04, s * 0.259 + 0.04])
            v.push([x, 0.114, -0.43], [x, 0.114, 0.53], [x, 0.947, -0.43]);
          m._mesh(
            v,
            [
              [0, 1, 2],
              [3, 5, 4],
              [1, 4, 5, 2],
              [0, 3, 4, 1],
              [0, 2, 5, 3],
            ],
            col,
            ...tail,
          );
          for (let t of pair) disk(0.47 * s, 0.117, 0.36 * t, 0.069, 0, black);
        }
      } else {
        const robot = sku === "R-16",
          h = robot ? 0.134 : 0.58,
          r = robot ? 0.56 : 0.494;
        b(0, h / 2, 0, 1.46, h, 1.28, paint || (robot ? black : steel));
        for (let s of pair)
          for (let t of pair)
            disk(s * 0.598, h + 0.002, t * 0.515, 0.049, 0, hole);
        c(0, h + 0.067, 0, r, 0.134, robot ? steel : mint);
        if (robot) {
          c(0, h + 0.155, 0, 0.366, 0.05, "#dae2e7");
          for (let i = 0; i < 10; i++) {
            let a = (i * Math.PI) / 5;
            disk(
              0.472 * Math.cos(a),
              h + 0.137,
              0.472 * Math.sin(a),
              0.035,
              0,
              hole,
            );
          }
        } else
          for (let x of [-0.42, 0, 0.42])
            front(x, 0.271, 0.64, 0.101, 0.126, black);
        const y = h + (robot ? 0.182 : 0.136),
          rad = robot ? 0.273 : 0.362;
        disk(0, y, 0, rad, 0, "#637788");
        disk(0, y + 0.003, 0.018, rad * 0.88, 0, "#243944");
        if (detail) {
          const wall = [],
            faces = [],
            n = 48;
          for (let j of [0, 1])
            for (let i = 0; i < n; i++) {
              let a = (i * Math.PI * 2) / n;
              wall.push([
                rad * Math.cos(a),
                y + 0.006 + j * 0.105,
                rad * Math.sin(a),
              ]);
            }
          for (let i = 0; i < n; i++) {
            let k = (i + 1) % n;
            faces.push([i, k, k + n, i + n]);
          }
          // Raised machined rim with a recessed inner wall.
          const outer = robot ? 0.36 : r;
          for (let i = 0; i < n; i++) {
            let a = (i * Math.PI * 2) / n;
            wall.push([outer * Math.cos(a), y + 0.111, outer * Math.sin(a)]);
          }
          for (let i = 0; i < n; i++) {
            let k = (i + 1) % n;
            faces.push([n + i, n + k, 2 * n + k, 2 * n + i]);
          }
          m._mesh(wall, faces, robot ? steel : mint, ...tail);
          c(0, y + 0.055, 0, outer, 0.109, robot ? steel : mint).faces.pop();
        }
      }
      cache.set(key, m._dynamicMeshes);
      return m._dynamicMeshes;
    }
    _process(sku, paint, k, t, detail = false) {
      const m = Object.create(this);
      m._dynamicMeshes = [];
      m._zone = "nova-inside";
      const pick = { type: "route", id: sku, paint, k, t },
        args = [pick, "production", true];
      const b = (...v) => m._box(...v, ...args),
        c = (...v) => m._cylinder(...v, ...args, 12),
        rod = (a, d, w, col) => m._rod(a, d, w, col, ...args);
      const ease = (v) => {
          v = Math.min(1, Math.max(0, v));
          return v * v * (3 - 2 * v);
        },
        q = (a, d) => ease((t - a) / (d - a)),
        pair = [-1, 1];
      const steel = "#a7b7c1",
        dark = "#354958",
        ink = "#132737",
        orange = "#ef9439",
        green = "#0dddae",
        foam = "#f2f6ed",
        kraft = "#c69257";
      const A = sku === "A-12",
        N = sku === "N-24",
        D = sku === "D-08",
        H = sku === "H-06",
        R = sku === "R-16",
        M = R || sku === "CNC";
      const [w, h, d] = {
        "A-12": [1.56, 0.98, 0.98],
        "N-24": [1, 1.46, 0.76],
        "D-08": [1.48, 0.94, 0.88],
        "H-06": [1.23, 1.19, 1.1],
        "R-16": [1.46, 0.43, 1.28],
        CNC: [1.46, 0.84, 1.54],
      }[sku];
      const W = w + 0.14,
        L = d + 0.14,
        B = h + 0.15;
      const lift = k < 6 ? 0 : k === 6 ? 0.105 * q(0, 0.28) : 0.105;
      const add = (p, x, y, z) =>
        m._dynamicMeshes.push({
          ...p,
          pick,
          vertices: p.vertices.map(([a, f, g]) => [a + x, f + y, g + z]),
        });
      const slot = (x, y, z) => c(x, y, z, 0.043, 0.008, ink);
      const raw = () => {
        if (A) {
          for (let j = -2; j <= 2; j++)
            b(0, 0.073, j * 0.165, 1.77, 0.145, 0.128, steel);
        } else if (M) {
          b(0, R ? 0.093 : 0.324, 0, 1.56, R ? 0.186 : 0.648, 1.34, steel);
        } else
          for (let j = 0; j < 3; j++)
            b(0, 0.03 + j * 0.062, 0, 1.66, 0.058, 1.19, steel);
      };
      if (k === 0 || (k === 1 && t < 0.22)) raw();
      else if (k === 1) {
        if (A) {
          for (let j = 0; j < 4; j++)
            b(0, 0.051, -0.54 + j * 0.123, 1.44, 0.1, 0.1, steel);
          for (let i of pair)
            for (let j = 0; j < 4; j++)
              b(i * 0.427, 0.05, 0.05 + j * 0.138, 0.78, 0.1, 0.1, steel);
        } else if (M) {
          const y = R ? 0.134 : 0.58;
          b(0, y / 2, 0, 1.46, y, 1.28, steel);
          let n = 0;
          for (let s of pair)
            for (let r of pair)
              if (t > 0.27 + 0.125 * n++) slot(0.598 * s, y, 0.515 * r);
          if (t > 0.83) c(0, y + 0.004, 0, 0.26 * q(0.83, 1), 0.008, ink);
        } else {
          b(0, 0.049, -0.19, 1.54, 0.098, 0.86, steel);
          for (let s of pair)
            b(s * 0.392, 0.043, 0.452, 0.75, 0.086, 0.33, steel);
          if (H) {
            for (let j = 0; j < 6; j++)
              if (t > 0.25 + j * 0.1)
                slot(
                  ((j % 3) - 1) * 0.42,
                  0.1,
                  -0.42 + Math.floor(j / 3) * 0.32,
                );
          }
          if (D && t > 0.5) {
            b(-0.19, 0.102, -0.19, 0.69, 0.01, 0.4, dark);
            for (let r of pair) slot(0.37, 0.102, -0.19 + r * 0.13);
          }
          if (N)
            for (let j = 0; j < 7; j++)
              if (t > 0.34 + j * 0.07)
                b(0.52, 0.103, -0.43 + j * 0.062, 0.28, 0.01, 0.024, dark);
        }
      } else if (k <= 7) {
        const finish = k > 3 ? 1 : k === 3 ? q(0.08, 0.93) : 0,
          fit = k > 4 ? 1 : k === 4 ? q(0.07, 0.94) : 0;
        const shape = k === 2 ? q(0.02, 0.83) : 1;
        if (k === 2 && shape < 1 && (N || D || H)) {
          const height = H ? 1.08 : h,
            dd = H ? 1.1 : N ? 0.53 : 0.61,
            ww = H ? 1.23 : N ? 1 : 1.47;
          b(0, 0.048, 0, ww, 0.096, dd, steel);
          const a = (shape * Math.PI) / 2,
            cs = Math.cos(a),
            sn = Math.sin(a);
          const panel = b(0, 0, 0, ww, height, 0.09, steel);
          for (const v of panel.vertices) {
            const y = v[1] + height / 2,
              z = v[2];
            v[1] = 0.09 + y * sn + z * cs;
            v[2] = -dd / 2 + 0.05 - y * cs + z * sn;
          }
          if (!H)
            for (let s of pair)
              b(
                s * (ww / 2 - 0.04),
                (height * shape) / 2 + 0.04,
                0,
                0.08,
                height * shape + 0.01,
                dd,
                steel,
              );
          else
            for (let j = 0; j < 6; j++) {
              let y = 0.65 + Math.floor(j / 3) * 0.24;
              b(
                ((j % 3) - 1) * 0.39,
                0.09 + y * sn + 0.05 * cs,
                -0.5 - y * cs + 0.05 * sn,
                0.09,
                0.09,
                0.09,
                dark,
              );
            }
        } else {
          const list = this._part(sku, paint, detail);
          list.forEach((p, i) => {
            let accessory = N
              ? i > 0 && i < 9
              : D
                ? i > 0
                : A
                  ? i === 0 ||
                    [5, 6, 9, 10, 11, 14, 19, 20, 23, 24, 25, 28].includes(i)
                  : M
                    ? i >= 5
                    : false;
            if (accessory && !fit) return;
            let x = 0,
              y = lift,
              z = 0;
            if (accessory) {
              const f = ease(fit * 1.65 - (0.65 * i) / list.length);
              if (((N || D) && i < 12) || (sku === "CNC" && i >= 6 && i <= 8))
                z = 0.57 * (1 - f);
              else y += 0.47 * (1 - f);
            }
            if (k === 2 && A) {
              y += 0.34 * (1 - shape);
              x = (p.vertices[0][0] > 0 ? 1 : -1) * 0.19 * (1 - shape);
            }
            if (k === 2 && M && i > 0 && i > shape * 5) return;
            if (k === 2 && H && i >= 14 && t < 0.94) return;
            if (
              !accessory &&
              finish < 1 &&
              p.vertices.length === 8 &&
              !(N && i >= 9)
            ) {
              const f = finish,
                p2 = {
                  ...p,
                  faces: p.faces.map((face) => ({
                    ...face,
                    color: face.color.map(
                      (v, j) => [158, 177, 188][j] * (1 - f) + v * f,
                    ),
                  })),
                };
              add(p2, x, y, z);
            } else add(p, x, y, z);
          });
        }
      }
      if (M && k >= 2 && k <= 4 && t >= 0 && (k !== 4 || t < 0.075)) {
        const y = R ? 0.134 : 0.58;
        c(0, y + 0.004, 0, 0.261, 0.008, ink);
        if (!R)
          for (let x of [-0.42, 0, 0.42])
            b(x, 0.271, 0.642, 0.114, 0.114, 0.009, ink);
        if (k === 2 && t < 0.97) {
          const dz = 0.38 * (1 - q(0, 0.23) + q(0.78, 0.97));
          c(0, y + 0.12 + dz, 0, 0.17, 0.23, dark);
          c(0, y + 0.33 + dz, 0, 0.25, 0.2, orange);
        }
      }
      if (k === 2 && detail && !M) {
        const reach = q(0.15, 0.6) - q(0.88, 1);
        const pt = [0.24, h * 0.66 + 0.51 * (1 - reach), -0.52 + 0.53 * reach];
        rod([-0.95, 1.72, -0.62], [-0.22, 1.83, -0.46], 0.15, orange);
        rod([-0.22, 1.83, -0.46], pt, 0.094, dark);
        c(...pt, 0.063, 0.11, steel);
      }
      if (k === 1 && t < 0.98) {
        const y = A ? 0.1 : M ? (R ? 0.134 : 0.58) : 0.1;
        const f = Math.min(3, Math.max(0, Math.floor((t - 0.21) / 0.125)));
        let x =
            M && t < 0.71 ? (f < 2 ? -0.598 : 0.598) : M ? 0 : -0.68 + 1.36 * t,
          z =
            M && t < 0.71
              ? f % 2
                ? 0.515
                : -0.515
              : M
                ? 0
                : 0.24 * Math.sin(9 * t);
        const tip =
          y +
          0.68 * (1 - q(0, 0.22) + q(0.87, 0.98)) +
          0.043 * Math.cos(49 * t);
        c(x, tip + 0.15, z, 0.031, 0.3, dark);
        c(x, tip + 0.39, z, 0.105, 0.2, steel);
        b(x, tip + 0.61, z, 0.33, 0.26, 0.32, orange);
        if (t > 0.22 && t < 0.87)
          for (let j = 0; j < 5; j++)
            b(
              x + 0.125 * Math.sin(87 * t + j),
              y + 0.045 + 0.055 * Math.abs(Math.cos(41 * t + j)),
              z + 0.126 * Math.cos(j),
              0.024,
              0.018,
              0.044,
              M ? steel : "#ffbe47",
            );
      }
      if (k === 2 && t > 0.6 && t < 0.94 && !M) {
        for (let j = 0; j < 6; j++)
          b(
            0.25 + 0.12 * Math.sin(j + 69 * t),
            h * 0.66 + 0.12 * Math.cos(j + 39 * t),
            0.11 * j,
            0.022,
            0.03,
            0.022,
            "#ffd36b",
          );
      }
      if (k === 3 && t > 0.05 && t < 0.95) {
        const x = (t - 0.5) * 1.6;
        if (M || H) {
          c(x, h + 0.06, 0, 0.21, 0.084, "#638595");
          c(x, h + 0.18, 0, 0.054, 0.19, dark);
        } else
          for (let s of pair) {
            b(x, h * 0.52, s * (d * 0.5 + 0.22), 0.15, 0.19, 0.18, dark);
            for (let j = 0; j < 12; j++)
              b(
                x + 0.092 * Math.sin(41 * t + j),
                h * (0.13 + 0.068 * j),
                s * (d * 0.5 + 0.06 + 0.044 * Math.cos(j + 28 * t)),
                0.03,
                0.03,
                0.03,
                paint || "#e0edf7",
              );
          }
      }
      if (k === 5) {
        const x = (q(0.05, 0.82) - 0.5) * w;
        if (t < 0.84) {
          for (let s of pair)
            rod([0, 1.63, 0], [x, h + 0.04, (s * d) / 2], 0.012, "#4dece5");
          b(x, h + 0.04, 0, 0.023, 0.02, d, "#42ffee");
        } else b(0, h + 0.116, 0, 0.38, 0.056, 0.1, green);
      }
      if (k >= 6) {
        b(0, 0.024, 0, W, 0.048, L, kraft);
        if (k < 8) {
          b(0, 0.074, 0, W - 0.04, 0.052, L - 0.04, foam);
          const f = k === 6 ? q(0.25, 0.91) : 1;
          for (let s of pair)
            for (let r of pair)
              b(
                s * (w / 2 + 0.028 + 0.145 * (1 - f)),
                0.103 + h * 0.49,
                r * (d / 2 - 0.048),
                0.063,
                h * 0.97,
                0.139,
                foam,
              );
          if (k === 7) {
            const u = q(0, 0.51),
              v = q(0.52, 1);
            for (let s of pair) {
              b((s * W) / 2, (B * u) / 2, 0, 0.032, 0.01 + B * u, L, kraft);
              b(0, (B * u) / 2, (s * L) / 2, W, 0.01 + B * u, 0.032, "#d6a66c");
              if (u > 0.01) {
                const a = (v * Math.PI) / 2;
                const flap = b(0, 0, 0, W, L / 2, 0.029, kraft);
                for (let p of flap.vertices) {
                  const y = p[1] + L / 4,
                    z = p[2];
                  p[1] = B * u + u * (y * Math.cos(a) + z * Math.sin(a));
                  p[2] = s * (L / 2 - y * Math.sin(a) + z * Math.cos(a));
                }
              }
            }
          }
        } else {
          b(0, B / 2, 0, W, B, L, "#d3a16a");
          b(0, B + 0.003, 0, W, 0.007, 0.012, "#775333");
          const f = k === 8 ? q(0, 0.62) : 1;
          if (f)
            b((W * (f - 1)) / 2, B + 0.014, 0, W * f, 0.018, 0.155, "#f3d595");
          if (f < 1) {
            const roll = c(W * (f - 0.5), 0, 0, 0.108, 0.164, orange);
            for (const p of roll.vertices) {
              const y = p[1];
              p[1] = B + 0.125 - p[2];
              p[2] = y;
            }
          }
          if (k === 9 || t > 0.65) {
            const z =
              L / 2 + 0.012 + (k === 8 ? 0.24 * (1 - q(0.65, 0.97)) : 0);
            b(-W * 0.19, B * 0.56, z, 0.46, 0.29, 0.014, foam);
            for (let j = 0; j < 12; j++)
              b(
                -W * 0.19 - 0.17 + j * 0.029,
                B * 0.56,
                z + 0.01,
                j % 3 ? 0.011 : 0.022,
                0.14,
                0.009,
                ink,
              );
            for (let s of pair) {
              b(s * W * 0.36, B + 0.029, 0, 0.036, 0.015, L + 0.02, dark);
              for (let r of pair)
                b(
                  s * W * 0.36,
                  B / 2,
                  r * (L / 2 + 0.01),
                  0.036,
                  B,
                  0.015,
                  dark,
                );
            }
          }
        }
      }
      return m._dynamicMeshes;
    }
    _buildDynamic() {
      this._dynamicMeshes.length = 0;
      this._zone = null;
      const box = (...args) => this._box(...args);
      const cyl = (...args) => this._cylinder(...args);
      const time = this.time;
      this._parkTraffic(time);
      this._drawDock();
      this._zone = "nova-inside";
      this._drawLines();
      this._zone = null;
      this._drawFreight();
      this._zone = "nova-inside";
      // Department agents share the same physical locations as their teams.
      AGENTS.forEach((agent, index) => {
        const pulse = this.activeAgents.has(agent.id) ? 1 : 0;
        const y = agent.y + Math.sin(time * 1.9 + index) * 0.09;
        const radius = 0.29 + pulse * 0.09;
        box(
          agent.x,
          y,
          agent.z,
          radius * 2,
          0.65,
          radius * 2,
          agent.color,
          { type: "agent", id: agent.id },
          "agent",
          true,
        );
        box(
          agent.x,
          y + 0.36,
          agent.z,
          0.25,
          0.13,
          0.25,
          "#e7ffff",
          { type: "agent", id: agent.id },
          "agent",
          true,
        );
      });

      // Every employee has a distinct task, assigned area, path and 3D animation.
      this._staffPoints = [];
      const staffTime = this.staffTime;
      this._staff.forEach((person) => {
        const room = AREAS.find((a) => a.id === person.areaId) || AREAS[0];
        const pose = this._staffPose(person, room),
          { x, z, yaw, walking, duty, phase, activity } = pose;
        person.x = x;
        person.z = z;
        const pick = { type: "staff", id: person.id },
          group = person.areaId,
          selected =
            this.selection?.type === "staff" && this.selection.id === person.id;
        if (person.office && !this._showExterior()) {
          const pull = person.visit ? 1 : 1 - (pose.sit || 0),
            cx = person.homeX + pull * pull * (person.slot % 2 ? 1 : -1) * 0.52,
            cz = person.homeZ + pull * 0.22;
          const chairPick = { type: "area", id: group };
          this._occlusion = [cx, cz, 0.304, 0.32, true];
          const chair = (y, d, w, h, thick, color) =>
            box(cx, y, cz + d, w, h, thick, color, chairPick, group, true);
          chair(0.584, 0, 0.56, 0.117, 0.53, "#405f69");
          chair(0.946, 0.277, 0.545, 0.69, 0.075, "#466973");
          chair(1.344, 0.284, 0.379, 0.136, 0.088, "#273d4c");
          for (const s of [-1, 1]) {
            box(
              cx + 0.303 * s,
              0.75,
              cz,
              0.051,
              0.232,
              0.067,
              "#405567",
              chairPick,
              group,
              true,
            );
            box(
              cx + 0.303 * s,
              0.861,
              cz,
              0.083,
              0.052,
              0.292,
              "#293f49",
              chairPick,
              group,
              true,
            );
            box(
              cx + 0.218 * s,
              0.272,
              cz + 0.148 * s,
              0.093,
              0.086,
              0.098,
              "#263849",
              chairPick,
              group,
              true,
            );
          }
          if (this._scale >= 10) {
            chair(0.971, 0.228, 0.475, 0.52, 0.03, "#527682");
            chair(0.41, 0, 0.068, 0.33, 0.068, "#46606a");
            chair(0.265, 0, 0.525, 0.046, 0.084, "#415961");
            chair(0.265, 0, 0.084, 0.046, 0.475, "#415961");
          }
          this._occlusion = null;
        }
        this._human(person, pose, selected);
      });
      const counts = this._staffPoints.reduce(
        (c, p) => {
          c[p.walking ? "moving" : p.duty ? "working" : "off"]++;
          return c;
        },
        { moving: 0, working: 0, off: 0 },
      );
      const live = document.getElementById("staff-live-count");
      const label =
        counts.moving +
        " di chuyển · " +
        counts.working +
        " làm việc" +
        (counts.off ? " · " + counts.off + " chờ ca" : "");
      if (live && live.textContent !== label) live.textContent = label;
      const cycle = document.querySelector('[data-action="lens-cycle"]');
      if (cycle) {
        const label = this._followStaff ? "Người tiếp theo" : "Cận cảnh";
        if (cycle.textContent.trim() !== label)
          cycle.lastChild.textContent = " " + label;
      }
      const lens = document.getElementById("staff-lens");
      if (lens && lens.value !== (this._followStaff || ""))
        lens.value = this._followStaff || "";
      const taskInfo = document.getElementById("staff-task-live");
      const selected =
        this.selection?.type === "staff"
          ? this._staffPoints.find((p) => p.id === this.selection.id)
          : null;
      if (taskInfo) {
        taskInfo.hidden = !selected;
        const t = selected ? selected.name + " · " + selected.activity : "";
        if (taskInfo.textContent !== t) taskInfo.textContent = t;
      }
      if (this.incidentEquipment) {
        const i = ["cnc", "welding", "paint", "quality", "packaging"].indexOf(
          this.incidentEquipment,
        );
        if (i >= 0)
          for (const l of this._lines())
            box(
              [-13, -9.6, -6.2, 0.6, 7.4][i],
              3.42,
              l.z,
              0.16,
              0.19,
              0.16,
              "#dc4444",
              null,
              "production",
              true,
            );
      }
      this._zone = null;
    }

    _buildLabels() {
      this._labels = [];
      const label = (item, type) => {
        const element = document.createElement("button");
        element.type = "button";
        element.className =
          "nfs-label" +
          (type === "agent"
            ? " nfs-agent-label"
            : type === "staff"
              ? " nfs-staff-label"
              : "");
        element.setAttribute(
          "aria-label",
          (type === "agent"
            ? "Xem "
            : type === "staff"
              ? "Xem nhân viên "
              : "Xem khu vực ") + item.name,
        );
        if (type === "plant")
          element.classList.add(item.id === "nova" ? "park-nova" : "park-site");
        element.title = item.name;
        element.style.setProperty("--nfs-accent", item.color);
        const marker = document.createElement("span");
        marker.className = "nfs-label-marker";
        marker.setAttribute("aria-hidden", "true");
        const text = document.createElement("span");
        text.textContent = type === "area" ? item.label : item.name;
        element.append(marker, text);
        this._on(element, "click", () =>
          this._select({ type: type, id: item.id }),
        );
        this.labels.appendChild(element);
        this._labels.push({
          element: element,
          item: item,
          type: type,
          width: 0,
          height: 0,
        });
      };
      PARK.forEach((item) => label(item, "plant"));
      AREAS.forEach((item) => label(item, "area"));
      AGENTS.forEach((item) => label(item, "agent"));
      this._staff.forEach((item) => label(item, "staff"));
    }

    _bindControls() {
      const canvasTarget = (event) => !event.target.closest("button");
      this._on(this.root, "pointerdown", (event) => {
        this._pairView = null;
        if (!canvasTarget(event) || event.button > 1) return;
        this.root.focus({ preventScroll: true });
        this._pointerMap.set(event.pointerId, {
          x: event.clientX,
          y: event.clientY,
        });
        this._drag = {
          x: event.clientX,
          y: event.clientY,
          startX: event.clientX,
          startY: event.clientY,
          pan: event.shiftKey || event.button === 1,
          moved: false,
        };
        if (this._pointerMap.size === 2) {
          const points = Array.from(this._pointerMap.values());
          this._pinch = {
            distance: Math.hypot(
              points[0].x - points[1].x,
              points[0].y - points[1].y,
            ),
            zoom: this._goal.zoom,
          };
        }
        try {
          this.root.setPointerCapture(event.pointerId);
        } catch (_) {}
        this.root.classList.add("nfs-dragging");
      });
      this._on(this.root, "pointermove", (event) => {
        if (this._pointerMap.has(event.pointerId))
          this._pointerMap.set(event.pointerId, {
            x: event.clientX,
            y: event.clientY,
          });
        if (this._pointerMap.size >= 2 && this._pinch) {
          const points = Array.from(this._pointerMap.values());
          const distance = Math.hypot(
            points[0].x - points[1].x,
            points[0].y - points[1].y,
          );
          this._goal.zoom = clamp(
            (this._pinch.zoom * distance) / Math.max(1, this._pinch.distance),
            0.31,
            60,
          );
          this._drag.moved = true;
          this._cameraMoved = true;
          this._dirty = true;
          this._requestFrame();
          return;
        }
        if (!this._drag) {
          const rect = this.root.getBoundingClientRect();
          const hit = canvasTarget(event)
            ? this._staffHit(
                event.clientX - rect.left,
                event.clientY - rect.top,
              )
            : null;
          const id = hit ? hit.id : null;
          if (id !== this._hoverStaff) {
            this._hoverStaff = id;
            this.canvas.style.cursor = id ? "pointer" : "grab";
            this._dirty = true;
            this._requestFrame();
          }
        }
        if (this._drag && this._pointerMap.has(event.pointerId)) {
          const dx = event.clientX - this._drag.x,
            dy = event.clientY - this._drag.y;
          this._drag.moved =
            this._drag.moved ||
            Math.hypot(
              event.clientX - this._drag.startX,
              event.clientY - this._drag.startY,
            ) > 5;
          if (this._drag.pan) {
            this._goal.panX += dx;
            this._goal.panY += dy;
          } else {
            this._goal.azimuth -= dx * 0.006;
            this._goal.elevation = clamp(
              this._goal.elevation + dy * 0.004,
              0.28,
              1.48,
            );
          }
          this._drag.x = event.clientX;
          this._drag.y = event.clientY;
          this._cameraMoved = true;
          this._dirty = true;
          this._requestFrame();
        }
      });
      const release = (event) => {
        if (!this._pointerMap.has(event.pointerId)) return;
        const drag = this._drag;
        this._pointerMap.delete(event.pointerId);
        if (!this._pointerMap.size) {
          this._drag = null;
          this._pinch = null;
          this.root.classList.remove("nfs-dragging");
          if (
            drag &&
            !drag.moved &&
            event.type !== "pointercancel" &&
            canvasTarget(event)
          ) {
            const rect = this.root.getBoundingClientRect();
            this._pick(event.clientX - rect.left, event.clientY - rect.top);
          }
        }
        try {
          this.root.releasePointerCapture(event.pointerId);
        } catch (_) {}
      };
      this._on(this.root, "pointerup", release);
      this._on(this.root, "pointercancel", release);
      this._on(this.root, "pointerleave", () => {
        if (this._hoverStaff) {
          this._hoverStaff = null;
          this._dirty = true;
          this._requestFrame();
        }
      });
      this._on(
        this.root,
        "wheel",
        (event) => {
          this._pairView = null;
          if (!canvasTarget(event)) return;
          event.preventDefault();
          this._goal.zoom = clamp(
            this._goal.zoom * Math.exp(-event.deltaY * 0.0012),
            0.31,
            60,
          );
          this._cameraMoved = true;
          this._dirty = true;
          this._requestFrame();
        },
        { passive: false },
      );
      this._on(this.root, "keydown", (event) => {
        this._pairView = null;
        if (event.target !== this.root) return;
        const key = event.key;
        if (
          ![
            "ArrowLeft",
            "ArrowRight",
            "ArrowUp",
            "ArrowDown",
            "+",
            "=",
            "-",
            "r",
            "R",
            "Home",
          ].includes(key)
        )
          return;
        event.preventDefault();
        if (key === "ArrowLeft") this._goal.azimuth += 0.14;
        if (key === "ArrowRight") this._goal.azimuth -= 0.14;
        if (key === "ArrowUp")
          this._goal.elevation = clamp(this._goal.elevation + 0.1, 0.28, 1.48);
        if (key === "ArrowDown")
          this._goal.elevation = clamp(this._goal.elevation - 0.1, 0.28, 1.48);
        if (key === "+" || key === "=")
          this._goal.zoom = clamp(this._goal.zoom * 1.12, 0.31, 60);
        if (key === "-")
          this._goal.zoom = clamp(this._goal.zoom / 1.12, 0.31, 60);
        if (key === "r" || key === "R" || key === "Home") this.reset();
        this._cameraMoved = true;
        this._dirty = true;
        this._requestFrame();
      });
    }

    focusPlant(id) {
      const f = PARK.find((p) => p.id === id);
      if (!f) return;
      if (id === "nova") {
        this.setView("iso");
        return;
      }
      this._pairView = null;
      this._followStaff = null;
      this.selection = { id, type: "plant" };
      Object.assign(this._goal, {
        x: f.x,
        z: f.z,
        zoom: f.w > 70 ? 1.01 : 1.35,
        azimuth: 0.34,
        elevation: 0.69,
        panX: 0,
        panY: 0,
      });
      this._dirty = true;
      this._requestFrame();
    }
    _select(selection) {
      if (selection.type === "delivery") {
        this.followDelivery(selection.id);
        return;
      }
      if (selection.type === "lane") {
        this.focusLine(selection.id);
        return;
      }
      if (selection.type === "gate") {
        this.setView(selection.id === "fork" ? "fork" : "gate");
        return;
      }
      if (
        this.view !== "offices" &&
        this._camera.zoom < 0.68 &&
        selection.type !== "plant"
      )
        selection = { type: "plant", id: "nova" };
      if (selection.type === "plant") {
        this.options.onPlant?.(selection.id);
        this.focusPlant(selection.id);
        return;
      }
      this.selection = selection;
      this._followStaff = null;
      this._dirty = true;
      this._requestFrame();
      if (typeof this.options.onSelect === "function")
        this.options.onSelect(Object.assign({}, selection));
    }

    _staffHit(x, y) {
      if (this._showExterior()) return null;
      let nearest = null,
        distance = Math.max(9, this._scale * 0.48);
      this._staffPoints.forEach((person) => {
        const p = this._project(person.x, person.y - 0.2, person.z);
        const d = Math.hypot(
          x - p.x,
          Math.max(0, p.y - y, y - p.y - this._scale * 1.31 * this._cosE),
        );
        if (d < distance) {
          distance = d;
          nearest = person;
        }
      });
      return nearest;
    }

    _pick(x, y) {
      if (this.view !== "offices" && this._camera.zoom < 0.68) {
        for (const f of PARK) {
          const point = this._project(f.x, 2, f.z),
            dx = (x - point.x) / this._scale,
            dy = (y - point.y) / (this._scale * this._sinE);
          if (
            Math.abs(dx * this._cosA + dy * this._sinA) < f.w * 0.5 &&
            Math.abs(-dx * this._sinA + dy * this._cosA) <
              (f.id === "nova" ? 31 : 24)
          ) {
            this._select({ type: "plant", id: f.id });
            return;
          }
        }
      }
      const person = this._staffHit(x, y);
      if (person) {
        this._select({ type: "staff", id: person.id });
        return;
      }
      const inside = (points) => {
        let hit = false;
        for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
          const a = points[i],
            b = points[j];
          if (
            a.y > y !== b.y > y &&
            x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x
          )
            hit = !hit;
        }
        return hit;
      };
      // Depth testing handles visibility. Only hit testing needs a CPU ordering.
      const fixed = this._worldView
        ? this._projectMeshes(this._staticMeshes)
        : this._projectedStatic;
      const hits = this.gl
        ? fixed
            .concat(this._faces)
            .filter((f) => f.pick)
            .sort((a, b) => a.depth - b.depth)
        : this._faces;
      for (let i = hits.length - 1; i >= 0; i--) {
        const face = hits[i];
        if (face.pick && inside(face.points)) {
          this._select(face.pick);
          return;
        }
      }
    }

    _prepareProjection() {
      const cam = this._camera;
      this._sinA = Math.sin(cam.azimuth);
      this._cosA = Math.cos(cam.azimuth);
      this._sinE = Math.sin(cam.elevation);
      this._cosE = Math.cos(cam.elevation);
      this._normalView = [
        this._sinA * this._cosE,
        this._sinE,
        this._cosA * this._cosE,
      ];
      const points = [];
      // A stable fit keeps the whole campus visible at the default zoom.
      [-52.5, 52.5].forEach((x) =>
        [-38.5, 25].forEach((z) =>
          [0, 5.9].forEach((y) => points.push(this._rawProject(x, y, z))),
        ),
      );
      const xs = points.map((p) => p.x),
        ys = points.map((p) => p.y);
      const minX = Math.min(...xs),
        maxX = Math.max(...xs),
        minY = Math.min(...ys),
        maxY = Math.max(...ys);
      const fit = Math.min(
        (this.width - 26) / (maxX - minX),
        (this.height - 42) / (maxY - minY),
      );
      this._scale =
        cam.zoom < 6
          ? fit * cam.zoom
          : mix(
              6 * fit,
              (Math.min(this.height * 0.287, this.width * 0.39) * cam.zoom) /
                29,
              clamp((cam.zoom - 6) / 5, 0, 1),
            );
      if (this.view === "offices") {
        const r = AREAS.find((a) => a.id === this.officeId);
        const close = this.officeAngle === "desk",
          plan = this.officeAngle === "plan";
        const span = close
          ? r.id === "meeting"
            ? 9.4
            : 5.8
          : r.w + (plan ? 1.2 : r.d * 0.24 + 1.2);
        const height = close
          ? r.id === "meeting"
            ? 5
            : 3.9
          : plan
            ? r.d + 1.5
            : r.d * 0.64 + r.w * 0.14 + 3.8;
        this._scale =
          Math.min((this.width - 28) / span, (this.height - 38) / height) *
          cam.zoom;
      }
      this._centerX = this.width * 0.5 + cam.panX;
      this._centerY =
        this.height * 0.49 +
        cam.panY +
        Math.min(this.height * 0.45, 1.14 * this._scale * this._cosE) *
          clamp((cam.zoom - 1) / 5, 0, 1);
      if (this.view === "offices")
        this._centerY =
          this.height * 0.5 + cam.panY + 1.12 * this._scale * this._cosE;
      const focus = this._rawProject(cam.x, 0, cam.z);
      this._originX = focus.x;
      this._originY = focus.y;
    }

    _rawProject(x, y, z) {
      const depth = x * this._sinA + z * this._cosA;
      return {
        x: x * this._cosA - z * this._sinA,
        y: depth * this._sinE - y * this._cosE,
        depth: depth * this._cosE + y * this._sinE,
      };
    }

    _project(x, y, z) {
      const p = this._rawProject(x, y, z);
      return {
        x: this._centerX + (p.x - this._originX) * this._scale,
        y: this._centerY + (p.y - this._originY) * this._scale,
        depth: p.depth,
      };
    }

    _showExterior() {
      return (
        this.view !== "offices" &&
        (this._camera.zoom < 0.68 || this.selection?.type === "plant")
      );
    }
    _projectMeshes(meshes, world = false) {
      const exterior = this._showExterior();
      const result = [];
      const highlighted =
        this.layer === "logistics"
          ? new Set([
              "materials",
              "packaging",
              "finished",
              "inventory",
              "logistics",
            ])
          : this.layer === "energy"
            ? new Set(["energy"])
            : null;
      for (const mesh of meshes) {
        if (
          this.view === "offices" &&
          (mesh.group !== this.officeId || mesh.pick?.type === "staff")
        ) {
          if (mesh.pick?.type !== "staff") continue;
          const r = AREAS.find((a) => a.id === this.officeId),
            pt = mesh.vertices[0];
          if (
            Math.abs(pt[0] - r.x) > r.w / 2 ||
            Math.abs(pt[2] - r.z) > r.d / 2
          )
            continue;
        }
        if (mesh.zone === (exterior ? "nova-inside" : "nova-shell")) continue;
        if (world || this._scale > 10 || mesh.group === "estate") {
          if (!mesh.bounds) {
            let lx = Infinity,
              rx = -Infinity,
              ly = Infinity,
              ry = -Infinity,
              lz = Infinity,
              rz = -Infinity;
            for (const [x, y, z] of mesh.vertices) {
              lx = Math.min(lx, x);
              ly = Math.min(ly, y);
              lz = Math.min(lz, z);
              rx = Math.max(rx, x);
              ry = Math.max(ry, y);
              rz = Math.max(rz, z);
            }
            mesh.bounds = [
              (lx + rx) / 2,
              (ly + ry) / 2,
              (lz + rz) / 2,
              Math.hypot(rx - lx, ry - ly, rz - lz) / 2,
              ry,
            ];
          }
          if (!world) {
            const [mx, my, mz, r, top] = mesh.bounds,
              center = this._project(mx, my, mz),
              pad = r * this._scale + 4;
            if (
              center.x < -pad ||
              center.x > this.width + pad ||
              center.y < -pad ||
              center.y > this.height + pad
            )
              continue;
            if (
              this._followStaff &&
              this._scale > 42 &&
              mesh.pick?.type !== "staff" &&
              (top > 0.4 || mesh.occlusion)
            ) {
              if ((!mesh.pick && top > 3.9) || mesh.group === "agent") continue;
              if (
                mesh.group === "maintenance" &&
                top > 1.7 &&
                this._camera.z > -6.7 &&
                mz < -6.7 &&
                this._cosA < 0 &&
                !mesh.occlusion
              )
                continue;
              const [a, b, rx, rz, desk] = mesh.occlusion || [
                mx,
                mz,
                r * 0.72,
                r * 0.72,
                false,
              ];
              const dx = a - this._camera.x,
                dz = b - this._camera.z,
                front = dx * this._sinA + dz * this._cosA;
              let lo = 0.12,
                hi = 100;
              for (const [v, dir, rad] of [
                [dx, this._sinA, rx + 0.235],
                [dz, this._cosA, rz + 0.235],
              ]) {
                if (Math.abs(dir) < 0.0001) {
                  if (Math.abs(v) > rad) hi = -1;
                  continue;
                }
                const u = (v - rad) / dir,
                  w = (v + rad) / dir;
                lo = Math.max(lo, Math.min(u, w));
                hi = Math.min(hi, Math.max(u, w));
              }
              if (
                hi >= lo &&
                (front > (desk ? 1.62 : mesh.occlusion ? 0.2 : 0.87) ||
                  (!desk && mesh.occlusion && Math.max(rx, rz) > 1)) &&
                (mesh.occlusion || top > 0.4 + (lo * this._sinE) / this._cosE)
              )
                continue;
            }
          }
        }
        const points = world
          ? mesh.vertices
          : mesh.vertices.map((p, i) => {
              const pos = this._project(p[0], p[1], p[2]);
              if (mesh.smooth) pos.shade = mesh.smooth[i];
              return pos;
            });
        for (const face of mesh.faces) {
          const normal = face.normal;
          if (
            !world &&
            normal[0] * this._normalView[0] +
              normal[1] * this._normalView[1] +
              normal[2] * this._normalView[2] <
              -0.005
          )
            continue;
          const polygon = face.indices.map((i) => points[i]);
          if (
            !world &&
            (polygon.every((p) => p.x < -20) ||
              polygon.every((p) => p.x > this.width + 20) ||
              polygon.every((p) => p.y < -20) ||
              polygon.every((p) => p.y > this.height + 20))
          )
            continue;
          let color = face.color;
          if (mesh.smooth && !this.gl) {
            const len = polygon.length;
            color = [0, 1, 2].map(
              (i) => polygon.reduce((sum, pt) => sum + pt.shade[i], 0) / len,
            );
          }
          if (this.layer === "agents" && mesh.group !== "agent")
            color = tint(color, 0.24);
          if (this.layer === "staff" && mesh.pick?.type !== "staff")
            color = tint(color, this._scale > 45 ? 0.06 : 0.26);
          if (
            highlighted &&
            mesh.group &&
            !highlighted.has(mesh.group) &&
            mesh.group !== "agent"
          )
            color = tint(color, 0.43);
          if (
            this.selection &&
            this.selection.type === "area" &&
            mesh.group === this.selection.id
          )
            color = color.map((v, i) => mix(v, [165, 212, 202][i], 0.1));
          result.push({
            points: polygon,
            depth: world
              ? 0
              : polygon.reduce((sum, p) => sum + p.depth, 0) / polygon.length,
            color: color,
            pick: mesh.pick,
            ground: !!mesh.ground,
            level: mesh.ground ? mesh.vertices[2][1] : 0,
          });
        }
      }
      return result;
    }

    _drawWorld() {
      // Orthographic world-to-clip transform, matching _project for hit testing.
      const gl = this.gl,
        sx = (2 * this._scale) / this.width,
        sy = (2 * this._scale) / this.height;
      const a = this._sinA,
        b = this._cosA,
        e = this._sinE,
        c = this._cosE;
      const key = [
        this.layer,
        this._showExterior(),
        this.selection?.type === "area" ? this.selection.id : "",
      ].join("|");
      if (key !== this._worldKey) {
        const faces = this._projectMeshes(this._staticMeshes, true);
        this._worldCount = this._upload(
          this._worldBuffer,
          faces,
          gl.STATIC_DRAW,
          true,
        );
        if (this._indexBuffer) {
          this._indices = new Uint32Array(this._worldCount);
          let cursor = 0;
          this._ranges = [];
          for (const mesh of this._staticMeshes) {
            if (
              mesh.zone ===
              (this._showExterior() ? "nova-inside" : "nova-shell")
            )
              continue;
            this._ranges.push({ mesh, offset: cursor });
            for (const f of mesh.faces) cursor += 3 * (f.indices.length - 2);
          }
        }
        this._worldKey = key;
      }
      gl.uniformMatrix4fv(
        this._matrixLocation,
        false,
        new Float32Array([
          b * sx,
          -a * e * sy,
          (-a * c) / 240,
          0,
          0,
          c * sy,
          -e / 240,
          0,
          -a * sx,
          -b * e * sy,
          (-b * c) / 240,
          0,
          (2 * this._centerX) / this.width - 1 - this._originX * sx,
          1 - (2 * this._centerY) / this.height + this._originY * sy,
          0,
          1,
        ]),
      );
      if (!this._indexBuffer) {
        gl.enable(gl.CULL_FACE);
        this._drawBuffer(this._worldBuffer, this._worldCount);
        gl.disable(gl.CULL_FACE);
        return;
      }
      // Reuse positions and colors. Only stream indices of visible triangles.
      const idx = this._indices,
        eye = this._normalView;
      let used = 0;
      for (let i = 0; i < this._ranges.length; i++) {
        const range = this._ranges[i],
          mesh = range.mesh,
          r = mesh.bounds;
        const pad = r[3] * this._scale + 4;
        const x =
          this._centerX + (r[0] * b - r[2] * a - this._originX) * this._scale;
        if (x < -pad || x > this.width + pad) continue;
        const y =
          this._centerY +
          ((r[0] * a + r[2] * b) * e - r[1] * c - this._originY) * this._scale;
        if (y < -pad || y > this.height + pad) continue;
        let from = range.offset;
        for (let j = 0; j < mesh.faces.length; j++) {
          const face = mesh.faces[j],
            n = face.normal,
            end = from + 3 * (face.indices.length - 2);
          if (n[0] * eye[0] + n[1] * eye[1] + n[2] * eye[2] >= -0.005) {
            for (let k = from; k < end; k++) idx[used++] = k;
          }
          from = end;
        }
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this._indexBuffer);
      gl.bufferData(
        gl.ELEMENT_ARRAY_BUFFER,
        idx.subarray(0, used),
        gl.STREAM_DRAW,
      );
      this._drawBuffer(this._worldBuffer, used, true);
    }

    _renderGeometry(moving = false) {
      this._worldView =
        this.view !== "offices" && !!this.gl && moving && this._scale < 36;
      const cameraKey = [
        this.view,
        this.officeId,
        this.officeAngle,
        this.width,
        this.height,
        this.layer,
        this.selection ? this.selection.type + this.selection.id : "",
        ...Object.values(this._camera),
      ].join("|");
      const changed = cameraKey !== this._cachedCameraKey;
      if (changed && !this._worldView) {
        this._projectedStatic = this._projectMeshes(this._staticMeshes);
        this._cachedCameraKey = cameraKey;
      }
      this._faces = this._projectMeshes(this._dynamicMeshes);
      if (this.gl) {
        const gl = this.gl;
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.useProgram(this._glProgram);
        gl.enableVertexAttribArray(this._glPosition);
        gl.enableVertexAttribArray(this._glColor);
        if (this._worldView) this._drawWorld();
        gl.uniformMatrix4fv(this._matrixLocation, false, this._identity);
        if (!this._worldView && changed)
          this._fixedCount = this._upload(
            this._fixedBuffer,
            this._projectedStatic,
            gl.STATIC_DRAW,
          );
        if (!this._worldView)
          this._drawBuffer(this._fixedBuffer, this._fixedCount);
        const count = this._upload(
          this._glBuffer,
          this._faces,
          gl.DYNAMIC_DRAW,
        );
        this._drawBuffer(this._glBuffer, count);
      } else if (this.context) {
        this._faces = this._projectedStatic
          .concat(this._faces)
          .sort((a, b) =>
            a.ground === b.ground
              ? a.level - b.level || a.depth - b.depth
              : a.ground
                ? -1
                : 1,
          );

        const ctx = this.context;
        ctx.clearRect(0, 0, this.width, this.height);
        ctx.lineWidth = 0.68;
        for (const face of this._faces) {
          ctx.beginPath();
          face.points.forEach((p, i) =>
            i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y),
          );
          ctx.closePath();
          ctx.fillStyle = colorString(face.color);
          ctx.fill();
          ctx.strokeStyle = colorString(face.color);
          ctx.stroke();
        }
      }
    }

    _drawBuffer(buffer, count, indexed = false) {
      const gl = this.gl;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.vertexAttribPointer(this._glPosition, 3, gl.FLOAT, false, 24, 0);
      gl.vertexAttribPointer(this._glColor, 3, gl.FLOAT, false, 24, 12);
      if (indexed) gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
      else gl.drawArrays(gl.TRIANGLES, 0, count);
    }
    _upload(buffer, faces, usage, world = false) {
      const gl = this.gl;
      let required = 0;
      for (const face of faces) required += (face.points.length - 2) * 3 * 6;
      if (!this._glVertices || this._glVertices.length < required)
        this._glVertices = new Float32Array(Math.ceil(required * 1.2));
      let cursor = 0;
      for (const face of faces) {
        for (let i = 1; i < face.points.length - 1; i++) {
          for (const point of [
            face.points[0],
            face.points[i],
            face.points[i + 1],
          ]) {
            this._glVertices[cursor++] = world
              ? point[0]
              : (point.x / this.width) * 2 - 1;
            this._glVertices[cursor++] = world
              ? point[1]
              : 1 - (point.y / this.height) * 2;
            this._glVertices[cursor++] = world ? point[2] : -point.depth / 240;
            this._glVertices[cursor++] = (point.shade || face.color)[0] / 255;
            this._glVertices[cursor++] = (point.shade || face.color)[1] / 255;
            this._glVertices[cursor++] = (point.shade || face.color)[2] / 255;
          }
        }
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        this._glVertices.subarray(0, cursor),
        usage,
      );
      return cursor / 6;
    }

    _renderEffects() {
      const ctx = this.effectContext;
      if (!ctx) return;
      ctx.clearRect(0, 0, this.width, this.height);
      if (this._showExterior() || this.view === "offices") return;
      if (this._labelLeaders) {
        ctx.strokeStyle = "#7f9f944a";
        ctx.lineWidth = 0.8;
        this._labelLeaders.forEach((line) => {
          ctx.beginPath();
          ctx.moveTo(line.x1, line.y1);
          ctx.lineTo(line.x2, line.y2);
          ctx.stroke();
        });
      }
      const line = (start, end, color, width, dash) => {
        const a = this._project(...start),
          b = this._project(...end);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.setLineDash(dash || []);
        ctx.stroke();
        ctx.setLineDash([]);
        return [a, b];
      };
      if (
        this.layer === "staff" ||
        this.selection?.type === "staff" ||
        this._hoverStaff
      ) {
        this._staffPoints.forEach((person) => {
          const selected =
            this.selection?.type === "staff" && this.selection.id === person.id;
          const hovered = this._hoverStaff === person.id;
          if (
            this._scale > 45 ||
            (this.layer !== "staff" && !selected && !hovered)
          )
            return;
          const p = this._project(person.x, person.y + 0.16, person.z);
          ctx.beginPath();
          ctx.arc(p.x, p.y, selected || hovered ? 6 : 3.2, 0, TAU);
          ctx.fillStyle = selected
            ? "#d99d3f"
            : hovered
              ? "#173f48"
              : person.color;
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = selected || hovered ? 2 : 1;
          ctx.stroke();
          if (selected && this._scale < 45) {
            const base = this._project(person.x, 0.2, person.z);
            ctx.beginPath();
            ctx.ellipse(
              base.x,
              base.y,
              Math.max(8, this._scale * 0.68),
              Math.max(3, this._scale * 0.29),
              0,
              0,
              TAU,
            );
            ctx.strokeStyle = "#d99d3f";
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        });
      }
      if (this.layer === "agents" || this.activeAgents.size > 1) {
        const central = AGENTS[0];
        AGENTS.slice(1).forEach((agent, index) => {
          const active = this.activeAgents.has(agent.id);
          const endpoints = line(
            [central.x, central.y, central.z],
            [agent.x, agent.y, agent.z],
            active ? "#369e8a9e" : "#6b9e9355",
            active ? 1.5 : 1,
            [3, 4],
          );
          if (active && this.running) {
            const phase = (this.time * 0.4 + index * 0.12) % 1;
            const x = mix(endpoints[0].x, endpoints[1].x, phase),
              y = mix(endpoints[0].y, endpoints[1].y, phase);
            ctx.beginPath();
            ctx.arc(x, y, 2.4, 0, TAU);
            ctx.fillStyle = "#329c85";
            ctx.fill();
          }
        });
      }
      if (this.view === "delivery") {
        const l = this.lanes[this.tracking || 0],
          v = l.out;
        ctx.save();
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const p = this._project(v.pose.x + 2, 4.55, l.bay);
        const label =
          "XE 0" +
          (l.i + 1) +
          "  ·  " +
          l.sku +
          "  ·  " +
          v.cargo.length +
          "/8";
        ctx.fillStyle = l.color;
        ctx.fillRect(p.x - 78, p.y - 12, 156, 24);
        ctx.fillStyle = "#fff";
        ctx.fillText(label, p.x, p.y);
        if (v.d > 54) {
          const c = this._project(128.3, 6.65, l.bay);
          c.y = Math.max(15, Math.min(c.y, p.y - 32));
          ctx.fillStyle = "#173849";
          ctx.fillRect(c.x - 100, c.y - 12, 200, 24);
          ctx.fillStyle = "#fff";
          ctx.fillText(l.destination, c.x, c.y);
        }
        ctx.restore();
      }
      if (["fork", "gate"].includes(this.view)) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "bold 12px Arial";
        for (const l of this.lanes) {
          const p = this._project(34, 1.7, l.bay);
          ctx.fillStyle = l.color;
          ctx.fillRect(p.x - 38, p.y - 10, 76, 20);
          ctx.fillStyle = "#fff";
          ctx.fillText("0" + (l.i + 1) + " · " + l.sku, p.x, p.y);
        }
        ctx.restore();
      } else if (
        this.view === "lines" ||
        this.view === "warehouse" ||
        this.layer === "logistics"
      ) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "bold 11px Arial";
        for (const l of this._lines()) {
          if (this.layer === "logistics")
            line([14.2, 0.35, l.z], [28.1, 0.35, l.z], l.color, 1.6, [5, 4]);
          for (const x of this.view === "warehouse"
            ? [12.45, 26.25]
            : [-16.5, 26.25]) {
            const p = this._project(x, x > 20 ? 1.58 : 1.56, l.z);
            const label =
              x > 20
                ? l.sku + " · " + (l.received - l.dispatched) + "/9"
                : (this.view === "warehouse" ? "Xe 0" : "0") +
                  (l.i + 1) +
                  " · " +
                  l.sku;
            const w = ctx.measureText(label).width + 12;
            const px = Math.min(
              this.width - w / 2 - 2,
              Math.max(w / 2 + 2, p.x),
            );
            if (
              p.x < -15 ||
              p.x > this.width + 15 ||
              p.y < 9 ||
              p.y > this.height - 9
            )
              continue;
            ctx.fillStyle = l.color;
            ctx.fillRect(px - w / 2, p.y - 9, w, 18);
            ctx.fillStyle = "#fff";
            ctx.fillText(label, px, p.y + 0.5);
          }
        }
        ctx.restore();
      }
      if (this.layer === "energy") {
        [-13, -6.5, -0.5, 5.4, 11.35].forEach((x, index) => {
          line([16.2, 3.1, -8.7], [x, 3.6, 1.0], "#c1a4558a", 1.4, [4, 4]);
          const p = this._project(x, 3.8, 1);
          ctx.beginPath();
          ctx.arc(p.x, p.y, 3, 0, TAU);
          ctx.fillStyle = "#c3a451";
          ctx.fill();
        });
      }
      AGENTS.forEach((agent, index) => {
        const selected =
          this.selection &&
          this.selection.type === "agent" &&
          this.selection.id === agent.id;
        const active = this.activeAgents.has(agent.id) || selected;
        if (!active && this.layer !== "agents") return;
        const p = this._project(agent.x, agent.y + 0.02, agent.z);
        const r =
          Math.max(6, this._scale * 0.57) +
          (active ? Math.sin(this.time * 2.4 + index) * 1.3 : 0);
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + this._scale * 0.32, r, r * 0.37, 0, 0, TAU);
        ctx.strokeStyle = agent.color + "8f";
        ctx.lineWidth = active ? 1.7 : 1;
        ctx.stroke();
      });
      if (this.incidentEquipment) {
        const area = AREAS.find((a) => a.id === this.incidentEquipment);
        if (area) {
          const p = this._project(area.x, 3.9, area.z);
          ctx.beginPath();
          ctx.arc(p.x, p.y, 7 + Math.sin(this.time * 3) * 1, 0, TAU);
          ctx.fillStyle = "#df7d6c2b";
          ctx.fill();
          ctx.strokeStyle = "#d76e62";
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
    }

    speak(e, focus = false) {
      if (this.mutedSpeech && !focus) return;
      if (!e.arrived && e.kind === "start") {
        if (this._rendezvous(e)) return;
        if (this._visitPair || this._meeting || this._meetingQueue) {
          (this._jobTalks ??= []).push(e);
          return;
        }
      }
      const a = this._staff.find((p) => p.id === e.from),
        b = this._staff.find((p) => p.id === e.to);
      if (!a || !b || a === b) return;
      const parts = [];
      for (const [who, txt] of [
        [a, e.msg],
        [b, e.reply],
      ]) {
        let text = String(txt || "").trim();
        while (text) {
          let n = text.length;
          if (n > 66) {
            n = text.lastIndexOf(" ", 66);
            if (n < 30) n = 66;
          }
          parts.push({ who, text: text.slice(0, n) });
          text = text.slice(n).trim();
        }
      }
      if (!parts.length) return;
      const item = { a, b, parts, focus, ambient: !!e.ambient };
      if (!focus && this._speech && !this._speech.ambient) {
        this._pendingSpeech = (this._pendingSpeech || []).slice(-3);
        this._pendingSpeech.push(item);
        return;
      }
      this._beginSpeech(item);
    }
    _beginSpeech(item) {
      this._speech = { ...item, index: 0, age: 0 };
      if (item.focus) {
        this._followStaff = null;
        this.selection = null;
        this.options.onPlant?.("nova");
        this.view = "iso";
        this._pairView = [item.a, item.b];
        this._pairAngle = Math.atan2(item.a.z - item.b.z, item.b.x - item.a.x);
        this._goal.panX = this._goal.panY = 0;
        const picker = document.getElementById("staff-lens");
        if (picker) picker.value = "";
      }
      this._dirty = true;
      this._requestFrame();
    }
    _framePair() {
      const [a, b] = this._pairView,
        dx = b.x - a.x,
        dz = b.z - a.z,
        d = Math.hypot(dx, dz);
      this._goal.x = (a.x + b.x) / 2;
      this._goal.z = (a.z + b.z) / 2;
      const angle = this._pairAngle;
      if (d > 0.55)
        this._goal.azimuth =
          this._camera.azimuth +
          Math.atan2(
            Math.sin(angle - this._camera.azimuth),
            Math.cos(angle - this._camera.azimuth),
          );
      this._goal.elevation = d > 12 ? 0.71 : 0.42;
      const scale = Math.min(
        this.height * 0.195,
        (this.width * 0.58) / Math.max(1, d),
      );
      this._goal.zoom =
        (scale * 29) / Math.min(this.height * 0.287, this.width * 0.39);
      if (this._goal.zoom < 11) {
        const fit = Math.min(
          (this.width - 26) /
            (105 * Math.abs(Math.cos(angle)) +
              63.5 * Math.abs(Math.sin(angle))),
          (this.height - 42) /
            ((105 * Math.abs(Math.sin(angle)) +
              63.5 * Math.abs(Math.cos(angle))) *
              Math.sin(this._goal.elevation) +
              5.9 * Math.cos(this._goal.elevation)),
        );
        this._goal.zoom = clamp(scale / fit, 0.78, 6);
      }
    }
    _advanceSpeech(dt) {
      if (this._pairView) this._framePair();
      let s = this._speech;
      if (s) {
        if (this.running || s.focus) s.age += dt;
        if (
          s.age >
          Math.max(3.5, s.parts[s.index].text.length * 0.066) +
            (s.index === 0 && s.focus ? 0.85 : 0)
        ) {
          s.age = 0;
          s.index++;
          if (s.index === s.parts.length) {
            if (s.focus) this._pairView = null;
            this._speech = null;
            this._quiet = 4.5;
            const next = this._pendingSpeech?.shift();
            if (next) this._beginSpeech(next);
          }
        }
        return;
      }
      if (
        ["gate", "fork", "lines", "warehouse", "delivery", "offices"].includes(
          this.view,
        ) ||
        this._camera.zoom < 0.68 ||
        this.selection?.type === "plant" ||
        this._visitPair ||
        this._meeting ||
        this._meetingQueue ||
        this._reducedMotion ||
        !this.running ||
        this.mutedSpeech ||
        !this.options.onConversation
      )
        return;
      this._quiet = (this._quiet ?? 0.6) - dt;
      if (this._quiet > 0) return;
      this._quiet = 1;
      const visible = this._staffPoints.filter((p) => {
        const q = this._project(p.x, p.y, p.z);
        return (
          p.duty &&
          !p.walking &&
          !this.staffJobs?.some(
            (j) =>
              j.status === "active" &&
              j.personId === p.id &&
              this._discussed?.has(j.id),
          ) &&
          q.x > 20 &&
          q.x < this.width - 20 &&
          q.y > 78 &&
          q.y < this.height - 56
        );
      });
      const pairs = [];
      for (const a of visible) {
        for (const b of visible) {
          if (a.id >= b.id || a.areaId !== b.areaId) continue;
          const d = Math.hypot(a.x - b.x, a.z - b.z);
          if (d > 0.6 && d < 7.8 && a.z * b.z >= 0) pairs.push([a, b]);
        }
      }
      if (!pairs.length) return;
      pairs.sort(
        (a, b) =>
          Number(
            b.some((x) =>
              this.staffJobs?.some(
                (j) => j.personId === x.id && j.status === "active",
              ),
            ),
          ) -
          Number(
            a.some((x) =>
              this.staffJobs?.some(
                (j) => j.personId === x.id && j.status === "active",
              ),
            ),
          ),
      );
      const [a, b] =
        pairs[
          this.staffJobs?.some((j) => j.status === "active")
            ? 0
            : (this._talkIndex || 0) % pairs.length
        ];
      this._talkIndex = (this._talkIndex || 0) + 5;
      for (const job of this.staffJobs || [])
        if (job.status === "active" && [a.id, b.id].includes(job.personId))
          (this._discussed ??= new Set()).add(job.id);
      if (!this._rendezvous({ from: a.id, to: b.id, ambient: true }))
        this.options.onConversation(a.id, b.id);
    }
    _placeSpeech(occupied) {
      const s = this._speech;
      if (!s || this.mutedSpeech) {
        if (this._voice) this._voice.hidden = true;
        return;
      }
      const { who, text } = s.parts[s.index];
      const point = this._staffPoints.find((p) => p.id === who.id);
      if (!point) return;
      if (!this._voice) {
        const node = document.createElement("div");
        node.className = "nova-voice";
        node.setAttribute("role", "status");
        node.setAttribute("aria-live", "polite");
        node.innerHTML =
          '<div class="nv-stem"></div><div class="nv-dot"></div><div class="nv-body"><b></b><span></span></div>';
        this.labels.append(node);
        this._voice = node;
      }
      const node = this._voice,
        p = this._project(point.x, point.y + 0.025, point.z);
      node.hidden =
        p.x < 0 || p.x > this.width || p.y < 4 || p.y > this.height - 25;
      if (node.hidden) return;
      const [line, dot, body] = node.children;
      if (
        body.lastElementChild.textContent !== text ||
        body.firstElementChild.textContent !== who.name
      ) {
        body.firstElementChild.textContent = who.name;
        body.lastElementChild.textContent = text;
        node.classList.toggle("nv-reply", who === s.b);
      }
      const w = body.offsetWidth,
        h = body.offsetHeight;
      const x = clamp(p.x - w * 0.5, 7, this.width - w - 7);
      let y = p.y - h - 23;
      if (y < 57 && p.y + h + 55 < this.height) y = p.y + 25;
      y = clamp(y, 55, Math.max(55, this.height - h - 52));
      if (y < p.y && p.y < y + h) y = Math.max(5, p.y - h - 12);
      const ox = clamp(p.x - x, 15, w - 15),
        oy = y > p.y ? 1 : h - 1;
      node.style.transform = "translate(" + x + "px," + y + "px)";
      dot.style.transform =
        "translate(" + (p.x - x) + "px," + (p.y - y) + "px)";
      line.style.width = Math.hypot(p.x - x - ox, p.y - y - oy) + "px";
      line.style.transform =
        "translate(" +
        ox +
        "px," +
        oy +
        "px) rotate(" +
        Math.atan2(p.y - y - oy, p.x - x - ox) +
        "rad)";
      occupied.push({ x: x - 4, y: y - 4, w: w + 8, h: h + 8 });
    }
    _placeLabels() {
      const occupied = [],
        leaders = [],
        park = this._camera.zoom < 0.68;
      if (
        park ||
        this.selection?.type === "plant" ||
        ["gate", "fork", "lines", "warehouse", "delivery"].includes(this.view)
      ) {
        if (this._voice) this._voice.hidden = true;
      } else this._placeSpeech(occupied);
      let staffLabels = 0;
      const score = (label) => {
        if (label.type === "plant") return label.item.id === "nova" ? 24 : 18;
        if (
          this.selection?.type === label.type &&
          this.selection.id === label.item.id
        )
          return 20;
        if (label.type === "staff" && this._hoverStaff === label.item.id)
          return 19;
        if (label.type === "agent" && this.activeAgents.has(label.item.id))
          return 15;
        return label.type === "area" ? 8 : label.type === "agent" ? 5 : 3;
      };
      const items = this._labels.slice().sort((a, b) => score(b) - score(a));
      const overlaps = (rect) =>
        occupied.some(
          (r) =>
            rect.x < r.x + r.w + 3 &&
            rect.x + rect.w + 3 > r.x &&
            rect.y < r.y + r.h + 3 &&
            rect.y + rect.h + 3 > r.y,
        );
      items.forEach((label) => {
        const item = label.item,
          element = label.element;
        const selected =
          this.selection?.type === label.type && this.selection.id === item.id;
        const hovered = label.type === "staff" && this._hoverStaff === item.id;
        const active = label.type === "agent" && this.activeAgents.has(item.id);
        let show =
          label.type === "area" ||
          (this.layer === "agents" && label.type === "agent") ||
          selected ||
          active ||
          hovered;
        if (label.type === "area" && this.layer === "agents" && !selected)
          show = false;
        if (
          label.type === "staff" &&
          this.layer === "staff" &&
          this._camera.zoom > 1.8 &&
          staffLabels < 8
        )
          show = true;
        if (this._scale > 50 && this._followStaff) show = selected;
        if (item.id === "meeting" && this._camera.zoom > 3) show = false;
        if (
          this._meeting &&
          this._camera.zoom > 3 &&
          label.type === "staff" &&
          this._meeting.people.includes(item)
        )
          show = false;
        if (
          this._speech &&
          label.type === "staff" &&
          this._speech.parts[this._speech.index].who === item
        )
          show = false;
        if (park || this.selection?.type === "plant")
          show = label.type === "plant";
        if (
          ["gate", "fork", "lines", "warehouse", "delivery"].includes(
            this.view,
          ) &&
          !this._followStaff &&
          !this.selection
        )
          show = false;
        if (this.view === "offices") show = false;
        if (!show) {
          element.style.display = "none";
          return;
        }
        let x, y, z;
        if (label.type === "plant") {
          x = item.x;
          z = item.z + (item.id === "nova" ? 0 : 12);
          y = 2.5;
        } else if (label.type === "agent") {
          x = item.x;
          y = item.y + 0.7;
          z = item.z;
        } else if (label.type === "staff") {
          const person = this._staffPoints.find((p) => p.id === item.id);
          if (!person) {
            element.style.display = "none";
            return;
          }
          x = person.x;
          y = person.y + (this._scale > 45 ? 0.24 : 0.85);
          z = person.z;
          element.title = person.name + " — " + person.activity;
          const text = element.lastElementChild;
          const labelText = selected
            ? person.name +
              " · " +
              (person.walking
                ? "Đang đi"
                : person.duty
                  ? "Đang làm việc"
                  : "Chờ ca")
            : person.name;
          if (text && text.textContent !== labelText)
            text.textContent = labelText;
        } else {
          x = item.x;
          z = item.z + item.d / 2 - 0.15;
          y = 0.2;
          if (["maintenance", "energy"].includes(item.id)) {
            z = item.z - 2.1;
            y = 3.2;
          }
          if (item.id === "finished") {
            z = 9.5;
            y = 3.25;
          }
        }
        const point = this._project(x, y, z);
        if (
          point.x < 8 ||
          point.x > this.width - 8 ||
          point.y < 8 ||
          point.y > this.height - 26
        ) {
          element.style.display = "none";
          return;
        }
        element.style.display = "flex";
        element.classList.toggle("is-selected", !!selected);
        element.setAttribute("aria-pressed", selected ? "true" : "false");
        const sizeKey =
          this.width + "|" + element.className + "|" + element.textContent;
        if (label.sizeKey !== sizeKey) {
          label.w = element.offsetWidth;
          label.h = element.offsetHeight;
          label.sizeKey = sizeKey;
        }
        const w = label.w,
          h = label.h;
        const left = clamp(point.x - w / 2, 6, this.width - w - 6),
          top = clamp(point.y - h / 2, park ? 8 : 54, this.height - h - 43);
        const shifts = [
          [0, 0],
          [0, -h - 4],
          [0, h + 4],
          [0, -2 * (h + 4)],
          [0, 2 * (h + 4)],
          [-w * 0.55, 0],
          [w * 0.55, 0],
          [0, -3 * (h + 4)],
          [0, 3 * (h + 4)],
          [-w * 0.65, -h - 4],
          [w * 0.65, h + 4],
        ];
        let rect = null;
        for (const [dx, dy] of shifts) {
          const candidate = {
            x: clamp(left + dx, 6, this.width - w - 6),
            y: clamp(top + dy, 54, this.height - h - 43),
            w: w,
            h: h,
          };
          if (!overlaps(candidate)) {
            rect = candidate;
            break;
          }
        }
        if (!rect) {
          if (!selected && !active && !hovered) {
            element.style.display = "none";
            return;
          }
          rect = { x: left, y: top, w: w, h: h };
        }
        occupied.push(rect);
        if (label.type === "staff") staffLabels++;
        element.style.left = rect.x + w / 2 + "px";
        element.style.top = rect.y + h / 2 + "px";
        if (
          Math.hypot(rect.x + w / 2 - point.x, rect.y + h / 2 - point.y) >
          h * 0.7
        )
          leaders.push({
            x1: point.x,
            y1: point.y,
            x2: rect.x + w / 2,
            y2: rect.y + h / 2,
          });
      });
      this._labelLeaders = leaders;
      this.compass.firstElementChild.style.transform =
        "rotate(" + (-this._camera.azimuth * 180) / Math.PI + "deg)";
    }

    advanceStaffJobs(dt) {
      if (this.running) {
        for (const job of this.staffJobs) {
          if (job.status !== "active") continue;
          const p = this._staff.find((p) => p.id === job.personId);
          if (this._jobTalks?.some((e) => e.job === job.id)) {
            job.phase = "Chờ nhận việc";
            continue;
          }
          if (p?.visit) {
            job.phase = p.visit.seated ? "Tham gia họp" : "Trao đổi nhiệm vụ";
            continue;
          }
          if (
            !p ||
            !(this.allShifts || p.onShift) ||
            p.dispatch ||
            (p.departmentId === "maintenance" && this.incidentEquipment)
          )
            continue;
          const room = AREAS.find((a) => a.id === p.areaId),
            route = p.route || (p.route = this._staffRoute(p, room));
          const travel = this._travelTime(p, this._routeLength(route));
          job.total = job.duration + 2 * travel - (job.entry || 0);
          job.elapsed = Math.min(
            job.total,
            (job.elapsed || 0) + dt * this.speed,
          );
          job.phase =
            job.elapsed + (job.entry || 0) < travel
              ? "Đang di chuyển"
              : job.elapsed + (job.entry || 0) < travel + job.duration
                ? "Đang thực hiện"
                : "Đang trở về";
          if (job.elapsed >= job.total) {
            job.status = "done";
            job.phase = "Hoàn thành";
            job.endedAt = new Date().toISOString();
            p.cycleOffset = -this.staffTime;
            this.options.onTaskDone?.(job);
          }
        }
      }
    }

    _tick(now) {
      this._raf = 0;
      if (this.disposed || !this._visible || document.hidden) return;
      const dt = this._lastFrame
        ? clamp((now - this._lastFrame) / 1000, 0, 0.095)
        : 0;
      this._lastFrame = now;
      if (this.running && !this._reducedMotion) this.time += dt * this.speed;
      const staffRunning =
        this.running ||
        !!this.incidentEquipment ||
        this._staff.some((p) => p.dispatch);
      if (
        staffRunning &&
        (!this._reducedMotion || this._meeting || this._visitPair)
      )
        this.staffTime += dt * this.speed;
      if (
        this.running &&
        (this._meeting ||
          this._meetingQueue ||
          this._visitPair ||
          this._jobTalks?.length)
      )
        this._visitTick();
      this._dockTick(
        this.running &&
          (!this._reducedMotion ||
            ["gate", "fork", "delivery"].includes(this.view))
          ? dt * this.speed
          : 0,
      );
      this.advanceStaffJobs(dt);
      this._advanceSpeech(dt);
      if (this._followStaff && this.selection?.type === "staff") {
        const p = this._staff.find((v) => v.id === this._followStaff);
        if (p) {
          this._goal.x = p.x;
          this._goal.z = p.z;
        }
      }
      let moving = false;
      const easing = this._reducedMotion
        ? 1
        : 1 - Math.pow(0.001, Math.max(0.001, dt));
      Object.keys(this._camera).forEach((key) => {
        if (Math.abs(this._goal[key] - this._camera[key]) > 0.0005) {
          this._camera[key] = mix(
            this._camera[key],
            this._goal[key],
            this._followStaff && ["x", "z"].includes(key)
              ? Math.max(easing, 1 - Math.exp(-dt * 18))
              : easing,
          );
          moving = true;
        } else this._camera[key] = this._goal[key];
      });
      // Carry fractional deadlines across refreshes, including 90 and 144 Hz panels.
      if (!this._nextDraw || now >= this._nextDraw - 0.8 || this._dirty) {
        const period = 1000 / 60;
        this._nextDraw =
          !this._nextDraw || now - this._nextDraw > period
            ? now + period
            : this._nextDraw + period;
        if (this._nextDraw > now + period + 1) this._nextDraw = now + period;
        this._renderedAt = now;
        if (this.width > 0 && this.height > 0) {
          this._prepareProjection();
          this._buildDynamic();
          this._renderGeometry(moving);
          this._renderEffects();
          this._placeLabels();
          if (!this._fpsStart || now - this._fpsPrevious > 1000) {
            this._fpsStart = now;
            this._samples = -1;
          }
          this._fpsPrevious = now;
          this._samples++;
          if (now - this._fpsStart >= 1000) {
            const fps = Math.round(
              (this._samples * 1000) / (now - this._fpsStart),
            );
            this.hint.textContent = this._help + " · " + fps + " FPS";
            this._fpsStart = now;
            this._samples = 0;
          }
        }
        this._dirty = false;
      }
      if (
        (this._speech && (this._speech.focus || this.running)) ||
        ((this.running || staffRunning) && !this._reducedMotion) ||
        moving ||
        (this.running &&
          (["gate", "fork", "delivery"].includes(this.view) ||
            this._meeting ||
            this._visitPair ||
            this.staffJobs.some((j) => j.status === "active")))
      )
        this._requestFrame();
    }

    _requestFrame() {
      if (this.disposed || this._raf || !this._visible || document.hidden)
        return;
      this._raf = requestAnimationFrame((now) => this._tick(now));
    }

    resize() {
      if (this.disposed) return this;
      const width = Math.max(1, this.container.clientWidth),
        height = Math.max(1, this.container.clientHeight);
      if (width === this.width && height === this.height) return this;
      this.width = width;
      this.height = height;
      this.dpr = Math.min(1.5, Math.max(1, window.devicePixelRatio || 1));
      this.hint.textContent = this._help =
        "Mô hình 3D" +
        (width < 480
          ? " · Kéo xoay · Chụm để zoom"
          : " · Kéo để xoay · Cuộn để thu phóng");
      if (!this._cameraMoved) {
        const angle = width < 480 ? 0.63 : 0.42;
        this._camera.azimuth = angle;
        this._goal.azimuth = angle;
      }
      [this.canvas, this.effects].forEach((canvas) => {
        canvas.width = Math.round(width * this.dpr);
        canvas.height = Math.round(height * this.dpr);
      });
      if (this.gl)
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      if (this.context)
        this.context.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (this.effectContext)
        this.effectContext.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this._cachedCameraKey = "";
      this._dirty = true;
      this._requestFrame();
      return this;
    }

    focusLine(i) {
      const l = this._lines()[i];
      if (!l) return;
      this.setView("warehouse");
      Object.assign(this._goal, {
        x: 19.75,
        z: l.z,
        zoom: 5.65,
        elevation: 1.02,
        azimuth: -0.23,
      });
      document
        .querySelectorAll("[data-action=line-eye]")
        .forEach((el) =>
          el.setAttribute(
            "aria-pressed",
            Number(el.dataset.id) === i ? "true" : "false",
          ),
        );
    }
    openOffice(id, angle = "wide") {
      const r = AREAS.find(
        (a) =>
          a.id === id && (a.office || a.id === "office" || a.id === "meeting"),
      );
      if (!r) return;
      const switchRoom = this.officeId !== id || this.view !== "offices";
      this.officeId = id;
      this.officeAngle = angle;
      this.view = "offices";
      this._followStaff = null;
      this._pairView = null;
      this.selection = null;
      this.options.onPlant?.("offices");
      const combo = document.getElementById("office-select");
      if (combo) combo.value = id;
      document
        .querySelectorAll('[data-action="office-angle"]')
        .forEach((el) =>
          el.classList.toggle("btn-primary", el.dataset.id === angle),
        );
      const plan = angle === "plan",
        near = angle === "desk",
        board = id === "meeting";
      const yaw = plan ? 0 : near ? 0.29 : 0.21,
        elev = plan ? 1.535 : near ? 0.44 : 0.68;
      const cx = near && !board ? r.x - r.w * 0.235 : r.x,
        cz = near && !board ? r.z - (r.d > 12 ? 2.43 : 1.84) : r.z;
      Object.assign(this._goal, {
        x: cx,
        z: cz,
        azimuth: yaw,
        elevation: elev,
        zoom: 1,
        panX: 0,
        panY: 0,
      });
      if (switchRoom) Object.assign(this._camera, this._goal);
      this._cameraMoved = true;
      this._dirty = true;
      this._requestFrame();
    }
    followDelivery(i = 0) {
      this.setView("delivery");
      this.tracking = i;
      this._updateTracker();
    }
    _updateTracker() {
      if (this.view !== "delivery") return;
      const l = this._lines()[this.tracking || 0],
        v = l.out;
      if (!v) return;
      const onRoad = [
        "exit",
        "road",
        "brake",
        "receive",
        "unload",
        "delivered",
        "leave",
        "rest",
      ].includes(v.phase);
      const arrived = [
        "receive",
        "unload",
        "delivered",
        "leave",
        "rest",
      ].includes(v.phase);
      const x = arrived
        ? 129
        : onRoad
          ? v.pose.x + 2
          : Math.max(49, v.pose.x - 4);
      Object.assign(this._goal, {
        x,
        z: l.bay,
        zoom: arrived ? 3.95 : onRoad ? 4.7 : 4.25,
        elevation: onRoad ? 0.74 : 0.98,
        azimuth: onRoad ? -0.41 : -0.17,
        panX: 0,
        panY: 0,
      });
      const t = document.getElementById("delivery-track");
      const msg =
        "Xe 0" +
        (l.i + 1) +
        "  →  " +
        l.destination +
        "   |   " +
        v.status +
        "   |   " +
        v.cargo.length +
        "/8 trên xe   |   Đã giao " +
        v.trips * 8 +
        " kiện";
      if (t && t.textContent !== msg) t.textContent = msg;
    }
    focusBay(i) {
      const l = this._lines()[i];
      if (!l) return;
      this.setView("fork");
      Object.assign(this._goal, {
        x: 45,
        z: l.bay,
        zoom: 3.86,
        elevation: 0.82,
        azimuth: -0.24,
      });
    }
    setView(view) {
      if (view === "offices") {
        this.openOffice(this.officeId || "executive");
        return this;
      }
      if (
        ![
          "park",
          "iso",
          "top",
          "front",
          "gate",
          "fork",
          "lines",
          "warehouse",
          "delivery",
        ].includes(view)
      )
        return this;
      this.view = view;
      if (view === "delivery") this.tracking = 0;
      this._pairView = null;
      this._followStaff = null;
      this.selection = null;
      this.options.onPlant?.(view);
      this._goal.azimuth =
        view === "iso" ? (this.width < 480 ? 0.63 : 0.42) : 0;
      this._goal.elevation =
        view === "top" ? 1.47 : view === "front" ? 0.42 : 0.86;
      this._goal.zoom = 0.86;
      this._goal.x = 7;
      this._goal.z = -6.75;
      if (view === "park")
        Object.assign(this._goal, {
          x: 51,
          zoom: 0.274,
          azimuth: 0.26,
          elevation: 0.83,
        });
      this._goal.panX = 0;
      this._goal.panY = 0;
      if (view === "warehouse")
        Object.assign(this._goal, {
          x: 19.8,
          z: 1.45,
          zoom: 3.68,
          elevation: 1.29,
          azimuth: -0.07,
        });
      if (view === "lines")
        Object.assign(this._goal, {
          x: 4.2,
          z: 1.45,
          zoom: 2.11,
          elevation: 1.23,
          azimuth: 0,
        });
      if (view === "fork")
        Object.assign(this._goal, {
          x: 42,
          z: 1.25,
          zoom: 1.87,
          elevation: 1.03,
          azimuth: -0.09,
        });
      if (view === "gate")
        Object.assign(this._goal, {
          x: 48,
          z: 1.25,
          zoom: this.width < 550 ? 1.55 : 1.74,
          elevation: 1.08,
          azimuth: -0.05,
        });
      this._cameraMoved = true;
      this._dirty = true;
      this._requestFrame();
      return this;
    }

    setRunning(value) {
      this.running = !!value;
      this._lastFrame = performance.now();
      this._dirty = true;
      this._requestFrame();
      return this;
    }

    setSpeed(value) {
      const speed = Number(value);
      if (Number.isFinite(speed)) this.speed = clamp(speed, 0.25, 4);
      this._dirty = true;
      this._requestFrame();
      return this;
    }

    setLayer(layer) {
      if (!["all", "agents", "logistics", "energy", "staff"].includes(layer))
        return this;
      this.layer = layer;
      this._cachedCameraKey = "";
      this._dirty = true;
      this._requestFrame();
      return this;
    }

    focusArea(id) {
      this.view = "iso";
      this._pairView = null;
      const area = AREAS.find((item) => item.id === id);
      if (!area) return this;
      this.options.onPlant?.("nova");
      this.selection = { type: "area", id: id };
      this._followStaff = null;
      this._goal.x = area.x;
      this._goal.z = area.z;
      this._goal.zoom = 2.15;
      if (area.office || id === "office" || id === "meeting") {
        this.openOffice(id);
        return this;
      }
      this._goal.panX = 0;
      this._goal.panY = 12;
      this._cameraMoved = true;
      this._dirty = true;
      this._requestFrame();
      return this;
    }

    focusAgent(id) {
      this.view = "iso";
      this._pairView = null;
      const agent = AGENTS.find((item) => item.id === id);
      if (!agent) return this;
      this.selection = { type: "agent", id: id };
      this._followStaff = null;
      this._goal.x = agent.x;
      this._goal.z = agent.z;
      this._goal.zoom = 2.0;
      this._goal.panX = 0;
      this._goal.panY = 25;
      this._cameraMoved = true;
      this._dirty = true;
      this._requestFrame();
      return this;
    }

    focusStaff(id) {
      this.view = "iso";
      this._pairView = null;
      const person = this._staff.find((item) => item.id === id);
      if (!person) return this;
      if (this._followStaff && this._followStaff !== id) {
        this._camera.x = person.x;
        this._camera.z = person.z;
        this._camera.azimuth =
          (person.lastYaw ?? Math.PI) + (person.office ? 1.16 : 1.1);
      }
      this.options.onPlant?.("nova");
      this.selection = { type: "staff", id: id };
      this.layer = "staff";
      this._followStaff = id;
      this._goal.x = person.x;
      this._goal.z = person.z;
      this._goal.zoom = 33;
      this._goal.elevation = 0.29;
      this._goal.panX = 0;
      this._goal.panY = 0;
      const target = (person.lastYaw ?? Math.PI) + (person.office ? 1.16 : 1.1);
      this._goal.azimuth =
        this._camera.azimuth +
        Math.atan2(
          Math.sin(target - this._camera.azimuth),
          Math.cos(target - this._camera.azimuth),
        );
      const picker = document.getElementById("staff-lens");
      if (picker) picker.value = id;
      this._cameraMoved = true;
      this._cachedCameraKey = "";
      this._dirty = true;
      this._requestFrame();
      return this;
    }

    update(data) {
      if (!data || this.disposed) return this;
      if (Array.isArray(data.activeAgents) || data.activeAgents instanceof Set)
        this.activeAgents = new Set(data.activeAgents);
      if ("selectedAgent" in data)
        this.selection = data.selectedAgent
          ? { type: "agent", id: data.selectedAgent }
          : null;
      if ("incidentEquipment" in data)
        this.incidentEquipment = data.incidentEquipment || null;
      if ("workflow" in data) this.workflowInfo = data.workflow;
      if (Array.isArray(data.staffJobs)) this.staffJobs = data.staffJobs;
      if ("allShifts" in data) this.allShifts = !!data.allShifts;
      if ("running" in data) this.running = !!data.running;
      if ("speed" in data) this.setSpeed(data.speed);
      this._dirty = true;
      this._requestFrame();
      return this;
    }

    reset() {
      this.selection = null;
      this._hoverStaff = null;
      this._pairView = null;
      this._followStaff = null;
      this.view = "iso";
      this._goal = {
        azimuth: this.width < 480 ? 0.63 : 0.42,
        elevation: 0.86,
        zoom: 1,
        x: 0,
        z: -4,
        panX: 0,
        panY: 0,
      };
      this._dirty = true;
      this._cameraMoved = false;
      this._requestFrame();
      return this;
    }

    destroy() {
      if (this.disposed) return;
      this.disposed = true;
      if (this._raf) cancelAnimationFrame(this._raf);
      this._listeners.forEach((remove) => remove());
      this._listeners.length = 0;
      if (this._resizeObserver) this._resizeObserver.disconnect();
      if (this._intersectionObserver) this._intersectionObserver.disconnect();
      if (this.gl) {
        if (this._indexBuffer) this.gl.deleteBuffer(this._indexBuffer);
        if (this._worldBuffer) this.gl.deleteBuffer(this._worldBuffer);
        if (this._fixedBuffer) this.gl.deleteBuffer(this._fixedBuffer);
        if (this._glBuffer) this.gl.deleteBuffer(this._glBuffer);
        if (this._glProgram) this.gl.deleteProgram(this._glProgram);
      }
      this._faces.length = 0;
      this._staticMeshes.length = 0;
      this._dynamicMeshes.length = 0;
      this._projectedStatic.length = 0;
      this._glVertices = null;
      this._indices = null;
      this._ranges = null;
      this.root.remove();
      this.container.style.position = this._originalPosition;
      delete this.container.dataset.sceneMode;
    }
  }

  NovaFactoryScene.park = PARK;
  NovaFactoryScene.areas = AREAS.map((area) => Object.assign({}, area));
  NovaFactoryScene.agents = AGENTS.map((agent) => Object.assign({}, agent));
  window.NovaFactoryScene = NovaFactoryScene;
})();
