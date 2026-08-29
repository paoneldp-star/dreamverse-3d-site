// main.js — minimal three.js scene and HUD interactions
import * as THREE from 'https://unpkg.com/three@0.155.0/build/three.module.js';

let renderer, scene, camera, mesh, animationId;
let running = false;

function initThree(container) {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio || 1);
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 1.5, 3);

  const ambient = new THREE.HemisphereLight(0xffffff, 0x080820, 0.6);
  scene.add(ambient);

  const dir = new THREE.DirectionalLight(0xffffff, 0.8);
  dir.position.set(5, 10, 7);
  scene.add(dir);

  const geo = new THREE.TorusKnotGeometry(0.6, 0.2, 128, 32);
  const mat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.6, roughness: 0.2, emissive: 0x07263b });
  mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);

  window.addEventListener('resize', onWindowResize);
}

function onWindowResize() {
  const container = document.getElementById('canvas-container');
  if (!renderer || !camera) return;
  const w = container.clientWidth, h = container.clientHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

function animate() {
  if (!running) return;
  mesh.rotation.y += 0.005;
  mesh.rotation.x += 0.002;
  renderer.render(scene, camera);
  animationId = requestAnimationFrame(animate);
}

// Exposed UI actions
window.unlockAndStartEngine = function unlockAndStartEngine() {
  const splash = document.getElementById('appSplashScreen');
  const hud = document.getElementById('mainGameHUD');
  splash.style.opacity = '0';
  setTimeout(() => { splash.style.display = 'none'; }, 500);
  hud.classList.add('visible');

  const container = document.getElementById('canvas-container');
  if (!renderer) initThree(container);
  if (!running) {
    running = true;
    animate();
  }
};

window.restartGameEngine = function restartGameEngine() {
  // simple restart: reset coins, hide game over and show HUD
  document.getElementById('coinCounter').textContent = '100';
  const over = document.getElementById('gameOverScreen');
  over.style.display = 'none';
  const splash = document.getElementById('appSplashScreen');
  splash.style.opacity = '1';
  splash.style.display = 'flex';
  // stop renderer loop
  running = false;
  if (animationId) cancelAnimationFrame(animationId);
};

window.addCheatCoins = function addCheatCoins() {
  const el = document.getElementById('coinCounter');
  const v = parseInt(el.textContent || '0', 10) + 50;
  el.textContent = v;
  const log = document.getElementById('aiLog');
  log.textContent = `+50 crédits ajoutés — solde: ${v}`;
};

// Small UI wiring
function wireUI() {
  document.getElementById('btnStart').addEventListener('click', () => window.unlockAndStartEngine());
  document.getElementById('btnRestart').addEventListener('click', () => window.restartGameEngine());
  document.getElementById('coinButton').addEventListener('click', () => window.addCheatCoins());

  document.getElementById('btnGenerate').addEventListener('click', () => {
    const prompt = document.getElementById('promptInput').value.trim();
    const aiLog = document.getElementById('aiLog');
    if (!prompt) { aiLog.textContent = 'Entrez un prompt court pour l\'IA.'; return; }
    aiLog.textContent = `IA exécute: ${prompt}\n... (simulation)`;
    setTimeout(() => aiLog.textContent += "\n-> Résultat: opération terminée.", 900);
  });

  // simulate game over on double-click of stage
  document.getElementById('canvas-container').addEventListener('dblclick', () => {
    document.getElementById('gameOverScreen').style.display = 'flex';
    // stop
    running = false;
    if (animationId) cancelAnimationFrame(animationId);
  });
}

// Init wiring on module load
wireUI();
