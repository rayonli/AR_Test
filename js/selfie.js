import * as THREE from 'three';
import { getFigure } from './figures.js';
import { loadFigure } from './figure-loader.js';

const fig = getFigure(new URLSearchParams(location.search).get('f'));
const video = document.getElementById('video');
const canvas = document.getElementById('overlay');

// ---------- Cámara del móvil ----------
let facing = 'user';
let stream;
async function startCamera() {
  if (stream) stream.getTracks().forEach((t) => t.stop());
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
    video.srcObject = stream;
    video.classList.toggle('mirror', facing === 'user');
    await video.play();
  } catch (e) {
    const err = document.getElementById('err');
    err.style.display = 'grid';
    err.textContent = 'No se pudo abrir la cámara. Revisa que la web tenga permiso de cámara y que se abra con https.';
  }
}
document.getElementById('flip').onclick = () => { facing = facing === 'user' ? 'environment' : 'user'; startCamera(); };
startCamera();

// ---------- Escena 3D transparente encima del vídeo ----------
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
camera.position.set(0, 0, 7);
camera.lookAt(0, 0, 0);
scene.add(new THREE.HemisphereLight(0xffffff, 0x887766, 2));
const key = new THREE.DirectionalLight(0xffffff, 2);
key.position.set(2, 3, 4);
scene.add(key);

// sombra suave falsa bajo la figura
const shadow = new THREE.Mesh(
  new THREE.CircleGeometry(0.45, 32),
  new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false })
);
shadow.rotation.x = -Math.PI / 2;

const holder = new THREE.Group();
holder.add(shadow);
scene.add(holder);
let figure;
loadFigure(fig, 1.6).then((f) => { figure = f; holder.add(f.root); f.playTap(); });

let scale = 1;
holder.position.set(0.55, -2.1, 0);
function applyTransform() { holder.scale.setScalar(scale); }

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// ---------- Gestos: arrastrar para mover, pellizcar para escalar ----------
const pointers = new Map();
let startDist = 0, startScale = 1;
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    startDist = Math.hypot(a.x - b.x, a.y - b.y);
    startScale = scale;
  }
});
canvas.addEventListener('pointermove', (e) => {
  const prev = pointers.get(e.pointerId);
  if (!prev) return;
  const cur = { x: e.clientX, y: e.clientY };
  pointers.set(e.pointerId, cur);
  if (pointers.size === 1) {
    // mover en el plano de la figura
    const k = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z) / innerHeight;
    holder.position.x += (cur.x - prev.x) * k;
    holder.position.y -= (cur.y - prev.y) * k;
  } else if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    scale = THREE.MathUtils.clamp(startScale * (Math.hypot(a.x - b.x, a.y - b.y) / startDist), 0.2, 4);
    applyTransform();
  }
});
const up = (e) => pointers.delete(e.pointerId);
canvas.addEventListener('pointerup', up);
canvas.addEventListener('pointercancel', up);
canvas.addEventListener('dblclick', () => figure && figure.playTap());

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (figure) figure.update(dt);
  renderer.render(scene, camera);
});

// ---------- Hacer la foto: vídeo + figura en una sola imagen ----------
const preview = document.getElementById('preview');
const photo = document.getElementById('photo');
let blob;
document.getElementById('shoot').onclick = async () => {
  const W = canvas.width, H = canvas.height;
  const out = document.createElement('canvas');
  out.width = W; out.height = H;
  const g = out.getContext('2d');
  // recorte "cover" del vídeo, igual que se ve en pantalla
  const vw = video.videoWidth, vh = video.videoHeight;
  if (vw && vh) {
    const s = Math.max(W / vw, H / vh);
    const dw = vw * s, dh = vh * s;
    g.save();
    if (facing === 'user') { g.translate(W, 0); g.scale(-1, 1); }
    g.drawImage(video, (W - dw) / 2, (H - dh) / 2, dw, dh);
    g.restore();
  }
  renderer.render(scene, camera);
  g.drawImage(canvas, 0, 0, W, H);
  blob = await new Promise((r) => out.toBlob(r, 'image/jpeg', 0.92));
  photo.src = URL.createObjectURL(blob);
  preview.style.display = 'flex';
};
document.getElementById('again').onclick = () => { preview.style.display = 'none'; };
document.getElementById('share').onclick = async () => {
  const file = new File([blob], `foto-${fig.id}.jpg`, { type: 'image/jpeg' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Mi foto' }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = photo.src; a.download = file.name; a.click();
};
