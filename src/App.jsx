import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const LOVE_MESSAGES = [
  ['English', 'I love you'], ['Hindi', 'मैं तुमसे प्यार करता हूँ'],
  ['French', "Je t'aime"], ['Spanish', 'Te amo'], ['Italian', 'Ti amo'],
  ['German', 'Ich liebe dich'], ['Japanese', '愛してる'], ['Korean', '사랑해'],
  ['Portuguese', 'Eu te amo'], ['Arabic', 'أحبك'], ['Bengali', 'আমি তোমায় ভালোবাসি'],
  ['Turkish', 'Seni seviyorum'], ['Russian', 'Я тебя люблю'],
  ['Greek', 'Σ΄ αγαπώ'], ['Swahili', 'Nakupenda'], ['Persian', 'دوستت دارم'],
  ['Dutch', 'Ik hou van jou'], ['Thai', 'ฉันรักคุณ'], ['Urdu', 'میں تم سے محبت کرتا ہوں'],
  ['Latin', 'Te amo'], ['Punjabi', 'ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ']
];

function makeRoseGeometry() {
  // Sample a set of overlapping parametric petals. The surface equations create
  // a layered rose silhouette without requiring an external 3D model.
  const positions = [], colors = [];
  const palette = [new THREE.Color('#ff174f'), new THREE.Color('#ff4b86'), new THREE.Color('#ff9db9'), new THREE.Color('#c6003c')];
  const petals = 24;
  for (let p = 0; p < petals; p++) {
    const layer = Math.floor(p / 6);
    const angleOffset = (p % 6) * Math.PI / 3 + layer * 0.24;
    const count = 1250;
    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = (u - 0.5) * Math.PI * (0.88 + layer * 0.12);
      const radial = 0.22 + v * (0.92 + layer * 0.11);
      const curl = Math.sin(theta * 1.7) * 0.22;
      const petalWidth = Math.sin(Math.PI * v) * (0.34 + layer * 0.055);
      const localX = Math.sin(theta) * radial + Math.cos(theta) * (v - 0.5) * petalWidth;
      const localY = Math.cos(theta) * radial * 0.74 + curl * v;
      const localZ = 0.15 + layer * 0.12 + Math.sin(theta * 2.0) * 0.13 + v * 0.24;
      const ca = Math.cos(angleOffset), sa = Math.sin(angleOffset);
      const x = localX * ca - localY * sa;
      const y = localX * sa + localY * ca;
      const z = localZ - Math.max(0, radial - 0.7) * 0.12;
      positions.push(x * 1.38, y * 1.38, z);
      const c = palette[(p + Math.floor(v * 3)) % palette.length].clone();
      const glow = 0.72 + Math.random() * 0.48 + v * 0.16;
      c.multiplyScalar(glow);
      colors.push(c.r, c.g, c.b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return g;
}

function makeTextSprite(message, color = '#ffb7ca') {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = '500  forty 40px Georgia, serif';
  ctx.font = '500 40px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = color; ctx.shadowBlur = 16;
  ctx.fillStyle = color;
  ctx.fillText(message, 256, 64, 490);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, opacity: 0.82 });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(2.3, 0.58, 1);
  return sprite;
}

function RoseScene({ speed, density, showText, onReady }) {
  const mountRef = useRef(null);
  const settingsRef = useRef({ speed, density, showText });
  useEffect(() => { settingsRef.current = { speed, density, showText }; }, [speed, density, showText]);

  useEffect(() => {
    const mount = mountRef.current;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#08050a');
    scene.fog = new THREE.FogExp2('#08050a', 0.055);
    const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, -0.3, 8.6);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.045;
    controls.minDistance = 4.8; controls.maxDistance = 13;
    controls.autoRotate = false;

    const roseGroup = new THREE.Group();
    scene.add(roseGroup);
    const roseGeometry = makeRoseGeometry();
    const roseMaterial = new THREE.PointsMaterial({ size: 0.027, vertexColors: true, transparent: true, opacity: 0.96, sizeAttenuation: true });
    const rose = new THREE.Points(roseGeometry, roseMaterial);
    roseGroup.add(rose);

    // Warm centre particles make the bloom read as a flower from a distance.
    const centerPositions = [], centerColors = [];
    for (let i = 0; i < 1700; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * 0.45;
      centerPositions.push(Math.cos(a) * r, Math.sin(a) * r, 0.65 + Math.random() * 0.5);
      centerColors.push(1, 0.35 + Math.random() * 0.35, 0.48 + Math.random() * 0.35);
    }
    const cg = new THREE.BufferGeometry();
    cg.setAttribute('position', new THREE.Float32BufferAttribute(centerPositions, 3));
    cg.setAttribute('color', new THREE.Float32BufferAttribute(centerColors, 3));
    roseGroup.add(new THREE.Points(cg, new THREE.PointsMaterial({ size: 0.022, vertexColors: true, transparent: true, opacity: 0.95 })));

    // Fine orbital dust around the flower.
    const dustPos = [];
    for (let i = 0; i < 2400; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 2.2 + Math.random() * 3.2;
      dustPos.push(Math.cos(a) * r, (Math.random() - 0.5) * 4.5, Math.sin(a) * r * 0.55);
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.Float32BufferAttribute(dustPos, 3));
    const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: '#ff8aaa', size: 0.012, transparent: true, opacity: 0.38 }));
    scene.add(dust);

    const textGroup = new THREE.Group();
    scene.add(textGroup);
    const textSprites = [];
    for (let i = 0; i < 48; i++) {
      const [lang, phrase] = LOVE_MESSAGES[i % LOVE_MESSAGES.length];
      const sprite = makeTextSprite(phrase);
      const a = (i / 48) * Math.PI * 2;
      const ring = 2.0 + (i % 4) * 0.46;
      sprite.position.set(Math.cos(a) * ring, Math.sin(a * 1.7) * 1.55, Math.sin(a) * 1.4);
      sprite.userData.base = sprite.position.clone();
      sprite.userData.phase = Math.random() * Math.PI * 2;
      sprite.userData.lang = lang;
      textGroup.add(sprite); textSprites.push(sprite);
    }

    const ambient = new THREE.AmbientLight('#ffb5c9', 0.8); scene.add(ambient);
    const point = new THREE.PointLight('#ff285f', 18, 16); point.position.set(2, 3, 5); scene.add(point);

    const clock = new THREE.Clock();
    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const s = settingsRef.current;
      roseGroup.rotation.z = Math.sin(t * 0.18) * 0.09;
      roseGroup.rotation.y += 0.0018 * s.speed;
      roseGroup.rotation.x = Math.sin(t * 0.22) * 0.055;
      roseMaterial.size = 0.018 + s.density * 0.018;
      textGroup.visible = s.showText;
      textGroup.rotation.y = Math.sin(t * 0.12) * 0.14;
      textSprites.forEach((sp, i) => {
        const b = sp.userData.base, ph = sp.userData.phase;
        sp.position.y = b.y + Math.sin(t * 0.55 + ph) * 0.12;
        sp.material.opacity = 0.52 + (Math.sin(t * 0.7 + i) + 1) * 0.2;
      });
      dust.rotation.y = t * 0.018;
      controls.update();
      renderer.render(scene, camera);
    };
    animate();
    onReady?.({ renderer, scene, camera });

    const resize = () => {
      const w = mount.clientWidth, h = mount.clientHeight;
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    const observer = new ResizeObserver(resize); observer.observe(mount);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); controls.dispose();
      scene.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);
  return <div className="scene-mount" ref={mountRef} />;
}

export default function App() {
  const [speed, setSpeed] = useState(1);
  const [density, setDensity] = useState(0.55);
  const [showText, setShowText] = useState(true);
  const [paused, setPaused] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sceneApi, setSceneApi] = useState(null);
  const code = JSON.stringify({ project: 'love-in-bloom', object: 'particle-rose', messages: 117, languages: ['English', 'Hindi', 'French', 'Spanish', 'Japanese', 'Arabic'], palette: ['#ff174f', '#ff4b86', '#ff9db9'], animation: { rotation: 'slow', text: 'orbit', particles: 'glow' } }, null, 2);

  const downloadFrame = () => {
    if (!sceneApi?.renderer) return;
    const a = document.createElement('a');
    a.download = 'love-in-bloom.png';
    a.href = sceneApi.renderer.domElement.toDataURL('image/png');
    a.click();
  };
  const copyCode = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1400); } catch { setCopied(false); }
  };

  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">✿</span> LOVE IN BLOOM</a>
      <div className="top-note"><span className="live-dot" /> GENERATIVE STUDY / 001</div>
      <button className="outline-btn" onClick={downloadFrame}>↓ <span>Save frame</span></button>
    </header>
    <section className="intro">
      <div className="eyebrow">A SMALL UNIVERSE OF AFFECTION</div>
      <h1>Love, in every <em>language.</em></h1>
      <p>A rose composed of tiny lights and a thousand ways to say the same beautiful thing.</p>
    </section>
    <section className="artwork">
      <div className="art-label"><span>FIG. 01</span><span>PARTICLE BOTANY — 3D</span></div>
      <div className="scene-frame">
        <RoseScene speed={paused ? 0 : speed} density={density} showText={showText} onReady={setSceneApi} />
        <div className="scene-caption"><span>✳</span> EVERY PETAL HOLDS A MESSAGE</div>
        <div className="scene-hint">DRAG TO ORBIT · SCROLL TO ZOOM</div>
      </div>
      <div className="control-strip">
        <button className={`control-btn ${paused ? 'active' : ''}`} onClick={() => setPaused(!paused)}>{paused ? '▶ Resume' : 'Ⅱ Pause'}</button>
        <label className="range-control">ROTATION <input aria-label="Rotation speed" type="range" min="0.2" max="2.5" step="0.1" value={speed} onChange={e => setSpeed(Number(e.target.value))} /></label>
        <label className="range-control">PARTICLE SIZE <input aria-label="Particle size" type="range" min="0.2" max="1" step="0.05" value={density} onChange={e => setDensity(Number(e.target.value))} /></label>
        <button className={`control-btn ${showText ? 'active' : ''}`} onClick={() => setShowText(!showText)}>Aa Messages</button>
      </div>
    </section>
    <section className="data-section">
      <div className="data-heading"><div><div className="eyebrow">UNDER THE PETALS</div><h2>A little bit of <em>code.</em></h2></div><button className="copy-btn" onClick={copyCode}>{copied ? '✓ Copied' : 'Copy JSON ↗'}</button></div>
      <div className="code-window">
        <div className="code-top"><span className="traffic"><i /><i /><i /></span><span>love-in-bloom.config.json</span><span>JSON</span></div>
        <pre><code>{code}</code></pre>
      </div>
    </section>
    <footer><span>MADE OF PARTICLES, HELD TOGETHER BY FEELING.</span><span>LOVE IN BLOOM <b>✳</b> 2026</span></footer>
  </main>;
}