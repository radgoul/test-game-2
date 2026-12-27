import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#bfe3f7');
scene.fog = new THREE.Fog('#bfe3f7', 24, 48);

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.05, 100);
const cameraYaw = { value: Math.atan2(7, 9) };
const cameraDistance = 11.5;
const cameraHeight = 6.5;
camera.position.set(7, cameraHeight, 9);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.prepend(renderer.domElement);
renderer.domElement.style.cursor = 'grab';
renderer.domElement.style.touchAction = 'none';

scene.add(new THREE.HemisphereLight('#ffffff', '#78945f', 2.4));
const sun = new THREE.DirectionalLight('#fff4dd', 2.2);
sun.position.set(8, 12, 6);
sun.castShadow = true;
scene.add(sun);

const keys = {};
let player;
let playerMixer;
let playerActions = {};
let currentPlayerAction;
let pippa;
let pippaMixer;
let pippaAction;
const visitorMixers = [];
let velocityY = 0;
let grounded = true;
let collected = 0;
let won = false;
let gameStarted = false;
let startedAt = 0;
let finishedTime = 0;
let bestTime = null;
let lastTime = performance.now();
let musicStarted = false;
let musicMuted = false;
const speed = 3.5;
const jumpStrength = 6.2;
const gravity = 14;
const jumpDistance = speed * (2 * jumpStrength / gravity);
const islandRadius = 3.2;
const islands = [
  { center: new THREE.Vector3(-7.2, 0, 0), color: '#9bd36f' },
  { center: new THREE.Vector3(0, 0, 0), color: '#77c9b8' },
  { center: new THREE.Vector3(7.2, 0, 0), color: '#f2c56b' }
];
const parts = [];
let lastIsland = 0;
const checkpoint = new THREE.Vector3(-7.2, 0, 0);
const orbitTarget = new THREE.Vector3();
let draggingCamera = false;
let lastPointerX = 0;
const music = new Audio('assets/music/sunny.ogg');
music.loop = true;
music.volume = 0.25;
const spawnPoints = [
  new THREE.Vector3(-8.8, 0.55, -1.5),
  new THREE.Vector3(-5.6, 0.55, 1.5),
  new THREE.Vector3(-1.3, 0.55, -1.5),
  new THREE.Vector3(1.3, 0.55, 1.5),
  new THREE.Vector3(7.2, 0.55, 0)
];

function addDecoration(islandIndex, x, z, kind, color) {
  const group = new THREE.Group();
  group.position.set(islands[islandIndex].center.x + x, 0, islands[islandIndex].center.z + z);
  if (kind === 'tree') {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(.12, .17, .8, 7),
      new THREE.MeshStandardMaterial({ color: '#80512e', roughness: 1 })
    );
    trunk.position.y = .4;
    trunk.castShadow = true;
    group.add(trunk);
    const leaves = new THREE.Mesh(
      new THREE.ConeGeometry(.65, 1.25, 8),
      new THREE.MeshStandardMaterial({ color, roughness: 1 })
    );
    leaves.position.y = 1.3;
    leaves.castShadow = true;
    group.add(leaves);
  } else if (kind === 'flower') {
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(.035, .045, .38, 6),
      new THREE.MeshStandardMaterial({ color: '#4d9b4e', roughness: 1 })
    );
    stem.position.y = .19;
    group.add(stem);
    for (let petal = 0; petal < 5; petal += 1) {
      const angle = petal * Math.PI * 2 / 5;
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(.11, 8, 6),
        new THREE.MeshStandardMaterial({ color, roughness: .8 })
      );
      bloom.position.set(Math.cos(angle) * .12, .43, Math.sin(angle) * .12);
      group.add(bloom);
    }
    const center = new THREE.Mesh(
      new THREE.SphereGeometry(.09, 8, 6),
      new THREE.MeshStandardMaterial({ color: '#ffd45a', roughness: .8 })
    );
    center.position.y = .44;
    group.add(center);
  } else {
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(.35, 0),
      new THREE.MeshStandardMaterial({ color, roughness: 1 })
    );
    rock.position.set(0, .23, 0);
    rock.scale.set(1.2, .75, .9);
    rock.castShadow = true;
    group.add(rock);
  }
  scene.add(group);
}

function makeIsland(index) {
  const data = islands[index];
  const island = new THREE.Mesh(
    new THREE.CylinderGeometry(islandRadius, islandRadius + .45, .8, 32),
    new THREE.MeshStandardMaterial({ color: data.color, roughness: 1 })
  );
  island.position.set(data.center.x, -.4, data.center.z);
  island.receiveShadow = true;
  island.castShadow = true;
  scene.add(island);

  const decorations = [
    [-2.3, -1.8, 'tree', index === 1 ? '#3d9b73' : '#459a42'],
    [2.4, -1.9, 'rock', '#9c8b78'],
    [-2.2, 2.1, 'flower', '#f28da8'],
    [2.2, 2.0, 'flower', '#fff0a0']
  ];
  decorations.forEach(([x, z, kind, color]) => addDecoration(index, x, z, kind, color));
}

islands.forEach((_, index) => makeIsland(index));

function playSound(name) {
  const sound = new Audio(`assets/sounds/${name}.wav`);
  sound.volume = 0.55;
  sound.play().catch(() => {});
}

function startMusic() {
  if (!musicStarted) {
    musicStarted = true;
  }
  if (!musicMuted && music.paused) {
    music.play().catch(() => {});
  }
}

document.querySelector('#music-toggle').addEventListener('click', event => {
  musicMuted = !musicMuted;
  music.muted = musicMuted;
  event.currentTarget.textContent = musicMuted ? 'Play music' : 'Mute music';
  event.currentTarget.setAttribute('aria-pressed', musicMuted ? 'true' : 'false');
  event.currentTarget.title = musicMuted ? 'Play music' : 'Mute music';
  if (!musicMuted) startMusic();
});

addEventListener('pointerdown', startMusic);
addEventListener('keydown', startMusic);

function fadeAction(name, loop = true) {
  if (!playerMixer || !playerActions[name]) return;
  const next = playerActions[name];
  if (currentPlayerAction === next && loop && next.isRunning()) return;
  next.reset();
  next.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
  next.clampWhenFinished = !loop;
  if (currentPlayerAction && currentPlayerAction !== next) {
    currentPlayerAction.fadeOut(0.15);
  }
  next.fadeIn(0.15).play();
  currentPlayerAction = next;
}

async function loadCharacter(file, position, moveNames) {
  const gltf = await new GLTFLoader().loadAsync(`assets/characters/${file}`);
  const model = gltf.scene;
  model.position.copy(position);
  model.traverse(object => {
    if (object.isMesh) {
      object.frustumCulled = false;
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });
  scene.add(model);
  const box = new THREE.Box3().setFromObject(model, true);
  model.position.y -= box.min.y;
  const mixer = new THREE.AnimationMixer(model);
  const actions = {};
  gltf.animations.forEach(clip => {
    if (moveNames.includes(clip.name)) actions[clip.name] = mixer.clipAction(clip);
  });
  return { model, mixer, actions };
}

function makePart(position, index) {
  const group = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(.55, .55, .55),
    new THREE.MeshStandardMaterial({ color: '#ffd45a', metalness: .15, roughness: .35, emissive: '#a56c12', emissiveIntensity: .15 })
  );
  box.castShadow = true;
  box.rotation.z = Math.PI / 4;
  group.add(box);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(.48, .05, 8, 24),
    new THREE.MeshBasicMaterial({ color: '#fff2a6' })
  );
  ring.rotation.x = Math.PI / 2;
  group.add(ring);
  group.position.copy(position);
  group.userData.phase = index * 0.9;
  scene.add(group);
  parts.push(group);
}

function resetGame() {
  collected = 0;
  won = false;
  velocityY = 0;
  grounded = true;
  lastIsland = 0;
  checkpoint.copy(islands[lastIsland].center);
  player.model.position.copy(checkpoint);
  player.model.rotation.y = 0;
  document.querySelector('#count').textContent = '0 / 5';
  document.querySelector('#message').hidden = true;
  parts.forEach((part, index) => {
    part.visible = true;
    part.position.copy(spawnPoints[index]);
  });
  fadeAction('Idle');
  if (pippaAction) pippaAction.fadeOut(.15);
  pippaAction = pippa.actions.Wave || pippa.actions.Idle;
  if (pippaAction) pippaAction.reset().fadeIn(.15).play();
}

/*
⠀  ⠀⣠⠶⠾⠟⠃⠀⠀⠀⠀⠀⠀⠈⠙⠳⣆
    ⣤ ⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀ ⢠ ⣶⣶
⠘⠁ ⢶⢾⣯⣍⡁⠀⠀⠀⠀  ⢰ ⣨⣿⢸⠄
⣠⢾ ⣾⣿⣿⣷⠀⠀⠀⠀     ⢠ ⣿⡿⡎
⠃⢹ ⢿⣿⡟⣹⠀⠀⠀     ⠀⠘ ⣉⣑⠁
  ⠀⠙ ⣤⠔⠋
*/

function formatTime(seconds) {
  const tenths = Math.floor(seconds * 10);
  const minutes = Math.floor(tenths / 600);
  const remainder = ((tenths % 600) / 10).toFixed(1).padStart(4, '0');
  return `${minutes}:${remainder}`;
}

function showBestTime() {
  document.querySelector('#best-time').textContent =
    bestTime === null ? 'Best time: none yet' : `Best time: ${formatTime(bestTime)}`;
}

function startGame() {
  gameStarted = true;
  document.querySelector('#start-screen').hidden = true;
  resetGame();
  startedAt = performance.now();
  finishedTime = 0;
  document.querySelector('#timer').textContent = formatTime(0);
}

try {
  const savedBest = localStorage.getItem('ruthPocketPartyBestTime');
  if (savedBest !== null) {
    const parsedBest = Number(savedBest);
    if (Number.isFinite(parsedBest) && parsedBest > 0) bestTime = parsedBest;
  }
} catch {
  bestTime = null;
}
showBestTime();

addEventListener('keydown', event => {
  keys[event.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
    event.preventDefault();
  }
  if (event.code === 'Enter' && !gameStarted && player) {
    startGame();
  }
  if (event.code === 'Space' && gameStarted && grounded && !won) {
    velocityY = jumpStrength;
    grounded = false;
    playSound('jump');
    fadeAction('Jump', false);
  }
});

addEventListener('keyup', event => {
  keys[event.code] = false;
});

function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
addEventListener('resize', resize);

document.querySelector('#play').addEventListener('click', startGame);
document.querySelector('#restart').addEventListener('click', () => {
  startGame();
});

renderer.domElement.addEventListener('pointerdown', event => {
  draggingCamera = true;
  lastPointerX = event.clientX;
  renderer.domElement.style.cursor = 'grabbing';
  renderer.domElement.setPointerCapture(event.pointerId);
});
renderer.domElement.addEventListener('pointermove', event => {
  if (!draggingCamera) return;
  cameraYaw.value -= (event.clientX - lastPointerX) * .006;
  lastPointerX = event.clientX;
});
function stopCameraDrag() {
  draggingCamera = false;
  renderer.domElement.style.cursor = 'grab';
}
renderer.domElement.addEventListener('pointerup', stopCameraDrag);
renderer.domElement.addEventListener('pointercancel', stopCameraDrag);

async function start() {
  player = await loadCharacter('Rainy_Ruth.glb', new THREE.Vector3(0, 0, 0), [
    'Idle', 'Walk', 'Jump', 'Victory'
  ]);
  playerMixer = player.mixer;
  playerActions = player.actions;

  pippa = await loadCharacter('Pippa_Postmark.glb', new THREE.Vector3(-7.2, 0, -2.5), [
    'Idle', 'Wave', 'Victory'
  ]);
  pippaMixer = pippa.mixer;
  pippaAction = pippa.actions.Wave || pippa.actions.Idle;
  if (pippaAction) pippaAction.reset().play();

  const burger = await loadCharacter('BonklerBurger.glb', new THREE.Vector3(0, 0, -2.4), [
    'Idle', 'Dance', 'Wave'
  ]);
  const burgerAction = burger.actions.Dance || burger.actions.Idle;
  if (burgerAction) burgerAction.reset().play();
  visitorMixers.push(burger.mixer);

  const milady = await loadCharacter('MiladyPunk.glb', new THREE.Vector3(7.2, 0, -2.4), [
    'Idle', 'Dance', 'Wave'
  ]);
  const miladyAction = milady.actions.Wave || milady.actions.Idle;
  if (miladyAction) miladyAction.reset().play();
  visitorMixers.push(milady.mixer);

  fadeAction('Idle');
  spawnPoints.forEach((point, index) => makePart(point, index));
  document.querySelector('#loading').style.display = 'none';
  resetGame();
  camera.position.set(
    player.model.position.x + Math.sin(cameraYaw.value) * cameraDistance,
    cameraHeight,
    player.model.position.z + Math.cos(cameraYaw.value) * cameraDistance
  );
  camera.lookAt(player.model.position.x, 1, player.model.position.z);
}

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  if (playerMixer) playerMixer.update(dt);
  if (pippaMixer) pippaMixer.update(dt);
  visitorMixers.forEach(mixer => mixer.update(dt));

  if (player && gameStarted && !won) {
    document.querySelector('#timer').textContent = formatTime((now - startedAt) / 1000);
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    const move = new THREE.Vector3();
    if (keys.KeyW || keys.ArrowUp) move.add(forward);
    if (keys.KeyS || keys.ArrowDown) move.sub(forward);
    if (keys.KeyD || keys.ArrowRight) move.add(right);
    if (keys.KeyA || keys.ArrowLeft) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize();
      player.model.position.addScaledVector(move, speed * dt);
      const targetAngle = Math.atan2(move.x, move.z);
      let difference = targetAngle - player.model.rotation.y;
      difference = Math.atan2(Math.sin(difference), Math.cos(difference));
      player.model.rotation.y += difference * Math.min(1, dt * 12);
      if (grounded) fadeAction('Walk');
    } else if (grounded) {
      fadeAction('Idle');
    }

    const previousY = player.model.position.y;
    if (grounded && !islands.some(island =>
      Math.hypot(player.model.position.x - island.center.x, player.model.position.z - island.center.z) <= islandRadius - .2
    )) {
      grounded = false;
    }
    if (!grounded) {
      velocityY -= gravity * dt;
      player.model.position.y += velocityY * dt;
      if (velocityY <= 0) {
        const landedIsland = islands.findIndex(island =>
          previousY >= 0 && player.model.position.y <= 0 &&
          Math.hypot(player.model.position.x - island.center.x, player.model.position.z - island.center.z) <= islandRadius - .2
        );
        if (landedIsland !== -1) {
          if (previousY > 0) playSound('land');
          player.model.position.y = 0;
          velocityY = 0;
          grounded = true;
          lastIsland = landedIsland;
          checkpoint.set(player.model.position.x, 0, player.model.position.z);
          fadeAction(move.lengthSq() > 0 ? 'Walk' : 'Idle');
        }
      }
    }

    if (player.model.position.y < -10) {
      playSound('lose');
      player.model.position.copy(checkpoint);
      velocityY = 0;
      grounded = true;
      fadeAction(move.lengthSq() > 0 ? 'Walk' : 'Idle');
    }

    parts.forEach((part, index) => {
      if (!part.visible) return;
      part.rotation.y += dt * 1.8;
      part.position.y = spawnPoints[index].y + Math.sin(now / 550 + part.userData.phase) * 0.12;
      if (part.position.distanceTo(player.model.position.clone().setY(part.position.y)) < 0.9) {
        part.visible = false;
        collected += 1;
        document.querySelector('#count').textContent = `${collected} / 5`;
        playSound('coin');
        if (collected === 5) {
          won = true;
          finishedTime = (performance.now() - startedAt) / 1000;
          document.querySelector('#timer').textContent = formatTime(finishedTime);
          const isNewBest = bestTime === null || finishedTime < bestTime;
          if (isNewBest) {
            bestTime = finishedTime;
            try {
              localStorage.setItem('ruthPocketPartyBestTime', String(bestTime));
            } catch {
              // The run remains playable when browser storage is unavailable.
            }
            showBestTime();
          }
          playSound('win');
          fadeAction('Victory', false);
          if (pippa.actions.Victory) {
            pippaAction.fadeOut(.15);
            pippaAction = pippa.actions.Victory.reset().setLoop(THREE.LoopRepeat, Infinity).fadeIn(.15).play();
          }
          document.querySelector('#title').textContent = 'Pocket Party!';
          document.querySelector('#detail').textContent =
            `You found all 5 pocket parts in ${formatTime(finishedTime)}.${isNewBest ? ' New best time!' : ''}`;
          document.querySelector('#message').hidden = false;
        }
      }
    });

    orbitTarget.set(player.model.position.x, 1, player.model.position.z);
    const desiredCamera = new THREE.Vector3(
      player.model.position.x + Math.sin(cameraYaw.value) * cameraDistance,
      player.model.position.y + cameraHeight,
      player.model.position.z + Math.cos(cameraYaw.value) * cameraDistance
    );
    camera.position.lerp(desiredCamera, 1 - Math.pow(.001, dt));
    camera.lookAt(orbitTarget);
  }

  renderer.render(scene, camera);
}

start().catch(error => {
  document.querySelector('#loading').textContent = `Could not start: ${error.message}`;
});
requestAnimationFrame(animate);
