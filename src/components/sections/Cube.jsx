"use client";

/**
 * Cube.jsx — High-fidelity 3D WebGL cube matching Resend.com
 * 3×3×3 sub-cube grid, three-point lighting, checker pattern,
 * smooth mouse/touch tracking, scroll tilt, idle auto-spin.
 */

import { useEffect, useRef } from "react";

/* ─── Math helpers ─── */
const id4 = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
const mul4 = (a, b) => {
  const r = new Float32Array(16);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[i * 4 + j] += a[i * 4 + k] * b[k * 4 + j];
  return r;
};
const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0, 0, 0, 0, 1]); };
const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, 0, 0, 0, 1]); };
const Tz = (z) => { const m = id4(); m[14] = z; return m; };
const proj = (fov, asp, n, f) => {
  const t = Math.tan(fov / 2), nf = 1 / (n - f);
  return new Float32Array([1 / (t * asp), 0, 0, 0, 0, 1 / t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]);
};
const nm3 = (m) => new Float32Array([m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]]);

/* ─── Build geometry for one sub-cube at world position (cx,cy,cz) ─── */
function addSubCube(cx, cy, cz, s, verts, idxs) {
  const UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const faces = [
    { n: [0, 0, 1], id: 0, p: [[-s, -s, s], [s, -s, s], [s, s, s], [-s, s, s]] },
    { n: [0, 0, -1], id: 1, p: [[s, -s, -s], [-s, -s, -s], [-s, s, -s], [s, s, -s]] },
    { n: [0, 1, 0], id: 2, p: [[-s, s, s], [s, s, s], [s, s, -s], [-s, s, -s]] },
    { n: [0, -1, 0], id: 3, p: [[-s, -s, -s], [s, -s, -s], [s, -s, s], [-s, -s, s]] },
    { n: [1, 0, 0], id: 4, p: [[s, -s, s], [s, -s, -s], [s, s, -s], [s, s, s]] },
    { n: [-1, 0, 0], id: 5, p: [[-s, -s, -s], [-s, -s, s], [-s, s, s], [-s, s, -s]] },
  ];
  faces.forEach(({ n, id, p }) => {
    const base = verts.length / 9;
    p.forEach(([px, py, pz], vi) => verts.push(cx + px, cy + py, cz + pz, n[0], n[1], n[2], UV[vi][0], UV[vi][1], id));
    idxs.push(base, base + 1, base + 2, base, base + 2, base + 3);
  });
}

function mkShader(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn("[Cube] shader:", gl.getShaderInfoLog(s));
  return s;
}

export default function Cube({ className = "", style = {} }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let raf;
    let cleanup = () => { };

    /* Defer init one frame so CSS layout is complete */
    const initId = requestAnimationFrame(() => {
      const dpr = () => Math.min(window.devicePixelRatio || 1, 2);

      const setSize = () => {
        const r = canvas.getBoundingClientRect();
        const w = r.width || canvas.parentElement?.offsetWidth || 560;
        const h = r.height || canvas.parentElement?.offsetHeight || 430;
        canvas.width = Math.round(w * dpr());
        canvas.height = Math.round(h * dpr());
      };
      setSize();

      const gl = canvas.getContext("webgl", { alpha: true, antialias: true, powerPreference: "high-performance" });
      if (!gl) { console.warn("[Cube] WebGL unsupported"); return; }

      /* Extensions */
      const extUint = gl.getExtension("OES_element_index_uint");
      const INDEX_TYPE = extUint ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;

      /* ResizeObserver */
      const ro = new ResizeObserver(() => { setSize(); gl.viewport(0, 0, canvas.width, canvas.height); });
      ro.observe(canvas);

      /* Input state */
      const st = { mx: 0, my: 0, rx: 0.42, ry: -0.5, scroll: 0, lastMove: performance.now() };
      const onMouse = (e) => { st.mx = (e.clientX / window.innerWidth - 0.5) * 2; st.my = (e.clientY / window.innerHeight - 0.5) * 2; st.lastMove = performance.now(); };
      const onTouch = (e) => { const t = e.touches[0]; st.mx = (t.clientX / window.innerWidth - 0.5) * 2; st.my = (t.clientY / window.innerHeight - 0.5) * 2; st.lastMove = performance.now(); };
      const onScroll = () => { st.scroll = window.scrollY / (document.body.scrollHeight - window.innerHeight || 1); };
      window.addEventListener("mousemove", onMouse, { passive: true });
      window.addEventListener("touchmove", onTouch, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });

      /* ── Shaders ── */
      const VS = `
        attribute vec3 aPos; attribute vec3 aNorm; attribute vec2 aUV; attribute float aId;
        uniform mat4 uMVP; uniform mat3 uNM;
        varying vec3 vN; varying vec2 vUV; varying float vId;
        void main(){gl_Position=uMVP*vec4(aPos,1.0);vN=normalize(uNM*aNorm);vUV=aUV;vId=aId;}
      `;
      const FS = `
        precision highp float;
        varying vec3 vN; varying vec2 vUV; varying float vId;
        float tone(float f){
          if(f<0.5)return 0.04; if(f<1.5)return -0.12; if(f<2.5)return 0.06;
          if(f<3.5)return -0.16; if(f<4.5)return -0.02; return -0.08;
        }
        void main(){
          vec3 L1=normalize(vec3(0.55,1.1,0.9));
          vec3 L2=normalize(vec3(-0.70,-0.2,0.6));
          vec3 L3=normalize(vec3(0.20,-0.9,0.3));
          float d1=max(dot(vN,L1),0.0);
          float d2=max(dot(vN,L2),0.0)*0.22;
          float d3=max(dot(vN,L3),0.0)*0.10;
          float bx=step(0.5,fract(vUV.x*3.0));
          float by=step(0.5,fract(vUV.y*3.0));
          float checker=mix(0.0,0.055,mod(bx+by,2.0));
          float base=0.68+tone(vId);
          float bright=clamp(base+d1*0.22+d2+d3+checker,0.0,1.0);
          vec3 H=normalize(L1+vec3(0.0,0.0,1.0));
          float spec=pow(max(dot(vN,H),0.0),120.0)*0.28;
          float col=clamp(bright+spec,0.0,1.0);
          gl_FragColor=vec4(vec3(col),1.0);
        }
      `;
      const prog = gl.createProgram();
      gl.attachShader(prog, mkShader(gl, gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, mkShader(gl, gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.warn("[Cube] program link:", gl.getProgramInfoLog(prog)); return;
      }
      gl.useProgram(prog);

      /* ── 3×3×3 geometry ── */
      const N = 3, TOTAL = 1.40, step = TOTAL / N, subHalf = step / 2 - step * 0.035;
      const verts = [], idxs = [];
      for (let ix = 0; ix < N; ix++) for (let iy = 0; iy < N; iy++) for (let iz = 0; iz < N; iz++)
        addSubCube((ix - (N - 1) / 2) * step, (iy - (N - 1) / 2) * step, (iz - (N - 1) / 2) * step, subHalf, verts, idxs);

      const vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
      const ibo = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, extUint ? new Uint32Array(idxs) : new Uint16Array(idxs), gl.STATIC_DRAW);

      const STRIDE = 9 * 4;
      const attr = (name, size, off) => { const loc = gl.getAttribLocation(prog, name); if (loc < 0) return; gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, STRIDE, off * 4); };
      attr("aPos", 3, 0); attr("aNorm", 3, 3); attr("aUV", 2, 6); attr("aId", 1, 8);

      const uMVP = gl.getUniformLocation(prog, "uMVP");
      const uNM = gl.getUniformLocation(prog, "uNM");
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0);
      gl.viewport(0, 0, canvas.width, canvas.height);

      /* ── Render loop ── */
      const LERP = 0.05;
      let prev = -1;
      const frame = (t) => {
        const dt = prev < 0 ? 0.016 : Math.min((t - prev) / 1000, 0.05);
        prev = t;
        const idle = Math.max(0, Math.min(1, ((t - st.lastMove) / 1000 - 2) / 1.5));
        st.rx += (st.my * 0.60 - st.rx) * LERP;
        if (idle > 0) st.ry += 0.32 * idle * dt;
        else st.ry += (st.mx * 0.60 - st.ry) * LERP;
        const scrollTilt = st.scroll * 0.28;
        const asp = canvas.width / canvas.height;
        const model = mul4(Ry(st.ry), Rx(st.rx + scrollTilt));
        const mvp = mul4(proj(Math.PI / 3.6, asp, 0.1, 100), mul4(Tz(-2.85), model));
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniformMatrix4fv(uMVP, false, mvp);
        gl.uniformMatrix3fv(uNM, false, nm3(model));
        gl.drawElements(gl.TRIANGLES, idxs.length, INDEX_TYPE, 0);
        raf = requestAnimationFrame(frame);
      };
      const onVis = () => { if (document.hidden) cancelAnimationFrame(raf); else { prev = -1; raf = requestAnimationFrame(frame); } };
      document.addEventListener("visibilitychange", onVis);
      raf = requestAnimationFrame(frame);

      cleanup = () => {
        cancelAnimationFrame(raf);
        document.removeEventListener("visibilitychange", onVis);
        window.removeEventListener("mousemove", onMouse);
        window.removeEventListener("touchmove", onTouch);
        window.removeEventListener("scroll", onScroll);
        ro.disconnect();
        try { gl.deleteBuffer(vbo); gl.deleteBuffer(ibo); gl.deleteProgram(prog); } catch (_) { }
      };
    });

    return () => { cancelAnimationFrame(initId); cleanup(); };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ display: "block", width: "100%", height: "100%", ...style }}
      aria-hidden="true"
    />
  );
}
