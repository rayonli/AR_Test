import * as THREE from 'three';
import { FIGURES } from './figures.js';
import { loadFigure } from './figure-loader.js';

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf3e7d3);
const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 50);

// ---------- Luces ----------
scene.add(new THREE.HemisphereLight(0xffffff, 0xb59a7a, 1.4));
const sun = new THREE.DirectionalLight(0xfff2dd, 2.2);
sun.position.set(2, 4, 3);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -1, near: 0.5, far: 12 });
scene.add(sun);

// ---------- Habitación (diseño propio, simple) ----------
const mat = (color, rough = 0.8) => new THREE.MeshStandardMaterial({ color, roughness: rough });
const box = (w, h, d, m, x, y, z) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
};

// suelo de tablas
const floorTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? '#c9935a' : '#bf8650';
    g.fillRect(0, i * 32, 256, 32);
    g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, i * 32, 256, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.7 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

// paredes con rayas suaves
const wallTex = (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#9fc7e8'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#b3d4ef'; g.fillRect(0, 0, 64, 128);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 1); t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 });
const back = new THREE.Mesh(new THREE.PlaneGeometry(8, 3.2), wallMat);
back.position.set(0, 1.6, -1); back.receiveShadow = true; scene.add(back);
const left = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.2), wallMat);
left.rotation.y = Math.PI / 2; left.position.set(-2.4, 1.6, 2); left.receiveShadow = true; scene.add(left);
box(8, 0.1, 0.03, mat(0xffffff), 0, 0.05, -0.98); // rodapié

// ventana
box(1.0, 0.8, 0.04, mat(0xffffff), -1.6, 1.9, -0.98);
box(0.9, 0.7, 0.02, new THREE.MeshStandardMaterial({ color: 0xcfeaff, emissive: 0x8fc8ff, emissiveIntensity: 0.6 }), -1.6, 1.9, -0.96);
box(0.04, 0.7, 0.03, mat(0xffffff), -1.6, 1.9, -0.94);
box(0.9, 0.04, 0.03, mat(0xffffff), -1.6, 1.9, -0.94);

// alfombra redonda
const rug = new THREE.Mesh(new THREE.CircleGeometry(0.9, 48), mat(0xe86f5a, 1));
rug.rotation.x = -Math.PI / 2; rug.position.set(0.2, 0.005, 0.9); rug.receiveShadow = true; scene.add(rug);
const rug2 = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 48), mat(0xffd166, 1));
rug2.rotation.x = -Math.PI / 2; rug2.position.set(0.2, 0.008, 0.9); scene.add(rug2);

// cama simple a la izquierda
box(0.9, 0.35, 1.8, mat(0x8a5a3b), -1.9, 0.18, 0.3);
box(0.85, 0.15, 1.75, mat(0xfafafa), -1.9, 0.42, 0.3);
box(0.86, 0.08, 1.2, mat(0x3f7fd0), -1.9, 0.52, 0.55);

// estantería (el expositor)
const wood = mat(0xa86b3c, 0.6);
const SHELF_W = 1.8, SHELF_X = 0.4, SHELF_Z = -0.8, SHELF_D = 0.36;
const shelfYs = [0.55, 1.05, 1.55];
box(0.05, 2.0, SHELF_D, wood, SHELF_X - SHELF_W / 2, 1.0, SHELF_Z);
box(0.05, 2.0, SHELF_D, wood, SHELF_X + SHELF_W / 2, 1.0, SHELF_Z);
box(SHELF_W + 0.05, 0.04, SHELF_D, wood, SHELF_X, 2.0, SHELF_Z);
box(SHELF_W, 2.0, 0.02, mat(0x8c5630), SHELF_X, 1.0, SHELF_Z - SHELF_D / 2);
box(SHELF_W, 0.08, SHELF_D, wood, SHELF_X, 0.04, SHELF_Z);
for (const y of shelfYs) box(SHELF_W, 0.035, SHELF_D, wood, SHELF_X, y, SHELF_Z);
// libros decorativos
const bookColors = [0xd94f4f, 0x4f7fd9, 0x5fbf6a, 0xf2b84b, 0x9b6bd1];
for (let i = 0; i < 6; i++) {
  const h = 0.18 + (i % 3) * 0.04;
  box(0.05, h, 0.22, mat(bookColors[i % 5], 0.7), SHELF_X + SHELF_W / 2 - 0.08 - i * 0.055, 2.0 - 0.45 + h / 2 - 0.0, SHELF_Z);
}

// ---------- Figuras ----------
const FIG_H = 0.36;
const slots = [];
// 2 figuras por balda en las dos inferiores, y la de arriba a la izquierda
const slotDefs = [
  [SHELF_X - 0.45, shelfYs[0]], [SHELF_X + 0.45, shelfYs[0]],
  [SHELF_X - 0.45, shelfYs[1]], [SHELF_X + 0.45, shelfYs[1]],
  [SHELF_X - 0.55, shelfYs[2]], [SHELF_X - 0.05, shelfYs[2]],
];
const figures = [];
const pickables = [];

async function placeFigures() {
  const loaded = await Promise.all(FIGURES.map((f) => loadFigure(f, FIG_H).catch((e) => { console.error(f.id, e); return null; })));
  loaded.forEach((fig, i) => {
    if (!fig) return;
    const [x, y] = slotDefs[i % slotDefs.length];
    fig.root.position.set(x, y + 0.018, SHELF_Z + 0.02);
    scene.add(fig.root);
    figures.push(fig);
    // caja invisible para tocar la figura fácilmente
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.4, FIG_H + 0.05, 0.3), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = FIG_H / 2;
    hit.userData.fig = fig;
    fig.root.add(hit);
    pickables.push(hit);
  });
}

// ---------- Cámara: arrastrar para mirar un poco alrededor ----------
const target = new THREE.Vector3(SHELF_X - 0.2, 1.05, SHELF_Z);
let yaw = 0.12, pitch = 0.08, dist = 3.2;
function placeCamera() {
  camera.position.set(
    target.x + dist * Math.sin(yaw) * Math.cos(pitch),
    target.y + dist * Math.sin(pitch),
    target.z + dist * Math.cos(yaw) * Math.cos(pitch)
  );
  camera.lookAt(target);
}
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // alejar lo justo para que quepa la estantería entera (también en vertical)
  const vfov = THREE.MathUtils.degToRad(camera.fov);
  const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
  dist = Math.max(2.6 / 2 / Math.tan(hfov / 2), 2.4 / 2 / Math.tan(vfov / 2)) + 0.3;
  camera.updateProjectionMatrix();
  placeCamera();
}
addEventListener('resize', resize);
resize();

let down = null, moved = false;
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, yaw, pitch }; moved = false; });
canvas.addEventListener('pointermove', (e) => {
  if (!down) return;
  const dx = e.clientX - down.x, dy = e.clientY - down.y;
  if (Math.hypot(dx, dy) > 6) moved = true;
  yaw = THREE.MathUtils.clamp(down.yaw - dx * 0.004, -0.6, 0.6);
  pitch = THREE.MathUtils.clamp(down.pitch + dy * 0.003, -0.1, 0.4);
  placeCamera();
});
canvas.addEventListener('pointerup', (e) => {
  if (!moved) pick(e);
  down = null;
});

// ---------- Selección ----------
const ray = new THREE.Raycaster();
const sheet = document.getElementById('sheet');
let selected = null;
function pick(e) {
  const p = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(p, camera);
  const hit = ray.intersectObjects(pickables, false)[0];
  if (!hit) { closeSheet(); return; }
  select(hit.object.userData.fig);
}
function select(fig) {
  selected = fig;
  fig.playTap();
  const f = fig.root.userData.figure;
  document.getElementById('figName').textContent = f.name;
  document.getElementById('figCredit').textContent = f.credit || '';
  document.getElementById('arBtn').href = `ar.html?f=${encodeURIComponent(f.id)}`;
  document.getElementById('selfieBtn').href = `selfie.html?f=${encodeURIComponent(f.id)}`;
  sheet.classList.add('open');
}
function closeSheet() { sheet.classList.remove('open'); selected = null; }
document.getElementById('close').onclick = closeSheet;

// ---------- Bucle ----------
const clock = new THREE.Clock();
const halo = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.17, 40), new THREE.MeshBasicMaterial({ color: 0xffcc33, transparent: true, opacity: 0.9 }));
halo.rotation.x = -Math.PI / 2;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  for (const f of figures) f.update(dt);
  if (selected) {
    selected.root.add(halo);
    halo.position.y = 0.004;
    halo.material.opacity = 0.6 + Math.sin(clock.elapsedTime * 5) * 0.3;
  } else if (halo.parent) halo.parent.remove(halo);
  renderer.render(scene, camera);
});

placeFigures().finally(() => document.getElementById('loading').classList.add('hide'));
