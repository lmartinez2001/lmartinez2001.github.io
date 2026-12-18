// Step-by-step Method animations for the Pantin project page.
// Replicates FILTR's animation player UX (play/pause, segmented progress bar,
// numbered step captions, IntersectionObserver autoplay, prefers-reduced-motion)
// with Pantin's exact paper palette and real Polyscope renders.

(function () {
  "use strict";

  const CANVAS_W = 1132;
  const HOLD_MS = 4600;

  function buildContrastiveScene() {
    return `
      <div class="pantin-scene-root scene-contrastive">
        <div class="chain-pill s-pop s0">
          <span>Kinematic chain</span>
          <span class="chain-node node-a">a</span>
          <span>—</span>
          <span class="chain-node node-b">b</span>
          <span>—</span>
          <span class="chain-node node-c">c</span>
        </div>

        <div class="pose-card pose-a s-pop s0">
          <img src="static/images/anim/blender_pose_a.webp" alt="Blender Pose A (closed lid)">
          <span class="pose-tag">Pose <em>A</em></span>
        </div>

        <div class="pose-card pose-b s-pop s0">
          <img src="static/images/anim/blender_pose_b.webp" alt="Blender Pose B (lifted lid)">
          <span class="pose-tag">Pose <em>B</em></span>
        </div>

        <svg class="scene-svg" viewBox="0 0 1132 590" role="img"
             aria-label="Stage 1 pairwise cross-pose contrastive learning, tree margin repulsion, Fourier pose code, and twist head">
          <defs>
            <marker id="pantin-arr-ink" markerWidth="8" markerHeight="8" refX="6.5" refY="4" orient="auto">
              <path d="M0,0.8 L7,4 L0,7.2 Z" fill="#1F242B"></path>
            </marker>
            <marker id="pantin-arr-blue" markerWidth="8" markerHeight="8" refX="6.5" refY="4" orient="auto">
              <path d="M0,0.8 L7,4 L0,7.2 Z" fill="#0072B2"></path>
            </marker>
            <marker id="pantin-arr-green" markerWidth="8" markerHeight="8" refX="6.5" refY="4" orient="auto">
              <path d="M0,0.8 L7,4 L0,7.2 Z" fill="#009E73"></path>
            </marker>
            <marker id="pantin-arr-orange" markerWidth="8" markerHeight="8" refX="6.5" refY="4" orient="auto">
              <path d="M0,0.8 L7,4 L0,7.2 Z" fill="#D55E00"></path>
            </marker>
            <marker id="pantin-arr-orange-start" markerWidth="8" markerHeight="8" refX="1.5" refY="4" orient="auto">
              <path d="M7,0.8 L0,4 L7,7.2 Z" fill="#D55E00"></path>
            </marker>
          </defs>

          <!-- Step 0: Shared Triplane Encoder + flow arrows -->
          <g class="s-el s0">
            <path d="M206 180 C244 180 250 245 288 262" fill="none" stroke="#0072B2" stroke-width="3" marker-end="url(#pantin-arr-blue)"></path>
            <path d="M206 430 C244 430 250 365 288 348" fill="none" stroke="#0072B2" stroke-width="3" marker-end="url(#pantin-arr-blue)"></path>

            <rect x="296" y="182" width="164" height="246" rx="18" fill="#E6F2FA" stroke="#0072B2" stroke-width="2.5"></rect>
            <text x="378" y="232" text-anchor="middle" font-size="19" font-weight="800" fill="#0072B2">Shared</text>
            <text x="378" y="256" text-anchor="middle" font-size="19" font-weight="800" fill="#0072B2">Triplane</text>
            <text x="378" y="280" text-anchor="middle" font-size="19" font-weight="800" fill="#0072B2">Encoder</text>
            <text x="378" y="310" text-anchor="middle" font-size="13.5" font-weight="600" fill="#4B5B6B">PVCNN + Triplane</text>
            <text x="378" y="330" text-anchor="middle" font-size="13" fill="#5C6573">(PartField init)</text>

            <!-- Mini triplane icon inside encoder -->
            <g transform="translate(334, 348)" opacity="0.9">
              <polygon points="10,44 46,24 82,44 46,64" fill="#56B4E9" fill-opacity="0.35" stroke="#0072B2" stroke-width="1.6"></polygon>
              <polygon points="10,44 46,24 46,0 10,20" fill="#0072B2" fill-opacity="0.22" stroke="#0072B2" stroke-width="1.6"></polygon>
              <polygon points="82,44 46,24 46,0 82,20" fill="#E69F00" fill-opacity="0.28" stroke="#D55E00" stroke-width="1.6"></polygon>
            </g>

            <!-- Arrow from encoder to feature space -->
            <line x1="464" y1="255" x2="538" y2="220" stroke="#0072B2" stroke-width="3" marker-end="url(#pantin-arr-blue)"></line>
            <text x="498" y="216" text-anchor="middle" font-size="14" font-weight="700" fill="#0072B2">f&#770;<tspan dy="2.5" font-size="72%">i</tspan><tspan dy="-2.5"> ∈ ℝ</tspan><tspan dy="-4.5" font-size="72%">D</tspan></text>

            <!-- Feature space card -->
            <rect x="548" y="36" width="548" height="332" rx="18" fill="#FFFFFF" stroke="#DDE5F0" stroke-width="2"></rect>
            <text x="572" y="70" font-size="17" font-weight="800" fill="#1F242B">Unit-Sphere Feature Space (Cosine Similarity)</text>
            <text x="1072" y="70" text-anchor="end" font-size="13" font-weight="600" fill="#5C6573">● Pose A   ◆ Pose B</text>

            <!-- Subtle concentric guide rings -->
            <ellipse cx="822" cy="218" rx="224" ry="118" fill="none" stroke="#EDF2F7" stroke-width="1.5" stroke-dasharray="6 6"></ellipse>
            <ellipse cx="822" cy="218" rx="132" ry="70" fill="none" stroke="#EDF2F7" stroke-width="1.5" stroke-dasharray="6 6"></ellipse>
          </g>

          <!-- Step 1: Inter-pose attraction callout -->
          <g class="s-el s1">
            <rect x="572" y="316" width="248" height="36" rx="10" fill="#E6F7F2" stroke="#009E73" stroke-width="1.5"></rect>
            <text x="696" y="339" text-anchor="middle" font-size="13.5" font-weight="700" fill="#007A59">L<tspan dy="3" font-size="72%">inter-pose</tspan><tspan dy="-3">: pull x</tspan><tspan dy="3" font-size="72%">p</tspan><tspan dy="-3"> ↔ T</tspan><tspan dy="3" font-size="72%">p</tspan><tspan dy="-3">(x</tspan><tspan dy="3" font-size="72%">p</tspan><tspan dy="-3">)</tspan></text>

            <!-- Green attraction arcs -->
            <path d="M686 244 Q672 222 652 224" fill="none" stroke="#009E73" stroke-width="2.4" stroke-dasharray="5 3" marker-end="url(#pantin-arr-green)"></path>
            <path d="M792 178 Q812 162 824 166" fill="none" stroke="#009E73" stroke-width="2.4" stroke-dasharray="5 3" marker-end="url(#pantin-arr-green)"></path>
            <path d="M944 214 Q932 232 918 232" fill="none" stroke="#009E73" stroke-width="2.4" stroke-dasharray="5 3" marker-end="url(#pantin-arr-green)"></path>
          </g>

          <!-- Step 2: Tree-margin repulsion callout & distance arrows -->
          <g class="s-el s2">
            <rect x="836" y="316" width="238" height="36" rx="10" fill="#FDF0E6" stroke="#D55E00" stroke-width="1.5"></rect>
            <text x="955" y="339" text-anchor="middle" font-size="13.5" font-weight="700" fill="#B44E00">L<tspan dy="3" font-size="72%">inter-part</tspan><tspan dy="-3">: δ</tspan><tspan dy="3" font-size="72%">ac</tspan><tspan dy="-3"> = α/τ &gt; δ</tspan><tspan dy="3" font-size="72%">ab</tspan><tspan dy="-3"> = 0</tspan></text>

            <!-- Soft cluster halos at final separated positions -->
            <circle cx="628" cy="226" r="46" fill="#6FA8FF" fill-opacity="0.18" stroke="#6FA8FF" stroke-width="1.8" stroke-dasharray="5 4"></circle>
            <circle cx="826" cy="144" r="44" fill="#F0509A" fill-opacity="0.16" stroke="#F0509A" stroke-width="1.8" stroke-dasharray="5 4"></circle>
            <circle cx="974" cy="244" r="46" fill="#FFB366" fill-opacity="0.22" stroke="#D57618" stroke-width="1.8" stroke-dasharray="5 4"></circle>

            <!-- Margin arrow a <-> b (d_T = 1) -->
            <line x1="674" y1="205" x2="778" y2="162" stroke="#5C6573" stroke-width="2" stroke-dasharray="4 4"></line>
            <rect x="692" y="165" width="76" height="22" rx="6" fill="#FFFFFF" stroke="#DDE5F0"></rect>
            <text x="730" y="180" text-anchor="middle" font-size="12" font-weight="700" fill="#4B5B6B">d<tspan dy="2.5" font-size="72%">T</tspan><tspan dy="-2.5">=1, δ=0</tspan></text>

            <!-- Margin arrow a <-> c (d_T = 2, larger repulsion) -->
            <line x1="678" y1="234" x2="922" y2="246" stroke="#D55E00" stroke-width="2.6" marker-start="url(#pantin-arr-orange-start)" marker-end="url(#pantin-arr-orange)"></line>
            <rect x="735" y="250" width="134" height="24" rx="6" fill="#FDF0E6" stroke="#D55E00" stroke-width="1.2"></rect>
            <text x="802" y="266" text-anchor="middle" font-size="12.5" font-weight="800" fill="#B44E00">d<tspan dy="2.5" font-size="72%">T</tspan><tspan dy="-2.5">=2 → +δ</tspan><tspan dy="2.5" font-size="72%">ac</tspan></text>
          </g>

          <!-- Animated Feature Dots (Pose A circles + Pose B diamonds) -->
          <g class="s-el s0">
            <!-- Part a (blue #6FA8FF) -->
            <g class="dot-a-poseA">
              <circle cx="654" cy="220" r="14" fill="#6FA8FF" stroke="#1F242B" stroke-width="2"></circle>
              <text x="654" y="225" text-anchor="middle" font-size="13" font-weight="800" fill="#1F242B">a</text>
            </g>
            <g class="dot-a-poseB">
              <polygon points="700,236 713,249 700,262 687,249" fill="#6FA8FF" stroke="#1F242B" stroke-width="2"></polygon>
              <text x="700" y="253" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1F242B">a⁺</text>
            </g>

            <!-- Part b (pink #F0509A) -->
            <g class="dot-b-poseA">
              <circle cx="822" cy="166" r="14" fill="#F0509A" stroke="#1F242B" stroke-width="2"></circle>
              <text x="822" y="171" text-anchor="middle" font-size="13" font-weight="800" fill="#FFFFFF">b</text>
            </g>
            <g class="dot-b-poseB">
              <polygon points="784,174 797,187 784,200 771,187" fill="#F0509A" stroke="#1F242B" stroke-width="2"></polygon>
              <text x="784" y="191" text-anchor="middle" font-size="11.5" font-weight="800" fill="#FFFFFF">b⁺</text>
            </g>

            <!-- Part c (peach #FFB366) -->
            <g class="dot-c-poseA">
              <circle cx="916" cy="230" r="14" fill="#FFB366" stroke="#1F242B" stroke-width="2"></circle>
              <text x="916" y="235" text-anchor="middle" font-size="13" font-weight="800" fill="#1F242B">c</text>
            </g>
            <g class="dot-c-poseB">
              <polygon points="952,194 965,207 952,220 939,207" fill="#FFB366" stroke="#1F242B" stroke-width="2"></polygon>
              <text x="952" y="211" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1F242B">c⁺</text>
            </g>
          </g>

          <!-- Step 3: Fourier Pose Code + Twist Field Head (bottom right) -->
          <g class="s-el s3">
            <path d="M464 366 C504 388 516 446 544 452" fill="none" stroke="#E69F00" stroke-width="3" marker-end="url(#pantin-arr-orange)"></path>

            <!-- Pose Code Card -->
            <rect x="548" y="392" width="268" height="162" rx="16" fill="#FFFFFF" stroke="#E69F00" stroke-width="2"></rect>
            <text x="568" y="422" font-size="16" font-weight="800" fill="#1F242B">Fourier Pose Code c&#770;<tspan dy="3" font-size="72%">i</tspan><tspan dy="-3"> ∈ ℝ</tspan><tspan dy="-5" font-size="72%">2M</tspan></text>
            <text x="568" y="443" font-size="12.5" fill="#5C6573">Excluded from contrastive invariance</text>
            <!-- Sinusoid wave illustration -->
            <path d="M572 486 Q592 456 612 486 T652 486 T692 486 T732 486 T772 486" fill="none" stroke="#E69F00" stroke-width="2.6"></path>
            <path d="M572 486 Q582 468 592 486 T612 486 T632 486 T652 486 T672 486 T692 486 T712 486 T732 486 T752 486 T772 486" fill="none" stroke="#0072B2" stroke-width="1.6" opacity="0.65"></path>
            <text x="568" y="528" font-size="12.5" font-weight="700" fill="#B44E00">L<tspan dy="2.5" font-size="72%">abs</tspan><tspan dy="-2.5"> (state t</tspan><tspan dy="2.5" font-size="72%">i</tspan><tspan dy="-2.5">) + L</tspan><tspan dy="2.5" font-size="72%">rel</tspan><tspan dy="-2.5"> (equivariant R</tspan><tspan dy="2.5" font-size="72%">Δ</tspan><tspan dy="-2.5">)</tspan></text>

            <!-- Arrow pose code + features -> Twist head -->
            <line x1="820" y1="474" x2="854" y2="474" stroke="#1F242B" stroke-width="2.6" marker-end="url(#pantin-arr-ink)"></line>

            <!-- Twist Head Card -->
            <rect x="862" y="392" width="234" height="162" rx="16" fill="#FFFFFF" stroke="#0072B2" stroke-width="2"></rect>
            <text x="882" y="422" font-size="16" font-weight="800" fill="#0072B2">Twist Head ξ&#770;<tspan dy="3" font-size="72%">i</tspan><tspan dy="-3"> = (v&#770;</tspan><tspan dy="3" font-size="72%">i</tspan><tspan dy="-3">, ω&#770;</tspan><tspan dy="3" font-size="72%">i</tspan><tspan dy="-3">)</tspan></text>
            <text x="882" y="444" font-size="12.5" fill="#5C6573">Input: (f&#770;<tspan dy="2.5" font-size="72%">i</tspan><tspan dy="-2.5">, c&#770;</tspan><tspan dy="2.5" font-size="72%">i</tspan><tspan dy="-2.5">) → ℝ</tspan><tspan dy="-4" font-size="72%">6</tspan><tspan dy="4"> screw field</tspan></text>
            <rect x="882" y="460" width="194" height="34" rx="8" fill="#E6F2FA"></rect>
            <text x="979" y="482" text-anchor="middle" font-size="13" font-weight="700" fill="#0072B2">Smooth-ℓ<tspan dy="2.5" font-size="72%">1</tspan><tspan dy="-2.5"> loss L</tspan><tspan dy="2.5" font-size="72%">twist</tspan></text>
            <text x="882" y="518" font-size="12.5" fill="#4B5B6B">• Unifies revolute, prismatic, fixed</text>
            <text x="882" y="538" font-size="12.5" fill="#4B5B6B">• Constant per rigid part at origin o</text>
          </g>
        </svg>
      </div>
    `;
  }

  function buildInferenceScene() {
    return `
      <div class="pantin-scene-root scene-inference">
        <div class="inf-card inf-c0 s-pop s0">
          <span class="inf-step-tag">1 · Input</span>
          <img src="static/images/anim/arm_input.webp" alt="Single static robotic arm cloud">
          <span class="inf-card-title">Static Cloud</span>
          <span class="inf-card-sub">1 pose · 100K pts + normals</span>
        </div>

        <div class="inf-card inf-c1 s-pop s1">
          <span class="inf-step-tag">2 · Encode</span>
          <img src="static/images/anim/arm_feat.webp" alt="Continuous triplane features">
          <span class="inf-card-title">Triplane Features</span>
          <span class="inf-card-sub">Continuous f&#770;<sub>i</sub> + pose code c&#770;<sub>i</sub></span>
        </div>

        <div class="inf-card inf-c2 s-pop s2">
          <span class="inf-step-tag">3 · Segment</span>
          <img src="static/images/anim/arm_parts.webp" alt="Clustered and refined articulated parts">
          <span class="inf-card-title">Spherical k-means</span>
          <span class="inf-card-sub">+ mesh vote, absorb, body</span>
        </div>

        <div class="inf-card inf-c3 s-pop s3">
          <span class="inf-step-tag">4 · Twist Field</span>
          <img src="static/images/anim/arm_twist.webp" alt="Origin-reduced per-part twist field">
          <span class="inf-card-title">Origin-Reduced ξ&#770;<sub>i</sub></span>
          <span class="inf-card-sub">Constant per rigid part</span>
        </div>

        <div class="inf-card inf-c4 s-pop s4">
          <span class="inf-step-tag">5 · Kinematics</span>
          <img src="static/images/anim/arm_joints.webp" alt="Predicted revolute axes and kinematic tree">
          <span class="inf-card-title">Joints + MST</span>
          <span class="inf-card-sub">Axes &amp; nested chain T</span>
        </div>

        <svg class="scene-svg" viewBox="0 0 1132 590" role="img"
             aria-label="Single-pose inference from static point cloud to continuous features, spherical k-means, origin-reduced twist field, and MST kinematic tree">
          <defs>
            <marker id="inf-arr" markerWidth="8" markerHeight="8" refX="6.5" refY="4" orient="auto">
              <path d="M0,0.8 L7,4 L0,7.2 Z" fill="#0072B2"></path>
            </marker>
          </defs>

          <!-- Header title -->
          <text x="28" y="40" font-size="18" font-weight="800" fill="#1F242B">Single-Pose Inference: Continuous Field → Discrete Kinematic Tree</text>

          <!-- Connector arrows between the 5 cards -->
          <line class="s-el s1" x1="216" y1="214" x2="242" y2="214" stroke="#0072B2" stroke-width="3" marker-end="url(#inf-arr)"></line>
          <line class="s-el s2" x1="438" y1="214" x2="464" y2="214" stroke="#0072B2" stroke-width="3" marker-end="url(#inf-arr)"></line>
          <line class="s-el s3" x1="660" y1="214" x2="686" y2="214" stroke="#0072B2" stroke-width="3" marker-end="url(#inf-arr)"></line>
          <line class="s-el s4" x1="882" y1="214" x2="908" y2="214" stroke="#0072B2" stroke-width="3" marker-end="url(#inf-arr)"></line>
        </svg>

        <!-- Bottom synthesis panel (Origin-reduced twist note + MST edge weight formula + recovered tree) -->
        <div class="inf-bottom-panel">
          <div class="s-pop s3" style="flex: 0 0 330px;">
            <div style="font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #D55E00;">Origin-Reduced Twist</div>
            <div style="font-size: 15px; font-weight: 700; color: #1F242B; margin-top: 4px;">v(x) = v(o) + ω × (x − o)</div>
            <div style="font-size: 13px; color: #5C6573; margin-top: 4px; line-height: 1.45;">
              Expressed at bbox center <strong>o</strong>, every point on a rigid part shares one constant twist <strong>ξ̄<sub>p</sub></strong> (zero on the static root).
            </div>
          </div>

          <div class="s-pop s4" style="flex: 1; border-left: 1.5px solid #E2E7EE; padding-left: 24px;">
            <div style="font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #0072B2;">Minimum Spanning Tree Edge Cost</div>
            <div style="margin-top: 8px; display: flex; align-items: center; flex-wrap: wrap; gap: 8px; font-size: 15px; font-weight: 700;">
              <span>w<sub>pq</sub> =</span>
              <span class="mst-chip geo">w<sub>3D</sub></span>
              <span>+</span>
              <span class="mst-chip feat">w<sub>feat</sub></span>
              <span>+</span>
              <span class="mst-chip twist">w<sub>twist</sub></span>
            </div>
            <div style="margin-top: 8px; font-size: 12.5px; color: #5C6573; line-height: 1.45;">
              <strong style="color:#1F242B;">w<sub>3D</sub></strong> centroid proximity ·
              <strong style="color:#1F242B;">w<sub>feat</sub></strong> feature distance ·
              <strong style="color:#1F242B;">w<sub>twist</sub></strong> ¼(1 − |cos(ξ̄<sub>p</sub>, ξ̄<sub>q</sub>)|)
            </div>
          </div>

          <div class="s-pop s4" style="flex: 0 0 286px; border-left: 1.5px solid #E2E7EE; padding-left: 22px;">
            <div style="font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #009E73;">Recovered Nested Chain</div>
            <svg viewBox="0 0 264 100" style="width: 264px; height: 100px; margin-top: 4px;" aria-hidden="true">
              <line x1="26" y1="54" x2="82" y2="54" stroke="#1F242B" stroke-width="2.5"></line>
              <line x1="82" y1="54" x2="138" y2="54" stroke="#1F242B" stroke-width="2.5"></line>
              <line x1="138" y1="54" x2="194" y2="54" stroke="#1F242B" stroke-width="2.5"></line>
              <line x1="194" y1="54" x2="240" y2="30" stroke="#1F242B" stroke-width="2.2"></line>
              <line x1="194" y1="54" x2="240" y2="78" stroke="#1F242B" stroke-width="2.2"></line>

              <circle cx="26" cy="54" r="16" fill="#4E6E9E" stroke="#1F242B" stroke-width="2"></circle>
              <text x="26" y="58" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF">root</text>

              <circle cx="82" cy="54" r="14" fill="#E6C25A" stroke="#1F242B" stroke-width="2"></circle>
              <text x="82" y="58" text-anchor="middle" font-size="11" font-weight="800" fill="#1F242B">L1</text>

              <circle cx="138" cy="54" r="14" fill="#E6825B" stroke="#1F242B" stroke-width="2"></circle>
              <text x="138" y="58" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF">L2</text>

              <circle cx="194" cy="54" r="14" fill="#6BB6E3" stroke="#1F242B" stroke-width="2"></circle>
              <text x="194" y="58" text-anchor="middle" font-size="11" font-weight="800" fill="#1F242B">L3</text>

              <circle cx="240" cy="30" r="12" fill="#4EC1A2" stroke="#1F242B" stroke-width="1.8"></circle>
              <text x="240" y="34" text-anchor="middle" font-size="10" font-weight="800" fill="#1F242B">L4</text>

              <circle cx="240" cy="78" r="12" fill="#9D7FEA" stroke="#1F242B" stroke-width="1.8"></circle>
              <text x="240" y="82" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">L5</text>

              <text x="26" y="88" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5C6573">min ‖ξ̄‖</text>
              <text x="138" y="24" text-anchor="middle" font-size="11" font-weight="700" fill="#0072B2">Depth ≥ 2 chain</text>
            </svg>
          </div>
        </div>
      </div>
    `;
  }

  function buildBarrierScene() {
    return `
      <div class="pantin-scene-root scene-barrier">
        <!-- Input pose card -->
        <div class="bar-img-card s-pop s0" style="left: 34px; top: 82px; width: 148px; height: 210px; padding-bottom: 24px;">
          <img src="static/images/barrier_rev_in.webp" alt="Door at input pose u = 0" style="max-height: 162px;">
          <span style="position:absolute; bottom:6px; font-size:13.5px; font-weight:700; color:#0072B2;">Input pose (u = 0)</span>
        </div>

        <!-- Lower and upper limit renders (step 3) -->
        <div class="bar-img-card s-pop s3" style="left: 556px; top: 382px; width: 126px; height: 172px; padding-bottom: 22px; border-color: #D55E00;">
          <img src="static/images/barrier_rev_lo.webp" alt="Door at lower limit" style="max-height: 132px;">
          <span style="position:absolute; bottom:5px; font-size:12.5px; font-weight:700; color:#D55E00;">û<sub>lo</sub> = −0.251</span>
        </div>

        <div class="bar-img-card s-pop s3" style="left: 700px; top: 382px; width: 126px; height: 172px; padding-bottom: 22px; border-color: #D55E00;">
          <img src="static/images/barrier_rev_hi.webp" alt="Door at upper limit" style="max-height: 132px;">
          <span style="position:absolute; bottom:5px; font-size:12.5px; font-weight:700; color:#D55E00;">û<sub>hi</sub> = +0.243</span>
        </div>

        <!-- Continuous joint fan card (step 3) -->
        <div class="bar-img-card s-pop s3" style="left: 854px; top: 382px; width: 240px; height: 172px; border-color: #009E73; background: #F4FBF8; align-items: flex-start; padding: 10px 14px;">
          <div style="display:flex; align-items:center; gap:12px; width:100%; height:100%;">
            <img src="static/images/barrier_cfan_in.webp" alt="Continuous ceiling fan" style="width:94px; height:94px; object-fit:contain;">
            <div style="font-size:12.5px; line-height:1.4; color:#1F242B;">
              <div style="font-weight:800; color:#007A59; margin-bottom:4px;">Continuous Joint</div>
              <div>B(z&#770;(u)) &lt; 0 everywhere</div>
              <div style="color:#5C6573; margin-top:4px;">No zero crossing → unbounded 360°</div>
            </div>
          </div>
        </div>

        <svg class="scene-svg" viewBox="0 0 1132 590" role="img"
             aria-label="Stage 2 motion range estimation via neural ODE latent flow and barrier zero crossings">
          <defs>
            <marker id="bar-arr-blue" markerWidth="8" markerHeight="8" refX="6.5" refY="4" orient="auto">
              <path d="M0,0.8 L7,4 L0,7.2 Z" fill="#0072B2"></path>
            </marker>
            <marker id="bar-arr-orange" markerWidth="8" markerHeight="8" refX="6.5" refY="4" orient="auto">
              <path d="M0,0.8 L7,4 L0,7.2 Z" fill="#D55E00"></path>
            </marker>
          </defs>

          <text x="34" y="46" font-size="18" font-weight="800" fill="#1F242B">Stage 2: Neural ODE Latent Flow &amp; Zero-Crossing Barrier</text>

          <!-- Step 0: Latent projection h(f, c) -->
          <g class="s-el s0">
            <line x1="186" y1="186" x2="226" y2="186" stroke="#0072B2" stroke-width="3" marker-end="url(#bar-arr-blue)"></line>
            <rect x="234" y="128" width="166" height="116" rx="16" fill="#E6F2FA" stroke="#0072B2" stroke-width="2.2"></rect>
            <text x="317" y="162" text-anchor="middle" font-size="16" font-weight="800" fill="#0072B2">Part Latent</text>
            <text x="317" y="189" text-anchor="middle" font-size="15" font-weight="700" fill="#1F242B">z&#770;(0) = h(f&#770;, c&#770;)</text>
            <text x="317" y="216" text-anchor="middle" font-size="12.5" fill="#4B5B6B">Encodes current state</text>
          </g>

          <!-- Step 1: Neural ODE Latent Flow -->
          <g class="s-el s1">
            <line x1="317" y1="248" x2="317" y2="302" stroke="#D55E00" stroke-width="3" marker-end="url(#bar-arr-orange)"></line>
            <rect x="200" y="310" width="234" height="148" rx="16" fill="#FDF0E6" stroke="#D55E00" stroke-width="2.2"></rect>
            <text x="317" y="342" text-anchor="middle" font-size="16" font-weight="800" fill="#B44E00">Neural ODE Flow (RK4)</text>
            <text x="317" y="374" text-anchor="middle" font-size="15.5" font-weight="800" fill="#1F242B">dz&#770;/du = φ(z&#770;(u), ξ&#770;)</text>
            <text x="317" y="404" text-anchor="middle" font-size="12.5" fill="#5C6573">Sweeps u without re-encoding 3D</text>
            <text x="317" y="426" text-anchor="middle" font-size="12.5" fill="#5C6573">8 explicit RK4 steps from u = 0</text>
            <path d="M438 370 C478 370 486 240 538 240" fill="none" stroke="#0072B2" stroke-width="3" marker-end="url(#bar-arr-blue)"></path>
          </g>

          <!-- Step 2: Barrier Curve Plot B(z(u)) -->
          <g class="s-el s2">
            <rect x="548" y="68" width="546" height="292" rx="16" fill="#FFFFFF" stroke="#DDE5F0" stroke-width="2"></rect>
            <text x="572" y="98" font-size="15.5" font-weight="800" fill="#1F242B">Barrier Profile B(z&#770;(u)) ≈ d(u) = max(u<tspan dy="3" font-size="72%">lo</tspan><tspan dy="-3"> − u, u − u</tspan><tspan dy="3" font-size="72%">hi</tspan><tspan dy="-3">)</tspan></text>

            <!-- Valid shaded interval [u_lo, u_hi] -->
            <rect x="760" y="114" width="122" height="214" fill="#009E73" fill-opacity="0.11"></rect>
            <text x="821" y="132" text-anchor="middle" font-size="12" font-weight="800" fill="#007A59">Valid: B &lt; 0</text>

            <!-- Axes & zero line -->
            <line x1="590" y1="242" x2="1064" y2="242" stroke="#8A94A6" stroke-width="1.6" stroke-dasharray="6 4"></line>
            <text x="580" y="246" text-anchor="end" font-size="12.5" font-weight="700" fill="#5C6573">0</text>
            <text x="1064" y="232" text-anchor="end" font-size="12" font-weight="700" fill="#B44E00">Invalid (B &gt; 0)</text>
            <text x="1064" y="260" text-anchor="end" font-size="12" font-weight="700" fill="#007A59">Allowed (B &lt; 0)</text>

            <!-- Vertical input pose u=0 line -->
            <line x1="822" y1="116" x2="822" y2="328" stroke="#0072B2" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.6"></line>

            <!-- Dashed target d(u) V-curve -->
            <polyline points="604,126 760,242 822,288 884,242 1040,126" fill="none" stroke="#999999" stroke-width="2" stroke-dasharray="6 4"></polyline>

            <!-- Predicted barrier curve (Pantin blue) -->
            <path d="M604,162 C660,128 712,196 760,242 C786,268 806,304 822,306 C842,302 862,268 882,242 C924,192 982,134 1040,174"
                  fill="none" stroke="#0072B2" stroke-width="3.6" stroke-linecap="round"></path>

            <!-- Input pose marker at u = 0 -->
            <circle cx="822" cy="306" r="6" fill="#0072B2" stroke="#FFFFFF" stroke-width="2"></circle>
            <text x="822" y="346" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0072B2">u = 0 (input)</text>
          </g>

          <!-- Step 3: Zero crossings highlighted -->
          <g class="s-el s3">
            <circle cx="760" cy="242" r="8" fill="#D55E00" stroke="#FFFFFF" stroke-width="2.2"></circle>
            <circle cx="882" cy="242" r="8" fill="#D55E00" stroke="#FFFFFF" stroke-width="2.2"></circle>
            <text x="748" y="226" text-anchor="end" font-size="13.5" font-weight="800" fill="#D55E00">û<tspan dy="3" font-size="72%">lo</tspan></text>
            <text x="894" y="226" text-anchor="start" font-size="13.5" font-weight="800" fill="#D55E00">û<tspan dy="3" font-size="72%">hi</tspan></text>

            <!-- Subtle continuous curve reference at bottom of plot -->
            <path d="M604,316 Q822,296 1040,308" fill="none" stroke="#009E73" stroke-width="2.4" stroke-dasharray="7 4"></path>
            <text x="614" y="308" font-size="11.5" font-weight="700" fill="#007A59">Continuous joint (always &lt; 0)</text>
          </g>
        </svg>
      </div>
    `;
  }

  const BUILDERS = {
    contrastive: buildContrastiveScene,
    inference: buildInferenceScene,
    barrier: buildBarrierScene,
  };

  function hydrateScene(scene) {
    const kind = scene.dataset.anim;
    if (!kind || !BUILDERS[kind]) return null;
    if (!scene.querySelector(".pantin-scene-root")) {
      scene.innerHTML = BUILDERS[kind]();
    }
    return scene.querySelector(".pantin-scene-root") || scene;
  }

  function setupPlayer(fig, reducedMotion) {
    const stage = fig.querySelector(".anim-stage");
    const sceneWrap = fig.querySelector("[data-anim]");
    if (!stage || !sceneWrap) return;

    const scene = hydrateScene(sceneWrap) || sceneWrap;
    const captions = Array.from(fig.querySelectorAll(".anim-captions li"));
    const playBtn = fig.querySelector(".anim-play");
    const progress = fig.querySelector(".anim-progress");
    if (!captions.length || !playBtn || !progress) return;

    const last = captions.length - 1;
    const stepMs = Number(fig.dataset.stepMs) || 2800;

    function updateScale() {
      if (stage.clientWidth > 0) {
        stage.style.setProperty("--s", String(stage.clientWidth / CANVAS_W));
      }
    }
    updateScale();
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(updateScale).observe(stage);
    } else {
      window.addEventListener("resize", updateScale);
    }

    progress.innerHTML = "";
    const dots = captions.map((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", `Step ${i + 1} of ${captions.length}`);
      b.addEventListener("click", () => {
        pause();
        show(i);
      });
      progress.appendChild(b);
      return b;
    });

    let step = 0;
    let playing = !reducedMotion;
    let visible = false;
    let timer = null;

    function show(i) {
      step = i;
      for (let k = 0; k <= last; k += 1) {
        scene.classList.toggle(`step-${k}`, k <= i);
      }
      captions.forEach((c, k) => c.classList.toggle("is-active", k === i));
      dots.forEach((d, k) => {
        d.classList.toggle("is-active", k === i);
        d.classList.toggle("is-done", k < i);
        d.setAttribute("aria-pressed", String(k === i));
      });
    }

    function schedule() {
      clearTimeout(timer);
      if (!playing || !visible) return;
      timer = setTimeout(() => {
        show(step === last ? 0 : step + 1);
        schedule();
      }, step === last ? HOLD_MS : stepMs);
    }

    function play() {
      playing = true;
      fig.toggleAttribute("data-playing", true);
      playBtn.setAttribute("aria-label", "Pause animation");
      schedule();
    }

    function pause() {
      playing = false;
      clearTimeout(timer);
      fig.toggleAttribute("data-playing", false);
      playBtn.setAttribute("aria-label", "Play animation");
    }

    playBtn.addEventListener("click", () => {
      if (playing) {
        pause();
        return;
      }
      if (step === last) show(0);
      play();
    });

    if (typeof IntersectionObserver !== "undefined") {
      new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
          schedule();
        },
        { threshold: 0.35 }
      ).observe(stage);
    } else {
      visible = true;
    }

    show(reducedMotion ? last : 0);
    if (playing) play();
    else pause();
  }

  document.addEventListener("DOMContentLoaded", () => {
    const reducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .querySelectorAll(".anim")
      .forEach((fig) => setupPlayer(fig, reducedMotion));
  });
})();
