// ===== AURE HOMES: 3D house in the home page hero =====
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const card = document.querySelector('.hero-card');
const box = document.createElement('div');
box.className = 'house';
box.innerHTML = '<p>Drag to look around</p><button type="button" aria-pressed="false">Night view</button>';

let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { /* keep the photo card */ }

if (card && renderer) {
  card.replaceWith(box);
  box.prepend(renderer.domElement);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 6, 15);
  camera.lookAt(0, 1.4, 0);

  const sky = new THREE.HemisphereLight(0xffffff, 0x444455, 1.6);
  const sun = new THREE.DirectionalLight(0xfff2d6, 2.2);
  sun.position.set(5, 9, 7);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  scene.add(sky, sun);

  const house = new THREE.Group();
  scene.add(house);
  const paint = color => new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
  const wall = paint(0xf3eee2), roof = paint(0x35485f), gold = paint(0xf5c518),
        ground = paint(0x2f4a3c), path = paint(0xc9c2b2), leaf = paint(0x3f7a4d), wood = paint(0x7a5230);
  const glass = new THREE.MeshStandardMaterial({ color: 0x8fc3e8, roughness: 0.2, emissive: 0xffc85c, emissiveIntensity: 0 });

  function add(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    house.add(mesh);
    return mesh;
  }
  const block = (w, h, d, m, x, y, z) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  // Flat roof with a gold trim, the style of a modern Lagos duplex
  const cap = (w, d, x, y, z) => { block(w + 0.3, 0.1, d + 0.3, gold, x, y, z); block(w + 0.2, 0.2, d + 0.2, roof, x, y + 0.15, z); };

  add(new THREE.CylinderGeometry(5.4, 5.4, 0.3, 64), ground, 0, -0.15, 0);
  block(1.1, 0.04, 2.8, path, -0.6, 0.02, 3.2);
  block(4.6, 1.8, 3.2, wall, 0, 0.9, 0);      // ground floor
  cap(4.6, 3.2, 0, 1.85, 0);
  block(3, 1.6, 2.8, wall, 0.8, 2.9, -0.1);   // upper floor
  cap(3, 2.8, 0.8, 3.75, -0.1);
  block(1.6, 0.08, 0.7, roof, 0.8, 2.15, 1.6); // balcony
  block(1.6, 0.35, 0.04, gold, 0.8, 2.4, 1.93);
  block(0.8, 1.3, 0.08, wood, -0.6, 0.65, 1.62); // door

  const window3d = (w, h, x, y, z, side) => block(side ? 0.08 : w, h, side ? w : 0.08, glass, x, y, z);
  window3d(1.1, 0.8, 1.1, 1, 1.62);
  window3d(0.6, 0.8, -1.7, 1, 1.62);
  window3d(1.2, 1, 0.8, 2.75, 1.32);
  [-1.62, 1.62].forEach(z => { window3d(0.7, 0.7, 0, 2.9, z === 1.62 ? 1.32 : -1.52); });
  window3d(1.2, 0.8, -1.1, 1, -1.62);
  window3d(1.2, 0.8, 1.1, 1, -1.62);
  [-2.32, 2.32].forEach(x => window3d(1.2, 0.8, x, 1, 0, true));
  [-0.72, 2.32].forEach(x => window3d(1, 0.8, x, 2.9, -0.1, true));

  [[-3.6, 1.6], [3.6, 1.2], [-3.2, -2.4], [3.1, -2.6]].forEach(([x, z]) => {
    add(new THREE.CylinderGeometry(0.1, 0.14, 0.9, 8), wood, x, 0.45, z);
    add(new THREE.IcosahedronGeometry(0.65, 1), leaf, x, 1.3, z);
  });

  const lamp = new THREE.PointLight(0xffc85c, 0, 9);
  lamp.position.set(-0.6, 1.8, 2.6);
  house.add(lamp);

  const button = box.querySelector('button');
  button.addEventListener('click', () => {
    const night = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', night);
    button.textContent = night ? 'Day view' : 'Night view';
    sky.intensity = night ? 0.35 : 1.6;
    sun.intensity = night ? 0.25 : 2.2;
    sun.color.set(night ? 0x8aa6ff : 0xfff2d6);
    glass.emissiveIntensity = night ? 1.3 : 0;
    lamp.intensity = night ? 8 : 0;
  });

  // Drag sideways to rotate; vertical swipes still scroll the page on phones
  let angle = -0.5, last = null, touched = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = renderer.domElement;
  canvas.addEventListener('pointerdown', e => { last = e.clientX; touched = true; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (last !== null) { angle += (e.clientX - last) * 0.01; last = e.clientX; } });
  ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, () => { last = null; }));

  new ResizeObserver(() => {
    const w = box.clientWidth, h = Math.round(Math.min(w * 0.85, 460));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < 420 ? 17 : 15;
    camera.updateProjectionMatrix();
  }).observe(box);

  renderer.setAnimationLoop(() => {
    if (!touched) angle += 0.003;
    house.rotation.y = angle;
    renderer.render(scene, camera);
  });
}
