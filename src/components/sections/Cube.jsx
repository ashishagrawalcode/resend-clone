"use client";
import { useEffect, useRef } from "react";

/* ── Matrix math ── */
const id4 = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
const mul4 = (a, b) => {
  const r = new Float32Array(16);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 4; k++)
        r[i * 4 + j] += a[i * 4 + k] * b[k * 4 + j];
  return r;
};
const Rx = (a) => {
  const c = Math.cos(a), s = Math.sin(a);
  return new Float32Array([1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0, 0, 0, 0, 1]);
};
const Ry = (a) => {
  const c = Math.cos(a), s = Math.sin(a);
  return new Float32Array([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, 0, 0, 0, 1]);
};
const Tz = (z) => {
  const m = id4();
  m[14] = z;
  return m;
};
const Pj = (fov, asp, n, f) => {
  const t = Math.tan(fov / 2),
    nf = 1 / (n - f);
  return new Float32Array([
    1 / (t * asp), 0, 0, 0,
    0, 1 / t, 0, 0,
    0, 0, (f + n) * nf, -1,
    0, 0, 2 * f * n * nf, 0,
  ]);
};
const nm3 = (m) =>
  new Float32Array([m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]]);

/* ── Build 3×3×3 geometry ── */
const UV4 = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];
const FACES = [
  { n: [0, 0, 1], id: 0, p: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]] },
  { n: [0, 0, -1], id: 1, p: [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]] },
  { n: [0, 1, 0], id: 2, p: [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]] },
  { n: [0, -1, 0], id: 3, p: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]] },
  { n: [1, 0, 0], id: 4, p: [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]] },
  { n: [-1, 0, 0], id: 5, p: [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]] },
];

function buildGeometry() {
  const N = 3, SPAN = 2.1, STEP = SPAN / N, HALF = STEP * 0.5 - STEP * 0.09;
  const vB = [], iB = [];
  for (let x = 0; x < N; x++)
    for (let y = 0; y < N; y++)
      for (let z = 0; z < N; z++) {
        const cx = (x - 1) * STEP,
          cy = (y - 1) * STEP,
          cz = (z - 1) * STEP;
        FACES.forEach(({ n, id, p }) => {
          const base = vB.length / 9;
          p.forEach(([px, py, pz], vi) =>
            vB.push(
              cx + px * HALF, cy + py * HALF, cz + pz * HALF,
              n[0], n[1], n[2],
              UV4[vi][0], UV4[vi][1],
              id
            )
          );
          iB.push(base, base + 1, base + 2, base, base + 2, base + 3);
        });
      }
  return { verts: new Float32Array(vB), indices: new Uint32Array(iB) };
}

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
    console.error("[Cube shader]", gl.getShaderInfoLog(s));
  return s;
}

const VS = `
  attribute vec3  aPos;
  attribute vec3  aNorm;
  attribute vec2  aUV;
  attribute float aFace;
  uniform   mat4  uMVP;
  uniform   mat3  uNM;
  varying   vec3  vN;
  varying   vec2  vUV;
  varying   float vFace;
  void main(){
    gl_Position = uMVP * vec4(aPos,1.0);
    vN    = normalize(uNM * aNorm);
    vUV   = aUV;
    vFace = aFace;
  }
`;

const FS = `
  precision highp float;
  varying vec3  vN;
  varying vec2  vUV;
  varying float vFace;

  void main(){
    vec3 L1 = normalize(vec3( 0.55, 1.50, 0.90));
    vec3 L2 = normalize(vec3(-0.70, 0.20, 0.50));
    vec3 L3 = normalize(vec3( 0.10, 0.60,-0.80));
    float d1 = max(dot(vN,L1),0.0);
    float d2 = max(dot(vN,L2),0.0)*0.18;
    float d3 = max(dot(vN,L3),0.0)*0.10;

    float f = floor(vFace+0.5);
    float base =
      f<0.5?0.22: f<1.5?0.04: f<2.5?0.30:
      f<3.5?0.08: f<4.5?0.18: 0.12;

    vec2 g = fract(vUV*3.0);
    float groove = clamp(
      smoothstep(0.12,0.0,g.x)+smoothstep(0.88,1.0,g.x)+
      smoothstep(0.12,0.0,g.y)+smoothstep(0.88,1.0,g.y),
      0.0,1.0)*0.13;

    vec2 dc = fract(vUV*9.0)*2.0-1.0;
    float dots = smoothstep(0.52,0.28,length(dc))*0.06;
    float band = sin(vUV.y*38.0)*0.012+sin(vUV.x*24.0)*0.006;
    vec2 oe = abs(vUV*2.0-1.0);
    float seam = smoothstep(0.82,1.0,max(oe.x,oe.y))*0.16;

    float bright = clamp(0.13+base+d1*0.42+d2+d3+band-groove-dots-seam,0.0,1.0);

    vec3 V  = vec3(0.0,0.0,1.0);
    vec3 H1 = normalize(L1+V);
    float sp = pow(max(dot(vN,H1),0.0),280.0)*0.72
             + pow(max(dot(vN,H1),0.0), 22.0)*0.09;
    vec3 H3  = normalize(L3+V);
    sp += pow(max(dot(vN,H3),0.0),90.0)*0.14;

    float col = clamp(bright+sp,0.0,1.0);
    vec3 tint = mix(vec3(0.90,0.87,0.83),vec3(0.80,0.85,0.96),d1);
    gl_FragColor = vec4(vec3(col)*tint,1.0);
  }
`;

export default function Cube({ className = "", style = {} }) {
  const canvasRef = useRef(null);
  // Keep a stable ref to the wrapper div so we can measure it
  const wrapRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const DPR = Math.min(window.devicePixelRatio || 1, 2);

    /**
     * FIX #1 — Robust size resolution.
     * canvas.offsetWidth is 0 until the browser has painted at least one frame
     * with the element in the DOM AND the parent has a known size.
     * We walk the parent chain, then fall back to a hard-coded safe default
     * so the WebGL context always has non-zero dimensions on creation.
     */
    function getLogicalSize() {
      // Try the canvas itself first
      if (canvas.offsetWidth > 0 && canvas.offsetHeight > 0) {
        return { w: canvas.offsetWidth, h: canvas.offsetHeight };
      }
      // Walk parent chain
      let el = canvas.parentElement;
      while (el) {
        if (el.offsetWidth > 0 && el.offsetHeight > 0) {
          const side = Math.min(el.offsetWidth, el.offsetHeight);
          return { w: side, h: side };
        }
        el = el.parentElement;
      }
      // Hard fallback — better than 0×0
      return { w: 560, h: 560 };
    }

    function syncSize() {
      const { w, h } = getLogicalSize();
      canvas.width = Math.round(w * DPR);
      canvas.height = Math.round(h * DPR);
    }

    syncSize();

    /**
     * FIX #2 — alpha:false prevents the "invisible cube on dark bg" bug.
     * When alpha:true the browser composites the transparent WebGL canvas
     * over the page background, which can produce unexpected black/invisible
     * results depending on the stacking context.
     */
    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: true,
      powerPreference: "high-performance",
    });
    if (!gl) {
      console.warn("[Cube] WebGL not supported");
      return;
    }

    const hasUint32 = !!gl.getExtension("OES_element_index_uint");

    /**
     * FIX #3 — ResizeObserver watches the WRAPPER div (wrapRef), not just
     * the canvas. In Next.js the canvas is often inside a dynamically-loaded
     * component whose parent only gets its size after hydration. Watching the
     * wrapper catches that resize event reliably.
     */
    const observeTarget = wrapRef.current || canvas;
    const ro = new ResizeObserver(() => {
      syncSize();
      gl.viewport(0, 0, canvas.width, canvas.height);
    });
    ro.observe(observeTarget);
    // Also observe canvas itself as a fallback
    if (observeTarget !== canvas) ro.observe(canvas);

    /* pointer */
    const pt = { mx: 0, my: 0, rx: 0.30, ry: -0.44, lastMove: -9999 };
    const onMouse = (e) => {
      const r = canvas.getBoundingClientRect();
      pt.mx = (e.clientX - r.left - r.width / 2) / (r.width / 2);
      pt.my = (e.clientY - r.top - r.height / 2) / (r.height / 2);
      pt.lastMove = performance.now();
    };
    const onTouch = (e) => {
      const t = e.touches[0], r = canvas.getBoundingClientRect();
      pt.mx = (t.clientX - r.left - r.width / 2) / (r.width / 2);
      pt.my = (t.clientY - r.top - r.height / 2) / (r.height / 2);
      pt.lastMove = performance.now();
    };
    canvas.addEventListener("mousemove", onMouse, { passive: true });
    canvas.addEventListener("touchmove", onTouch, { passive: true });

    /* shaders */
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error("[Cube] Link failed:", gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);

    /* geometry */
    const { verts, indices } = buildGeometry();
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      hasUint32 ? indices : new Uint16Array(indices),
      gl.STATIC_DRAW
    );
    const IDX = hasUint32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;

    const S = 9 * 4;
    const attr = (name, size, off) => {
      const loc = gl.getAttribLocation(prog, name);
      if (loc < 0) return;
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, S, off * 4);
    };
    attr("aPos", 3, 0);
    attr("aNorm", 3, 3);
    attr("aUV", 2, 6);
    attr("aFace", 1, 8);

    const uMVP = gl.getUniformLocation(prog, "uMVP");
    const uNM = gl.getUniformLocation(prog, "uNM");

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    /* FIX #4 — clear colour exactly matches the hero bg (#080808) */
    gl.clearColor(8 / 255, 8 / 255, 8 / 255, 1.0);
    gl.viewport(0, 0, canvas.width, canvas.height);

    /* render loop */
    const LERP = 0.055;
    let prevT = -1, raf;

    function frame(t) {
      const dt = prevT < 0 ? 0.016 : Math.min((t - prevT) / 1000, 0.05);
      prevT = t;

      const idle = Math.max(
        0,
        Math.min(1, ((t - pt.lastMove) / 1000 - 2.0) / 2.0)
      );
      pt.rx += (pt.my * 0.50 - pt.rx) * LERP;
      if (idle > 0) pt.ry += 0.22 * idle * dt;
      else pt.ry += (pt.mx * 0.50 - pt.ry) * LERP;

      const asp = canvas.width / canvas.height;
      const model = mul4(Ry(pt.ry), Rx(pt.rx));
      const mvp = mul4(Pj(Math.PI / 3.5, asp, 0.1, 100), mul4(Tz(-4.5), model));

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(uMVP, false, mvp);
      gl.uniformMatrix3fv(uNM, false, nm3(model));
      gl.drawElements(gl.TRIANGLES, indices.length, IDX, 0);

      raf = requestAnimationFrame(frame);
    }

    /**
     * FIX #5 — Defer the first frame by one rAF tick so the browser has
     * finished painting the layout and offsetWidth/Height are reliable.
     * Then do one final syncSize() before drawing.
     */
    raf = requestAnimationFrame(() => {
      syncSize();
      gl.viewport(0, 0, canvas.width, canvas.height);
      raf = requestAnimationFrame(frame);
    });

    const onVis = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else {
        prevT = -1;
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("mousemove", onMouse);
      canvas.removeEventListener("touchmove", onTouch);
      ro.disconnect();
      try {
        gl.deleteBuffer(vbo);
        gl.deleteBuffer(ibo);
        gl.deleteProgram(prog);
      } catch (_) { }
    };
  }, []);

  return (
    /*
     * FIX #6 — The wrapper div (wrapRef) has explicit width/height:100% so
     * the canvas always has a measurable parent. Without this the canvas can
     * be 0×0 before the first paint in Next.js dynamic-import scenarios.
     */
    <div
      ref={wrapRef}
      style={{ width: "100%", height: "100%", display: "block" }}
    >
      <canvas
        ref={canvasRef}
        className={className}
        style={{
          display: "block",
          width: "100%",
          height: "100%",
          /* FIX #7 — No CSS background here. alpha:false means WebGL owns
             every pixel; a CSS background creates a competing layer that can
             flash white or obscure the render on some browsers. */
          ...style,
        }}
        aria-hidden="true"
      />
    </div>
  );
}