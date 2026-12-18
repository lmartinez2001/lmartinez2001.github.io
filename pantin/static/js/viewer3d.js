// Studio-grade 60-FPS Three.js WebGL Engine for the Pantin Project Webpage
// Architecture:
// - Single shared offscreen WebGLRenderer blitted to per-viewport 2D canvases
//   (strictly 1 WebGL context for the entire page — zero browser context-limit failures)
// - IntersectionObserver + document.visibilitychange automatically pauses rAF when off-screen
// - Unified exact Product-of-Exponentials (PoE) SE(3) forward kinematics:
//     L(j, q) = T(pivot) * R(axis, q) * T(-pivot)  [revolute / continuous]
//     L(j, q) = T(q * axis)                        [prismatic]
//     W(j)    = W(parent(j)) * L(j, q)             [root-first composition]
// - Smooth frame-rate-independent exponential damping (1 - exp(-lambda * dt))
// - Matte-satin studio PBR materials matching Pantin's Okabe-Ito palette

export const PANTIN_PALETTE = Object.freeze({
  primary: "#0072B2",
  secondary: "#D55E00",
  fill: "#E69F00",
  green: "#009E73",
  sky: "#56B4E9",
  purple: "#CC79A7",
  clay: "#B8C2CC",
  clayDark: "#9AA5B1",
  bg: "#F8FAFC",
  ink: "#1F242B",
});

export function dampAlpha(lambda, dt) {
  return 1 - Math.exp(-lambda * Math.min(Math.max(dt, 0), 0.1));
}

export function isWebGLAvailable() {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    if (!gl) return false;
    const ext = gl.getExtension("WEBGL_lose_context");
    if (ext) ext.loseContext();
    return true;
  } catch (_) {
    return false;
  }
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Lazy ESM loader for Three.js + addons via index.html importmap
let _threePromise = null;
export function loadThree() {
  if (_threePromise) return _threePromise;
  _threePromise = (async () => {
    const [THREE, gltfMod, orbitMod] = await Promise.all([
      import("three"),
      import("three/addons/loaders/GLTFLoader.js"),
      import("three/addons/controls/OrbitControls.js"),
    ]);
    return {
      THREE,
      GLTFLoader: gltfMod.GLTFLoader,
      OrbitControls: orbitMod.OrbitControls,
    };
  })().catch((err) => {
    _threePromise = null;
    throw err;
  });
  return _threePromise;
}

// ============================================================================
// Shared Single-Context WebGL Studio Engine
// ============================================================================
class SharedStudioEngine {
  constructor() {
    this.THREE = null;
    this.GLTFLoader = null;
    this.OrbitControls = null;
    this.renderer = null;
    this.loader = null;
    this.sharedW = 2;
    this.sharedH = 2;
    this.viewports = new Set();
    this.visibleViewports = new Set();
    this.gltfCache = new Map();
    this.rafId = null;
    this.lastTs = null;
    this.elapsed = 0;
    this.contextLost = false;
    this._initPromise = null;
    this._io = null;

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          this._stopLoop();
        } else {
          this._maybeStartLoop();
        }
      });
    }
  }

  async ensureReady() {
    if (this.renderer) return this;
    if (this._initPromise) return this._initPromise;
    this._initPromise = (async () => {
      if (!isWebGLAvailable()) {
        throw new Error("WebGL is unavailable in this browser.");
      }
      const { THREE, GLTFLoader, OrbitControls } = await loadThree();
      this.THREE = THREE;
      this.GLTFLoader = GLTFLoader;
      this.OrbitControls = OrbitControls;

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false,
      });
      // Explicit physical-pixel management so setViewport/scissor align 1:1 with 2D blit
      renderer.setPixelRatio(1);
      renderer.setSize(this.sharedW, this.sharedH, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.autoClear = false;

      renderer.domElement.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        this.contextLost = true;
        this._stopLoop();
      });
      renderer.domElement.addEventListener("webglcontextrestored", () => {
        this.contextLost = false;
        this._maybeStartLoop();
      });

      this.renderer = renderer;
      this.loader = new GLTFLoader();

      if (typeof IntersectionObserver !== "undefined") {
        this._io = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              const vp = entry.target.__pantinViewport;
              if (!vp) continue;
              const vis = entry.isIntersecting && entry.intersectionRatio > 0;
              vp.isVisible = vis;
              if (vis) {
                this.visibleViewports.add(vp);
              } else {
                this.visibleViewports.delete(vp);
              }
            }
            if (this.visibleViewports.size > 0) {
              this._maybeStartLoop();
            } else {
              this._stopLoop();
            }
          },
          { rootMargin: "120px 0px", threshold: [0, 0.01] }
        );
      }

      return this;
    })();
    return this._initPromise;
  }

  register(viewport) {
    this.viewports.add(viewport);
    if (this._io && viewport.hostEl) {
      viewport.hostEl.__pantinViewport = viewport;
      this._io.observe(viewport.hostEl);
    } else {
      viewport.isVisible = true;
      this.visibleViewports.add(viewport);
      this._maybeStartLoop();
    }
  }

  unregister(viewport) {
    this.viewports.delete(viewport);
    this.visibleViewports.delete(viewport);
    if (this._io && viewport.hostEl) {
      this._io.unobserve(viewport.hostEl);
      delete viewport.hostEl.__pantinViewport;
    }
    if (this.visibleViewports.size === 0) {
      this._stopLoop();
    }
  }

  async loadGLB(url) {
    await this.ensureReady();
    if (!this.gltfCache.has(url)) {
      const p = new Promise((resolve, reject) => {
        this.loader.load(url, resolve, undefined, reject);
      }).catch((err) => {
        this.gltfCache.delete(url);
        throw err;
      });
      this.gltfCache.set(url, p);
    }
    const gltf = await this.gltfCache.get(url);
    return gltf.scene.clone(true);
  }

  _ensureSharedBuffer(pw, ph) {
    if (pw > this.sharedW || ph > this.sharedH) {
      this.sharedW = Math.max(this.sharedW, pw);
      this.sharedH = Math.max(this.sharedH, ph);
      this.renderer.setSize(this.sharedW, this.sharedH, false);
    }
  }

  _maybeStartLoop() {
    if (this.rafId !== null || this.contextLost) return;
    if (typeof document !== "undefined" && document.hidden) return;
    if (this.visibleViewports.size === 0) return;
    this.lastTs = null;
    this.rafId = requestAnimationFrame(this._tick);
  }

  _stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.lastTs = null;
  }

  _tick = (ts) => {
    this.rafId = null;
    if (this.contextLost || (typeof document !== "undefined" && document.hidden)) return;
    if (this.visibleViewports.size === 0) return;

    if (this.lastTs === null) this.lastTs = ts;
    const dt = Math.min(Math.max((ts - this.lastTs) / 1000, 0.001), 0.06);
    this.lastTs = ts;
    this.elapsed += dt;

    const renderer = this.renderer;
    const glCanvas = renderer.domElement;

    for (const vp of this.visibleViewports) {
      if (!vp.isVisible || vp.disposed) continue;
      if (vp.pixelW < 2 || vp.pixelH < 2) continue;

      vp._step(dt, this.elapsed);

      const pw = vp.pixelW;
      const ph = vp.pixelH;
      this._ensureSharedBuffer(pw, ph);

      // WebGL y=0 is bottom; placing viewport at y = sharedH - ph renders into top-left (0,0) of 2D canvas
      const glY = this.sharedH - ph;
      renderer.setScissorTest(true);
      renderer.setViewport(0, glY, pw, ph);
      renderer.setScissor(0, glY, pw, ph);
      renderer.setClearColor(vp.bgColor, 1);
      renderer.clear(true, true, true);
      renderer.render(vp.scene, vp.camera);

      vp.ctx2d.drawImage(glCanvas, 0, 0, pw, ph, 0, 0, pw, ph);
    }

    this.rafId = requestAnimationFrame(this._tick);
  };
}

export const studioEngine = new SharedStudioEngine();

// ============================================================================
// Reusable Studio 3D Viewport
// ============================================================================
export class StudioViewport {
  constructor(hostEl, options = {}) {
    this.hostEl = hostEl;
    this.options = options;
    this.isVisible = false;
    this.disposed = false;
    this.pixelW = 0;
    this.pixelH = 0;
    this.cssW = 0;
    this.cssH = 0;
    this.updateCallback = null;
    this.defaultCamPos = null;
    this.defaultTarget = null;
    this._resettingCam = false;
    this._ro = null;
    this._onInteract = options.onInteract || null;
    this._onCameraChange = options.onCameraChange || null;
    this._didInteract = false;
    this._suppressSync = false;

    this.canvas = document.createElement("canvas");
    this.canvas.setAttribute("aria-label", options.ariaLabel || "Interactive 3D visualization");
    this.hostEl.appendChild(this.canvas);
    this.ctx2d = this.canvas.getContext("2d", { alpha: false });
  }

  async init() {
    await studioEngine.ensureReady();
    const { THREE, OrbitControls } = studioEngine;
    this.THREE = THREE;

    this.bgColor = new THREE.Color(this.options.bgColor || PANTIN_PALETTE.bg);
    this.scene = new THREE.Scene();
    this.scene.background = this.bgColor;

    this.camera = new THREE.PerspectiveCamera(this.options.fov || 36, 1.4, 0.02, 80);
    this.camera.position.set(1.8, 1.3, 2.2);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.085;
    this.controls.rotateSpeed = 0.78;
    this.controls.zoomSpeed = 0.85;
    this.controls.panSpeed = 0.65;
    this.controls.minDistance = 0.45;
    this.controls.maxDistance = 16;

    this.controls.addEventListener("start", () => {
      this._resettingCam = false;
      if (!this._didInteract) {
        this._didInteract = true;
        if (this._onInteract) this._onInteract();
      }
    });

    this.controls.addEventListener("change", () => {
      if (!this._suppressSync && this._onCameraChange) {
        this._onCameraChange(this.camera.position, this.controls.target);
      }
    });

    this.canvas.addEventListener("dblclick", () => {
      this.resetCamera();
    });

    this._setupStudioLights();
    this._setupGround();

    this.contentGroup = new THREE.Group();
    this.scene.add(this.contentGroup);

    this._updateSize();
    if (typeof ResizeObserver !== "undefined") {
      this._ro = new ResizeObserver(() => this._updateSize());
      this._ro.observe(this.hostEl);
    }

    studioEngine.register(this);
    return this;
  }

  _setupStudioLights() {
    const { THREE } = this;

    const hemi = new THREE.HemisphereLight(0xf8fbff, 0xd4dde7, 1.15);
    hemi.position.set(0, 6, 0);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 1.48);
    key.position.set(3.2, 5.0, 3.8);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 20;
    const d = 2.8;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    key.shadow.radius = 3.0;
    this.scene.add(key);
    this.keyLight = key;

    const fill = new THREE.DirectionalLight(0xe6f2fa, 0.58);
    fill.position.set(-3.6, 2.2, 2.2);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight(0xfff5e8, 0.46);
    rim.position.set(-1.6, 3.0, -4.0);
    this.scene.add(rim);
  }

  _setupGround() {
    const { THREE } = this;
    this.groundGroup = new THREE.Group();

    const shadowGeo = new THREE.CircleGeometry(3.2, 64);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.1 });
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.receiveShadow = true;
    this.groundGroup.add(shadowDisc);

    if (this.options.hideGround) {
      this.groundGroup.visible = false;
    }

    this.scene.add(this.groundGroup);
  }

  _updateSize() {
    const rect = this.hostEl.getBoundingClientRect();
    const w = Math.max(0, Math.round(rect.width));
    const h = Math.max(0, Math.round(rect.height));
    if (w < 2 || h < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.max(2, Math.round(w * dpr));
    const ph = Math.max(2, Math.round(h * dpr));
    if (pw !== this.pixelW || ph !== this.pixelH) {
      this.cssW = w;
      this.cssH = h;
      this.pixelW = pw;
      this.pixelH = ph;
      this.canvas.width = pw;
      this.canvas.height = ph;
      if (this.camera) {
        this.camera.aspect = pw / ph;
        this.camera.updateProjectionMatrix();
      }
    }
  }

  setCameraPreset(positionArr, targetArr = [0, 0, 0], fov = null, instant = true) {
    const { THREE } = this;
    if (fov && this.camera.fov !== fov) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
    const pos = new THREE.Vector3(...positionArr);
    const tgt = new THREE.Vector3(...targetArr);
    this.defaultCamPos = pos.clone();
    this.defaultTarget = tgt.clone();
    if (instant) {
      this._resettingCam = false;
      this._suppressSync = true;
      this.camera.position.copy(pos);
      this.controls.target.copy(tgt);
      this.controls.update();
      this._suppressSync = false;
    } else {
      this._resettingCam = true;
    }
  }

  syncCameraFrom(posVec, targetVec) {
    this._resettingCam = false;
    this._suppressSync = true;
    this.camera.position.copy(posVec);
    this.controls.target.copy(targetVec);
    this.controls.update();
    this._suppressSync = false;
  }

  configureGround(groundY, radius = 1.25, centerX = 0, centerZ = 0) {
    this.groundGroup.position.set(centerX, groundY, centerZ);
    const sd = Math.max(radius * 2.4, 2.0);
    this.keyLight.shadow.camera.left = -sd;
    this.keyLight.shadow.camera.right = sd;
    this.keyLight.shadow.camera.top = sd;
    this.keyLight.shadow.camera.bottom = -sd;
    this.keyLight.shadow.camera.updateProjectionMatrix();
  }

  fitCameraFromRig(rig, opts = {}) {
    const boundsMin =
      (opts.useSwept && rig.swept_bounds && rig.swept_bounds.min) ||
      (rig.normalization && rig.normalization.bounds_min) ||
      [-1, -1, -1];
    const boundsMax =
      (opts.useSwept && rig.swept_bounds && rig.swept_bounds.max) ||
      (rig.normalization && rig.normalization.bounds_max) ||
      [1, 1, 1];

    const cx = (boundsMin[0] + boundsMax[0]) * 0.5;
    const cz = (boundsMin[2] + boundsMax[2]) * 0.5;
    const dx = boundsMax[0] - boundsMin[0];
    const dy = boundsMax[1] - boundsMin[1];
    const dz = boundsMax[2] - boundsMin[2];
    const radius = Math.max(Math.hypot(dx, dy, dz) * 0.5, 0.6);

    const groundY = (opts.groundY !== undefined ? opts.groundY : boundsMin[1]) - 0.012;
    this.configureGround(groundY, Math.max(dx, dz) * 0.65, cx, cz);

    this.controls.minDistance = Math.max(radius * 0.55, 0.45);
    this.controls.maxDistance = Math.max(radius * 5.2, 8.0);

    if (rig.camera && rig.camera.position) {
      this.setCameraPreset(
        rig.camera.position,
        rig.camera.target || [0, 0, 0],
        rig.camera.fov || 36,
        opts.instant !== false
      );
    }
  }

  resetCamera() {
    if (!this.defaultCamPos || !this.defaultTarget) return;
    this._resettingCam = true;
  }

  setUpdateCallback(fn) {
    this.updateCallback = fn;
  }

  _step(dt, elapsed) {
    if (this._resettingCam && this.defaultCamPos && this.defaultTarget) {
      const a = dampAlpha(9, dt);
      this.camera.position.lerp(this.defaultCamPos, a);
      this.controls.target.lerp(this.defaultTarget, a);
      if (
        this.camera.position.distanceTo(this.defaultCamPos) < 0.004 &&
        this.controls.target.distanceTo(this.defaultTarget) < 0.004
      ) {
        this.camera.position.copy(this.defaultCamPos);
        this.controls.target.copy(this.defaultTarget);
        this._resettingCam = false;
      }
    }

    if (this.updateCallback) {
      this.updateCallback(dt, elapsed);
    }

    this.controls.update();
  }

  dispose() {
    this.disposed = true;
    studioEngine.unregister(this);
    if (this._ro) this._ro.disconnect();
    if (this.controls) this.controls.dispose();
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}

// ============================================================================
// Materials, Geometry Helpers & 3D Joint Axis Gizmos
// ============================================================================
export function createStudioMaterial(THREE, colorHex, overrides = {}) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    roughness: 0.52,
    metalness: 0.05,
    vertexColors: false,
    side: THREE.DoubleSide,
    ...overrides,
  });
}

export function applyMaterialToNode(node, material, opts = {}) {
  node.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.material = material;
    obj.castShadow = opts.castShadow !== false;
    obj.receiveShadow = opts.receiveShadow !== false;
    if (obj.geometry && !obj.geometry.attributes.normal) {
      obj.geometry.computeVertexNormals();
    }
  });
}

export function cloneAsGhost(THREE, sourceNode, colorHex = PANTIN_PALETTE.primary, opacity = 0.22) {
  const ghost = sourceNode.clone(true);
  const ghostMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    roughness: 0.62,
    metalness: 0.0,
    transparent: true,
    opacity,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  ghost.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.material = ghostMat;
    obj.castShadow = false;
    obj.receiveShadow = false;
  });
  return { group: ghost, material: ghostMat };
}

/**
 * Sleek 3D joint axis arrow gizmo at rest-frame `pivot` oriented along unit `axis`.
 * Updating `holder` with `W_parent` keeps the gizmo locked onto the exact
 * parent-transformed pivot and axis during composed kinematic motion.
 */
export function createJointAxisGizmo(THREE, joint, options = {}) {
  const isPrismatic = joint.type === "prismatic";
  const colorHex =
    options.color || (isPrismatic ? PANTIN_PALETTE.secondary : PANTIN_PALETTE.primary);
  const length = options.length ?? 0.46;
  const radius = options.radius ?? 0.012;

  const holder = new THREE.Group();
  const local = new THREE.Group();
  holder.add(local);

  const axisVec = new THREE.Vector3(...(joint.axis || [0, 1, 0]));
  if (axisVec.lengthSq() < 1e-10) {
    axisVec.set(0, 1, 0);
  } else {
    axisVec.normalize();
  }
  const pivotVec = new THREE.Vector3(...(joint.pivot || [0, 0, 0]));

  local.position.copy(pivotVec);
  local.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axisVec);

  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    emissive: new THREE.Color(colorHex),
    emissiveIntensity: 0.24,
    roughness: 0.34,
    metalness: 0.1,
  });

  const shaftLen = length * 0.82;
  const shaftGeo = new THREE.CylinderGeometry(radius, radius, shaftLen, 16);
  const shaft = new THREE.Mesh(shaftGeo, mat);
  shaft.position.y = length * 0.1;
  local.add(shaft);

  const headH = length * 0.22;
  const headR = radius * 2.75;
  const coneGeo = new THREE.ConeGeometry(headR, headH, 18);
  const cone = new THREE.Mesh(coneGeo, mat);
  cone.position.y = length * 0.1 + shaftLen * 0.5 + headH * 0.42;
  local.add(cone);

  if (isPrismatic) {
    const cone2 = new THREE.Mesh(coneGeo, mat);
    cone2.rotation.z = Math.PI;
    cone2.position.y = length * 0.1 - shaftLen * 0.5 - headH * 0.42;
    local.add(cone2);
  } else {
    const dotGeo = new THREE.SphereGeometry(radius * 2.1, 16, 16);
    const dot = new THREE.Mesh(dotGeo, mat);
    local.add(dot);

    const arcR = radius * 6.4;
    const arcGeo = new THREE.TorusGeometry(arcR, radius * 0.72, 10, 28, Math.PI * 1.35);
    arcGeo.rotateX(Math.PI / 2);
    const arc = new THREE.Mesh(arcGeo, mat);
    local.add(arc);
  }

  holder.userData.gizmoMaterial = mat;
  holder.userData.localGroup = local;
  return holder;
}

// ============================================================================
// Unified Product-of-Exponentials (PoE) SE(3) Forward Kinematics
// ============================================================================
// Local rest-frame rigid transform:
//   Revolute / Continuous: L(j, q) = T(p) * R(axis, q) * T(-p)
//   Prismatic:             L(j, q) = T(q * axis)
// Composed root-first world transform:
//   W(j) = W(parent(j)) * L(j, q)
// Exact conjugation identity: M'_j(q) * W_parent === W_parent * L(j, q),
// guaranteeing every child link rotates around its exact parent-transformed
// pivot W_parent(p) and parent-transformed axis R_parent * axis!

export function makeLocalJointMatrix(THREE, type, pivotArr, axisArr, value, targetMat) {
  const out = targetMat || new THREE.Matrix4();
  if (!type || type === "fixed" || Math.abs(value) < 1e-12) {
    return out.identity();
  }
  const axis = new THREE.Vector3(axisArr[0], axisArr[1], axisArr[2]);
  if (axis.lengthSq() < 1e-12) {
    return out.identity();
  }
  axis.normalize();

  if (type === "prismatic") {
    return out.makeTranslation(axis.x * value, axis.y * value, axis.z * value);
  }

  // Revolute or continuous: T(p) * R(axis, value) * T(-p)
  const px = pivotArr[0];
  const py = pivotArr[1];
  const pz = pivotArr[2];
  const rot = new THREE.Matrix4().makeRotationAxis(axis, value);
  const tPos = new THREE.Matrix4().makeTranslation(px, py, pz);
  const tNeg = new THREE.Matrix4().makeTranslation(-px, -py, -pz);
  return out.copy(tPos).multiply(rot).multiply(tNeg);
}

/**
 * Computes composed world matrices W[key] for every joint in a rig mode.
 * Supports BOTH key conventions seamlessly:
 *   - integer IDs (`id: 0, 1, 2`, `parent: -1 | 0 | 1`) as in teaser/ktree/gallery
 *   - string node IDs (`node: "link_0"`, `parent: null | "link_0"`) as in arm_hierarchy
 * Also supports moving depth-1 joints with `parent: -1` (world parent = I).
 */
export function computeComposedFK(THREE, joints, qByKey) {
  const byKey = new Map();
  const keyOf = (j) => (j.id !== undefined ? j.id : j.node);
  for (const j of joints) byKey.set(keyOf(j), j);

  const worldMats = new Map();
  const parentMats = new Map();
  const visiting = new Set();

  function resolve(k) {
    if (worldMats.has(k)) return worldMats.get(k);
    if (visiting.has(k)) {
      const idM = new THREE.Matrix4();
      worldMats.set(k, idM);
      parentMats.set(k, idM.clone());
      return idM;
    }
    visiting.add(k);

    const j = byKey.get(k);
    if (!j) {
      const idM = new THREE.Matrix4();
      worldMats.set(k, idM);
      parentMats.set(k, idM.clone());
      return idM;
    }

    const pKey = j.parent;
    const hasParent =
      pKey !== null && pKey !== undefined && pKey !== -1 && byKey.has(pKey);
    const pMat = hasParent ? resolve(pKey) : new THREE.Matrix4();
    parentMats.set(k, pMat);

    const q = qByKey instanceof Map ? qByKey.get(k) ?? 0 : qByKey[k] ?? 0;
    let wMat;
    if (j.type && j.type !== "fixed" && Math.abs(q) > 1e-12) {
      const lMat = makeLocalJointMatrix(
        THREE,
        j.type,
        j.pivot || [0, 0, 0],
        j.axis || [0, 1, 0],
        q
      );
      wMat = new THREE.Matrix4().copy(pMat).multiply(lMat);
    } else {
      wMat = new THREE.Matrix4().copy(pMat);
    }

    worldMats.set(k, wMat);
    visiting.delete(k);
    return wMat;
  }

  for (const j of joints) resolve(keyOf(j));
  return { worldMats, parentMats };
}

export function findGLBNode(sceneRoot, nodeName) {
  if (!nodeName) return null;
  const exact = sceneRoot.getObjectByName(nodeName);
  if (exact) return exact;
  const targetLower = String(nodeName).toLowerCase();
  let found = null;
  sceneRoot.traverse((obj) => {
    if (found) return;
    const n = (obj.name || "").toLowerCase();
    if (n === targetLower || n.startsWith(`${targetLower}_`) || n.startsWith(`${targetLower}.`)) {
      found = obj;
    }
  });
  return found;
}

function disposeProceduralGroup(group) {
  const seenGeos = new Set();
  const seenMats = new Set();
  group.traverse((obj) => {
    if (obj.geometry && !seenGeos.has(obj.geometry)) {
      seenGeos.add(obj.geometry);
      obj.geometry.dispose();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m && !seenMats.has(m)) {
          seenMats.add(m);
          m.dispose();
        }
      }
    }
  });
}

// ============================================================================
// Unified Articulated Rig Viewer
// Powers: Arm Hierarchy (K=2..4 + Particulate), Hero Teaser Cabinet,
//         Depth-2 Nested Vault Chest (ktree), and 6-Object Qualitative Gallery
// ============================================================================
export class ArticulatedRigViewer {
  constructor(viewport, options = {}) {
    this.vp = viewport;
    this.THREE = viewport.THREE;
    this.options = options;
    this.rig = null;
    this.modelRoot = null;
    this.axisRoot = new this.THREE.Group();
    this.vp.scene.add(this.axisRoot);

    this.nodeMap = new Map(); // nodeName -> { object, restMat, material, targetColor, curPos, curQuat, blendPose }
    this.activeModeKey = null;
    this.appearanceMode = "parts"; // "input" | "feature" | "parts" (used by teaser)
    this.sliderT = 0.5;
    this.playing = false;
    this.playPhase = 0;
    this.showAxes = options.showAxes !== false;

    // Smooth per-joint kinematic state for true-arc damping across K=2<->3<->4
    this.jointStates = new Map(); // jointKey -> { currentQ, targetQ, lastActiveGeom }
    this.gizmos = new Map(); // jointKey -> { holder, targetScale, currentScale }
    this._lastTopologySig = "";
    this._onProgressUpdate = options.onProgressUpdate || null;
  }

  async loadRig(rig, glbUrl, loadOpts = {}) {
    const { THREE } = this;
    this.rig = rig;

    // Clear previous model, per-instance materials, and gizmos cleanly
    if (this.modelRoot) {
      this.vp.contentGroup.remove(this.modelRoot);
      this.modelRoot = null;
    }
    for (const entry of this.nodeMap.values()) {
      if (entry.material) entry.material.dispose();
    }
    this._clearGizmos();
    this.nodeMap.clear();
    this.jointStates.clear();
    this._lastTopologySig = "";

    const sceneClone = await studioEngine.loadGLB(glbUrl);
    this.modelRoot = sceneClone;
    this.vp.contentGroup.add(sceneClone);

    // Collect all unique node names across the rig
    const allNodeNames = new Set(rig.nodes || []);
    if (rig.modes) {
      for (const m of Object.values(rig.modes)) {
        for (const j of m.joints || []) {
          if (j.node) allNodeNames.add(j.node);
          for (const n of j.nodes || []) allNodeNames.add(n);
        }
      }
    }

    for (const name of allNodeNames) {
      const obj = findGLBNode(sceneClone, name);
      if (!obj) continue;
      obj.updateMatrix();
      const restMat = obj.matrix.clone();
      const mat = createStudioMaterial(THREE, PANTIN_PALETTE.clay);
      applyMaterialToNode(obj, mat);

      const pos = new THREE.Vector3();
      const quat = new THREE.Quaternion();
      const scl = new THREE.Vector3();
      restMat.decompose(pos, quat, scl);
      const restBox = new THREE.Box3().setFromObject(obj);
      const restCenter = new THREE.Vector3();
      if (!restBox.isEmpty()) restBox.getCenter(restCenter);

      this.nodeMap.set(name, {
        object: obj,
        restMat,
        restScale: scl,
        restCenter,
        restBoxEmpty: restBox.isEmpty(),
        material: mat,
        targetColor: new THREE.Color(PANTIN_PALETTE.clay),
        curPos: pos.clone(),
        curQuat: quat.clone(),
        blendingPose: false,
      });
    }

    this.vp.fitCameraFromRig(rig, {
      useSwept: !!loadOpts.useSwept,
      instant: loadOpts.instantCamera !== false,
    });

    const initialMode =
      loadOpts.mode ||
      rig.default_mode ||
      (rig.modes && Object.keys(rig.modes)[0]);
    const initialT =
      loadOpts.t !== undefined ? loadOpts.t : rig.default_t !== undefined ? rig.default_t : 0.55;

    this.sliderT = initialT;
    this.setMode(initialMode, { instant: true });
    if (loadOpts.appearanceMode) {
      this.setAppearanceMode(loadOpts.appearanceMode, { instant: true });
    }

    this.vp.setUpdateCallback((dt) => this.update(dt));
    return this;
  }

  _clearGizmos() {
    while (this.axisRoot.children.length > 0) {
      const child = this.axisRoot.children[0];
      this.axisRoot.remove(child);
      disposeProceduralGroup(child);
    }
    this.gizmos.clear();
  }

  _jointKey(j) {
    return j.id !== undefined ? j.id : j.node;
  }

  _jointNodes(j) {
    if (j.nodes && j.nodes.length) return j.nodes;
    return j.node ? [j.node] : [];
  }

  _topologySignature(mode) {
    return (mode.joints || [])
      .map((j) => `${this._jointKey(j)}:${j.parent ?? "null"}:${this._jointNodes(j).join(",")}`)
      .join("|");
  }

  setMode(modeKey, opts = {}) {
    if (!this.rig || !this.rig.modes || !this.rig.modes[modeKey]) return;
    const { THREE } = this;
    const mode = this.rig.modes[modeKey];
    const sig = this._topologySignature(mode);
    const topologyChanged = this._lastTopologySig !== "" && sig !== this._lastTopologySig;
    this._lastTopologySig = sig;
    this.activeModeKey = modeKey;

    // Update target colors per mesh node
    this._syncTargetColors(opts.instant);

    // Update joint states; preserve currentQ when topology is unchanged (e.g. K=2<->3<->4!)
    const seenKeys = new Set();
    for (const j of mode.joints || []) {
      const k = this._jointKey(j);
      seenKeys.add(k);
      const isActive = j.type && j.type !== "fixed";
      const targetQ = this._computeTargetQ(j);

      let st = this.jointStates.get(k);
      if (!st || opts.instant || topologyChanged) {
        st = {
          currentQ: opts.instant ? targetQ : topologyChanged ? targetQ : 0,
          targetQ,
          lastActiveGeom: isActive
            ? { type: j.type, pivot: j.pivot, axis: j.axis }
            : st
            ? st.lastActiveGeom
            : null,
        };
        this.jointStates.set(k, st);
      } else {
        st.targetQ = targetQ;
        if (isActive) {
          st.lastActiveGeom = { type: j.type, pivot: j.pivot, axis: j.axis };
        }
      }
    }

    // If topology changed (e.g. K=4 <-> Particulate, or Ours <-> Particulate on ktree/gallery),
    // smoothly slerp/lerp each mesh patch from its current world pose to the new mode's FK pose!
    if (topologyChanged && !opts.instant) {
      for (const entry of this.nodeMap.values()) {
        entry.blendingPose = true;
      }
    } else if (opts.instant) {
      for (const entry of this.nodeMap.values()) {
        entry.blendingPose = false;
      }
    }

    // Rebuild 3D joint axis gizmos for active joints of this mode
    this._rebuildGizmos(mode, opts.instant);

    if (opts.instant) {
      this._applyFK(true);
    }
  }

  _rebuildGizmos(mode, instant = false) {
    const { THREE } = this;
    this._clearGizmos();

    const boundsMin = (this.rig.normalization && this.rig.normalization.bounds_min) || [-1, -1, -1];
    const boundsMax = (this.rig.normalization && this.rig.normalization.bounds_max) || [1, 1, 1];
    const diag = Math.hypot(
      boundsMax[0] - boundsMin[0],
      boundsMax[1] - boundsMin[1],
      boundsMax[2] - boundsMin[2]
    );
    const gizmoLen = Math.max(0.32, Math.min(0.62, diag * 0.22));
    const gizmoRad = gizmoLen * 0.026;

    for (const j of mode.joints || []) {
      const k = this._jointKey(j);
      const hasRange =
        j.range && Math.abs((j.range[1] || 0) - (j.range[0] || 0)) > 1e-4;
      if (!j.type || j.type === "fixed" || (!hasRange && !this.options.showZeroRangeAxes)) {
        continue;
      }

      // For prismatic joints whose pivot is [0,0,0], anchor the slide arrow at the part's rest centroid
      let pivot = j.pivot || [0, 0, 0];
      if (
        j.type === "prismatic" &&
        Math.hypot(pivot[0], pivot[1], pivot[2]) < 1e-6
      ) {
        let count = 0;
        let sx = 0;
        let sy = 0;
        let sz = 0;
        for (const n of this._jointNodes(j)) {
          const entry = this.nodeMap.get(n);
          if (entry && !entry.restBoxEmpty) {
            sx += entry.restCenter.x;
            sy += entry.restCenter.y;
            sz += entry.restCenter.z;
            count += 1;
          }
        }
        if (count > 0) {
          pivot = [sx / count, sy / count, sz / count];
        }
      }

      const gizmo = createJointAxisGizmo(
        THREE,
        { type: j.type, axis: j.axis, pivot },
        {
          length: gizmoLen,
          radius: gizmoRad,
          color:
            j.type === "prismatic"
              ? PANTIN_PALETTE.secondary
              : PANTIN_PALETTE.primary,
        }
      );
      const startScale = instant ? (this.showAxes ? 1 : 0.001) : 0.001;
      gizmo.userData.localGroup.scale.setScalar(startScale);
      gizmo.visible = this.showAxes && this.appearanceMode === "parts";
      this.axisRoot.add(gizmo);
      this.gizmos.set(k, {
        holder: gizmo,
        currentScale: startScale,
      });
    }
  }

  _syncTargetColors(instant = false) {
    if (!this.rig || !this.activeModeKey) return;
    const { THREE } = this;
    const mode = this.rig.modes[this.activeModeKey];
    const isInput = this.appearanceMode === "input";
    const isFeature = this.appearanceMode === "feature";
    const clayHex = this.rig.clay_color || PANTIN_PALETTE.clay;

    // Build node -> hex lookup from mode.colors OR joint.color
    const nodeHex = new Map();
    if (mode.colors) {
      for (const [n, hex] of Object.entries(mode.colors)) {
        nodeHex.set(n, hex);
      }
    }
    for (const j of mode.joints || []) {
      if (j.color) {
        for (const n of this._jointNodes(j)) {
          nodeHex.set(n, j.color);
        }
      }
    }

    for (const [name, entry] of this.nodeMap.entries()) {
      const wantsVC = isFeature && !!this.rig.has_vertex_feature_colors;
      if (entry.material.vertexColors !== wantsVC) {
        entry.material.vertexColors = wantsVC;
        entry.material.needsUpdate = true;
      }

      const hex = isFeature
        ? "#FFFFFF"
        : isInput
        ? clayHex
        : nodeHex.get(name) || PANTIN_PALETTE.clay;
      entry.targetColor.set(hex);
      if (instant) {
        entry.material.color.copy(entry.targetColor);
      }
    }
  }

  setAppearanceMode(modeName, opts = {}) {
    this.appearanceMode = modeName; // "input" | "feature" | "parts"
    this._syncTargetColors(opts.instant);
    this._refreshTargets();
    if (opts.instant) {
      for (const st of this.jointStates.values()) {
        st.currentQ = st.targetQ;
      }
      this._applyFK(true);
    }
  }

  setSlider(t, opts = {}) {
    this.sliderT = Math.max(0, Math.min(1, Number(t)));
    this._refreshTargets();
    if (opts.instant) {
      for (const st of this.jointStates.values()) {
        st.currentQ = st.targetQ;
      }
      this._applyFK(true);
    }
  }

  setPlaying(on) {
    this.playing = !!on;
    if (this.playing) {
      // Align sine phase smoothly with current sliderT so there is zero jump on Play!
      const clamped = Math.max(-1, Math.min(1, this.sliderT * 2 - 1));
      this.playPhase = Math.asin(clamped);
    }
  }

  setShowAxes(show) {
    this.showAxes = !!show;
  }

  _computeTargetQ(joint) {
    if (!joint.type || joint.type === "fixed") return 0;
    if (this.appearanceMode === "input" || this.appearanceMode === "feature") {
      return joint.observed_q !== undefined ? joint.observed_q : 0;
    }
    const r = joint.range || [0, 0];
    return r[0] + this.sliderT * (r[1] - r[0]);
  }

  _refreshTargets() {
    if (!this.rig || !this.activeModeKey) return;
    const mode = this.rig.modes[this.activeModeKey];
    for (const j of mode.joints || []) {
      const k = this._jointKey(j);
      const st = this.jointStates.get(k);
      if (st) {
        st.targetQ = this._computeTargetQ(j);
      }
    }
  }

  _applyFK(instant = false, dt = 0.016) {
    if (!this.rig || !this.activeModeKey) return;
    const { THREE } = this;
    const mode = this.rig.modes[this.activeModeKey];

    // Build effective joint list: if a joint just turned "fixed" (e.g. K=4 -> K=3),
    // keep applying its remembered pivot/axis while currentQ smoothly damps to 0!
    const effectiveJoints = [];
    const qMap = new Map();
    for (const j of mode.joints || []) {
      const k = this._jointKey(j);
      const st = this.jointStates.get(k);
      const q = st ? st.currentQ : 0;
      qMap.set(k, q);

      if ((!j.type || j.type === "fixed") && Math.abs(q) > 1e-4 && st && st.lastActiveGeom) {
        effectiveJoints.push({
          ...j,
          type: st.lastActiveGeom.type,
          pivot: st.lastActiveGeom.pivot,
          axis: st.lastActiveGeom.axis,
        });
      } else {
        effectiveJoints.push(j);
      }
    }

    const { worldMats, parentMats } = computeComposedFK(THREE, effectiveJoints, qMap);
    const blendA = instant ? 1 : dampAlpha(11, dt);
    const tmpMat = new THREE.Matrix4();
    const tgtPos = new THREE.Vector3();
    const tgtQuat = new THREE.Quaternion();
    const tgtScl = new THREE.Vector3();

    for (const j of mode.joints || []) {
      const k = this._jointKey(j);
      const wMat = worldMats.get(k) || new THREE.Matrix4();

      for (const n of this._jointNodes(j)) {
        const entry = this.nodeMap.get(n);
        if (!entry) continue;

        tmpMat.copy(wMat).multiply(entry.restMat);
        tmpMat.decompose(tgtPos, tgtQuat, tgtScl);

        if (entry.blendingPose && !instant) {
          entry.curPos.lerp(tgtPos, blendA);
          entry.curQuat.slerp(tgtQuat, blendA);
          if (
            entry.curPos.distanceTo(tgtPos) < 5e-4 &&
            1 - Math.abs(entry.curQuat.dot(tgtQuat)) < 1e-5
          ) {
            entry.curPos.copy(tgtPos);
            entry.curQuat.copy(tgtQuat);
            entry.blendingPose = false;
          }
          entry.object.position.copy(entry.curPos);
          entry.object.quaternion.copy(entry.curQuat);
          entry.object.scale.copy(tgtScl);
          entry.object.updateMatrix();
        } else {
          entry.curPos.copy(tgtPos);
          entry.curQuat.copy(tgtQuat);
          entry.object.position.copy(tgtPos);
          entry.object.quaternion.copy(tgtQuat);
          entry.object.scale.copy(tgtScl);
          entry.object.updateMatrix();
        }
      }

      // Attach each active joint's 3D axis gizmo to W_parent so it moves with its parent link!
      const gz = this.gizmos.get(k);
      if (gz) {
        const pMat = parentMats.get(k) || new THREE.Matrix4();
        pMat.decompose(gz.holder.position, gz.holder.quaternion, gz.holder.scale);
        gz.holder.updateMatrix();

        const wantVisible = this.showAxes && this.appearanceMode === "parts";
        const tgtS = wantVisible ? 1 : 0.001;
        gz.currentScale += (tgtS - gz.currentScale) * dampAlpha(14, dt);
        gz.holder.userData.localGroup.scale.setScalar(Math.max(0.001, gz.currentScale));
        gz.holder.visible = gz.currentScale > 0.02;
      }
    }
  }

  update(dt) {
    if (!this.rig || !this.activeModeKey) return;

    // Optional smooth sine breathing loop (fold <-> unfold)
    if (this.playing && this.appearanceMode === "parts") {
      const speed = this.options.playSpeed || 1.15;
      this.playPhase += dt * speed;
      const nextT = 0.5 + 0.5 * Math.sin(this.playPhase);
      this.sliderT = nextT;
      this._refreshTargets();
      if (this._onProgressUpdate) this._onProgressUpdate(nextT);
    }

    // Frame-rate-independent exponential damping on every joint angle & color!
    const qAlpha = dampAlpha(10, dt);
    const colAlpha = dampAlpha(9, dt);

    for (const st of this.jointStates.values()) {
      const diff = st.targetQ - st.currentQ;
      if (Math.abs(diff) < 1e-5) {
        st.currentQ = st.targetQ;
      } else {
        st.currentQ += diff * qAlpha;
      }
    }

    for (const entry of this.nodeMap.values()) {
      entry.material.color.lerp(entry.targetColor, colAlpha);
    }

    this._applyFK(false, dt);
  }
}

// ============================================================================
// Barrier & Latent Flow 3D Viewer (Revolute / Prismatic / Continuous)
// ============================================================================
export class BarrierRigViewer {
  constructor(viewport, options = {}) {
    this.vp = viewport;
    this.THREE = viewport.THREE;
    this.options = options;
    this.objRig = null;
    this.modelRoot = null;
    this.axisRoot = new this.THREE.Group();
    this.vp.scene.add(this.axisRoot);

    this.staticNode = null;
    this.movingNode = null;
    this.movingRestMat = null;
    this.movingMat = null;
    this.ghost = null;
    this.gizmo = null;

    this.currentU = 0;
    this.targetU = 0;
    this.showAxes = true;
    this._validColor = new this.THREE.Color(PANTIN_PALETTE.primary);
    this._invalidColor = new this.THREE.Color(PANTIN_PALETTE.secondary);
    this._curInvalidBlend = 0;
  }

  async loadObject(objRig, glbUrl) {
    const { THREE } = this;
    this.objRig = objRig;

    if (this.modelRoot) {
      this.vp.contentGroup.remove(this.modelRoot);
      this.modelRoot = null;
    }
    if (this.staticMat) {
      this.staticMat.dispose();
      this.staticMat = null;
    }
    if (this.movingMat) {
      this.movingMat.dispose();
      this.movingMat = null;
    }
    if (this.ghost) {
      this.vp.contentGroup.remove(this.ghost.group);
      if (this.ghost.material) this.ghost.material.dispose();
      this.ghost = null;
    }
    while (this.axisRoot.children.length > 0) {
      const child = this.axisRoot.children[0];
      this.axisRoot.remove(child);
      disposeProceduralGroup(child);
    }
    this.gizmo = null;

    const sceneClone = await studioEngine.loadGLB(glbUrl);
    this.modelRoot = sceneClone;
    this.vp.contentGroup.add(sceneClone);

    this.staticNode = findGLBNode(sceneClone, "static");
    this.movingNode = findGLBNode(sceneClone, "moving");

    if (this.staticNode) {
      this.staticMat = createStudioMaterial(THREE, PANTIN_PALETTE.clayDark, {
        roughness: 0.58,
      });
      applyMaterialToNode(this.staticNode, this.staticMat);
    }

    if (this.movingNode) {
      this.movingNode.updateMatrix();
      this.movingRestMat = this.movingNode.matrix.clone();
      this.movingMat = createStudioMaterial(THREE, PANTIN_PALETTE.primary, {
        roughness: 0.48,
        metalness: 0.06,
      });
      applyMaterialToNode(this.movingNode, this.movingMat);

      // Subtle ghost at violated limit pose so invalid poses are immediately legible in 3D
      this.ghost = cloneAsGhost(THREE, this.movingNode, PANTIN_PALETTE.primary, 0.24);
      this.ghost.group.visible = false;
      this.vp.contentGroup.add(this.ghost.group);
    }

    // 3D joint axis arrow
    const j = objRig.joint;
    let pivot = j.pivot || [0, 0, 0];
    if (j.type === "prismatic" && Math.hypot(pivot[0], pivot[1], pivot[2]) < 1e-6 && this.movingNode) {
      const box = new THREE.Box3().setFromObject(this.movingNode);
      if (!box.isEmpty()) {
        const c = new THREE.Vector3();
        box.getCenter(c);
        pivot = [c.x, c.y, c.z];
      }
    }
    this.gizmo = createJointAxisGizmo(
      THREE,
      { type: j.type, axis: j.axis, pivot },
      {
        length: 0.56,
        radius: 0.013,
        color: j.type === "prismatic" ? PANTIN_PALETTE.secondary : PANTIN_PALETTE.primary,
      }
    );
    this.gizmo.visible = this.showAxes;
    this.axisRoot.add(this.gizmo);

    this.vp.fitCameraFromRig(objRig, { instant: true });
    this.currentU = 0;
    this.targetU = 0;
    this._curInvalidBlend = 0;
    this._applyPose(0);
    this.vp.setUpdateCallback((dt) => this.update(dt));
    return this;
  }

  setU(u, instant = false) {
    this.targetU = Number(u);
    if (instant) {
      this.currentU = this.targetU;
      this._applyPose(this.currentU);
    }
  }

  setShowAxes(show) {
    this.showAxes = !!show;
    if (this.gizmo) this.gizmo.visible = this.showAxes;
  }

  _evalBarrier(u) {
    const b = this.objRig && this.objRig.barrier;
    if (!b || !b.u || !b.B_pred) return -0.3;
    const us = b.u;
    const bs = b.B_pred;
    if (u <= us[0]) return bs[0];
    if (u >= us[us.length - 1]) return bs[bs.length - 1];
    // Binary search for fast O(log N) lookup at 60 FPS
    let lo = 0;
    let hi = us.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (us[mid] <= u) lo = mid;
      else hi = mid;
    }
    const span = us[hi] - us[lo];
    const t = span > 0 ? (u - us[lo]) / span : 0;
    return bs[lo] + t * (bs[hi] - bs[lo]);
  }

  _applyPose(u) {
    if (!this.objRig || !this.movingNode) return;
    const { THREE } = this;
    const j = this.objRig.joint;
    const q = u * j.sigma_p;
    const m = makeLocalJointMatrix(THREE, j.type, j.pivot, j.axis, q);
    const finalMat = m.multiply(this.movingRestMat);
    finalMat.decompose(
      this.movingNode.position,
      this.movingNode.quaternion,
      this.movingNode.scale
    );
    this.movingNode.updateMatrix();
  }

  update(dt) {
    if (!this.objRig || !this.movingNode) return;
    const { THREE } = this;

    // Responsive 60-FPS exponential damping
    const a = dampAlpha(16, dt);
    const diff = this.targetU - this.currentU;
    if (Math.abs(diff) < 1e-5) {
      this.currentU = this.targetU;
    } else {
      this.currentU += diff * a;
    }

    this._applyPose(this.currentU);

    // Visual barrier feedback: crisp primary inside valid region, translucent secondary + limit ghost outside!
    const b = this.objRig.barrier;
    const bVal = this._evalBarrier(this.currentU);
    const isInvalid = !!(b && b.bounded && bVal > 0.004);
    const tgtInvalid = isInvalid ? 1 : 0;
    this._curInvalidBlend += (tgtInvalid - this._curInvalidBlend) * dampAlpha(12, dt);

    if (this.movingMat) {
      this.movingMat.color
        .copy(this._validColor)
        .lerp(this._invalidColor, this._curInvalidBlend);
      const wantTransp = this._curInvalidBlend > 0.03;
      if (this.movingMat.transparent !== wantTransp) {
        this.movingMat.transparent = wantTransp;
        this.movingMat.needsUpdate = true;
      }
      this.movingMat.opacity = 1 - 0.38 * this._curInvalidBlend;
    }

    if (this.ghost) {
      if (b && b.bounded && this._curInvalidBlend > 0.05) {
        const limitU = this.currentU < 0 ? b.u_lo : b.u_hi;
        const j = this.objRig.joint;
        const qLim = limitU * j.sigma_p;
        const mLim = makeLocalJointMatrix(THREE, j.type, j.pivot, j.axis, qLim);
        mLim.multiply(this.movingRestMat);
        mLim.decompose(
          this.ghost.group.position,
          this.ghost.group.quaternion,
          this.ghost.group.scale
        );
        this.ghost.group.updateMatrix();
        this.ghost.material.opacity = 0.26 * this._curInvalidBlend;
        this.ghost.group.visible = true;
      } else {
        this.ghost.group.visible = false;
      }
    }
  }
}

// ============================================================================
// 3D Correspondence Point-Cloud Stage (Instanced 3D Spheres + Click-to-Query)
// ============================================================================

// Pure white -> Pantin blue cosine similarity colormap
const SIM_STOPS = [
  [0.0, [0.97, 0.985, 1.0]],  // low similarity: crisp white (subtle shading on studio backdrop)
  [0.35, [0.76, 0.89, 0.97]], // soft ice blue
  [0.68, [0.24, 0.61, 0.85]], // medium azure
  [1.0, [0.0, 0.36, 0.62]],   // peak similarity: deep Pantin blue
];

function srgbToLinear(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function evalSimColor(v, out) {
  const t = Math.max(0, Math.min(1, v));
  for (let i = 0; i < SIM_STOPS.length - 1; i += 1) {
    const [t0, c0] = SIM_STOPS[i];
    const [t1, c1] = SIM_STOPS[i + 1];
    if (t >= t0 && t <= t1) {
      const f = t1 > t0 ? (t - t0) / (t1 - t0) : 0;
      out[0] = srgbToLinear(c0[0] + f * (c1[0] - c0[0]));
      out[1] = srgbToLinear(c0[1] + f * (c1[1] - c0[1]));
      out[2] = srgbToLinear(c0[2] + f * (c1[2] - c0[2]));
      return;
    }
  }
  const last = SIM_STOPS[SIM_STOPS.length - 1][1];
  out[0] = srgbToLinear(last[0]);
  out[1] = srgbToLinear(last[1]);
  out[2] = srgbToLinear(last[2]);
}

const PART_COLORS_RGB = [
  [0.62, 0.67, 0.73], // part 0: static neutral slate
  [0.0, 0.45, 0.70], // part 1: Pantin primary
  [0.0, 0.62, 0.45], // part 2: Pantin green
  [0.84, 0.37, 0.0], // part 3: Pantin secondary
  [0.90, 0.62, 0.0], // part 4: Pantin amber
];

export function decodeBase64Bytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

export function decodeInt16Array(b64) {
  const bytes = decodeBase64Bytes(b64);
  return new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 2);
}

export function decodeUint16Array(b64) {
  const bytes = decodeBase64Bytes(b64);
  return new Uint16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 2);
}

export class PointCloudViewport {
  constructor(viewport, options = {}) {
    this.vp = viewport;
    this.THREE = viewport.THREE;
    this.options = options;
    this.pointsObj = null;
    this.coords = null; // Float32Array (3N)
    this.parts = null;
    this.numPoints = 0;
    this.marker = null;
    this.markerRing = null;
    this.markerTarget = new this.THREE.Vector3();
    this.hasMarker = false;
    this.raycaster = new this.THREE.Raycaster();
    this.raycaster.params.Points.threshold = 0.065;
    this._onPick = options.onPick || null;

    if (this._onPick) {
      let downX = 0;
      let downY = 0;
      this.vp.canvas.addEventListener("pointerdown", (e) => {
        downX = e.clientX;
        downY = e.clientY;
      });
      this.vp.canvas.addEventListener("pointerup", (e) => {
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
        this._handleClick(e);
      });
    }
  }

  loadCloud(cloudData, coordScale = 10000) {
    const { THREE } = this;
    if (this.pointsObj) {
      this.vp.contentGroup.remove(this.pointsObj);
      this.pointsObj.geometry.dispose();
      this.pointsObj.material.dispose();
      if (typeof this.pointsObj.dispose === "function") this.pointsObj.dispose();
    }
    if (this.marker) {
      this.vp.contentGroup.remove(this.marker);
      this.marker = null;
    }

    const n = cloudData.num_points;
    this.numPoints = n;
    this.parts =
      cloudData.parts ||
      (cloudData.parts_u8_b64 ? decodeBase64Bytes(cloudData.parts_u8_b64) : null);
    const raw =
      cloudData.coords_i16 ||
      (cloudData.coords_i16_b64 ? decodeInt16Array(cloudData.coords_i16_b64) : null);
    const pos = new Float32Array(n * 3);
    let minY = Infinity;

    const sphereRadius = n >= 7000 ? 0.030 : 0.038;
    this.sphereRadius = sphereRadius;
    const sphereGeo = new THREE.SphereGeometry(sphereRadius, 12, 8);
    const sphereMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.45,
      metalness: 0.03,
    });
    const instMesh = new THREE.InstancedMesh(sphereGeo, sphereMat, n);
    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();

    for (let i = 0; i < n; i += 1) {
      const x = raw[i * 3] / coordScale;
      const y = raw[i * 3 + 1] / coordScale;
      const z = raw[i * 3 + 2] / coordScale;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      if (y < minY) minY = y;

      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      instMesh.setMatrixAt(i, dummy.matrix);

      const pIdx = this.parts ? this.parts[i] % PART_COLORS_RGB.length : 0;
      const rgb = PART_COLORS_RGB[pIdx];
      tmpColor.setRGB(srgbToLinear(rgb[0]), srgbToLinear(rgb[1]), srgbToLinear(rgb[2]));
      instMesh.setColorAt(i, tmpColor);
    }
    instMesh.instanceMatrix.needsUpdate = true;
    if (instMesh.instanceColor) instMesh.instanceColor.needsUpdate = true;
    instMesh.computeBoundingSphere();
    this.coords = pos;

    this.pointsObj = instMesh;
    this.vp.contentGroup.add(this.pointsObj);

    // Crisp glowing marker sphere for query / matched point
    const markerGroup = new THREE.Group();
    const mSphereGeo = new THREE.SphereGeometry(0.068, 22, 22);
    const mSphereMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(PANTIN_PALETTE.secondary),
      emissive: new THREE.Color(PANTIN_PALETTE.secondary),
      emissiveIntensity: 0.45,
      roughness: 0.25,
    });
    const sphere = new THREE.Mesh(mSphereGeo, mSphereMat);
    const haloGeo = new THREE.SphereGeometry(0.112, 18, 18);
    const haloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(PANTIN_PALETTE.secondary),
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    markerGroup.add(sphere);
    markerGroup.add(halo);
    markerGroup.visible = false;
    this.marker = markerGroup;
    this.markerSphereMat = mSphereMat;
    this.markerHaloMat = haloMat;
    this.vp.contentGroup.add(markerGroup);

    this.vp.configureGround(minY - 0.04, 1.05, 0, 0);
    const cam = cloudData.camera || { position: [-2.35, 0.85, 2.05], target: [0, 0, 0], fov: 36 };
    this.vp.setCameraPreset(cam.position, cam.target || [0, 0, 0], cam.fov || 36, true);
    this.vp.setUpdateCallback((dt, elapsed) => {
      if (this.marker && this.hasMarker) {
        this.marker.position.lerp(this.markerTarget, dampAlpha(14, dt));
        const pulse = 1 + 0.14 * Math.sin(elapsed * 4.5);
        this.marker.children[1].scale.setScalar(pulse);
      }
    });
  }

  colorBySimilarity(simUint8) {
    if (!this.pointsObj || !this.pointsObj.instanceColor || !simUint8) return;
    const colAttr = this.pointsObj.instanceColor;
    const arr = colAttr.array;
    const rgb = [0, 0, 0];
    for (let i = 0; i < this.numPoints; i += 1) {
      const v = (simUint8[i] ?? 0) / 255;
      evalSimColor(v, rgb);
      arr[i * 3] = rgb[0];
      arr[i * 3 + 1] = rgb[1];
      arr[i * 3 + 2] = rgb[2];
    }
    colAttr.needsUpdate = true;
  }

  colorByParts() {
    if (!this.pointsObj || !this.pointsObj.instanceColor || !this.parts) return;
    const colAttr = this.pointsObj.instanceColor;
    const arr = colAttr.array;
    for (let i = 0; i < this.numPoints; i += 1) {
      const rgb = PART_COLORS_RGB[this.parts[i] % PART_COLORS_RGB.length];
      arr[i * 3] = srgbToLinear(rgb[0]);
      arr[i * 3 + 1] = srgbToLinear(rgb[1]);
      arr[i * 3 + 2] = srgbToLinear(rgb[2]);
    }
    colAttr.needsUpdate = true;
  }

  setMarker(pointIdx, colorHex = PANTIN_PALETTE.secondary, instant = false) {
    if (!this.marker || !this.coords || pointIdx === null || pointIdx === undefined) return;
    const x = this.coords[pointIdx * 3];
    const y = this.coords[pointIdx * 3 + 1];
    const z = this.coords[pointIdx * 3 + 2];
    this.markerTarget.set(x, y, z);
    if (instant || !this.hasMarker) {
      this.marker.position.copy(this.markerTarget);
    }
    this.hasMarker = true;
    this.marker.visible = true;
    this.markerSphereMat.color.set(colorHex);
    this.markerSphereMat.emissive.set(colorHex);
    this.markerHaloMat.color.set(colorHex);
  }

  _handleClick(e) {
    if (!this.coords || !this._onPick) return;
    const rect = this.vp.canvas.getBoundingClientRect();
    const pointer = new this.THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(pointer, this.vp.camera);
    const { origin, direction } = this.raycaster.ray;
    const ox = origin.x;
    const oy = origin.y;
    const oz = origin.z;
    const dx = direction.x;
    const dy = direction.y;
    const dz = direction.z;
    const pickR = (this.sphereRadius || 0.034) * 1.6;
    const pickR2 = pickR * pickR;

    let bestIdx = -1;
    let bestT = Infinity;
    for (let i = 0; i < this.numPoints; i += 1) {
      const vx = this.coords[i * 3] - ox;
      const vy = this.coords[i * 3 + 1] - oy;
      const vz = this.coords[i * 3 + 2] - oz;
      const proj = vx * dx + vy * dy + vz * dz;
      if (proj <= 0 || proj >= bestT) continue;
      const distSq = vx * vx + vy * vy + vz * vz - proj * proj;
      if (distSq <= pickR2) {
        bestT = proj;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0) {
      this._onPick(bestIdx, this.coords);
    }
  }
}
