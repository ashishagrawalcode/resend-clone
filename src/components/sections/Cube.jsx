"use client";
import { useEffect, useRef } from "react";

/* ── Matrix math ── */
const id4 = () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
const mul4 = (a,b) => {
  const r = new Float32Array(16);
  for(let i=0;i<4;i++) for(let j=0;j<4;j++) for(let k=0;k<4;k++) r[i*4+j]+=a[i*4+k]*b[k*4+j];
  return r;
};
const Rx  = a => { const c=Math.cos(a),s=Math.sin(a); return new Float32Array([1,0,0,0,0,c,-s,0,0,s,c,0,0,0,0,1]); };
const Ry  = a => { const c=Math.cos(a),s=Math.sin(a); return new Float32Array([c,0,s,0,0,1,0,0,-s,0,c,0,0,0,0,1]); };
const Tz  = z => { const m=id4(); m[14]=z; return m; };
const Pj  = (fov,asp,n,f) => { const t=Math.tan(fov/2),nf=1/(n-f); return new Float32Array([1/(t*asp),0,0,0,0,1/t,0,0,0,0,(f+n)*nf,-1,0,0,2*f*n*nf,0]); };
const nm3 = m => new Float32Array([m[0],m[4],m[8],m[1],m[5],m[9],m[2],m[6],m[10]]);

/* ── 3×3×3 geometry ── */
const UV4  = [[0,0],[1,0],[1,1],[0,1]];
const FACE_DEFS = [
  { n:[0,0, 1], id:0, p:[[-1,-1, 1],[ 1,-1, 1],[ 1, 1, 1],[-1, 1, 1]] },
  { n:[0,0,-1], id:1, p:[[ 1,-1,-1],[-1,-1,-1],[-1, 1,-1],[ 1, 1,-1]] },
  { n:[0, 1,0], id:2, p:[[-1, 1, 1],[ 1, 1, 1],[ 1, 1,-1],[-1, 1,-1]] },
  { n:[0,-1,0], id:3, p:[[-1,-1,-1],[ 1,-1,-1],[ 1,-1, 1],[-1,-1, 1]] },
  { n:[ 1,0,0], id:4, p:[[ 1,-1, 1],[ 1,-1,-1],[ 1, 1,-1],[ 1, 1, 1]] },
  { n:[-1,0,0], id:5, p:[[-1,-1,-1],[-1,-1, 1],[-1, 1, 1],[-1, 1,-1]] },
];

function buildGeometry() {
  const N=3, SPAN=2.1, STEP=SPAN/N;
  /* gap = 9% of step → clearly visible black seams between sub-cubes */
  const HALF = STEP*0.5 - STEP*0.09;
  const vB=[], iB=[];
  for(let x=0;x<N;x++) for(let y=0;y<N;y++) for(let z=0;z<N;z++){
    const cx=(x-1)*STEP, cy=(y-1)*STEP, cz=(z-1)*STEP;
    FACE_DEFS.forEach(({n,id,p})=>{
      const base=vB.length/9;
      p.forEach(([px,py,pz],vi)=>vB.push(
        cx+px*HALF, cy+py*HALF, cz+pz*HALF,
        n[0],n[1],n[2], UV4[vi][0],UV4[vi][1], id
      ));
      iB.push(base,base+1,base+2, base,base+2,base+3);
    });
  }
  return { verts:new Float32Array(vB), indices:new Uint32Array(iB) };
}

function compile(gl,type,src){
  const s=gl.createShader(type);
  gl.shaderSource(s,src); gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) console.error("[Cube]",gl.getShaderInfoLog(s));
  return s;
}

/* ── Vertex Shader ── */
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

/* ── Fragment Shader ──
   Lighting analysis of the real Resend screenshot:
   • Top faces:   bright silver  (~0.75–0.90) — strong key light from top-left
   • Front faces: mid gray       (~0.35–0.50)
   • Right faces: dark gray      (~0.25–0.35)
   • Bottom/back: near black     (~0.06–0.18)
   • Sharp bright specular glints on top-front edges
   • Dot/perforation texture visible on top faces
   • Seam darkening at sub-cube edges (groove lines)
   • Subtle warm tint on lit faces, cool tint on shadow faces
── */
const FS = `
  precision highp float;
  varying vec3  vN;
  varying vec2  vUV;
  varying float vFace;

  void main(){
    /* ── Three-point lighting ── */
    /* Key: top-left-front — creates the bright silver top faces */
    vec3  L1 = normalize(vec3(-0.50, 1.40, 0.80));
    float d1 = max(dot(vN,L1), 0.0);

    /* Fill: right-front — lifts the right face slightly */
    vec3  L2 = normalize(vec3( 0.80, 0.20, 0.55));
    float d2 = max(dot(vN,L2), 0.0) * 0.18;

    /* Rim: back-bottom — subtle edge separation */
    vec3  L3 = normalize(vec3( 0.10, 0.55,-0.80));
    float d3 = max(dot(vN,L3), 0.0) * 0.10;

    /* ── Per-face base brightness ──
       These values set the ambient tone for each face before lighting.
       Top (id=2) gets the highest base → stays bright even at low angles.
       Back (id=1) and bottom (id=3) get low base → very dark.
    ── */
    float f = floor(vFace+0.5);
    float base =
      f<0.5 ? 0.22 :   /* front  */
      f<1.5 ? 0.04 :   /* back   — near black */
      f<2.5 ? 0.30 :   /* top    — starts bright */
      f<3.5 ? 0.06 :   /* bottom — very dark */
      f<4.5 ? 0.16 :   /* right  */
              0.10;    /* left   */

    /* ── Groove / seam lines ──
       Darkens edges of each face → makes the gap between sub-cubes
       look like a real cut groove, not just a gap.
    ── */
    vec2  g     = fract(vUV*3.0);
    float groove= clamp(
      smoothstep(0.10,0.0,g.x)+smoothstep(0.90,1.0,g.x)+
      smoothstep(0.10,0.0,g.y)+smoothstep(0.90,1.0,g.y),
      0.0,1.0)*0.14;

    /* ── Dot/perforation texture ──
       9×9 grid of small circles — visible on top/lit faces.
    ── */
    vec2  dc   = fract(vUV*9.0)*2.0-1.0;
    float dots = smoothstep(0.50,0.25,length(dc))*0.055;

    /* ── Subtle diagonal band/brushed metal texture ── */
    float band = sin(vUV.y*38.0)*0.010 + sin(vUV.x*24.0)*0.005;

    /* ── Sub-cube edge seam (outer border of each face) ── */
    vec2  oe  = abs(vUV*2.0-1.0);
    float seam= smoothstep(0.80,1.0,max(oe.x,oe.y))*0.18;

    /* ── Combine ── */
    float bright = clamp(
      0.10 + base + d1*0.55 + d2 + d3 + band - groove - dots - seam,
      0.0, 1.0
    );

    /* ── Specular ──
       Two terms: ultra-tight primary glint + wide soft sheen.
       Combined they produce the "hot white edge" look in the screenshot.
    ── */
    vec3  V  = vec3(0.0,0.0,1.0);
    vec3  H1 = normalize(L1+V);
    float sp = pow(max(dot(vN,H1),0.0),320.0)*0.85   /* tight hot spot */
             + pow(max(dot(vN,H1),0.0), 20.0)*0.08;  /* wide sheen */

    /* Secondary spec from rim light — edge sparkle */
    vec3  H3 = normalize(L3+V);
    sp += pow(max(dot(vN,H3),0.0),80.0)*0.12;

    float col = clamp(bright+sp, 0.0, 1.0);

    /* ── Subtle colour tint ──
       Warm (slightly beige) on key-lit faces, cool blue on shadow faces.
       Matches the real Resend cube's metallic anodised look.
    ── */
    vec3 warmTint = vec3(0.92,0.88,0.84);
    vec3 coolTint = vec3(0.80,0.84,0.96);
    vec3 tint = mix(coolTint, warmTint, d1);

    gl_FragColor = vec4(vec3(col)*tint, 1.0);
  }
`;

export default function Cube({ className="", style={} }){
  const canvasRef = useRef(null);
  const wrapRef   = useRef(null);

  useEffect(()=>{
    const canvas = canvasRef.current;
    if(!canvas) return;

    const DPR = Math.min(window.devicePixelRatio||1, 2);

    /* Robust size: walk parent chain if canvas itself is 0 */
    function getSize(){
      if(canvas.offsetWidth>0 && canvas.offsetHeight>0)
        return { w:canvas.offsetWidth, h:canvas.offsetHeight };
      let el=canvas.parentElement;
      while(el){
        if(el.offsetWidth>0 && el.offsetHeight>0){
          const s=Math.min(el.offsetWidth,el.offsetHeight);
          return { w:s, h:s };
        }
        el=el.parentElement;
      }
      return { w:560, h:560 }; /* safe fallback */
    }

    function syncSize(){
      const {w,h}=getSize();
      canvas.width  = Math.round(w*DPR);
      canvas.height = Math.round(h*DPR);
    }
    syncSize();

    /* alpha:false — WebGL owns every pixel, no compositing surprise */
    const gl = canvas.getContext("webgl",{
      alpha:false, antialias:true, powerPreference:"high-performance"
    });
    if(!gl){ console.warn("[Cube] WebGL unavailable"); return; }

    const hasU32 = !!gl.getExtension("OES_element_index_uint");

    /* Watch wrapper + canvas for size changes */
    const ro = new ResizeObserver(()=>{ syncSize(); gl.viewport(0,0,canvas.width,canvas.height); });
    ro.observe(wrapRef.current||canvas);
    if(wrapRef.current) ro.observe(canvas);

    /* ── Pointer tracking ──
       Use WINDOW-relative coords (normalised -1…+1) so the cube reacts
       to mouse anywhere on the page, exactly like resend.com.
    ── */
    const pt = { mx:0, my:0, rx:0.30, ry:-0.44, lastMove:-9999 };
    const onMouse = e=>{
      pt.mx = (e.clientX/window.innerWidth  - 0.5)*2;
      pt.my = (e.clientY/window.innerHeight - 0.5)*2;
      pt.lastMove = performance.now();
    };
    const onTouch = e=>{
      const t=e.touches[0];
      pt.mx = (t.clientX/window.innerWidth  - 0.5)*2;
      pt.my = (t.clientY/window.innerHeight - 0.5)*2;
      pt.lastMove = performance.now();
    };
    /* Listen on window so mouse anywhere drives the cube */
    window.addEventListener("mousemove", onMouse, { passive:true });
    window.addEventListener("touchmove",  onTouch,  { passive:true });

    /* ── Compile shaders + link ── */
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER,   VS));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){
      console.error("[Cube] link:", gl.getProgramInfoLog(prog)); return;
    }
    gl.useProgram(prog);

    /* ── Upload geometry ── */
    const { verts, indices } = buildGeometry();

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,
      hasU32 ? indices : new Uint16Array(indices),
      gl.STATIC_DRAW);
    const IDX = hasU32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;

    const ST=9*4;
    const attr=(name,size,off)=>{
      const loc=gl.getAttribLocation(prog,name);
      if(loc<0) return;
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,size,gl.FLOAT,false,ST,off*4);
    };
    attr("aPos",3,0); attr("aNorm",3,3); attr("aUV",2,6); attr("aFace",1,8);

    const uMVP = gl.getUniformLocation(prog,"uMVP");
    const uNM  = gl.getUniformLocation(prog,"uNM");

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);

    /* Clear colour MUST match the hero background exactly.
       Hero uses background:#080808 → R=G=B=8/255 ≈ 0.0314 */
    gl.clearColor(8/255, 8/255, 8/255, 1.0);
    gl.viewport(0,0,canvas.width,canvas.height);

    /* ── Render loop ── */
    const LERP=0.055;
    let prevT=-1, raf;

    function frame(t){
      const dt = prevT<0 ? 0.016 : Math.min((t-prevT)/1000,0.05);
      prevT=t;

      /* idle auto-spin after 2 s of no mouse movement */
      const idle = Math.max(0, Math.min(1, ((t-pt.lastMove)/1000-2.0)/2.0));
      pt.rx += (pt.my*0.50 - pt.rx) * LERP;
      if(idle>0) pt.ry += 0.22*idle*dt;
      else        pt.ry += (pt.mx*0.50 - pt.ry) * LERP;

      const asp   = canvas.width/canvas.height;
      const model = mul4(Ry(pt.ry), Rx(pt.rx));
      const mvp   = mul4(Pj(Math.PI/3.5, asp, 0.1, 100), mul4(Tz(-4.5), model));

      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(uMVP,false,mvp);
      gl.uniformMatrix3fv(uNM, false,nm3(model));
      gl.drawElements(gl.TRIANGLES, indices.length, IDX, 0);

      raf=requestAnimationFrame(frame);
    }

    /* Defer first frame so layout+paint is complete → offsetWidth is real */
    raf = requestAnimationFrame(()=>{
      syncSize();
      gl.viewport(0,0,canvas.width,canvas.height);
      raf = requestAnimationFrame(frame);
    });

    const onVis=()=>{
      if(document.hidden) cancelAnimationFrame(raf);
      else { prevT=-1; raf=requestAnimationFrame(frame); }
    };
    document.addEventListener("visibilitychange",onVis);

    return ()=>{
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange",onVis);
      window.removeEventListener("mousemove",onMouse);
      window.removeEventListener("touchmove", onTouch);
      ro.disconnect();
      try{ gl.deleteBuffer(vbo); gl.deleteBuffer(ibo); gl.deleteProgram(prog); }catch(_){}
    };
  },[]);

  return (
    <div ref={wrapRef} style={{ width:"100%", height:"100%", display:"block", background:"#080808" }}>
      <canvas
        ref={canvasRef}
        className={className}
        style={{ display:"block", width:"100%", height:"100%", ...style }}
        aria-hidden="true"
      />
    </div>
  );
}