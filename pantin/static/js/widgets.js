// Interactive Widgets & 60-FPS 3D Viewers for the Pantin Project Webpage
// - Hero Teaser 3D Cabinet (#teaser-3d)
// - Interactive 3D Barrier & Latent Flow Explorer (#barrier-explorer)
// - Interactive 3D Articulated Arm / K-Hierarchy Explorer (#hierarchy-explorer)
// - Interactive 3D Cross-Pose & Cross-Category Correspondence (#correspondence-3d)
// - Interactive 3D Depth-2 Nested Kinematic Chest (#ktree-3d)
// - Interactive 3D Qualitative Gallery (#gallery-3d)
// - Interactive Pareto SVG Chart (#pareto-chart)
// - Accessible Tab Switchers ([data-tabs])

(function () {
  "use strict";

  const VIEWER3D_URL =
    document.currentScript && document.currentScript.src
      ? new URL("./viewer3d.js?v=20261212b", document.currentScript.src).href
      : new URL("static/js/viewer3d.js?v=20261212b", document.baseURI).href;

  const FALLBACK_PARETO = {
    source:
      "paper/tables/comparison.tex, paper/tables/multipose.tex, research/results/raw/pareto/baselines.json, research/results/raw/mp_b1_table/",
    benchmarks: {
      lightwheel: {
        id: "lightwheel",
        title: "Lightwheel",
        subtitle: "243 unseen objects, 1,083 true movable joints (hardest benchmark)",
        n_joints: 1083,
        pantin_single: {
          name: "Pantin (1 pose)",
          group: "pantin",
          seconds: 6.74,
          jr10: 57.0,
          giou: 0.51,
          miou: 0.664,
          art: 0.482,
          ae: 26.0,
          gpu: "A40 (0.5 s forward + CPU clustering & refinement)",
          condition: "K",
        },
        pantin_multipose: [
          { n: 1, seconds: 6.74, jr10: 57.0, ae: 26.0, hin: 26.2 },
          { n: 2, seconds: 8.41, jr10: 55.4, ae: 27.7, hin: 25.8 },
          { n: 4, seconds: 11.11, jr10: 56.1, ae: 24.0, hin: 27.9 },
          { n: 8, seconds: 16.55, jr10: 56.6, ae: 21.7, hin: 28.7 },
          { n: 16, seconds: 27.43, jr10: 56.2, ae: 21.6, hin: 28.1 },
          { n: 32, seconds: 49.1, jr10: 56.0, ae: 21.7, hin: 28.5 },
        ],
        baselines: [
          {
            name: "Particulate",
            group: "geometry",
            seconds: 3.06,
            jr10: 35.2,
            giou: 0.332,
            miou: 0.576,
            art: 0.305,
            ae: 20.9,
            gpu: "H100 NVL",
            api: false,
          },
          {
            name: "FAMOS",
            group: "geometry",
            seconds: 0.481,
            jr10: 10.7,
            giou: 0.031,
            miou: 0.285,
            art: 0.027,
            ae: 54.2,
            gpu: "A40",
            api: false,
          },
          {
            name: "PartField",
            group: "geometry",
            seconds: 4.55,
            jr10: 0.0,
            giou: 0.079,
            miou: 0.264,
            art: null,
            ae: null,
            gpu: "L40S",
            api: false,
          },
          {
            name: "GRAM",
            group: "vlm",
            seconds: 182.7,
            jr10: 34.9,
            giou: 0.332,
            miou: 0.58,
            art: 0.313,
            ae: 13.1,
            gpu: "H100 NVL + external VLM API",
            api: true,
          },
          {
            name: "URDF-Anything+",
            group: "vlm",
            seconds: 50.3,
            jr10: 9.0,
            giou: 0.05,
            miou: 0.378,
            art: 0.045,
            ae: 52.5,
            gpu: "L40S",
            api: false,
          },
          {
            name: "URDF-Anything",
            group: "vlm",
            seconds: 118.5,
            jr10: 12.9,
            giou: 0.071,
            miou: 0.235,
            art: 0.06,
            ae: 58.1,
            gpu: "H100 NVL / L40S",
            api: false,
          },
          {
            name: "PhysX-Anything",
            group: "vlm",
            seconds: 480.0,
            jr10: 26.9,
            giou: -0.06,
            miou: 0.305,
            art: -0.068,
            ae: 41.7,
            gpu: "H100 NVL / L40S",
            api: false,
          },
        ],
        frontier: [
          { seconds: 0.481, jr10: 10.7, name: "FAMOS" },
          { seconds: 3.06, jr10: 35.2, name: "Particulate" },
          { seconds: 6.74, jr10: 57.0, name: "Pantin" },
        ],
      },
      partnet_test: {
        id: "partnet_test",
        title: "PartNet-Mobility",
        subtitle: "77 test objects, 166 true movable joints (in-domain)",
        n_joints: 166,
        pantin_single: {
          name: "Pantin (1 pose)",
          group: "pantin",
          seconds: 4.05,
          jr10: 90.4,
          giou: 0.927,
          miou: 0.936,
          art: 0.896,
          ae: 5.7,
          gpu: "A40 (0.5 s forward + CPU clustering & refinement)",
          condition: "K",
        },
        pantin_multipose: [
          { n: 1, seconds: 4.05, jr10: 90.4, ae: 5.7, hin: 53.9 },
          { n: 2, seconds: 5.37, jr10: 92.8, ae: 2.7, hin: 58.8 },
          { n: 4, seconds: 8.03, jr10: 95.2, ae: 0.6, hin: 63.7 },
          { n: 8, seconds: 13.37, jr10: 95.2, ae: 0.6, hin: 69.6 },
          { n: 16, seconds: 24.04, jr10: 95.2, ae: 0.6, hin: 67.6 },
          { n: 32, seconds: 45.32, jr10: 95.2, ae: 0.6, hin: 69.6 },
        ],
        baselines: [
          {
            name: "Particulate",
            group: "geometry",
            seconds: 3.67,
            jr10: 99.4,
            giou: 0.88,
            miou: 0.884,
            art: 0.843,
            ae: 0.1,
            gpu: "H100 NVL",
            api: false,
          },
          {
            name: "FAMOS",
            group: "geometry",
            seconds: 0.481,
            jr10: 25.3,
            giou: 0.299,
            miou: 0.477,
            art: 0.292,
            ae: 48.0,
            gpu: "A40",
            api: false,
          },
          {
            name: "PartField",
            group: "geometry",
            seconds: 1.15,
            jr10: 0.0,
            giou: 0.183,
            miou: 0.361,
            art: null,
            ae: null,
            gpu: "L40S",
            api: false,
          },
          {
            name: "GRAM",
            group: "vlm",
            seconds: 182.1,
            jr10: 28.3,
            giou: 0.408,
            miou: 0.637,
            art: 0.402,
            ae: 10.0,
            gpu: "H100 NVL + external VLM API",
            api: true,
          },
          {
            name: "URDF-Anything+",
            group: "vlm",
            seconds: 82.6,
            jr10: 26.5,
            giou: 0.357,
            miou: 0.565,
            art: 0.347,
            ae: 37.3,
            gpu: "L40S",
            api: false,
          },
          {
            name: "URDF-Anything",
            group: "vlm",
            seconds: 158.7,
            jr10: 39.2,
            giou: 0.319,
            miou: 0.392,
            art: 0.312,
            ae: 31.6,
            gpu: "H100 NVL / L40S",
            api: false,
          },
          {
            name: "PhysX-Anything",
            group: "vlm",
            seconds: 509.0,
            jr10: 51.2,
            giou: 0.292,
            miou: 0.499,
            art: 0.282,
            ae: 20.7,
            gpu: "H100 NVL / L40S",
            api: false,
          },
        ],
        frontier: [
          { seconds: 0.481, jr10: 25.3, name: "FAMOS" },
          { seconds: 3.67, jr10: 99.4, name: "Particulate" },
        ],
      },
      acd_test: {
        id: "acd_test",
        title: "ACD",
        subtitle: "135 unseen objects, 458 true movable joints",
        n_joints: 458,
        pantin_single: {
          name: "Pantin (1 pose)",
          group: "pantin",
          seconds: 6.23,
          jr10: 34.5,
          giou: 0.638,
          miou: 0.733,
          art: 0.629,
          ae: 53.4,
          gpu: "A40 (0.5 s forward + CPU clustering & refinement)",
          condition: "K",
        },
        pantin_multipose: [
          { n: 1, seconds: 6.23, jr10: 34.5, ae: 53.4, hin: 68.5 },
          { n: 2, seconds: 7.45, jr10: 34.3, ae: 53.6, hin: 70.7 },
          { n: 4, seconds: 10.13, jr10: 52.6, ae: 30.0, hin: 77.3 },
          { n: 8, seconds: 15.48, jr10: 58.7, ae: 23.2, hin: 79.0 },
          { n: 16, seconds: 26.21, jr10: 60.0, ae: 21.2, hin: 76.2 },
          { n: 32, seconds: 47.63, jr10: 59.8, ae: 21.4, hin: 77.3 },
        ],
        baselines: [
          {
            name: "Particulate",
            group: "geometry",
            seconds: 2.6,
            jr10: 30.1,
            giou: 0.345,
            miou: 0.542,
            art: 0.337,
            ae: 35.9,
            gpu: "H100 NVL",
            api: false,
          },
          {
            name: "FAMOS",
            group: "geometry",
            seconds: 0.481,
            jr10: 12.4,
            giou: 0.133,
            miou: 0.372,
            art: 0.131,
            ae: 52.8,
            gpu: "A40",
            api: false,
          },
          {
            name: "PartField",
            group: "geometry",
            seconds: 3.87,
            jr10: 0.0,
            giou: 0.284,
            miou: 0.438,
            art: null,
            ae: null,
            gpu: "L40S",
            api: false,
          },
          {
            name: "GRAM",
            group: "vlm",
            seconds: 184.6,
            jr10: 44.3,
            giou: 0.434,
            miou: 0.604,
            art: 0.421,
            ae: 13.8,
            gpu: "H100 NVL + external VLM API",
            api: true,
          },
          {
            name: "URDF-Anything+",
            group: "vlm",
            seconds: 39.8,
            jr10: 14.6,
            giou: 0.194,
            miou: 0.462,
            art: 0.191,
            ae: 50.6,
            gpu: "L40S",
            api: false,
          },
          {
            name: "URDF-Anything",
            group: "vlm",
            seconds: 218.4,
            jr10: 14.0,
            giou: 0.172,
            miou: 0.289,
            art: 0.163,
            ae: 59.8,
            gpu: "H100 NVL / L40S",
            api: false,
          },
          {
            name: "PhysX-Anything",
            group: "vlm",
            seconds: 624.0,
            jr10: 28.6,
            giou: 0.14,
            miou: 0.451,
            art: 0.135,
            ae: 32.2,
            gpu: "H100 NVL / L40S",
            api: false,
          },
        ],
        frontier: [
          { seconds: 0.481, jr10: 12.4, name: "FAMOS" },
          { seconds: 2.6, jr10: 30.1, name: "Particulate" },
          { seconds: 6.23, jr10: 34.5, name: "Pantin" },
          { seconds: 184.6, jr10: 44.3, name: "GRAM" },
        ],
      },
    },
  };

  const COLORS = {
    primary: "#0072B2",
    secondary: "#D55E00",
    fill: "#E69F00",
    sky: "#56B4E9",
    green: "#009E73",
    purple: "#CC79A7",
    ink: "#1F242B",
    muted: "#5C6573",
    grid: "#E6ECF2",
  };

  const SVG_ICONS = {
    play: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.2 1.2 L10.8 6 L2.2 10.8 Z"></path></svg>',
    pause:
      '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="1.8" y="1.2" width="3" height="9.6"></rect><rect x="7.2" y="1.2" width="3" height="9.6"></rect></svg>',
    axes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18"></path><path d="M8 7l4-4 4 4"></path><path d="M5 17a7 7 0 0 0 14 0"></path></svg>',
  };

  async function fetchJson(url, fallback = null) {
    try {
      const resp = await fetch(url);
      if (!resp.ok) return fallback;
      return await resp.json();
    } catch (_) {
      return fallback;
    }
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function interpArrays(xs, ys, x) {
    if (!xs || !ys || !xs.length) return 0;
    if (x <= xs[0]) return ys[0];
    if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
    let lo = 0;
    let hi = xs.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (xs[mid] <= x) lo = mid;
      else hi = mid;
    }
    const span = xs[hi] - xs[lo];
    const t = span > 0 ? (x - xs[lo]) / span : 0;
    return ys[lo] + t * (ys[hi] - ys[lo]);
  }

  function brandify(str) {
    return String(str).replace(/\bPantin\b/g, '<span class="brand-name">Pantin</span>');
  }

  function showFallbackImage(container, imgSrc, altText, captionText) {
    if (!container) return;
    container.innerHTML = `
      <figure class="figure-card">
        <img src="${imgSrc}" alt="${altText}" loading="lazy" decoding="async">
        ${captionText ? `<figcaption>${captionText}</figcaption>` : ""}
      </figure>
    `;
  }

  // =========================================================================
  // 1. 3D Hero Teaser — 3 Parallel Assets (Input -> Articulated in one window)
  // =========================================================================
  async function initTeaser3D(container, v3d) {
    if (!container) return;

    const [dwRig, glassesRig, scissorsRig] = await Promise.all([
      fetchJson("static/models/gallery/teaser_dishwasher_rig.json"),
      fetchJson("static/models/gallery/teaser_eyeglasses_rig.json"),
      fetchJson("static/models/gallery/teaser_scissors_rig.json"),
    ]);

    const items = [
      dwRig && {
        id: "dishwasher",
        title: "Dishwasher",
        rig: dwRig,
        camScale: 1.85,
        targetOffset: [0.0, -0.18, 0.42],
        // Distinct per-joint random static poses (door half-open, racks at asymmetric depths)
        inputJointFracs: { door: 0.58, rack_0: 0.72, rack_1: 0.28 },
      },
      glassesRig && {
        id: "eyeglasses",
        title: "Eyeglasses",
        rig: glassesRig,
        camScale: 1.98,
        targetOffset: [0.0, -0.02, 0.0],
        // Asymmetric partially-folded temples
        inputJointFracs: { temple_left: 0.62, temple_right: 0.24 },
      },
      scissorsRig && {
        id: "scissors",
        title: "Scissors",
        rig: scissorsRig,
        camScale: 1.72,
        targetOffset: [0.0, 0.0, 0.0],
        // Partially opened blades
        inputJointFracs: { blade_moving: 0.68 },
      },
    ].filter(Boolean);

    if (!items.length) return;

    const startT = 0.65;
    const arrowSvg =
      '<svg viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="12" x2="23" y2="12"></line><polyline points="16 5 23 12 16 19"></polyline></svg>';

    function scaleRigCamera(rig, factor, targetOverride = null, inputJointFracs = null) {
      const cam = rig.camera || { position: [-2.4, 1.1, 2.4], target: [0, 0, 0], fov: 36 };
      const tgt = targetOverride || cam.target || [0, 0, 0];
      const pos = cam.position || [-2.4, 1.1, 2.4];
      const modes = {};
      for (const [mk, m] of Object.entries(rig.modes || {})) {
        modes[mk] = {
          ...m,
          joints: (m.joints || []).map((j) => {
            if (!inputJointFracs || !j.range || j.type === "fixed") return j;
            const frac =
              inputJointFracs[j.name] !== undefined ? inputJointFracs[j.name] : 0.45;
            const qObs = j.range[0] + frac * (j.range[1] - j.range[0]);
            return { ...j, observed_q: qObs };
          }),
        };
      }
      return {
        ...rig,
        modes,
        clay_color: rig.clay_color || "#C8CFD8",
        camera: {
          ...cam,
          target: tgt,
          position: [
            tgt[0] + (pos[0] - (cam.target ? cam.target[0] : 0)) * factor,
            tgt[1] + (pos[1] - (cam.target ? cam.target[1] : 0)) * factor,
            tgt[2] + (pos[2] - (cam.target ? cam.target[2] : 0)) * factor,
          ],
          fov: 40,
        },
      };
    }

    container.innerHTML = `
      <div class="teaser-3d-shell">
        <div class="teaser-trio-grid">
          ${items
            .map(
              (item, idx) => `
            <div class="teaser-pair-card">
              <div class="teaser-pair-window" data-teaser-pair="${idx}">
                <div class="teaser-pair-half">
                  <span class="teaser-pair-tag is-input">Input</span>
                  <div class="pantin-3d-canvas-host" data-teaser-in="${idx}"></div>
                </div>
                <div class="teaser-pair-arrow" aria-hidden="true">${arrowSvg}</div>
                <div class="teaser-pair-half">
                  <div class="pantin-3d-canvas-host" data-teaser-out="${idx}"></div>
                </div>
                <div class="pantin-3d-overlay" data-teaser-loader="${idx}">
                  <div class="pantin-3d-spinner"></div>
                  <span>Loading 3D…</span>
                </div>
              </div>
              <div class="teaser-pair-caption">${item.title}</div>
            </div>
          `
            )
            .join("")}
        </div>

        <div class="slim-ctrl-bar" data-teaser-ctrlbar>
          <button type="button" class="pantin-3d-play-btn" data-teaser-play aria-pressed="false" aria-label="Play articulation loop">
            ${SVG_ICONS.play}
          </button>
          <label for="pantin-teaser-slider" class="pantin-3d-slider-label">Articulate</label>
          <input id="pantin-teaser-slider" class="pantin-range" type="range" min="0" max="1" step="0.005" value="${startT}" aria-label="Articulation amount across all teaser objects">
        </div>
      </div>
    `;

    const playBtn = container.querySelector("[data-teaser-play]");
    const slider = container.querySelector("#pantin-teaser-slider");

    const artViewers = [];
    let isPlaying = false;

    function setPlayUi(on) {
      isPlaying = on;
      playBtn.setAttribute("aria-pressed", String(on));
      playBtn.setAttribute("aria-label", on ? "Pause articulation loop" : "Play articulation loop");
      playBtn.innerHTML = on ? SVG_ICONS.pause : SVG_ICONS.play;
    }

    await Promise.all(
      items.map(async (item, idx) => {
        const inHost = container.querySelector(`[data-teaser-in="${idx}"]`);
        const outHost = container.querySelector(`[data-teaser-out="${idx}"]`);
        const loaderEl = container.querySelector(`[data-teaser-loader="${idx}"]`);

        let syncing = false;
        let vpIn = null;
        let vpOut = null;

        vpIn = new v3d.StudioViewport(inHost, {
          ariaLabel: `${item.title} static input pose`,
          onCameraChange: (pos, tgt) => {
            if (syncing || !vpOut) return;
            syncing = true;
            vpOut.syncCameraFrom(pos, tgt);
            syncing = false;
          },
        });
        vpOut = new v3d.StudioViewport(outHost, {
          ariaLabel: `${item.title} Pantin articulated prediction`,
          onCameraChange: (pos, tgt) => {
            if (syncing || !vpIn) return;
            syncing = true;
            vpIn.syncCameraFrom(pos, tgt);
            syncing = false;
          },
        });

        await Promise.all([vpIn.init(), vpOut.init()]);

        const inRigFramed = scaleRigCamera(
          item.rig,
          item.camScale,
          item.targetOffset,
          item.inputJointFracs
        );
        const outRigFramed = scaleRigCamera(item.rig, item.camScale, item.targetOffset);
        const glbUrl = `static/models/${item.rig.glb}`;

        const inViewer = new v3d.ArticulatedRigViewer(vpIn, { showAxes: false });
        const outViewer = new v3d.ArticulatedRigViewer(vpOut, {
          playSpeed: 1.05,
          showAxes: true,
          onProgressUpdate:
            idx === 0
              ? (t) => {
                  slider.value = t.toFixed(3);
                }
              : null,
        });

        await Promise.all([
          inViewer.loadRig(inRigFramed, glbUrl, {
            mode: "ours",
            t: 0,
            appearanceMode: "input",
          }),
          outViewer.loadRig(outRigFramed, glbUrl, {
            mode: "ours",
            t: startT,
            appearanceMode: "parts",
          }),
        ]);

        artViewers.push(outViewer);
        loaderEl.classList.add("is-hidden");
      })
    );

    slider.addEventListener("input", () => {
      if (isPlaying) {
        artViewers.forEach((v) => v.setPlaying(false));
        setPlayUi(false);
      }
      const t = Number(slider.value);
      artViewers.forEach((v) => v.setSlider(t));
    });

    playBtn.addEventListener("click", () => {
      const next = !isPlaying;
      artViewers.forEach((v) => v.setPlaying(next));
      setPlayUi(next);
    });

    if (!v3d.prefersReducedMotion()) {
      artViewers.forEach((v) => v.setPlaying(true));
      setPlayUi(true);
    }
  }

  // =========================================================================
  // 2. Interactive 3D Barrier & Latent Flow Explorer (#barrier-explorer)
  // =========================================================================
  async function initBarrierExplorer(container, v3d) {
    if (!container) return;
    const data = await fetchJson("static/models/barrier_rigs.json");
    if (!data || !data.objects) return;

    const jointOrder = ["revolute", "prismatic", "continuous"];
    const NOTES = {
      revolute:
        "Hinged door predicted from a half-open input pose (<em>u</em> = 0). Inside [<em>û</em><sub>lo</sub>, <em>û</em><sub>hi</sub>] the barrier stays negative (blue); beyond the zero crossings (<em>B</em> &gt; 0) the door turns translucent vermilion with a ghost at the predicted stop.",
      prismatic:
        "Sliding desk drawer governed by the exact same reduced-coordinate barrier formulation. Zero crossings pinpoint the flush closed (<em>û</em><sub>lo</sub>) and extended (<em>û</em><sub>hi</sub>) stops.",
      continuous:
        "Unbounded ceiling fan rotor. Because the hub spins freely past 360° with no physical stops, <em>B</em>(<em>ẑ</em>(<em>u</em>)) stays strictly negative everywhere and produces no zero crossing.",
    };

    let activeKey = data.default_object || "revolute";
    let currentU = 0.0;
    let sweeping = false;
    let sweepDir = 1;
    let sweepRafId = null;
    let lastSweepTs = null;
    let isOnScreen = true;

    container.innerHTML = `
      <div class="pantin-widget-card">
        <div class="widget-topbar-center">
          <div class="pantin-pills" role="group" aria-label="Joint type">
            ${jointOrder
              .map(
                (k, idx) =>
                  `<button type="button" class="pantin-pill${idx === 0 ? " is-active" : ""}" data-barrier-joint="${k}" aria-pressed="${idx === 0}">${data.objects[k].short_label}</button>`
              )
              .join("")}
          </div>
        </div>

        <div class="barrier-grid">
          <div class="barrier-visual-pane">
            <div class="pantin-3d-viewport is-barrier" data-barrier-vp>
              <div class="pantin-3d-canvas-host" data-barrier-host></div>
              <div class="pantin-3d-overlay" data-barrier-loader>
                <div class="pantin-3d-spinner"></div>
                <span>Loading 3D…</span>
              </div>
            </div>
          </div>

          <div class="barrier-plot-pane">
            <svg class="barrier-svg is-interactive" viewBox="0 0 540 264" role="img" aria-label="Barrier profile plot B(z_hat(u))" data-barrier-svg></svg>
            <div class="barrier-click-row">
              <button type="button" class="barrier-axis-chip is-stop" data-jump="lo" data-jump-label="lo">û<sub>lo</sub></button>
              <button type="button" class="barrier-axis-chip is-active" data-jump="in">u = 0</button>
              <button type="button" class="barrier-axis-chip is-stop" data-jump="hi" data-jump-label="hi">û<sub>hi</sub></button>
            </div>
          </div>
        </div>

        <div class="slim-ctrl-bar">
          <button type="button" class="pantin-3d-play-btn" data-barrier-sweep aria-pressed="false" aria-label="Auto-sweep u">
            ${SVG_ICONS.play}
          </button>
          <label for="pantin-barrier-u-slider" class="pantin-3d-slider-label">Flow <em>u</em></label>
          <input id="pantin-barrier-u-slider" class="pantin-range" type="range" min="-1.5" max="1.5" step="0.005" value="0" aria-label="Reduced joint coordinate u">
        </div>
      </div>
    `;

    const pills = Array.from(container.querySelectorAll("[data-barrier-joint]"));
    const vpEl = container.querySelector("[data-barrier-vp]");
    const hostEl = container.querySelector("[data-barrier-host]");
    const loaderEl = container.querySelector("[data-barrier-loader]");
    const jumpBtns = Array.from(container.querySelectorAll("[data-jump]"));
    const jumpLabelLo = container.querySelector('[data-jump-label="lo"]');
    const jumpLabelHi = container.querySelector('[data-jump-label="hi"]');
    const svgEl = container.querySelector("[data-barrier-svg]");
    const slider = container.querySelector("#pantin-barrier-u-slider");
    const sweepBtn = container.querySelector("[data-barrier-sweep]");

    // Pause sweep automatically when scrolled off-screen
    if (typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(
        (entries) => {
          isOnScreen = entries.some((e) => e.isIntersecting);
          if (!isOnScreen && sweeping) {
            if (sweepRafId) cancelAnimationFrame(sweepRafId);
            sweepRafId = null;
            lastSweepTs = null;
          } else if (isOnScreen && sweeping && !sweepRafId) {
            sweepRafId = requestAnimationFrame(tickSweep);
          }
        },
        { threshold: 0.01 }
      );
      io.observe(container);
    }

    let viewport = null;
    let viewer = null;
    if (v3d) {
      viewport = new v3d.StudioViewport(hostEl, {
        ariaLabel: "3D barrier articulated object",
      });
      await viewport.init();
      viewer = new v3d.BarrierRigViewer(viewport);
    }

    // SVG plot geometry
    const P = { l: 54, r: 22, t: 22, b: 38, w: 540, h: 264 };
    const uMin = -1.5;
    const uMax = 1.5;
    let yMin = -0.9;
    let yMax = 1.05;

    const mapX = (u) => P.l + ((u - uMin) / (uMax - uMin)) * (P.w - P.l - P.r);
    const mapY = (y) => P.t + ((yMax - clamp(y, yMin, yMax)) / (yMax - yMin)) * (P.h - P.t - P.b);

    let cursorLine = null;
    let cursorDot = null;
    let cursorGlow = null;

    function buildPlot(obj) {
      const b = obj.barrier;
      const plotH = P.h - P.t - P.b;
      const inRangeIdx = [];
      for (let i = 0; i < b.u.length; i += 1) {
        if (b.u[i] >= uMin - 0.01 && b.u[i] <= uMax + 0.01) inRangeIdx.push(i);
      }

      let loY = -0.5;
      let hiY = 0.6;
      for (const i of inRangeIdx) {
        if (b.B_pred[i] < loY) loY = b.B_pred[i];
        if (b.B_pred[i] > hiY) hiY = b.B_pred[i];
      }
      yMin = Math.min(-0.55, Math.floor((loY - 0.14) * 10) / 10);
      yMax = Math.max(0.55, Math.ceil((hiY + 0.18) * 10) / 10);

      const y0 = mapY(0);
      const x0 = mapX(0);
      const xTicks = [-1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5];
      const yTicks = [-0.8, -0.4, 0, 0.4, 0.8].filter((yt) => yt >= yMin - 0.02 && yt <= yMax + 0.02);

      const predPath = inRangeIdx
        .map((i, k) => `${k === 0 ? "M" : "L"}${mapX(b.u[i]).toFixed(1)},${mapY(b.B_pred[i]).toFixed(1)}`)
        .join(" ");

      let targetPath = "";
      const targetArr = b.d_target_rescaled || b.d_target;
      if (b.bounded && targetArr) {
        let started = false;
        targetPath = inRangeIdx
          .map((i) => {
            const v = targetArr[i];
            if (v === null || v === undefined || v > yMax + 0.05) return "";
            const cmd = started ? "L" : "M";
            started = true;
            return `${cmd}${mapX(b.u[i]).toFixed(1)},${mapY(v).toFixed(1)}`;
          })
          .filter(Boolean)
          .join(" ");
      }

      let validBand = "";
      if (b.bounded) {
        const xl = mapX(b.u_lo);
        const xh = mapX(b.u_hi);
        validBand = `
          <rect x="${xl.toFixed(1)}" y="${P.t}" width="${(xh - xl).toFixed(1)}" height="${plotH}" fill="${COLORS.green}" fill-opacity="0.12"></rect>
          <text x="${((xl + xh) / 2).toFixed(1)}" y="${P.t + 15}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#007A59">Valid [û<tspan dy="2.5" font-size="75%">lo</tspan><tspan dy="-2.5">, û</tspan><tspan dy="2.5" font-size="75%">hi</tspan><tspan dy="-2.5">]</tspan></text>
        `;
      } else {
        validBand = `
          <rect x="${P.l}" y="${y0.toFixed(1)}" width="${P.w - P.l - P.r}" height="${(P.h - P.b - y0).toFixed(1)}" fill="${COLORS.green}" fill-opacity="0.12"></rect>
          <text x="${(P.l + P.w - P.r) / 2}" y="${(y0 + 18).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#007A59">Strictly negative everywhere — unbounded 360° continuous joint</text>
        `;
      }

      const zeroDots = b.bounded
        ? `
          <circle cx="${mapX(b.u_lo).toFixed(1)}" cy="${y0.toFixed(1)}" r="5.5" fill="${COLORS.secondary}" stroke="#FFFFFF" stroke-width="2"></circle>
          <text x="${(mapX(b.u_lo) - 7).toFixed(1)}" y="${(y0 - 9).toFixed(1)}" text-anchor="end" font-size="11" font-weight="800" fill="${COLORS.secondary}">û<tspan dy="2.5" font-size="75%">lo</tspan></text>
          <circle cx="${mapX(b.u_hi).toFixed(1)}" cy="${y0.toFixed(1)}" r="5.5" fill="${COLORS.secondary}" stroke="#FFFFFF" stroke-width="2"></circle>
          <text x="${(mapX(b.u_hi) + 7).toFixed(1)}" y="${(y0 - 9).toFixed(1)}" text-anchor="start" font-size="11" font-weight="800" fill="${COLORS.secondary}">û<tspan dy="2.5" font-size="75%">hi</tspan></text>
        `
        : "";

      const bAt0 = interpArrays(b.u, b.B_pred, 0);

      svgEl.innerHTML = `
        <rect x="${P.l}" y="${P.t}" width="${P.w - P.l - P.r}" height="${plotH}" rx="4" fill="#FFFFFF" stroke="${COLORS.grid}"></rect>
        ${validBand}
        ${yTicks
          .map(
            (yt) => `
          <line x1="${P.l}" y1="${mapY(yt).toFixed(1)}" x2="${P.w - P.r}" y2="${mapY(yt).toFixed(1)}"
                stroke="${yt === 0 ? "#7B8794" : COLORS.grid}" stroke-width="${yt === 0 ? 1.4 : 1}"
                ${yt === 0 ? 'stroke-dasharray="5 4"' : ""}></line>
          <text x="${P.l - 8}" y="${(mapY(yt) + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="${COLORS.muted}">${yt === 0 ? "0" : yt.toFixed(1)}</text>
        `
          )
          .join("")}
        ${xTicks
          .map(
            (xt) => `
          <line x1="${mapX(xt).toFixed(1)}" y1="${P.t}" x2="${mapX(xt).toFixed(1)}" y2="${P.h - P.b}" stroke="${COLORS.grid}" stroke-width="0.9"></line>
          <text x="${mapX(xt).toFixed(1)}" y="${P.h - P.b + 16}" text-anchor="middle" font-size="10.5" fill="${COLORS.muted}">${xt === 0 ? "0" : xt.toFixed(1)}</text>
        `
          )
          .join("")}
        <line x1="${x0.toFixed(1)}" y1="${P.t}" x2="${x0.toFixed(1)}" y2="${P.h - P.b}" stroke="${COLORS.primary}" stroke-opacity="0.35" stroke-width="1.2" stroke-dasharray="3 3"></line>
        ${targetPath ? `<path d="${targetPath}" fill="none" stroke="#9AA5B1" stroke-width="1.8" stroke-dasharray="5 4"></path>` : ""}
        <path d="${predPath}" fill="none" stroke="${COLORS.primary}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"></path>
        ${zeroDots}
        <polygon points="${x0.toFixed(1)},${(mapY(bAt0) - 6).toFixed(1)} ${(x0 + 5.5).toFixed(1)},${mapY(bAt0).toFixed(1)} ${x0.toFixed(1)},${(mapY(bAt0) + 6).toFixed(1)} ${(x0 - 5.5).toFixed(1)},${mapY(bAt0).toFixed(1)}"
                 fill="${COLORS.fill}" stroke="#FFFFFF" stroke-width="1.4"></polygon>
        <line data-cursor-line x1="${x0.toFixed(1)}" y1="${P.t}" x2="${x0.toFixed(1)}" y2="${P.h - P.b}" stroke="${COLORS.primary}" stroke-width="1.8"></line>
        <circle data-cursor-glow cx="${x0.toFixed(1)}" cy="${mapY(bAt0).toFixed(1)}" r="11" fill="${COLORS.primary}" fill-opacity="0.18"></circle>
        <circle data-cursor-dot cx="${x0.toFixed(1)}" cy="${mapY(bAt0).toFixed(1)}" r="6" fill="${COLORS.primary}" stroke="#FFFFFF" stroke-width="2.2"></circle>

        <text x="${(P.l + P.w - P.r) / 2}" y="${P.h - 5}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${COLORS.ink}">Reduced coordinate u (drag curve to scrub)</text>
        <text x="15" y="${(P.t + P.h - P.b) / 2}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${COLORS.ink}" transform="rotate(-90 15 ${(P.t + P.h - P.b) / 2})">B(ẑ(u))</text>

        <g transform="translate(${P.w - P.r - (b.bounded ? 176 : 112)}, ${P.t + 6})">
          <rect x="0" y="0" width="${b.bounded ? 170 : 106}" height="22" rx="5" fill="rgba(255,255,255,0.92)" stroke="${COLORS.grid}"></rect>
          <line x1="8" y1="11" x2="24" y2="11" stroke="${COLORS.primary}" stroke-width="2.6"></line>
          <text x="29" y="14.5" font-size="10" font-weight="700" fill="${COLORS.ink}">Predicted</text>
          ${
            b.bounded
              ? `<line x1="88" y1="11" x2="104" y2="11" stroke="#9AA5B1" stroke-width="1.8" stroke-dasharray="4 3"></line>
                 <text x="109" y="14.5" font-size="10" font-weight="600" fill="${COLORS.muted}">Target d(u)</text>`
              : ""
          }
        </g>
      `;

      cursorLine = svgEl.querySelector("[data-cursor-line]");
      cursorDot = svgEl.querySelector("[data-cursor-dot]");
      cursorGlow = svgEl.querySelector("[data-cursor-glow]");
    }

    function updateState(u, instant3d = false) {
      currentU = clamp(Number(u), uMin, uMax);
      slider.value = currentU.toFixed(3);
      const obj = data.objects[activeKey];
      const b = obj.barrier;
      const bVal = interpArrays(b.u, b.B_pred, currentU);
      const cx = mapX(currentU);
      const cy = mapY(bVal);

      if (viewer) viewer.setU(currentU, instant3d);

      const isInvalid = b.bounded && bVal > 0.004;
      const nearLimit =
        b.bounded &&
        (Math.abs(currentU - b.u_lo) < 0.032 || Math.abs(currentU - b.u_hi) < 0.032);
      const dotColor = isInvalid ? COLORS.secondary : nearLimit ? COLORS.primary : COLORS.green;

      if (cursorLine && cursorDot && cursorGlow) {
        cursorLine.setAttribute("x1", cx.toFixed(1));
        cursorLine.setAttribute("x2", cx.toFixed(1));
        cursorDot.setAttribute("cx", cx.toFixed(1));
        cursorDot.setAttribute("cy", cy.toFixed(1));
        cursorGlow.setAttribute("cx", cx.toFixed(1));
        cursorGlow.setAttribute("cy", cy.toFixed(1));
        cursorLine.setAttribute("stroke", dotColor);
        cursorDot.setAttribute("fill", dotColor);
        cursorGlow.setAttribute("fill", dotColor);
      }

      vpEl.classList.toggle("is-invalid", isInvalid);

      // Highlight nearest jump button
      const loTgt = b.bounded ? b.u_lo : -1.0;
      const hiTgt = b.bounded ? b.u_hi : 1.0;
      const dLo = Math.abs(currentU - loTgt);
      const dIn = Math.abs(currentU);
      const dHi = Math.abs(currentU - hiTgt);
      const nearest = dLo <= dIn && dLo <= dHi ? "lo" : dHi <= dIn && dHi <= dLo ? "hi" : "in";
      jumpBtns.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.jump === nearest));
    }

    let loadSeq = 0;
    async function selectJoint(key) {
      activeKey = key;
      const obj = data.objects[key];
      const seq = ++loadSeq;

      pills.forEach((p) => {
        const on = p.dataset.barrierJoint === key;
        p.classList.toggle("is-active", on);
        p.setAttribute("aria-pressed", String(on));
      });

      if (obj.barrier.bounded) {
        jumpLabelLo.innerHTML = "û<sub>lo</sub>";
        jumpLabelHi.innerHTML = "û<sub>hi</sub>";
      } else {
        jumpLabelLo.textContent = "−u";
        jumpLabelHi.textContent = "+u";
      }

      buildPlot(obj);
      updateState(0.0, true);

      if (viewer) {
        loaderEl.classList.remove("is-hidden");
        await viewer.loadObject(obj, `static/models/${obj.model}`);
        if (seq !== loadSeq) return;
        viewer.setShowAxes(true);
        viewer.setU(currentU, true);
        loaderEl.classList.add("is-hidden");
      }
    }

    function startSweep() {
      sweeping = true;
      lastSweepTs = null;
      sweepBtn.setAttribute("aria-pressed", "true");
      sweepBtn.setAttribute("aria-label", "Pause auto-sweep");
      sweepBtn.innerHTML = SVG_ICONS.pause;
      if (isOnScreen && !sweepRafId) {
        sweepRafId = requestAnimationFrame(tickSweep);
      }
    }

    function stopSweep() {
      sweeping = false;
      if (sweepRafId) cancelAnimationFrame(sweepRafId);
      sweepRafId = null;
      lastSweepTs = null;
      sweepBtn.setAttribute("aria-pressed", "false");
      sweepBtn.setAttribute("aria-label", "Auto-sweep u");
      sweepBtn.innerHTML = SVG_ICONS.play;
    }

    function tickSweep(ts) {
      if (!sweeping || !isOnScreen) {
        sweepRafId = null;
        return;
      }
      if (lastSweepTs === null) lastSweepTs = ts;
      const dt = Math.min((ts - lastSweepTs) / 1000, 0.06);
      lastSweepTs = ts;
      const obj = data.objects[activeKey];
      const b = obj.barrier;
      const loBound = b.bounded ? Math.max(-0.55, b.u_lo - 0.24) : -1.35;
      const hiBound = b.bounded ? Math.min(0.55, b.u_hi + 0.24) : 1.35;
      const rate = b.bounded ? 0.36 : 0.72;
      let next = currentU + sweepDir * dt * rate;
      if (next >= hiBound) {
        next = hiBound;
        sweepDir = -1;
      } else if (next <= loBound) {
        next = loBound;
        sweepDir = 1;
      }
      updateState(next);
      sweepRafId = requestAnimationFrame(tickSweep);
    }

    // Direct pointer scrub on the SVG plot
    let draggingPlot = false;
    function scrubFromPointer(e) {
      const rect = svgEl.getBoundingClientRect();
      const svgX = ((e.clientX - rect.left) / rect.width) * P.w;
      const frac = clamp((svgX - P.l) / (P.w - P.l - P.r), 0, 1);
      updateState(uMin + frac * (uMax - uMin));
    }
    svgEl.addEventListener("pointerdown", (e) => {
      stopSweep();
      draggingPlot = true;
      svgEl.setPointerCapture(e.pointerId);
      scrubFromPointer(e);
    });
    svgEl.addEventListener("pointermove", (e) => {
      if (!draggingPlot) return;
      scrubFromPointer(e);
    });
    svgEl.addEventListener("pointerup", () => {
      draggingPlot = false;
    });
    svgEl.addEventListener("pointercancel", () => {
      draggingPlot = false;
    });

    pills.forEach((btn) =>
      btn.addEventListener("click", async () => {
        const wasSweeping = sweeping;
        stopSweep();
        await selectJoint(btn.dataset.barrierJoint);
        if (wasSweeping) startSweep();
      })
    );

    slider.addEventListener("input", () => {
      stopSweep();
      updateState(slider.value);
    });

    jumpBtns.forEach((btn) =>
      btn.addEventListener("click", () => {
        stopSweep();
        const b = data.objects[activeKey].barrier;
        const target =
          btn.dataset.jump === "lo"
            ? b.bounded
              ? b.u_lo
              : -1.0
            : btn.dataset.jump === "hi"
            ? b.bounded
              ? b.u_hi
              : 1.0
            : 0.0;
        updateState(target);
      })
    );

    sweepBtn.addEventListener("click", () => {
      if (sweeping) {
        stopSweep();
        return;
      }
      startSweep();
    });

    await selectJoint(activeKey);
    if (!v3d || !v3d.prefersReducedMotion()) {
      startSweep();
    }
  }

  // =========================================================================
  // 3. Interactive 3D Articulated Arm / K-Hierarchy Explorer (#hierarchy-explorer)
  // =========================================================================
  async function initHierarchyExplorer(container, v3d) {
    if (!container) return;
    const rig = await fetchJson("static/models/arm_hierarchy_rig.json");
    if (!rig || !rig.modes) {
      showFallbackImage(
        container,
        "static/images/hier_finger_k4.webp",
        "Pantin hierarchical articulation prediction across K=2, 3, 4",
        "Increasing K subdivides the articulated arm along its kinematic chain."
      );
      return;
    }

    const modeOrder = ["k2", "k3", "k4"];
    const MODE_SHORT = { k2: "K = 2", k3: "K = 3", k4: "K = 4" };

    let activeMode = rig.default_mode || "k4";
    const startT = rig.default_t ?? 0.55;

    container.innerHTML = `
      <div class="pantin-widget-card">
        <div class="widget-topbar-center">
          <div class="pantin-pills" role="group" aria-label="Cluster granularity K">
            ${modeOrder
              .map((mk) => {
                const on = mk === activeMode;
                return `<button type="button" class="pantin-pill${on ? " is-active" : ""}" data-arm-mode="${mk}" aria-pressed="${on}">${MODE_SHORT[mk]}</button>`;
              })
              .join("")}
          </div>
        </div>

        <div class="pantin-3d-viewport is-arm" data-arm-vp>
          <div class="pantin-3d-canvas-host" data-arm-host></div>
          <div class="pantin-3d-overlay" data-arm-loader>
            <div class="pantin-3d-spinner"></div>
            <span>Loading 3D…</span>
          </div>
        </div>

        <div class="slim-ctrl-bar">
          <button type="button" class="pantin-3d-play-btn" data-arm-play aria-pressed="false" aria-label="Play fold/unfold loop">
            ${SVG_ICONS.play}
          </button>
          <label for="pantin-arm-slider" class="pantin-3d-slider-label">Fold ↔ Unfold</label>
          <input id="pantin-arm-slider" class="pantin-range" type="range" min="0" max="1" step="0.005" value="${startT}" aria-label="Arm articulation fold to unfold">
        </div>
      </div>
    `;

    const hostEl = container.querySelector("[data-arm-host]");
    const loaderEl = container.querySelector("[data-arm-loader]");
    const modeBtns = Array.from(container.querySelectorAll("[data-arm-mode]"));
    const playBtn = container.querySelector("[data-arm-play]");
    const slider = container.querySelector("#pantin-arm-slider");

    function setPlayUi(on) {
      playBtn.setAttribute("aria-pressed", String(on));
      playBtn.setAttribute("aria-label", on ? "Pause fold/unfold loop" : "Play fold/unfold loop");
      playBtn.innerHTML = on ? SVG_ICONS.pause : SVG_ICONS.play;
    }

    const viewport = new v3d.StudioViewport(hostEl, {
      ariaLabel: "3D articulated arm kinematic hierarchy",
    });
    await viewport.init();

    const viewer = new v3d.ArticulatedRigViewer(viewport, {
      playSpeed: 1.15,
      onProgressUpdate: (t) => {
        slider.value = t.toFixed(3);
      },
    });
    await viewer.loadRig(rig, `static/models/${rig.model}`, {
      mode: activeMode,
      t: startT,
      useSwept: true,
    });
    loaderEl.classList.add("is-hidden");

    function selectMode(mk) {
      activeMode = mk;
      modeBtns.forEach((b) => {
        const on = b.dataset.armMode === mk;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      viewer.setMode(mk, { instant: false });
    }

    modeBtns.forEach((b) =>
      b.addEventListener("click", () => selectMode(b.dataset.armMode))
    );

    slider.addEventListener("input", () => {
      if (viewer.playing) {
        viewer.setPlaying(false);
        setPlayUi(false);
      }
      viewer.setSlider(Number(slider.value));
    });

    playBtn.addEventListener("click", () => {
      const next = !viewer.playing;
      viewer.setPlaying(next);
      setPlayUi(next);
    });

    if (!v3d.prefersReducedMotion()) {
      viewer.setPlaying(true);
      setPlayUi(true);
    }
  }

  // =========================================================================
  // 4. Synchronized 2-Panel 3D Feature Correspondence (#correspondence-3d)
  // =========================================================================
  async function initCorrespondence3D(container, v3d) {
    if (!container) return;
    const data = await fetchJson("static/models/gallery/corr_clouds.json?v=20261212d");
    if (!data || !data.pairs || !data.pairs.length) return;

    let activePairIdx = data.pairs.findIndex((p) => p.kind === "cross_pose");
    if (activePairIdx < 0) activePairIdx = 0;
    let activeMethod = "ours"; // "ours" | "partfield"
    let activeQueryIdx = 0;
    let pickedPtIdx = null;

    container.innerHTML = `
      <div class="pantin-widget-card">
        <div class="widget-topbar">
          <div class="pantin-pills" role="group" aria-label="Correspondence regime">
            ${data.pairs
              .map(
                (p, idx) =>
                  `<button type="button" class="pantin-pill${idx === activePairIdx ? " is-active" : ""}" data-corr-pair="${idx}" aria-pressed="${idx === activePairIdx}">${p.kind === "cross_pose" ? "Cross-Pose" : "Cross-Category"}</button>`
              )
              .join("")}
          </div>
          <div class="corr-landmarks" data-corr-landmarks></div>
          <div class="pantin-pills" role="group" aria-label="Feature encoder">
            <button type="button" class="pantin-pill is-active" data-corr-method="ours" aria-pressed="true"><span class="brand-name">Pantin</span></button>
            <button type="button" class="pantin-pill pantin-pill-baseline" data-corr-method="partfield" aria-pressed="false">PartField</button>
          </div>
        </div>

        <div class="corr-2up-grid">
          <div class="cmp-pane">
            <div class="cmp-pane-head">
              <span class="cmp-pane-method" data-corr-src-label>Query</span>
              <span class="cmp-pane-meta">Click any point</span>
            </div>
            <div class="pantin-3d-viewport is-corr" data-corr-vp="src">
              <div class="pantin-3d-canvas-host" data-corr-host="src"></div>
            </div>
          </div>

          <div class="cmp-pane">
            <div class="cmp-pane-head">
              <span class="cmp-pane-method is-ours" data-corr-tgt-label><span class="brand-name">Pantin</span></span>
            </div>
            <div class="pantin-3d-viewport is-corr" data-corr-vp="tgt">
              <div class="pantin-3d-canvas-host" data-corr-host="tgt"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    const pairBtns = Array.from(container.querySelectorAll("[data-corr-pair]"));
    const methodBtns = Array.from(container.querySelectorAll("[data-corr-method]"));
    const landmarksEl = container.querySelector("[data-corr-landmarks]");
    const srcLabelEl = container.querySelector("[data-corr-src-label]");
    const tgtLabelEl = container.querySelector("[data-corr-tgt-label]");

    const hosts = {
      src: container.querySelector('[data-corr-host="src"]'),
      tgt: container.querySelector('[data-corr-host="tgt"]'),
    };

    const viewports = {};
    let syncing = false;
    function syncFrom(sourceKey, pos, tgt) {
      if (syncing) return;
      syncing = true;
      for (const [k, vp] of Object.entries(viewports)) {
        if (k !== sourceKey) vp.syncCameraFrom(pos, tgt);
      }
      syncing = false;
    }

    for (const key of ["src", "tgt"]) {
      const vp = new v3d.StudioViewport(hosts[key], {
        ariaLabel: `3D correspondence point cloud (${key})`,
        onCameraChange: (pos, tgt) => syncFrom(key, pos, tgt),
      });
      await vp.init();
      viewports[key] = vp;
    }

    const clouds = {
      src: new v3d.PointCloudViewport(viewports.src, {
        onPick: (ptIdx) => handleCloudPick(ptIdx),
      }),
      tgt: new v3d.PointCloudViewport(viewports.tgt),
    };

    function getSimBytes(entry, key) {
      if (entry[key]) return entry[key];
      const b64 = entry[`${key}_b64`];
      if (!b64) return null;
      entry[key] = v3d.decodeBase64Bytes(b64);
      return entry[key];
    }

    function getPairNN(pair, key) {
      if (pair[key]) return pair[key];
      const b64 = pair[`${key}_u16_b64`];
      if (!b64) return null;
      pair[key] = v3d.decodeUint16Array(b64);
      return pair[key];
    }

    function updateMethodHeader() {
      const isOurs = activeMethod === "ours";
      tgtLabelEl.className = `cmp-pane-method ${isOurs ? "is-ours" : "is-base"}`;
      tgtLabelEl.innerHTML = isOurs
        ? '<span class="brand-name">Pantin</span>'
        : "PartField";
    }

    function applyLandmark(qIdx) {
      activeQueryIdx = qIdx;
      pickedPtIdx = null;
      const pair = data.pairs[activePairIdx];
      const q = pair.queries[qIdx];
      if (!q) return;

      landmarksEl.querySelectorAll("[data-corr-q]").forEach((b) => {
        const on = Number(b.dataset.corrQ) === qIdx;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });

      const entry = activeMethod === "ours" ? q.ours : q.partfield;
      clouds.src.colorBySimilarity(getSimBytes(entry, "sim_a") || getSimBytes(q.ours, "sim_a"));
      clouds.src.setMarker(q.source_idx, COLORS.secondary);
      clouds.tgt.colorBySimilarity(getSimBytes(entry, "sim_b"));
      clouds.tgt.setMarker(entry.match_idx, entry.semantic_hit ? COLORS.green : COLORS.secondary);
    }

    function handleCloudPick(ptIdx) {
      const pair = data.pairs[activePairIdx];
      const srcParts = clouds.src.parts;
      const tgtParts = clouds.tgt.parts;
      const srcPart = srcParts ? srcParts[ptIdx] : -1;

      // Match the clicked point's part to its corresponding landmark similarity map
      let matchedQIdx = pair.queries.findIndex(
        (q) => srcParts && srcParts[q.source_idx] === srcPart
      );
      if (matchedQIdx < 0) {
        let bestDist = Infinity;
        const c = clouds.src.coords;
        const px = c[ptIdx * 3];
        const py = c[ptIdx * 3 + 1];
        const pz = c[ptIdx * 3 + 2];
        pair.queries.forEach((q, qi) => {
          const si = q.source_idx;
          const d = Math.hypot(c[si * 3] - px, c[si * 3 + 1] - py, c[si * 3 + 2] - pz);
          if (d < bestDist) {
            bestDist = d;
            matchedQIdx = qi;
          }
        });
      }
      if (matchedQIdx < 0) matchedQIdx = 0;

      const nnKey = activeMethod === "ours" ? "ours_nn" : "partfield_nn";
      const nnArr = getPairNN(pair, nnKey);
      if (pair.supports_any_point_nn && nnArr) {
        activeQueryIdx = matchedQIdx;
        pickedPtIdx = ptIdx;
        landmarksEl.querySelectorAll("[data-corr-q]").forEach((b) => {
          const on = Number(b.dataset.corrQ) === matchedQIdx;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", String(on));
        });

        const q = pair.queries[matchedQIdx];
        const entry = activeMethod === "ours" ? q.ours : q.partfield;
        const matchIdx = nnArr[ptIdx];
        const hit = tgtParts ? tgtParts[matchIdx] === srcPart : true;

        clouds.src.colorBySimilarity(getSimBytes(entry, "sim_a") || getSimBytes(q.ours, "sim_a"));
        clouds.src.setMarker(ptIdx, COLORS.secondary);
        clouds.tgt.colorBySimilarity(getSimBytes(entry, "sim_b"));
        clouds.tgt.setMarker(matchIdx, hit ? COLORS.green : COLORS.secondary);
      } else {
        applyLandmark(matchedQIdx);
      }
    }

    function selectPair(idx) {
      activePairIdx = idx;
      pickedPtIdx = null;
      const pair = data.pairs[idx];
      pairBtns.forEach((b) => {
        const on = Number(b.dataset.corrPair) === idx;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });

      srcLabelEl.textContent = pair.source.label;
      const scale = pair.coord_scale || 10000;
      clouds.src.loadCloud(pair.source, scale);
      clouds.tgt.loadCloud(pair.target, scale);

      landmarksEl.innerHTML = pair.queries
        .map(
          (q, qi) =>
            `<button type="button" class="corr-landmark-btn${qi === 0 ? " is-active" : ""}" data-corr-q="${qi}" aria-pressed="${qi === 0}">${q.label.replace(/\s*\(Moving\)/i, "")}</button>`
        )
        .join("");
      landmarksEl.querySelectorAll("[data-corr-q]").forEach((b) => {
        b.addEventListener("click", () => applyLandmark(Number(b.dataset.corrQ)));
      });

      updateMethodHeader();
      applyLandmark(0);
    }

    pairBtns.forEach((b) =>
      b.addEventListener("click", () => selectPair(Number(b.dataset.corrPair)))
    );

    methodBtns.forEach((b) =>
      b.addEventListener("click", () => {
        activeMethod = b.dataset.corrMethod;
        methodBtns.forEach((btn) => {
          const on = btn.dataset.corrMethod === activeMethod;
          btn.classList.toggle("is-active", on);
          btn.setAttribute("aria-pressed", String(on));
        });
        updateMethodHeader();
        if (pickedPtIdx !== null) handleCloudPick(pickedPtIdx);
        else applyLandmark(activeQueryIdx);
      })
    );

    selectPair(activePairIdx);
  }

  // =========================================================================
  // 5. Synchronized 2-Up Selective Baseline Comparison (#compare-3d)
  // =========================================================================
  async function initCompare3D(container, v3d) {
    if (!container) return;
    const [toasterRig, ktreeRig, galData] = await Promise.all([
      fetchJson("static/models/gallery/cmp_toaster_oven_rig.json"),
      fetchJson("static/models/gallery/ktree_rig.json"),
      fetchJson("static/models/gallery/gallery_rigs.json"),
    ]);

    const findGal = (id) =>
      galData && galData.objects ? galData.objects.find((o) => o.id === id) : null;

    const cases = [
      toasterRig && {
        id: "toaster",
        label: "Toaster Oven",
        rig: toasterRig,
        oursMeta: "door + 2 racks + knobs",
        partMeta: "rips knob panel down with door",
      },
      ktreeRig && {
        id: "vault",
        label: "Depth-2 Vault Safe",
        rig: ktreeRig,
        oursMeta: "depth 2, door → dial & handle",
        partMeta: "depth 1, misses nested parts",
      },
      findGal("acd_desk") && {
        id: "desk",
        label: "Writing Desk",
        rig: findGal("acd_desk"),
        oursMeta: "6/6 parts",
        partMeta: "2/6 parts, misses 4 drawers",
      },
      findGal("lw_oven") && {
        id: "oven",
        label: "Wall Oven",
        rig: findGal("lw_oven"),
        oursMeta: "5/5 parts",
        partMeta: "2/5 parts, misses rack & knobs",
      },
    ].filter(Boolean);

    if (!cases.length) return;

    let activeIdx = 0;
    let sliderT = 0.68;

    container.innerHTML = `
      <div class="pantin-widget-card">
        <div class="widget-topbar-center">
          <div class="pantin-pills" role="group" aria-label="Failure-mode comparison objects">
            ${cases
              .map(
                (c, i) =>
                  `<button type="button" class="pantin-pill${i === 0 ? " is-active" : ""}" data-cmp-idx="${i}" aria-pressed="${i === 0}">${c.label}</button>`
              )
              .join("")}
          </div>
        </div>

        <div class="cmp-2up-grid">
          <div class="cmp-pane">
            <div class="cmp-pane-head">
              <span class="cmp-pane-method is-ours"><span class="brand-name">Pantin</span></span>
              <span class="cmp-pane-meta" data-cmp-ours-meta>${cases[0].oursMeta}</span>
            </div>
            <div class="pantin-3d-viewport is-cmp">
              <div class="pantin-3d-canvas-host" data-cmp-host="ours"></div>
              <div class="pantin-3d-overlay" data-cmp-loader="ours">
                <div class="pantin-3d-spinner"></div>
                <span>Loading 3D…</span>
              </div>
            </div>
          </div>

          <div class="cmp-pane">
            <div class="cmp-pane-head">
              <span class="cmp-pane-method is-base">Particulate</span>
              <span class="cmp-pane-meta" data-cmp-part-meta>${cases[0].partMeta}</span>
            </div>
            <div class="pantin-3d-viewport is-cmp">
              <div class="pantin-3d-canvas-host" data-cmp-host="part"></div>
              <div class="pantin-3d-overlay" data-cmp-loader="part">
                <div class="pantin-3d-spinner"></div>
                <span>Loading 3D…</span>
              </div>
            </div>
          </div>
        </div>

        <div class="slim-ctrl-bar">
          <button type="button" class="pantin-3d-play-btn" data-cmp-play aria-pressed="false" aria-label="Play comparison">
            ${SVG_ICONS.play}
          </button>
          <label for="pantin-cmp-slider" class="pantin-3d-slider-label">Articulate</label>
          <input id="pantin-cmp-slider" class="pantin-range" type="range" min="0" max="1" step="0.005" value="${sliderT}" aria-label="Articulation progress for both methods">
        </div>
      </div>
    `;

    const tabBtns = Array.from(container.querySelectorAll("[data-cmp-idx]"));
    const oursMetaEl = container.querySelector("[data-cmp-ours-meta]");
    const partMetaEl = container.querySelector("[data-cmp-part-meta]");
    const playBtn = container.querySelector("[data-cmp-play]");
    const slider = container.querySelector("#pantin-cmp-slider");
    const loaderOurs = container.querySelector('[data-cmp-loader="ours"]');
    const loaderPart = container.querySelector('[data-cmp-loader="part"]');

    let syncing = false;
    let vpOurs = null;
    let vpPart = null;

    vpOurs = new v3d.StudioViewport(container.querySelector('[data-cmp-host="ours"]'), {
      ariaLabel: "Pantin articulated prediction",
      onCameraChange: (pos, tgt) => {
        if (syncing || !vpPart) return;
        syncing = true;
        vpPart.syncCameraFrom(pos, tgt);
        syncing = false;
      },
    });
    vpPart = new v3d.StudioViewport(container.querySelector('[data-cmp-host="part"]'), {
      ariaLabel: "Particulate baseline prediction",
      onCameraChange: (pos, tgt) => {
        if (syncing || !vpOurs) return;
        syncing = true;
        vpOurs.syncCameraFrom(pos, tgt);
        syncing = false;
      },
    });
    await Promise.all([vpOurs.init(), vpPart.init()]);

    const vOurs = new v3d.ArticulatedRigViewer(vpOurs, {
      playSpeed: 1.0,
      showAxes: true,
      onProgressUpdate: (t) => {
        sliderT = t;
        slider.value = t.toFixed(3);
      },
    });
    const vPart = new v3d.ArticulatedRigViewer(vpPart, {
      playSpeed: 1.0,
      showAxes: true,
    });

    let isPlaying = false;
    function setPlayUi(on) {
      isPlaying = on;
      playBtn.setAttribute("aria-pressed", String(on));
      playBtn.setAttribute("aria-label", on ? "Pause comparison" : "Play comparison");
      playBtn.innerHTML = on ? SVG_ICONS.pause : SVG_ICONS.play;
    }

    let loadSeq = 0;
    async function selectCase(idx) {
      activeIdx = idx;
      const item = cases[idx];
      const seq = ++loadSeq;
      tabBtns.forEach((b) => {
        const on = Number(b.dataset.cmpIdx) === idx;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      oursMetaEl.textContent = item.oursMeta;
      partMetaEl.textContent = item.partMeta;
      loaderOurs.classList.remove("is-hidden");
      loaderPart.classList.remove("is-hidden");

      const glbUrl = `static/models/${item.rig.glb}`;
      await Promise.all([
        vOurs.loadRig(item.rig, glbUrl, { mode: "ours", t: sliderT, instantCamera: true }),
        vPart.loadRig(item.rig, glbUrl, { mode: "particulate", t: sliderT, instantCamera: true }),
      ]);
      if (seq !== loadSeq) return;
      loaderOurs.classList.add("is-hidden");
      loaderPart.classList.add("is-hidden");
      if (isPlaying) {
        vOurs.setPlaying(true);
        vPart.setPlaying(true);
      }
    }

    tabBtns.forEach((b) =>
      b.addEventListener("click", () => selectCase(Number(b.dataset.cmpIdx)))
    );

    slider.addEventListener("input", () => {
      if (isPlaying) {
        vOurs.setPlaying(false);
        vPart.setPlaying(false);
        setPlayUi(false);
      }
      sliderT = Number(slider.value);
      vOurs.setSlider(sliderT);
      vPart.setSlider(sliderT);
    });

    playBtn.addEventListener("click", () => {
      const next = !isPlaying;
      vOurs.setPlaying(next);
      vPart.setPlaying(next);
      setPlayUi(next);
    });

    await selectCase(0);
    if (!v3d.prefersReducedMotion()) {
      vOurs.setPlaying(true);
      vPart.setPlaying(true);
      setPlayUi(true);
    }
  }

  // =========================================================================
  // 5b. Animated 3D Failure Cases — 3 Compact Pairs Side-by-Side (Pantin | GT)
  // =========================================================================
  async function initFailures3D(container, v3d) {
    if (!container) return;
    const data = await fetchJson("static/models/gallery/failures_rigs.json");
    if (!data || !data.objects || !data.objects.length) return;

    const cases = data.objects;
    const camScales = [1.72, 1.72, 1.55];
    let sliderT = 0.0;

    function frameFailureRig(rig, factor = 1.7) {
      const cam = rig.camera || { position: [2.0, 0.85, 2.6], target: [0, 0, 0], fov: 36 };
      const tgt = cam.target ? [...cam.target] : [0, 0, 0];
      const pos = cam.position || [2.0, 0.85, 2.6];
      return {
        ...rig,
        camera: {
          target: tgt,
          position: [
            tgt[0] + (pos[0] - tgt[0]) * factor,
            tgt[1] + (pos[1] - tgt[1]) * factor,
            tgt[2] + (pos[2] - tgt[2]) * factor,
          ],
          fov: 40,
        },
      };
    }

    container.innerHTML = `
      <div class="teaser-3d-shell">
        <div class="teaser-trio-grid">
          ${cases
            .map(
              (c, idx) => `
            <div class="teaser-pair-card">
              <div class="teaser-pair-window is-failure-pair" data-fail-pair="${idx}">
                <div class="teaser-pair-half">
                  <span class="teaser-pair-tag is-ours-left${idx > 0 ? " is-repeat-tag" : ""}"><span class="brand-name">Pantin</span></span>
                  <div class="pantin-3d-canvas-host" data-fail-ours="${idx}"></div>
                </div>
                <div class="teaser-pair-half is-gt-half">
                  <span class="teaser-pair-tag is-gt-right${idx > 0 ? " is-repeat-tag" : ""}">Ground Truth</span>
                  <div class="pantin-3d-canvas-host" data-fail-gt="${idx}"></div>
                </div>
                <div class="pantin-3d-overlay" data-fail-loader="${idx}">
                  <div class="pantin-3d-spinner"></div>
                  <span>Loading 3D…</span>
                </div>
              </div>
              <div class="teaser-pair-caption">${c.title}</div>
            </div>
          `
            )
            .join("")}
        </div>

        <div class="slim-ctrl-bar">
          <button type="button" class="pantin-3d-play-btn" data-fail-play aria-pressed="false" aria-label="Play failure cases">
            ${SVG_ICONS.play}
          </button>
          <label for="pantin-fail-slider" class="pantin-3d-slider-label">Articulate</label>
          <input id="pantin-fail-slider" class="pantin-range" type="range" min="0" max="1" step="0.005" value="0" aria-label="Articulation progress across all failure cases">
        </div>
      </div>
    `;

    const playBtn = container.querySelector("[data-fail-play]");
    const slider = container.querySelector("#pantin-fail-slider");

    const allViewers = [];
    let isPlaying = false;

    function setPlayUi(on) {
      isPlaying = on;
      playBtn.setAttribute("aria-pressed", String(on));
      playBtn.setAttribute("aria-label", on ? "Pause failure cases" : "Play failure cases");
      playBtn.innerHTML = on ? SVG_ICONS.pause : SVG_ICONS.play;
    }

    await Promise.all(
      cases.map(async (item, idx) => {
        const oursHost = container.querySelector(`[data-fail-ours="${idx}"]`);
        const gtHost = container.querySelector(`[data-fail-gt="${idx}"]`);
        const loader = container.querySelector(`[data-fail-loader="${idx}"]`);

        let syncing = false;
        let vpOurs = null;
        let vpGt = null;

        vpOurs = new v3d.StudioViewport(oursHost, {
          ariaLabel: `${item.title} Pantin prediction`,
          onCameraChange: (pos, tgt) => {
            if (syncing || !vpGt) return;
            syncing = true;
            vpGt.syncCameraFrom(pos, tgt);
            syncing = false;
          },
        });
        vpGt = new v3d.StudioViewport(gtHost, {
          ariaLabel: `${item.title} ground truth`,
          onCameraChange: (pos, tgt) => {
            if (syncing || !vpOurs) return;
            syncing = true;
            vpOurs.syncCameraFrom(pos, tgt);
            syncing = false;
          },
        });
        await Promise.all([vpOurs.init(), vpGt.init()]);

        const rigFramed = frameFailureRig(item, camScales[idx] || 1.7);
        const glbUrl = `static/models/${item.glb}`;

        const vOurs = new v3d.ArticulatedRigViewer(vpOurs, {
          playSpeed: 0.95,
          showAxes: true,
          onProgressUpdate:
            idx === 0
              ? (t) => {
                  sliderT = t;
                  slider.value = t.toFixed(3);
                }
              : null,
        });
        const vGt = new v3d.ArticulatedRigViewer(vpGt, {
          playSpeed: 0.95,
          showAxes: true,
        });

        await Promise.all([
          vOurs.loadRig(rigFramed, glbUrl, { mode: "ours", t: sliderT, instantCamera: true }),
          vGt.loadRig(rigFramed, glbUrl, { mode: "gt", t: sliderT, instantCamera: true }),
        ]);
        loader.classList.add("is-hidden");
        allViewers.push(vOurs, vGt);
      })
    );

    slider.addEventListener("input", () => {
      if (isPlaying) {
        allViewers.forEach((v) => v.setPlaying(false));
        setPlayUi(false);
      }
      sliderT = Number(slider.value);
      allViewers.forEach((v) => v.setSlider(sliderT));
    });

    playBtn.addEventListener("click", () => {
      const next = !isPlaying;
      allViewers.forEach((v) => v.setPlaying(next));
      setPlayUi(next);
    });

    if (!v3d.prefersReducedMotion()) {
      allViewers.forEach((v) => v.setPlaying(true));
      setPlayUi(true);
    }
  }

  // =========================================================================
  // 6. Surflo-Style Tabbed Horizontal Bar Charts (#numbers-charts)
  // =========================================================================
  function initNumbersCharts(container) {
    if (!container) return;

    const GROUPS = [
      {
        id: "lightwheel",
        label: "Lightwheel",
        charts: [
          {
            title: "gIoU ↑ (rest)",
            max: 0.65,
            fmt: (v) => v.toFixed(3),
            rows: [
              { name: "Instruct-Particulate†", tag: "VLM", val: 0.583 },
              { name: "Pantin (K = GT)", tag: "Geo", val: 0.510, kind: "ours" },
              { name: "Pantin (K-free, Merge)", tag: "Geo", val: 0.510, kind: "kfree" },
              { name: "GRAM", tag: "VLM", val: 0.332 },
              { name: "Particulate", tag: "Geo", val: 0.332 },
              { name: "Articulate AnyMesh†", tag: "VLM", val: 0.172 },
              { name: "PartField", tag: "Geo", val: 0.079 },
            ],
          },
          {
            title: "mIoU ↑ (rest)",
            max: 0.8,
            fmt: (v) => v.toFixed(3),
            rows: [
              { name: "Instruct-Particulate†", tag: "VLM", val: 0.724 },
              { name: "Pantin (K = GT)", tag: "Geo", val: 0.664, kind: "ours" },
              { name: "GRAM", tag: "VLM", val: 0.580 },
              { name: "Particulate", tag: "Geo", val: 0.576 },
              { name: "Articulate AnyMesh†", tag: "VLM", val: 0.452 },
              { name: "URDF-Anything+", tag: "VLM", val: 0.378 },
              { name: "PhysX-Anything", tag: "VLM", val: 0.305 },
            ],
          },
          {
            title: "Articulated gIoU ↑",
            max: 0.65,
            fmt: (v) => v.toFixed(3),
            rows: [
              { name: "Instruct-Particulate†", tag: "VLM", val: 0.542 },
              { name: "Pantin (K = GT)", tag: "Geo", val: 0.482, kind: "ours" },
              { name: "Pantin (K-free, Merge)", tag: "Geo", val: 0.481, kind: "kfree" },
              { name: "GRAM", tag: "VLM", val: 0.313 },
              { name: "Particulate", tag: "Geo", val: 0.305 },
              { name: "Articulate AnyMesh†‡", tag: "VLM", val: 0.158 },
              { name: "FAMOS‡", tag: "Geo", val: 0.027 },
            ],
          },
          {
            title: "Joint Recall @ 10° (JR@10 ↑)",
            max: 65,
            fmt: (v) => `${v.toFixed(1)}%`,
            rows: [
              { name: "Pantin (K = GT)", tag: "Geo", val: 57.0, kind: "ours" },
              { name: "Pantin (K-free, Merge)", tag: "Geo", val: 49.9, kind: "kfree" },
              { name: "Particulate", tag: "Geo", val: 35.2 },
              { name: "GRAM", tag: "VLM", val: 34.9 },
              { name: "PhysX-Anything", tag: "VLM", val: 26.9 },
              { name: "URDF-Anything", tag: "VLM", val: 12.9 },
              { name: "FAMOS", tag: "Geo", val: 10.7 },
            ],
          },
        ],
      },
      {
        id: "acd",
        label: "ACD",
        charts: [
          {
            title: "gIoU ↑ (rest)",
            max: 0.7,
            fmt: (v) => v.toFixed(3),
            rows: [
              { name: "Pantin (K = GT)", tag: "Geo", val: 0.638, kind: "ours" },
              { name: "Pantin (K-free, HDBSCAN)", tag: "Geo", val: 0.606, kind: "kfree" },
              { name: "GRAM", tag: "VLM", val: 0.434 },
              { name: "Particulate", tag: "Geo", val: 0.345 },
              { name: "PartField", tag: "Geo", val: 0.284 },
              { name: "URDF-Anything+", tag: "VLM", val: 0.194 },
              { name: "URDF-Anything", tag: "VLM", val: 0.172 },
            ],
          },
          {
            title: "mIoU ↑ (rest)",
            max: 0.8,
            fmt: (v) => v.toFixed(3),
            rows: [
              { name: "Pantin (K = GT)", tag: "Geo", val: 0.733, kind: "ours" },
              { name: "GRAM", tag: "VLM", val: 0.604 },
              { name: "Particulate", tag: "Geo", val: 0.542 },
              { name: "URDF-Anything+", tag: "VLM", val: 0.462 },
              { name: "PhysX-Anything", tag: "VLM", val: 0.451 },
              { name: "PartField", tag: "Geo", val: 0.438 },
              { name: "FAMOS", tag: "Geo", val: 0.372 },
            ],
          },
          {
            title: "Articulated gIoU ↑",
            max: 0.7,
            fmt: (v) => v.toFixed(3),
            rows: [
              { name: "Pantin (K = GT)", tag: "Geo", val: 0.629, kind: "ours" },
              { name: "Pantin (K-free, HDBSCAN)", tag: "Geo", val: 0.598, kind: "kfree" },
              { name: "GRAM", tag: "VLM", val: 0.421 },
              { name: "Particulate", tag: "Geo", val: 0.337 },
              { name: "URDF-Anything+", tag: "VLM", val: 0.191 },
              { name: "PhysX-Anything", tag: "VLM", val: 0.135 },
              { name: "FAMOS‡", tag: "Geo", val: 0.131 },
            ],
          },
          {
            title: "Joint Recall @ 10° (JR@10 ↑)",
            max: 55,
            fmt: (v) => `${v.toFixed(1)}%`,
            rows: [
              { name: "GRAM", tag: "VLM", val: 44.3 },
              { name: "Pantin (K = GT)", tag: "Geo", val: 34.5, kind: "ours" },
              { name: "Particulate", tag: "Geo", val: 30.1 },
              { name: "PhysX-Anything", tag: "VLM", val: 28.6 },
              { name: "URDF-Anything+", tag: "VLM", val: 14.6 },
              { name: "URDF-Anything", tag: "VLM", val: 14.0 },
              { name: "FAMOS", tag: "Geo", val: 12.4 },
            ],
          },
        ],
      },
      {
        id: "partnet",
        label: "PartNet-Mobility",
        charts: [
          {
            title: "gIoU ↑ (rest)",
            max: 1.0,
            fmt: (v) => v.toFixed(3),
            rows: [
              { name: "Pantin (K = GT)", tag: "Geo", val: 0.927, kind: "ours" },
              { name: "Pantin (K-free, Silh.)", tag: "Geo", val: 0.921, kind: "kfree" },
              { name: "Particulate", tag: "Geo", val: 0.880 },
              { name: "GRAM", tag: "VLM", val: 0.408 },
              { name: "Articulate AnyMesh†", tag: "VLM", val: 0.383 },
              { name: "URDF-Anything+", tag: "VLM", val: 0.357 },
              { name: "URDF-Anything", tag: "VLM", val: 0.319 },
            ],
          },
          {
            title: "mIoU ↑ (rest)",
            max: 1.0,
            fmt: (v) => v.toFixed(3),
            rows: [
              { name: "Pantin (K = GT)", tag: "Geo", val: 0.936, kind: "ours" },
              { name: "Particulate", tag: "Geo", val: 0.884 },
              { name: "GRAM", tag: "VLM", val: 0.637 },
              { name: "URDF-Anything+", tag: "VLM", val: 0.565 },
              { name: "Articulate AnyMesh†", tag: "VLM", val: 0.542 },
              { name: "PhysX-Anything", tag: "VLM", val: 0.499 },
              { name: "FAMOS", tag: "Geo", val: 0.477 },
            ],
          },
          {
            title: "Articulated gIoU ↑",
            max: 1.0,
            fmt: (v) => v.toFixed(3),
            rows: [
              { name: "Pantin (K = GT)", tag: "Geo", val: 0.896, kind: "ours" },
              { name: "Pantin (K-free, Silh.)", tag: "Geo", val: 0.890, kind: "kfree" },
              { name: "Particulate", tag: "Geo", val: 0.843 },
              { name: "GRAM", tag: "VLM", val: 0.402 },
              { name: "Articulate AnyMesh†‡", tag: "VLM", val: 0.378 },
              { name: "URDF-Anything+", tag: "VLM", val: 0.347 },
              { name: "FAMOS‡", tag: "Geo", val: 0.292 },
            ],
          },
          {
            title: "Joint Recall @ 10° (JR@10 ↑)",
            max: 100,
            fmt: (v) => `${v.toFixed(1)}%`,
            rows: [
              { name: "Particulate", tag: "Geo", val: 99.4 },
              { name: "Pantin (K = GT)", tag: "Geo", val: 90.4, kind: "ours" },
              { name: "PhysX-Anything", tag: "VLM", val: 51.2 },
              { name: "URDF-Anything", tag: "VLM", val: 39.2 },
              { name: "GRAM", tag: "VLM", val: 28.3 },
              { name: "URDF-Anything+", tag: "VLM", val: 26.5 },
              { name: "FAMOS", tag: "Geo", val: 25.3 },
            ],
          },
        ],
      },
      {
        id: "nested",
        label: "Nested Chains (Depth ≥ 2)",
        charts: [
          {
            title: "Lightwheel Nested — Depth ≥ 2 ↑",
            max: 85,
            fmt: (v) => `${v.toFixed(1)}%`,
            rows: [
              { name: "Pantin (K = GT)", tag: "Geo", val: 81.0, kind: "ours" },
              { name: "GRAM", tag: "VLM", val: 52.4 },
              { name: "ArtLLM", tag: "VLM", val: 27.0 },
              { name: "Particulate", tag: "Geo", val: 17.5 },
              { name: "SIMART", tag: "Geo", val: 3.2 },
            ],
          },
          {
            title: "Artiverse Nested — Depth ≥ 2 ↑",
            max: 85,
            fmt: (v) => `${v.toFixed(1)}%`,
            rows: [
              { name: "Pantin (K = GT)", tag: "Geo", val: 76.7, kind: "ours" },
              { name: "Particulate", tag: "Geo", val: 42.0 },
              { name: "ArtLLM", tag: "VLM", val: 30.7 },
              { name: "GRAM", tag: "VLM", val: 27.3 },
              { name: "SIMART", tag: "Geo", val: 1.3 },
            ],
          },
        ],
      },
    ];

    let activeId = "lightwheel";

    container.innerHTML = `
      <div class="quant-wrap">
        <div class="quant-topbar">
          <div class="pantin-pills" role="tablist" aria-label="Benchmark metrics">
            ${GROUPS.map(
              (g, i) =>
                `<button type="button" class="pantin-pill${i === 0 ? " is-active" : ""}" role="tab" aria-selected="${i === 0}" data-q-tab="${g.id}">${g.label}</button>`
            ).join("")}
          </div>
        </div>
        <div class="quant-charts-grid" data-q-grid></div>
        <p class="quant-note">
          † Quoted from commercial VLM API papers. ‡ Uses GT ranges for Art. gIoU. Both <span class="brand-name">Pantin</span> (<em>K</em> = GT) and automatic <em>K</em>-free clustering outperform Particulate on segmentation and recall.
        </p>
      </div>
    `;

    const tabs = Array.from(container.querySelectorAll("[data-q-tab]"));
    const gridEl = container.querySelector("[data-q-grid]");

    function render(id) {
      activeId = id;
      const g = GROUPS.find((x) => x.id === id) || GROUPS[0];
      tabs.forEach((b) => {
        const on = b.dataset.qTab === id;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", String(on));
      });
      gridEl.innerHTML = g.charts
        .map(
          (ch) => `
          <div>
            <h4 class="quant-chart-title">${ch.title}</h4>
            <div class="quant-rows">
              ${ch.rows
                .map((r) => {
                  const pct = clamp((r.val / ch.max) * 100, 1.5, 100).toFixed(1);
                  const cls =
                    r.kind === "ours"
                      ? " is-ours"
                      : r.kind === "kfree"
                      ? " is-ours-kfree"
                      : "";
                  return `
                    <div class="quant-row${cls}">
                      <span class="quant-method">
                        <span>${brandify(r.name)}</span>
                        <span class="quant-tag">${r.tag}</span>
                      </span>
                      <span class="quant-bar-track"><span class="quant-bar-fill" style="--w:${pct}%"></span></span>
                      <span class="quant-val">${ch.fmt(r.val)}</span>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </div>
        `
        )
        .join("");
    }

    tabs.forEach((b) => b.addEventListener("click", () => render(b.dataset.qTab)));
    render(activeId);
  }

  // =========================================================================
  // 7. Interactive Pareto SVG Chart (JR@10 vs Runtime — unchanged & rock-solid)
  // =========================================================================
  function initParetoChart(container, data) {
    if (!container || !data || !data.benchmarks) return;
    const benchOrder = ["lightwheel", "partnet_test", "acd_test"];
    let activeBench = "lightwheel";
    const showMultipose = true;

    const LABEL_OFFSETS = {
      lightwheel: {
        "Pantin (1 pose)": [-10, -12, "end"],
        Particulate: [-10, -10, "end"],
        FAMOS: [4, -12, "start"],
        PartField: [10, 4, "start"],
        GRAM: [0, -12, "middle"],
        "URDF-Anything+": [0, -12, "middle"],
        "URDF-Anything": [10, 5, "start"],
        "PhysX-Anything": [-10, 4, "end"],
      },
      partnet_test: {
        "Pantin (1 pose)": [10, 14, "start"],
        Particulate: [-10, 4, "end"],
        FAMOS: [4, -12, "start"],
        PartField: [10, 4, "start"],
        GRAM: [10, 5, "start"],
        "URDF-Anything+": [-10, 4, "end"],
        "URDF-Anything": [-10, -10, "end"],
        "PhysX-Anything": [-10, 4, "end"],
      },
      acd_test: {
        "Pantin (1 pose)": [-10, -12, "end"],
        Particulate: [-10, 4, "end"],
        FAMOS: [4, -12, "start"],
        PartField: [10, 4, "start"],
        GRAM: [0, -12, "middle"],
        "URDF-Anything+": [0, -12, "middle"],
        "URDF-Anything": [0, 17, "middle"],
        "PhysX-Anything": [-10, 4, "end"],
      },
    };

    container.innerHTML = `
      <div class="pantin-widget-card pareto-wrap">
        <div class="widget-topbar">
          <div class="pantin-pills" role="tablist" aria-label="Pareto benchmark">
            ${benchOrder
              .map(
                (id, idx) =>
                  `<button type="button" class="pantin-pill${idx === 0 ? " is-active" : ""}" role="tab" aria-selected="${idx === 0}" data-pareto-bench="${id}">${data.benchmarks[id].title}</button>`
              )
              .join("")}
          </div>
        </div>

        <span data-pareto-sub hidden></span>

        <div class="pareto-svg-box" data-pareto-box>
          <svg class="pareto-svg" viewBox="0 0 820 400" role="img" aria-label="Pareto scatter chart of joint recall at 10 degrees versus per-object runtime in seconds" data-pareto-svg></svg>
          <div class="pareto-tooltip" role="tooltip" data-pareto-tip></div>
        </div>

        <div class="pareto-legend">
          <span class="pareto-legend-item">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.5" fill="${COLORS.primary}"></circle></svg>
            <span class="brand-name">Pantin</span> (1 pose, K = GT)
          </span>
          <span class="pareto-legend-item">
            <svg width="26" height="14" viewBox="0 0 26 14" aria-hidden="true"><line x1="1" y1="7" x2="25" y2="7" stroke="${COLORS.primary}" stroke-width="2"></line><polygon points="13,2 18,7 13,12 8,7" fill="#FFFFFF" stroke="${COLORS.primary}" stroke-width="1.8"></polygon></svg>
            <span class="brand-name">Pantin</span> multi-pose vote (N poses)
          </span>
          <span class="pareto-legend-item">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="2" y="2" width="10" height="10" rx="1.5" fill="${COLORS.secondary}"></rect></svg>
            Geometry-only baselines
          </span>
          <span class="pareto-legend-item">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><polygon points="7,1.5 13,12.5 1,12.5" fill="${COLORS.green}"></polygon></svg>
            VLM-guided baselines
          </span>
          <span class="pareto-legend-item">
            <svg width="24" height="10" viewBox="0 0 24 10" aria-hidden="true"><line x1="1" y1="5" x2="23" y2="5" stroke="#6B7280" stroke-width="1.8" stroke-dasharray="3 3"></line></svg>
            Single-pose Pareto frontier
          </span>
        </div>

        <p class="pareto-footnote">
          Wall-clock seconds per object on a single GPU (model load excluded; <span class="brand-name">Pantin</span> timed on an A40: 0.5 s network forward + CPU clustering &amp; refinement). PartField predicts no joints and is shown at 0% for runtime reference. Multi-pose voting observes <em>N</em> articulated poses unavailable to single-pose baselines.
        </p>
      </div>
    `;

    const tabs = Array.from(container.querySelectorAll("[data-pareto-bench]"));
    const subEl = container.querySelector("[data-pareto-sub]");
    const svgBox = container.querySelector("[data-pareto-box]");
    const svgEl = container.querySelector("[data-pareto-svg]");
    const tipEl = container.querySelector("[data-pareto-tip]");

    const P = { l: 64, r: 28, t: 22, b: 50, w: 820, h: 400 };
    const logMin = Math.log10(0.3);
    const logMax = Math.log10(950);

    const mapX = (sec) =>
      P.l + ((Math.log10(clamp(sec, 0.3, 950)) - logMin) / (logMax - logMin)) * (P.w - P.l - P.r);
    const mapY = (jr) => P.t + ((105 - clamp(jr, -4, 105)) / 109) * (P.h - P.t - P.b);

    function showTooltip(pt, anchorEl) {
      const rows = [
        ["JR@10 ↑", `${pt.jr10.toFixed(1)}%`],
        ["Runtime ↓", `${pt.seconds < 1 ? pt.seconds.toFixed(2) : pt.seconds.toFixed(1)} s / obj`],
      ];
      if (pt.ae !== null && pt.ae !== undefined) rows.push(["Mean AE ↓", `${pt.ae.toFixed(1)}°`]);
      if (pt.giou !== null && pt.giou !== undefined) rows.push(["Rest gIoU ↑", pt.giou.toFixed(3)]);
      if (pt.art !== null && pt.art !== undefined) rows.push(["Art. gIoU ↑", pt.art.toFixed(3)]);
      if (pt.hin !== null && pt.hin !== undefined) rows.push(["Hinge limits ↑", `${pt.hin.toFixed(1)}%`]);

      tipEl.innerHTML = `
        <div class="pareto-tooltip-title">${brandify(pt.title)}</div>
        ${rows
          .map(
            ([k, v]) =>
              `<div class="pareto-tooltip-row"><span>${k}</span><strong>${v}</strong></div>`
          )
          .join("")}
        ${pt.meta ? `<div class="pareto-tooltip-meta">${pt.meta}</div>` : ""}
      `;

      const boxRect = svgBox.getBoundingClientRect();
      const ptRect = anchorEl.getBoundingClientRect();
      let left = ptRect.left - boxRect.left + ptRect.width / 2 + 12;
      let top = ptRect.top - boxRect.top - 14;
      tipEl.classList.add("is-visible");
      const tipW = tipEl.offsetWidth || 230;
      const tipH = tipEl.offsetHeight || 110;
      if (left + tipW > boxRect.width - 8) {
        left = ptRect.left - boxRect.left - tipW - 12;
      }
      left = Math.max(8, left);
      top = clamp(top, 8, Math.max(8, boxRect.height - tipH - 8));
      tipEl.style.left = `${left}px`;
      tipEl.style.top = `${top}px`;
    }

    function hideTooltip() {
      tipEl.classList.remove("is-visible");
    }

    function renderChart() {
      const bench = data.benchmarks[activeBench];
      subEl.textContent = `${bench.title} — ${bench.subtitle}`;
      const offsets = LABEL_OFFSETS[activeBench] || {};

      const xTicks = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500];
      const yTicks = [0, 25, 50, 75, 100];

      let frontierPath = "";
      if (bench.frontier.length > 1) {
        const pts = [];
        bench.frontier.forEach((f, idx) => {
          const fx = mapX(f.seconds);
          const fy = mapY(f.jr10);
          if (idx === 0) {
            pts.push(`M${fx.toFixed(1)},${fy.toFixed(1)}`);
          } else {
            const prevY = mapY(bench.frontier[idx - 1].jr10);
            pts.push(`L${fx.toFixed(1)},${prevY.toFixed(1)}`);
            pts.push(`L${fx.toFixed(1)},${fy.toFixed(1)}`);
          }
        });
        frontierPath = pts.join(" ");
      }

      const mpCurve = bench.pantin_multipose || [];
      const mpPath = mpCurve
        .map((p, idx) => `${idx === 0 ? "M" : "L"}${mapX(p.seconds).toFixed(1)},${mapY(p.jr10).toFixed(1)}`)
        .join(" ");

      const interactivePoints = [];

      const baselineMarks = bench.baselines
        .map((m, idx) => {
          const cx = mapX(m.seconds);
          const cy = mapY(m.jr10);
          const col = m.group === "geometry" ? COLORS.secondary : COLORS.green;
          const off = offsets[m.name] || [9, 4, "start"];
          const pid = `base-${idx}`;
          interactivePoints.push({
            id: pid,
            title: m.name,
            seconds: m.seconds,
            jr10: m.jr10,
            ae: m.ae,
            giou: m.giou,
            art: m.art,
            meta: `${m.group === "geometry" ? "Geometry-only" : "VLM-guided"}${m.gpu ? ` (${m.gpu})` : ""}`,
          });

          const shape =
            m.group === "geometry"
              ? `<rect x="${(cx - 5.5).toFixed(1)}" y="${(cy - 5.5).toFixed(1)}" width="11" height="11" rx="1.5" fill="${col}" stroke="#FFFFFF" stroke-width="1.5"></rect>`
              : `<polygon points="${cx.toFixed(1)},${(cy - 6.8).toFixed(1)} ${(cx + 6.5).toFixed(1)},${(cy + 5.2).toFixed(1)} ${(cx - 6.5).toFixed(1)},${(cy + 5.2).toFixed(1)}" fill="${col}" stroke="#FFFFFF" stroke-width="1.5"></polygon>`;

          return `
            <g class="pareto-point" tabindex="0" data-pid="${pid}" aria-label="${m.name}: JR@10 ${m.jr10}%, ${m.seconds} seconds">
              <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="13" fill="transparent"></circle>
              ${shape}
              <text x="${(cx + off[0]).toFixed(1)}" y="${(cy + off[1]).toFixed(1)}" text-anchor="${off[2]}" font-size="11.5" font-weight="600" fill="${COLORS.ink}" paint-order="stroke" stroke="#FCFDFF" stroke-width="3.5" stroke-linejoin="round">${m.name}</text>
            </g>
          `;
        })
        .join("");

      const mpMarks = showMultipose
        ? mpCurve
            .slice(1)
            .map((p, idx) => {
              const cx = mapX(p.seconds);
              const cy = mapY(p.jr10);
              const pid = `mp-${idx}`;
              const labelDy = activeBench === "lightwheel" ? 17 : -11;
              interactivePoints.push({
                id: pid,
                title: `Pantin (${p.n} poses voted)`,
                seconds: p.seconds,
                jr10: p.jr10,
                ae: p.ae,
                hin: p.hin,
                meta: `Multi-pose voting over N=${p.n} poses (rest-pose parts kept)`,
              });
              return `
                <g class="pareto-point" tabindex="0" data-pid="${pid}" aria-label="Pantin ${p.n} poses: JR@10 ${p.jr10}%, ${p.seconds} seconds">
                  <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="12" fill="transparent"></circle>
                  <polygon points="${cx.toFixed(1)},${(cy - 5.5).toFixed(1)} ${(cx + 5.5).toFixed(1)},${cy.toFixed(1)} ${cx.toFixed(1)},${(cy + 5.5).toFixed(1)} ${(cx - 5.5).toFixed(1)},${cy.toFixed(1)}"
                           fill="#FFFFFF" stroke="${COLORS.primary}" stroke-width="2"></polygon>
                  ${
                    p.n === 2 || p.n === 8 || p.n === 32 || (activeBench === "acd_test" && p.n === 16)
                      ? `<text x="${cx.toFixed(1)}" y="${(cy + labelDy).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${COLORS.primary}">N=${p.n}</text>`
                      : ""
                  }
                </g>
              `;
            })
            .join("")
        : "";

      const ps = bench.pantin_single;
      const px = mapX(ps.seconds);
      const py = mapY(ps.jr10);
      const pOff = offsets["Pantin (1 pose)"] || [-10, -10, "end"];
      interactivePoints.push({
        id: "pantin-1",
        title: "Pantin (1 pose, Ours)",
        seconds: ps.seconds,
        jr10: ps.jr10,
        ae: ps.ae,
        giou: ps.giou,
        art: ps.art,
        meta: `K = GT (${ps.gpu})`,
      });

      svgEl.innerHTML = `
        <rect x="${P.l}" y="${P.t}" width="${P.w - P.l - P.r}" height="${P.h - P.t - P.b}" fill="#FCFDFF" stroke="${COLORS.grid}"></rect>
        ${yTicks
          .map(
            (yt) => `
          <line x1="${P.l}" y1="${mapY(yt).toFixed(1)}" x2="${P.w - P.r}" y2="${mapY(yt).toFixed(1)}" stroke="${COLORS.grid}" stroke-width="1"></line>
          <text x="${P.l - 10}" y="${(mapY(yt) + 4).toFixed(1)}" text-anchor="end" font-size="11.5" fill="${COLORS.muted}">${yt}%</text>
        `
          )
          .join("")}
        ${xTicks
          .map(
            (xt) => `
          <line x1="${mapX(xt).toFixed(1)}" y1="${P.t}" x2="${mapX(xt).toFixed(1)}" y2="${P.h - P.b}" stroke="${COLORS.grid}" stroke-width="1"></line>
          <text x="${mapX(xt).toFixed(1)}" y="${P.h - P.b + 18}" text-anchor="middle" font-size="11.5" fill="${COLORS.muted}">${xt}s</text>
        `
          )
          .join("")}

        ${frontierPath ? `<path d="${frontierPath}" fill="none" stroke="#6B7280" stroke-width="1.8" stroke-dasharray="4 4"></path>` : ""}
        ${showMultipose && mpPath ? `<path d="${mpPath}" fill="none" stroke="${COLORS.primary}" stroke-width="2.2" stroke-opacity="0.85"></path>` : ""}
        ${baselineMarks}
        ${mpMarks}

        <g class="pareto-point" tabindex="0" data-pid="pantin-1" aria-label="Pantin single pose: JR@10 ${ps.jr10}%, ${ps.seconds} seconds">
          <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="14" fill="${COLORS.primary}" fill-opacity="0.14"></circle>
          <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="7.2" fill="${COLORS.primary}" stroke="#FFFFFF" stroke-width="2"></circle>
          <text x="${(px + pOff[0]).toFixed(1)}" y="${(py + pOff[1]).toFixed(1)}" text-anchor="${pOff[2]}" font-size="13.5" font-weight="700" font-family="'STIX Two Text', 'Times New Roman', Times, serif" style="font-variant-caps: small-caps; font-feature-settings: 'smcp' 1;" fill="${COLORS.primary}">Pantin</text>
        </g>

        <text x="${(P.l + P.w - P.r) / 2}" y="${P.h - 10}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${COLORS.ink}">Wall-clock seconds per object (log scale, one GPU) ↓</text>
        <text x="18" y="${(P.t + P.h - P.b) / 2}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${COLORS.ink}" transform="rotate(-90 18 ${(P.t + P.h - P.b) / 2})">Joint Recall @ 10° (JR@10 ↑)</text>
      `;

      const byId = Object.fromEntries(interactivePoints.map((p) => [p.id, p]));
      svgEl.querySelectorAll(".pareto-point").forEach((el) => {
        const pt = byId[el.dataset.pid];
        if (!pt) return;
        el.addEventListener("mouseenter", () => showTooltip(pt, el));
        el.addEventListener("focus", () => showTooltip(pt, el));
        el.addEventListener("mouseleave", hideTooltip);
        el.addEventListener("blur", hideTooltip);
      });
    }

    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeBench = btn.dataset.paretoBench;
        tabs.forEach((b) => {
          const on = b.dataset.paretoBench === activeBench;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", String(on));
        });
        hideTooltip();
        renderChart();
      });
    });

    renderChart();
  }

  // =========================================================================
  // 8. Generic Accessible Tab Switchers ([data-tabs])
  // =========================================================================
  function initTabGroup(group) {
    const btns = Array.from(group.querySelectorAll("[data-tab-btn]"));
    const panels = Array.from(group.querySelectorAll("[data-tab-panel]"));
    if (!btns.length || !panels.length) return;

    function activate(tabId, focusBtn) {
      btns.forEach((b) => {
        const on = b.dataset.tabBtn === tabId;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
        if (on && focusBtn) b.focus();
      });
      panels.forEach((p) => {
        const on = p.dataset.tabPanel === tabId;
        p.hidden = !on;
        p.classList.toggle("is-active", on);
      });
    }

    btns.forEach((b, idx) => {
      b.addEventListener("click", () => activate(b.dataset.tabBtn, false));
      b.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const dir = e.key === "ArrowRight" ? 1 : -1;
          const next = btns[(idx + dir + btns.length) % btns.length];
          activate(next.dataset.tabBtn, true);
        }
      });
    });

    const initial =
      btns.find((b) => b.getAttribute("aria-selected") === "true" || b.classList.contains("is-active")) ||
      btns[0];
    if (initial) activate(initial.dataset.tabBtn, false);
  }

  // =========================================================================
  // Bootstrap on DOMContentLoaded
  // =========================================================================
  document.addEventListener("DOMContentLoaded", async () => {
    // 1. Non-WebGL widgets mount immediately with zero external dependency
    document.querySelectorAll("[data-tabs]").forEach(initTabGroup);

    document.querySelectorAll("[data-splat-showcase]").forEach((root) => {
      const btns = Array.from(root.querySelectorAll("[data-splat-idx]"));
      const items = Array.from(root.querySelectorAll("[data-splat-item]"));
      btns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = btn.dataset.splatIdx;
          btns.forEach((b) => {
            const on = b.dataset.splatIdx === idx;
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-selected", String(on));
          });
          items.forEach((it) => {
            const on = it.dataset.splatItem === idx;
            it.classList.toggle("is-active", on);
            if (on) {
              const vid = it.querySelector("video");
              if (vid && vid.paused) vid.play().catch(() => {});
            }
          });
        });
      });
    });

    const numbersEl = document.querySelector("#numbers-charts");
    if (numbersEl) initNumbersCharts(numbersEl);

    const paretoContainers = new Set(
      document.querySelectorAll('[data-widget="pareto-chart"], #pareto-chart')
    );
    if (paretoContainers.size) {
      const paretoData = await fetchJson("static/data/pareto.json", FALLBACK_PARETO);
      paretoContainers.forEach((el) => initParetoChart(el, paretoData));
    }

    // 2. Dynamically load unified 3D Three.js engine with graceful fallback
    let v3d = null;
    try {
      const mod = await import(VIEWER3D_URL);
      if (mod && mod.isWebGLAvailable()) {
        await mod.studioEngine.ensureReady();
        v3d = mod;
      }
    } catch (err) {
      console.warn("[Pantin 3D] Falling back to static visuals:", err);
      v3d = null;
    }

    const safeMount = (el, fn, fallbackImg, fallbackAlt, fallbackCap) => {
      if (!el) return Promise.resolve();
      if (!v3d) {
        if (fallbackImg && !el.querySelector("img")) {
          showFallbackImage(el, fallbackImg, fallbackAlt, fallbackCap);
        }
        return Promise.resolve();
      }
      return fn(el, v3d).catch((err) => {
        console.warn("[Pantin 3D] Widget mount error:", err);
        if (fallbackImg) showFallbackImage(el, fallbackImg, fallbackAlt, fallbackCap);
      });
    };

    await Promise.all([
      safeMount(
        document.querySelector("#teaser-3d"),
        initTeaser3D,
        "static/images/teaser.webp",
        "Pantin teaser overview"
      ),
      safeMount(
        document.querySelector("#hierarchy-explorer"),
        initHierarchyExplorer,
        "static/images/hier_finger_k4.webp",
        "Kinematic hierarchy across K = 2, 3, 4"
      ),
      safeMount(
        document.querySelector("#correspondence-3d"),
        initCorrespondence3D,
        "static/images/cross_correspondence.webp",
        "Cross-pose and cross-category correspondence"
      ),
      safeMount(
        document.querySelector("#barrier-explorer"),
        initBarrierExplorer,
        "static/images/barrier_rev_in.webp",
        "Barrier and latent flow explorer"
      ),
      safeMount(
        document.querySelector("#compare-3d"),
        initCompare3D,
        "static/images/gallery.webp",
        "Head-to-head comparison against Particulate"
      ),
      safeMount(
        document.querySelector("#failures-3d"),
        initFailures3D,
        "static/images/failure_cases.webp",
        "Failure cases: Pantin vs Ground Truth"
      ),
    ]);
  });
})();
