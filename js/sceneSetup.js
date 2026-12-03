import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  GRID_CONFIG,
  ROOM_SIZE,
  WALL_HEIGHT_WORLD,
  WALL_THICKNESS,
} from './gridSystem.js';
import {
  ROOM_SCENES_CONFIG,
  createSeasonalOutdoorGroup,
} from './seasonThemes.js';
import { createCharacterPedestal } from './chibiCharacter.js';

const WALL_DROP_DEPTH = 0.64;

const SCREEN_RIGHT = new THREE.Vector3(-1, 0, 1).normalize();
const SCREEN_BACK = new THREE.Vector3(-1, 0, -1).normalize();

function buildSingleRoomUnit(config) {
  const unitGroup = new THREE.Group();

  const outdoor = createSeasonalOutdoorGroup(config);
  unitGroup.add(outdoor.group);

  const roomGroup = new THREE.Group();
  unitGroup.add(roomGroup);

  const tileMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.78,
    metalness: 0.03,
  });

  // 1. Nền gạch chia ô đều 10x10
  const tileGap = 0.018;
  const tileSize = GRID_CONFIG.cellSize - tileGap;
  const tileThickness = 0.16;
  const tileGeo = new THREE.BoxGeometry(tileSize, tileThickness, tileSize);

  const subFloor = new THREE.Mesh(
    new THREE.BoxGeometry(ROOM_SIZE + 0.04, 0.14, ROOM_SIZE + 0.04),
    new THREE.MeshStandardMaterial({ color: '#e9ecef', roughness: 0.9 })
  );
  subFloor.position.set(0, -0.09, 0);
  subFloor.receiveShadow = true;
  roomGroup.add(subFloor);

  const half = ROOM_SIZE / 2;
  for (let gz = 0; gz < GRID_CONFIG.gridCount; gz++) {
    for (let gx = 0; gx < GRID_CONFIG.gridCount; gx++) {
      const tile = new THREE.Mesh(tileGeo, tileMat);
      const x = -half + (gx + 0.5) * GRID_CONFIG.cellSize;
      const z = -half + (gz + 0.5) * GRID_CONFIG.cellSize;
      tile.position.set(x, -tileThickness / 2, z);
      tile.receiveShadow = true;
      roomGroup.add(tile);
    }
  }

  // 2. Hai bức tường trơn
  const wallMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.88,
    metalness: 0.02,
  });

  const totalWallHeight = WALL_HEIGHT_WORLD + WALL_DROP_DEPTH;
  const wallCenterY = (WALL_HEIGHT_WORLD - WALL_DROP_DEPTH) / 2;

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(ROOM_SIZE + WALL_THICKNESS, totalWallHeight, WALL_THICKNESS),
    wallMat
  );
  backWall.position.set(
    -WALL_THICKNESS / 2,
    wallCenterY,
    -ROOM_SIZE / 2 - WALL_THICKNESS / 2
  );
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  roomGroup.add(backWall);

  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(WALL_THICKNESS, totalWallHeight, ROOM_SIZE + WALL_THICKNESS),
    wallMat
  );
  leftWall.position.set(
    -ROOM_SIZE / 2 - WALL_THICKNESS / 2,
    wallCenterY,
    -WALL_THICKNESS / 2
  );
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  roomGroup.add(leftWall);

  // 3. Hai bậc thang sát mép ngoài cùng, rộng đúng 2 ô gạch
  const stairsGroup = new THREE.Group();
  const stepWidth = GRID_CONFIG.cellSize * 2;
  const stepDepth = 0.36;
  const stepHeight = 0.14;
  const stairCenterX = half - stepWidth / 2;

  const upperStep = new THREE.Mesh(
    new THREE.BoxGeometry(stepWidth, stepHeight, stepDepth),
    tileMat
  );
  upperStep.position.set(stairCenterX, -stepHeight / 2, half + stepDepth * 0.5);
  upperStep.castShadow = true;
  upperStep.receiveShadow = true;
  stairsGroup.add(upperStep);

  const lowerStep = new THREE.Mesh(
    new THREE.BoxGeometry(stepWidth, stepHeight, stepDepth),
    tileMat
  );
  lowerStep.position.set(
    stairCenterX,
    -stepHeight - stepHeight / 2,
    half + stepDepth * 1.45
  );
  lowerStep.castShadow = true;
  lowerStep.receiveShadow = true;
  stairsGroup.add(lowerStep);

  // 4. Cánh cửa 3D rộng 2 ô gạch
  const doorGroup = new THREE.Group();
  const doorHeight = 1.35;
  const frameThick = 0.07;

  const frameMat = new THREE.MeshStandardMaterial({ color: '#d4a373', roughness: 0.75 });
  const doorPanelMat = new THREE.MeshStandardMaterial({ color: '#faedcd', roughness: 0.7 });
  const handleMat = new THREE.MeshStandardMaterial({ color: '#f4a261', metalness: 0.4, roughness: 0.35 });

  const leftFrame = new THREE.Mesh(
    new THREE.BoxGeometry(frameThick, doorHeight, 0.1),
    frameMat
  );
  leftFrame.position.set(stairCenterX - stepWidth / 2 + frameThick / 2, doorHeight / 2, half);
  leftFrame.castShadow = true;
  doorGroup.add(leftFrame);

  const rightFrame = new THREE.Mesh(
    new THREE.BoxGeometry(frameThick, doorHeight, 0.1),
    frameMat
  );
  rightFrame.position.set(stairCenterX + stepWidth / 2 - frameThick / 2, doorHeight / 2, half);
  rightFrame.castShadow = true;
  doorGroup.add(rightFrame);

  const topFrame = new THREE.Mesh(
    new THREE.BoxGeometry(stepWidth, frameThick, 0.12),
    frameMat
  );
  topFrame.position.set(stairCenterX, doorHeight + frameThick / 2, half);
  topFrame.castShadow = true;
  doorGroup.add(topFrame);

  const doorPivot = new THREE.Group();
  const innerWidth = stepWidth - frameThick * 2;
  doorPivot.position.set(stairCenterX + innerWidth / 2, 0, half);

  const doorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(innerWidth, doorHeight - 0.02, 0.06),
    doorPanelMat
  );
  doorPanel.position.set(-innerWidth / 2, doorHeight / 2, 0);
  doorPanel.castShadow = true;
  doorPanel.receiveShadow = true;
  doorPivot.add(doorPanel);

  const knobGeo = new THREE.SphereGeometry(0.045, 10, 10);
  const knobOut = new THREE.Mesh(knobGeo, handleMat);
  knobOut.position.set(-innerWidth + 0.12, doorHeight * 0.48, 0.05);
  doorPivot.add(knobOut);

  const knobIn = new THREE.Mesh(knobGeo, handleMat);
  knobIn.position.set(-innerWidth + 0.12, doorHeight * 0.48, -0.05);
  doorPivot.add(knobIn);

  doorGroup.add(doorPivot);
  stairsGroup.add(doorGroup);
  roomGroup.add(stairsGroup);

  let targetDoorAngle = -Math.PI * 0.48;
  doorPivot.rotation.y = targetDoorAngle;

  function setLocked(isLocked) {
    targetDoorAngle = isLocked ? 0 : -Math.PI * 0.48;
  }

  function setWallColor(hex) {
    wallMat.color.set(hex);
  }

  function setTileColor(hex) {
    tileMat.color.set(hex);
  }

  return {
    config,
    group: unitGroup,
    setLocked,
    setWallColor,
    setTileColor,
    updateAnimation: (elapsed) => {
      doorPivot.rotation.y = THREE.MathUtils.lerp(
        doorPivot.rotation.y,
        targetDoorAngle,
        0.12
      );
      if (outdoor.updateAnimation) {
        outdoor.updateAnimation(elapsed);
      }
    },
  };
}

export function createRoomScene(container) {
  const scene = new THREE.Scene();

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;
  const aspect = width / height;
  const frustumSize = 11.4;

  const camera = new THREE.OrthographicCamera(
    (-frustumSize * aspect) / 2,
    (frustumSize * aspect) / 2,
    frustumSize / 2,
    -frustumSize / 2,
    0.1,
    140
  );

  const fixedCamPos = new THREE.Vector3(8.5, 7.6, 8.5);
  const fixedTarget = new THREE.Vector3(0, 0.25, 0);
  camera.position.copy(fixedCamPos);
  camera.lookAt(fixedTarget);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(fixedTarget);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enableRotate = false;
  controls.enablePan = false;
  controls.enableZoom = true;
  controls.minZoom = 0.72;
  controls.maxZoom = 1.65;
  controls.update();

  const hemiLight = new THREE.HemisphereLight('#fffaf5', '#e6dff5', 1.25);
  hemiLight.position.set(0, 12, 0);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight('#fff4e6', 1.4);
  dirLight.position.set(7, 12, 8);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 1024;
  dirLight.shadow.mapSize.height = 1024;
  dirLight.shadow.camera.near = 1;
  dirLight.shadow.camera.far = 35;
  const d = 6;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d;
  dirLight.shadow.bias = -0.0005;
  scene.add(dirLight);

  // BỤC TRÒN CHỌN NHÂN VẬT (BƯỚC 1)
  const pedestal = createCharacterPedestal();
  pedestal.group.position.set(0, -0.35, 0);
  pedestal.group.scale.set(1.35, 1.35, 1.35);
  pedestal.group.visible = false;
  scene.add(pedestal.group);

  // CỤM 4 PHÒNG MÙA
  const carouselGroup = new THREE.Group();
  scene.add(carouselGroup);

  const roomUnits = ROOM_SCENES_CONFIG.map((cfg) => {
    const unit = buildSingleRoomUnit(cfg);
    carouselGroup.add(unit.group);
    return unit;
  });

  // Lớp nội thất & nhân vật dùng chung tự động bám theo phòng đang chọn
  const sharedDecorGroup = new THREE.Group();
  roomUnits[0].group.add(sharedDecorGroup);

  let activeIndex = 0;
  let currentMode = 'char_stage';

  function applyThemeLighting(cfg) {
    if (document.body) {
      document.body.style.backgroundImage = cfg.bgImage;
    }
    hemiLight.color.set(cfg.hemiSky);
    hemiLight.groundColor.set(cfg.hemiGround);
    hemiLight.intensity = cfg.hemiIntensity;
    dirLight.color.set(cfg.dirColor);
    dirLight.intensity = cfg.dirIntensity;
  }

  function enterCharacterStage() {
    currentMode = 'char_stage';
    carouselGroup.visible = false;
    pedestal.group.visible = true;
    if (document.body) {
      document.body.style.backgroundImage =
        'linear-gradient(180deg, #fce7f3 0%, #ede9fe 52%, #e0f2fe 100%)';
    }
    hemiLight.color.set('#ffffff');
    hemiLight.groundColor.set('#f3e8ff');
    hemiLight.intensity = 1.35;
    dirLight.color.set('#fff7ed');
    dirLight.intensity = 1.35;
  }

  function exitCharacterStage() {
    pedestal.group.visible = false;
    carouselGroup.visible = true;
    const activeUnit = roomUnits[activeIndex];
    if (activeUnit) {
      applyThemeLighting(activeUnit.config);
      activeUnit.group.add(sharedDecorGroup);
    }
  }

  function computeTargetPosition(rel) {
    const absRel = Math.abs(rel);
    const horizontalDist = rel * 8.2;
    const backDist = -absRel * 2.4;
    const yOffset = absRel === 0 ? 0 : -1.25 - Math.min(absRel - 1, 2) * 0.4;

    return new THREE.Vector3()
      .addScaledVector(SCREEN_RIGHT, horizontalDist)
      .addScaledVector(SCREEN_BACK, backDist)
      .setY(yOffset);
  }

  function setActiveIndex(index) {
    const total = roomUnits.length;
    activeIndex = ((index % total) + total) % total;
    const activeUnit = roomUnits[activeIndex];
    if (currentMode !== 'char_stage') {
      applyThemeLighting(activeUnit.config);
    }
    activeUnit.group.add(sharedDecorGroup);

    if (currentMode === 'room') {
      roomUnits.forEach((unit, idx) => {
        unit.group.visible = idx === activeIndex;
      });
    }
    return activeIndex;
  }

  function nextRoom() {
    return setActiveIndex(activeIndex + 1);
  }

  function prevRoom() {
    return setActiveIndex(activeIndex - 1);
  }

  function enterRoom() {
    exitCharacterStage();
    currentMode = 'room';
    roomUnits.forEach((unit, idx) => {
      unit.group.visible = idx === activeIndex;
    });
  }

  function exitRoom() {
    exitCharacterStage();
    currentMode = 'select';
    roomUnits.forEach((unit) => {
      unit.group.visible = true;
    });
  }

  function setActiveRoomLocked(isLocked) {
    const unit = roomUnits[activeIndex];
    if (unit) unit.setLocked(isLocked);
  }

  function setActiveRoomWallColor(hex) {
    const unit = roomUnits[activeIndex];
    if (unit) unit.setWallColor(hex);
  }

  function setActiveRoomTileColor(hex) {
    const unit = roomUnits[activeIndex];
    if (unit) unit.setTileColor(hex);
  }

  roomUnits.forEach((unit, idx) => {
    const rel = idx - activeIndex;
    unit.group.position.copy(computeTargetPosition(rel));
    const s = rel === 0 ? 1.0 : 0.6;
    unit.group.scale.set(s, s, s);
  });

  const tempTargetPos = new THREE.Vector3();

  function updateScene(elapsed) {
    if (pedestal.group.visible) {
      pedestal.update(elapsed);
    }

    if (!carouselGroup.visible) return;
    const lerpSpeed = 0.085;

    roomUnits.forEach((unit, idx) => {
      if (!unit.group.visible) return;

      const rel = idx - activeIndex;
      const absRel = Math.abs(rel);

      tempTargetPos.copy(computeTargetPosition(rel));
      unit.group.position.lerp(tempTargetPos, lerpSpeed);

      const targetScale =
        absRel === 0 ? 1.0 : Math.max(0.45, 0.6 - (absRel - 1) * 0.1);
      const nextScale = THREE.MathUtils.lerp(
        unit.group.scale.x,
        targetScale,
        lerpSpeed
      );
      unit.group.scale.set(nextScale, nextScale, nextScale);

      if (unit.updateAnimation) {
        unit.updateAnimation(elapsed);
      }
    });
  }

  function handleResize() {
    const newW = container.clientWidth || window.innerWidth;
    const newH = container.clientHeight || window.innerHeight;
    const newAspect = newW / newH;

    const dynamicFrustum =
      newAspect < 0.8 ? Math.max(13.5, 13.2 / newAspect) : frustumSize;

    camera.left = (-dynamicFrustum * newAspect) / 2;
    camera.right = (dynamicFrustum * newAspect) / 2;
    camera.top = dynamicFrustum / 2;
    camera.bottom = -dynamicFrustum / 2;
    camera.updateProjectionMatrix();

    renderer.setSize(newW, newH);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  }

  window.addEventListener('resize', handleResize);
  handleResize();

  return {
    scene,
    camera,
    renderer,
    controls,
    pedestal,
    sharedDecorGroup,
    rooms: ROOM_SCENES_CONFIG,
    getActiveIndex: () => activeIndex,
    setActiveIndex,
    nextRoom,
    prevRoom,
    enterCharacterStage,
    exitCharacterStage,
    enterRoom,
    exitRoom,
    setActiveRoomLocked,
    setActiveRoomWallColor,
    setActiveRoomTileColor,
    updateScene,
    dispose: () => {
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
    },
  };
}