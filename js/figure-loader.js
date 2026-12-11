import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';

const loader = new GLTFLoader();
const cache = new Map();

function loadGltf(url) {
  if (!cache.has(url)) cache.set(url, loader.loadAsync(url));
  return cache.get(url);
}

// Carga una figura, la escala a `height` unidades con los pies en y=0
// y devuelve { root, update(dt), playTap() }.
export async function loadFigure(fig, height) {
  const gltf = await loadGltf(fig.glb);
  const model = cloneSkinned(gltf.scene);

  model.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.frustumCulled = false;
      if (fig.tint) {
        o.material = o.material.clone();
        if (o.material.color && o.material.color.getHSL({}).s > 0.2) {
          o.material.color = new THREE.Color(fig.tint);
        }
      }
    }
  });

  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model, true);
  const size = box.getSize(new THREE.Vector3());
  const s = height / (size.y || 1);
  model.scale.setScalar(s);
  model.updateMatrixWorld(true);
  const box2 = new THREE.Box3().setFromObject(model, true);
  const c = box2.getCenter(new THREE.Vector3());
  model.position.set(-c.x, -box2.min.y, -c.z);

  const pivot = new THREE.Group(); // la animación por código mueve este grupo
  pivot.add(model);
  const root = new THREE.Group();
  root.add(pivot);
  root.userData.figure = fig;

  const clips = gltf.animations || [];
  const hasClips = clips.length > 0;
  let mixer, idleAction;
  if (hasClips) {
    mixer = new THREE.AnimationMixer(model);
    const idleClip = THREE.AnimationClip.findByName(clips, fig.idle) || clips[0];
    idleAction = mixer.clipAction(idleClip);
    idleAction.play();
    mixer.update(Math.random() * idleClip.duration);
  }

  let t = Math.random() * 10;
  let tapT = -1; // tiempo de la animación de toque por código

  function update(dt) {
    t += dt;
    if (mixer) mixer.update(dt);
    if (!hasClips) {
      // respiración y mirar a los lados
      pivot.position.y = Math.abs(Math.sin(t * 2)) * height * 0.02;
      pivot.rotation.y = Math.sin(t * 0.7) * 0.35;
      if (tapT >= 0) {
        tapT += dt;
        const p = Math.min(tapT / 0.9, 1);
        pivot.position.y += Math.sin(p * Math.PI) * height * 0.35;
        pivot.rotation.y += p * Math.PI * 2;
        if (p >= 1) tapT = -1;
      }
    }
  }

  function playTap() {
    if (!hasClips) {
      tapT = 0;
      return;
    }
    const tapClip = THREE.AnimationClip.findByName(clips, fig.tap);
    if (!tapClip) return;
    const a = mixer.clipAction(tapClip);
    a.reset();
    a.setLoop(THREE.LoopOnce, 1);
    a.clampWhenFinished = true;
    idleAction.crossFadeTo(a, 0.2, false);
    a.play();
    const onEnd = (e) => {
      if (e.action !== a) return;
      mixer.removeEventListener('finished', onEnd);
      idleAction.reset().play();
      a.crossFadeTo(idleAction, 0.3, false);
    };
    mixer.addEventListener('finished', onEnd);
  }

  return { root, update, playTap };
}
