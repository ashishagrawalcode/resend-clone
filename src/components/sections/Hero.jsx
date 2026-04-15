"use client";
import { Suspense, useRef, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  useGLTF,
  useAnimations,
  PresentationControls,
  Environment,
  ContactShadows,
  Float,
  Center,
} from "@react-three/drei";

// ── Adaptive camera ───────────────────────────────────────────────────────
function CameraRig() {
  const { camera, size } = useThree();
  useEffect(() => {
    // Brings the camera closer on mobile so the cube stays prominent
    camera.position.z = size.width < 480 ? 9 : size.width < 768 ? 8 : 7;
    camera.updateProjectionMatrix();
  }, [camera, size.width]);
  return null;
}

// ── Cube model ────────────────────────────────────────────────────────────
function SolvingCube() {
  const group = useRef(null);
  const { scene, animations } = useGLTF("/black-cube.glb");
  const { actions } = useAnimations(animations, group);

  useEffect(() => {
    if (!actions) return;
    Object.values(actions).forEach((a) => {
      if (a) {
        // Plays the solving animation from start to finish
        a.reset().fadeIn(0.5).play();
        a.clampWhenFinished = false;
      }
    });
  }, [actions]);

  // Buttery smooth mouse hover tracking (Tilting)
  useFrame((state) => {
    if (!group.current) return;
    // Calculate distance from screen center
    const targetX = (state.pointer.x * Math.PI) / 6;
    const targetY = (state.pointer.y * Math.PI) / 6;
    
    // Lerp rotation for smooth tilting
    group.current.rotation.y += (targetX - group.current.rotation.y) * 0.05;
    group.current.rotation.x += (-targetY - group.current.rotation.x) * 0.05;
  });

  return (
    <group ref={group} dispose={null}>
      {/* Center guarantees the pivot point is exactly in the middle.
        Scale is cranked up. If it's STILL too small, change 6 to 12 or 20.
      */}
      <Center>
        <primitive object={scene} scale={6} />
      </Center>
    </group>
  );
}

useGLTF.preload("/black-cube.glb");

// ── Three.js fallback while GLB streams in ────────────────────────────────
function LoadingCube() {
  const ref = useRef(null);
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.8;
      ref.current.rotation.x += delta * 0.3;
    }
  });
  return (
    <mesh ref={ref}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color="#1a1030" metalness={0.9} roughness={0.15} />
    </mesh>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
export default function Hero() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        @property --pa { syntax:'<angle>'; initial-value:0deg; inherits:false; }
        @keyframes pa-spin  { to { --pa: 360deg; } }
        @keyframes h-up  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:none} }
        @keyframes h-fade{ from{opacity:0} to{opacity:1} }

        *, *::before, *::after { box-sizing:border-box; }

        .h {
          position:relative; width:100%; min-height:100vh;
          background:#080808;
          display:flex; align-items:center; overflow:hidden;
          font-family:'Inter',system-ui,sans-serif;
          -webkit-font-smoothing:antialiased; color:#fff;
        }
        .h::before {
          content:''; pointer-events:none;
          position:absolute; inset:0; z-index:0;
          background:
            radial-gradient(ellipse 70% 90% at 80% 5%,
              rgba(120,60,230,.18) 0%, rgba(70,40,180,.07) 50%, transparent 70%),
            radial-gradient(ellipse 50% 55% at 10% 95%,
              rgba(50,25,140,.10) 0%, transparent 60%);
        }
        .h::after {
          content:''; pointer-events:none;
          position:absolute; left:0; right:0; bottom:0;
          height:160px; z-index:4;
          background:linear-gradient(to bottom,transparent,#080808 90%);
        }

        .h-inner {
          position:relative; z-index:2;
          width:100%; max-width:1300px; margin:0 auto;
          padding:80px clamp(24px,5vw,80px);
          display:grid; grid-template-columns:1fr 1fr;
          align-items:center; min-height:100vh;
        }

        /* Left */
        .h-left {
          display:flex; flex-direction:column;
          align-items:flex-start; padding-right:40px;
        }

        /* Pill */
        .h-pill-wrap {
          margin-bottom:36px; opacity:0;
          animation:h-up .7s cubic-bezier(.16,1,.3,1) .05s forwards;
        }
        .h-pill {
          display:inline-flex; align-items:center;
          border-radius:9999px; padding:1.5px;
          background:conic-gradient(from var(--pa),
            #7c3aed,#4f46e5,#2563eb,#0891b2,
            #059669,#d97706,#ea580c,#dc2626,#7c3aed);
          animation:pa-spin 4s linear infinite;
          text-decoration:none; cursor:pointer;
        }
        .h-pill-in {
          display:inline-flex; align-items:center; gap:7px;
          background:#080808; border-radius:9999px;
          padding:5px 14px 5px 10px;
          font-size:12.5px; font-weight:500;
          color:rgba(255,255,255,.65);
          white-space:nowrap; line-height:1; letter-spacing:-.01em;
          transition:color .15s;
        }
        .h-pill:hover .h-pill-in { color:rgba(255,255,255,.9); }
        .h-pill-dot {
          width:7px; height:7px; border-radius:50%;
          background:#10b981; box-shadow:0 0 7px rgba(16,185,129,.8);
        }
        .h-pill-arr { opacity:.4; transition:transform .15s,opacity .15s; }
        .h-pill:hover .h-pill-arr { opacity:.75; transform:translateX(2px); }

        /* H1 */
        .h-h1 {
          font-family:'Georgia','Times New Roman',serif;
          font-size:clamp(3rem,5.6vw,5.4rem);
          font-weight:400; line-height:1; letter-spacing:-.025em; margin:0;
          background:linear-gradient(165deg,#fff 0%,#fff 44%,rgba(255,255,255,.48) 100%);
          -webkit-background-clip:text; background-clip:text;
          -webkit-text-fill-color:transparent;
          opacity:0;
          animation:h-up .9s cubic-bezier(.16,1,.3,1) .12s forwards;
        }

        /* Sub */
        .h-sub {
          font-size:clamp(14px,1.35vw,16px); line-height:1.68;
          color:rgba(255,255,255,.38); max-width:42ch; margin:22px 0 40px;
          letter-spacing:-.005em; opacity:0;
          animation:h-up .9s cubic-bezier(.16,1,.3,1) .22s forwards;
        }

        /* CTAs */
        .h-ctas {
          display:flex; align-items:center; gap:6px; opacity:0;
          animation:h-up .9s cubic-bezier(.16,1,.3,1) .32s forwards;
        }
        .h-btn {
          display:inline-flex; align-items:center; gap:6px;
          height:46px; padding:0 22px;
          font-family:'Inter',sans-serif;
          font-size:14px; font-weight:600; border-radius:12px;
          text-decoration:none; cursor:pointer; white-space:nowrap;
          transition:all .18s ease;
        }
        .h-btn-solid {
          color:#fff; background:rgba(255,255,255,.11);
          border:1px solid rgba(255,255,255,.22); backdrop-filter:blur(8px);
        }
        .h-btn-solid:hover { background:rgba(255,255,255,.18); border-color:rgba(255,255,255,.35); }
        .h-btn-solid:active { transform:scale(.97); }
        .h-btn-ghost { color:rgba(255,255,255,.38); background:transparent; border:none; padding:0 14px; }
        .h-btn-ghost:hover { color:rgba(255,255,255,.70); }
        .h-btn-ghost svg { transition:transform .15s; }
        .h-btn-ghost:hover svg { transform:translateX(2px); }

        /* Social proof */
        .h-proof {
          display:flex; align-items:center; gap:10px; margin-top:30px; opacity:0;
          animation:h-up .9s cubic-bezier(.16,1,.3,1) .44s forwards;
        }
        .h-avatars { display:flex; }
        .h-av {
          width:26px; height:26px; border-radius:50%;
          border:2px solid #080808; background:rgba(255,255,255,.11);
          margin-left:-8px;
          display:flex; align-items:center; justify-content:center;
          font-size:8.5px; font-weight:600; color:rgba(255,255,255,.5);
        }
        .h-av:first-child { margin-left:0; }
        .h-proof-txt { font-size:12.5px; color:rgba(255,255,255,.28); letter-spacing:-.01em; }
        .h-proof-txt strong { color:rgba(255,255,255,.52); font-weight:500; }

        /* Right column */
        .h-right {
          display:flex; align-items:center; justify-content:center;
          align-self:stretch; min-height:560px;
          pointer-events:auto;
        }

        .h-cube-sizer {
          width:  clamp(320px, 46vw, 600px);
          height: clamp(320px, 46vw, 600px);
          transform: translateX(5%);
          opacity:0;
          animation: h-fade 1.4s ease 0.3s forwards;
          cursor: grab;
          position:relative; isolation:isolate;
          touch-action: none;
        }
        .h-cube-sizer:active { cursor:grabbing; }

        .h-cube-sizer canvas {
          display:block !important;
          width:100%  !important;
          height:100% !important;
        }

        /* Mobile */
        @media (max-width:900px) {
          .h-inner {
            grid-template-columns:1fr;
            padding:48px 24px 72px;
            text-align:center; min-height:100svh;
          }
          .h-left  { order:2; padding-right:0; align-items:center; }
          .h-right { order:1; min-height:300px; align-self:auto; margin-bottom:8px; }
          .h-cube-sizer {
            width:  clamp(300px, 80vw, 450px);
            height: clamp(300px, 80vw, 450px);
            transform:none;
          }
          .h-sub,.h-proof  { text-align:center; }
          .h-ctas,.h-proof { justify-content:center; }
          .h-pill-wrap { margin-bottom:28px; }
        }
        @media (max-width:480px) {
          .h-h1 { font-size:clamp(2.4rem,10vw,3rem); }
          .h-cube-sizer {
            width:  clamp(260px, 90vw, 360px);
            height: clamp(260px, 90vw, 360px);
          }
          .h-inner  { padding:36px 18px 60px; }
          .h-right  { min-height:280px; }
        }
      `}</style>

      <section className="h" aria-label="Hero">
        <div className="h-inner">

          {/* Left */}
          <div className="h-left">
            <div className="h-pill-wrap">
              <a href="#" className="h-pill">
                <span className="h-pill-in">
                  <span className="h-pill-dot" aria-hidden="true" />
                  Launch Week 6 is here
                  <svg className="h-pill-arr" width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M10.75 8.75L14.25 12L10.75 15.25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"/>
                  </svg>
                </span>
              </a>
            </div>

            <h1 className="h-h1">Email for<br/>developers</h1>

            <p className="h-sub">
              The best way to reach humans instead of spam folders.
              Deliver transactional and marketing emails at scale.
            </p>

            <div className="h-ctas">
              <a href="#" className="h-btn h-btn-solid">
                Get Started
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                </svg>
              </a>
              <a href="#" className="h-btn h-btn-ghost">
                Documentation
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M10.75 8.75L14.25 12L10.75 15.25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"/>
                </svg>
              </a>
            </div>

            <div className="h-proof">
              <div className="h-avatars" aria-hidden="true">
                {["AK","SR","MJ","TL"].map(i => (
                  <div key={i} className="h-av">{i}</div>
                ))}
              </div>
              <p className="h-proof-txt">
                Trusted by <strong>50,000+</strong> developers worldwide
              </p>
            </div>
          </div>

          {/* Right — Canvas is NEVER conditionally unmounted */}
          <div className="h-right" aria-hidden="true">
            <div className="h-cube-sizer">
              
              {/* FIXED: DPR is back to [1, 2] to prevent blurriness on Retina/Mac/Phones */}
              <Canvas
                frameloop="always"
                gl={{
                  antialias: true,
                  alpha: true,
                  powerPreference: "high-performance",
                  preserveDrawingBuffer: false,
                }}
                dpr={[1, 2]} 
                camera={{ position: [0, 0, 7], fov: 45 }}
                style={{ background: "transparent" }}
                onCreated={({ gl }) => {
                  gl.domElement.addEventListener("webglcontextlost", (e) => {
                    e.preventDefault(); 
                  });
                }}
              >
                <CameraRig />

                {/* FIXED: Black materials need high-intensity highlights to be visible! 
                  We use 'studio' environment mapped reflections + strong point/spot lights.
                */}
                <ambientLight intensity={1.5} />
                <spotLight position={[10, 15, 10]} angle={0.3} penumbra={1} intensity={6} color="#ffffff" />
                <spotLight position={[-10, -10, 10]} angle={0.3} penumbra={1} intensity={4} color="#7c3aed" />
                <pointLight position={[0, 10, -10]} intensity={2} color="#4f46e5" />

                <Environment preset="studio" />

                <Suspense fallback={<LoadingCube />}>
                  {/* PresentationControls handles the Grab-to-Spin physics */}
                  <PresentationControls
                    global
                    config={{ mass: 2, tension: 400 }}
                    snap={{ mass: 4, tension: 1000 }}
                    rotation={[0.12, -0.5, 0]}
                    polar={[-Math.PI / 2, Math.PI / 2]}
                    azimuth={[-Math.PI, Math.PI]}
                  >
                    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.4}>
                      <SolvingCube />
                    </Float>
                  </PresentationControls>
                </Suspense>

                {/* Ground shadow beneath the cube */}
                <ContactShadows position={[0, -2.4, 0]} opacity={0.6} scale={15} blur={2.5} far={6} />
              </Canvas>
            </div>
          </div>

        </div>
      </section>
    </>
  );
}