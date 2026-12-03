// js/itemManager.js
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { GRID_CONFIG, ROOM_SIZE, WALL_HEIGHT_WORLD } from './gridSystem.js';
import { SHOP_CATALOG, onRemoteShopUpdated } from './gameStore.js';

const ALL_ITEMS_MAP = new Map();
const gltfLoader = new GLTFLoader();
const gltfTemplateCache = new Map();

function rebuildItemsMap() {
  ALL_ITEMS_MAP.clear();
  Object.entries(SHOP_CATALOG).forEach(([category, list]) => {
    if (!Array.isArray(list)) return;
    list.forEach((item) => {
      ALL_ITEMS_MAP.set(item.id, { ...item, category: item.category || category });
    });
  });
}

rebuildItemsMap();
onRemoteShopUpdated(() => {
  rebuildItemsMap();
});

export function getItemDefinition(itemId) {
  return ALL_ITEMS_MAP.get(itemId) || null;
}

function normalizeLoadedGltfModel(rawScene, targetHeight = 1.1) {
  const wrapper = new THREE.Group();
  const cloned = rawScene.clone(true);
  cloned.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  wrapper.add(cloned);

  const box = new THREE.Box3().setFromObject(wrapper);
  const size = new THREE.Vector3();
  box.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const scale = targetHeight / maxDim;
  wrapper.scale.setScalar(scale);

  // Đưa đáy mô hình về đúng y = 0 và tâm XZ về (0, 0) để đặt chuẩn trên lưới & mặt bàn
  wrapper.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(wrapper);
  const center = new THREE.Vector3();
  scaledBox.getCenter(center);
  cloned.position.x -= center.x;
  cloned.position.z -= center.z;
  cloned.position.y -= scaledBox.min.y;

  return wrapper;
}

function loadGlbTemplate(modelUrl, category = 'decor') {
  if (!modelUrl) return Promise.resolve(null);
  if (gltfTemplateCache.has(modelUrl)) {
    return Promise.resolve(gltfTemplateCache.get(modelUrl));
  }

  const targetHeight =
    category === 'bed' ? 1.25 :
    category === 'cabinet' ? 1.65 :
    category === 'table' || category === 'chair' ? 0.85 :
    category === 'window' || category === 'curtain' ? 1.25 :
    category === 'rug' ? 0.12 : 0.65;

  const promise = new Promise((resolve, reject) => {
    gltfLoader.load(
      modelUrl,
      (gltf) => {
        try {
          const normalized = normalizeLoadedGltfModel(gltf.scene, targetHeight);
          gltfTemplateCache.set(modelUrl, normalized);
          resolve(normalized);
        } catch (err) {
          reject(err);
        }
      },
      undefined,
      (err) => reject(err)
    );
  }).catch((err) => {
    console.warn('Không tải được file .glb, dùng mô hình mặc định:', modelUrl, err);
    return null;
  });

  gltfTemplateCache.set(modelUrl, promise);
  return promise;
}

function attachGroupMetadata(group) {
  group.traverse((child) => {
    if (child.isMesh) {
      child.userData.itemGroup = group;
    }
  });
}

// Làm sáng món đồ đang được chọn hoặc đang chuẩn bị đặt xuống
function setMeshHighlight(group, isHighlighted) {
  if (!group) return;
  group.traverse((child) => {
    if (!child.isMesh || !child.material || !child.material.visible) return;
    if (child.userData.supportCategory) return;

    if (isHighlighted) {
      if (!child.userData.isHighlighted) {
        child.userData.origEmissive = child.material.emissive ? child.material.emissive.getHex() : 0x000000;
        child.userData.origEmissiveIntensity = child.material.emissiveIntensity ?? 0;
        child.material = child.material.clone();
        child.userData.isHighlighted = true;
      }
      if (child.material.emissive) {
        child.material.emissive.set('#fde047');
        child.material.emissiveIntensity = 0.52;
      }
    } else if (child.userData.isHighlighted) {
      if (child.material.emissive) {
        child.material.emissive.setHex(child.userData.origEmissive || 0x000000);
        child.material.emissiveIntensity = child.userData.origEmissiveIntensity || 0;
      }
      child.userData.isHighlighted = false;
    }
  });
}

// Dựng mô hình 3D mặc định cho từng vật phẩm
function buildFallbackItemMesh(def) {
  const group = new THREE.Group();
  const id = def.id;

  const matWood = new THREE.MeshStandardMaterial({ color: '#d4a373', roughness: 0.72 });
  const matCream = new THREE.MeshStandardMaterial({ color: '#fff8ee', roughness: 0.7 });
  const matPink = new THREE.MeshStandardMaterial({ color: '#f9a8d4', roughness: 0.68 });
  const matSky = new THREE.MeshStandardMaterial({ color: '#7dd3fc', roughness: 0.68 });
  const matViolet = new THREE.MeshStandardMaterial({ color: '#c084fc', roughness: 0.65 });
  const matGold = new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.35, roughness: 0.35 });
  const matLeaf = new THREE.MeshStandardMaterial({ color: '#4ade80', roughness: 0.65 });
  const matGlass = new THREE.MeshStandardMaterial({
    color: '#bae6fd',
    emissive: '#fef08a',
    emissiveIntensity: 0.25,
    roughness: 0.2,
  });

  if (def.category === 'window') {
    const w = 1.15;
    const h = 1.25;
    const frameColor = id.includes('rose') ? matPink : id.includes('star') ? matSky : id.includes('white') ? matCream : matWood;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), frameColor);
    frame.castShadow = true;
    group.add(frame);

    const pane = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, h - 0.16, 0.095), matGlass);
    group.add(pane);

    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.05, h - 0.12, 0.11), frameColor);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(w - 0.12, 0.05, 0.11), frameColor);
    group.add(barV, barH);
  } else if (def.category === 'curtain') {
    const curMat = id.includes('pink') ? matPink : id.includes('blue') ? matSky : matCream;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 10), matGold);
    rod.rotation.z = Math.PI / 2;
    rod.position.y = 0.68;
    group.add(rod);

    for (const side of [-1, 1]) {
      const drape = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.32, 0.07), curMat);
      drape.position.set(side * 0.52, 0, 0.03);
      drape.castShadow = true;
      group.add(drape);
    }
  } else if (def.category === 'table') {
    const topMat = id.includes('pink') || id.includes('vanity') ? matPink : id.includes('gold') ? matGold : matWood;
    const w = id.includes('side') ? 0.62 : 1.15;
    const d = id.includes('side') ? 0.55 : 0.65;
    const h = def.surfaceHeight || 0.72;

    const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, d), topMat);
    top.position.y = h - 0.035;
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);

    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, h - 0.07, 0.06), matCream);
        leg.position.set(sx * (w / 2 - 0.06), (h - 0.07) / 2, sz * (d / 2 - 0.06));
        leg.castShadow = true;
        group.add(leg);
      }
    }
  } else if (def.category === 'chair') {
    const seatMat = id.includes('pink') || id.includes('rose') ? matPink : id.includes('sky') ? matSky : matCream;
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.08, 14), seatMat);
    seat.position.y = 0.42;
    seat.castShadow = true;
    group.add(seat);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.38, 10), matGold);
    stem.position.y = 0.2;
    group.add(stem);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 14), matGold);
    base.position.y = 0.02;
    group.add(base);

    if (!id.includes('round')) {
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.07), seatMat);
      back.position.set(0, 0.64, -0.2);
      back.castShadow = true;
      group.add(back);
    }
  } else if (def.category === 'cabinet') {
    const isLow = id.includes('low');
    const w = isLow ? 0.95 : 1.05;
    const h = def.surfaceHeight || (isLow ? 0.68 : 1.75);
    const d = 0.56;
    const bodyMat = id.includes('dream') ? matViolet : matCream;

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const doorFront = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, h - 0.1, 0.03), matPink);
    doorFront.position.set(0, h / 2, d / 2 + 0.01);
    group.add(doorFront);
  } else if (def.category === 'bed') {
    const isSingle = id.includes('single');
    const w = isSingle ? 1.05 : 1.55;
    const l = 1.95;
    const h = def.surfaceHeight || 0.48;
    const sheetMat = id.includes('star') ? matViolet : id.includes('pink') ? matPink : matSky;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.24, l + 0.08), matWood);
    frame.position.y = 0.12;
    frame.castShadow = true;
    group.add(frame);

    const mattress = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.22, l), sheetMat);
    mattress.position.y = 0.22 + (h - 0.22) / 2;
    mattress.castShadow = true;
    mattress.receiveShadow = true;
    group.add(mattress);

    const headboard = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.92, 0.1), matWood);
    headboard.position.set(0, 0.46, -l / 2);
    headboard.castShadow = true;
    group.add(headboard);

    const pillow = new THREE.Mesh(new THREE.BoxGeometry(w * 0.65, 0.1, 0.34), matCream);
    pillow.position.set(0, h + 0.04, -l / 2 + 0.28);
    group.add(pillow);
  } else if (def.category === 'rug') {
    const rugMat = id.includes('pink') ? matPink : id.includes('star') ? matViolet : id.includes('cream') ? matCream : matSky;
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.025, 24), rugMat);
    rug.scale.set(1.15, 1, 0.85);
    rug.position.y = 0.013;
    rug.receiveShadow = true;
    group.add(rug);
  } else if (def.category === 'decor') {
    if (def.subCategory === 'mirror_wall') {
      if (id.includes('clock')) {
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 20), matGold);
        rim.rotation.x = Math.PI / 2;
        group.add(rim);
        const face = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 20), matCream);
        face.rotation.x = Math.PI / 2;
        group.add(face);
      } else {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.82, 0.05), id.includes('art') ? matViolet : matWood);
        const inner = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.72, 0.065), id.includes('art') ? matPink : matGlass);
        group.add(frame, inner);
      }
    } else if (def.subCategory === 'vase_plant') {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.18, 12), matPink);
      pot.position.y = 0.09;
      pot.castShadow = true;
      group.add(pot);

      const foliage = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 12, 10),
        id.includes('crystal') ? matSky : matLeaf
      );
      foliage.position.y = 0.25;
      foliage.castShadow = true;
      group.add(foliage);
    } else {
      if (id.includes('lamp')) {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.16, 12), matGold);
        base.position.y = 0.08;
        const shade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.22, 14), matCream);
        shade.position.y = 0.24;
        shade.castShadow = true;
        group.add(base, shade);
      } else if (id.includes('bunny')) {
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), matPink);
        body.position.y = 0.12;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), matPink);
        head.position.y = 0.26;
        group.add(body, head);
      } else {
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.24), matGold);
        box.position.y = 0.09;
        box.castShadow = true;
        group.add(box);
      }
    }
  }

  attachGroupMetadata(group);
  return group;
}

function buildItemMesh(def) {
  return buildFallbackItemMesh(def);
}

function upgradeGroupWithGlbIfAvailable(targetGroup, def, { isGhost = false, opacity = 1 } = {}) {
  const modelUrl = def?.modelUrl || def?.model_url;
  if (!modelUrl) return;

  loadGlbTemplate(modelUrl, def.category).then((template) => {
    if (!template || !targetGroup.parent) return;

    // Xóa các mesh dựng sẵn trước đó và gắn bản sao của model .glb đã chuẩn hóa
    const toRemove = [...targetGroup.children];
    toRemove.forEach((ch) => targetGroup.remove(ch));

    const glbClone = template.clone(true);
    glbClone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = !isGhost;
        child.receiveShadow = !isGhost;
        if (isGhost && child.material) {
          child.material = child.material.clone();
          child.material.transparent = true;
          child.material.opacity = opacity;
        }
      }
    });
    targetGroup.add(glbClone);
    attachGroupMetadata(targetGroup);
  });
}

function getItemHalfExtents(def, rotationY = 0) {
  if (typeof def._baseHalfX !== 'number' || typeof def._baseHalfZ !== 'number') {
    const tempMesh = buildFallbackItemMesh(def);
    const box = new THREE.Box3().setFromObject(tempMesh);
    const size = new THREE.Vector3();
    box.getSize(size);
    def._baseHalfX = Math.max(0.15, size.x / 2);
    def._baseHalfZ = Math.max(0.15, size.z / 2);
  }
  const quarterTurns = Math.round(rotationY / (Math.PI / 2));
  const isRotated90 = Math.abs(quarterTurns) % 2 === 1;

  return {
    halfX: isRotated90 ? def._baseHalfZ : def._baseHalfX,
    halfZ: isRotated90 ? def._baseHalfX : def._baseHalfZ,
  };
}

export function createRoomItemManager({ scene, camera, renderer, sharedDecorGroup }) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const half = ROOM_SIZE / 2;
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const backWallPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), half);
  const leftWallPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), half);

  const placedObjects = new Map();
  let activePlacement = null; // { itemId, def, ghostMesh, rotationY, currentTransform, isPreview }
  let selectedPlacedUid = null;
  let isDragging = false;
  let editModeEnabled = false;
  let onStateChangeCallback = null;

  function setSelectedPlacedUid(uid) {
    if (selectedPlacedUid && placedObjects.has(selectedPlacedUid)) {
      setMeshHighlight(placedObjects.get(selectedPlacedUid).mesh, false);
    }
    selectedPlacedUid = uid;
    if (selectedPlacedUid && placedObjects.has(selectedPlacedUid)) {
      setMeshHighlight(placedObjects.get(selectedPlacedUid).mesh, true);
    }
  }

  function isWallMounted(def) {
    return def.mount === 'wall' || (def.supportTargets && def.supportTargets.includes('wall'));
  }

  function supportsFurnitureTop(def) {
    if (!def.supportTargets) return false;
    return def.supportTargets.some((t) => t === 'table' || t === 'bed' || t === 'cabinet');
  }

  function clampFloorPosition(def, rawX, rawZ, rotationY) {
    const { halfX, halfZ } = getItemHalfExtents(def, rotationY);
    const wallMargin = 0.005;
    const minX = -half + halfX + wallMargin;
    const maxX = half - halfX;
    const minZ = -half + halfZ + wallMargin;
    const maxZ = half - halfZ;

    const step = GRID_CONFIG.cellSize * 0.25;
    let sx = Math.round(rawX / step) * step;
    let sz = Math.round(rawZ / step) * step;

    const snapDist = 0.16;
    if (Math.abs(sx - minX) < snapDist) sx = minX;
    else if (Math.abs(sx - maxX) < snapDist) sx = maxX;

    if (Math.abs(sz - minZ) < snapDist) sz = minZ;
    else if (Math.abs(sz - maxZ) < snapDist) sz = maxZ;

    sx = THREE.MathUtils.clamp(sx, minX, maxX);
    sz = THREE.MathUtils.clamp(sz, minZ, maxZ);

    const doorWidth = GRID_CONFIG.cellSize * 2;
    const doorMinX = half - doorWidth - 0.08;
    const doorSafeMaxZ = half - 0.65 - halfZ;
    if (def.category !== 'rug' && sx + halfX > doorMinX && sz > doorSafeMaxZ) {
      sz = Math.max(minZ, doorSafeMaxZ);
    }

    return { x: sx, z: sz };
  }

  function getDefaultSpawnTransform(def) {
    if (isWallMounted(def)) {
      return { x: 0, y: 1.55, z: -half + 0.045, rotationY: 0, mountType: 'wall_back' };
    }
    if (supportsFurnitureTop(def)) {
      for (const entry of placedObjects.values()) {
        if (
          entry.surfaceCollider &&
          def.supportTargets.includes(entry.surfaceCollider.userData.supportCategory)
        ) {
          return {
            x: entry.record.x,
            y: entry.surfaceCollider.userData.surfaceTopY || 0.72,
            z: entry.record.z,
            rotationY: 0,
            mountType: entry.surfaceCollider.userData.supportCategory,
          };
        }
      }
    }
    return { x: 0, y: 0, z: 0, rotationY: 0, mountType: 'floor' };
  }

  function clearAllMeshes() {
    placedObjects.forEach((entry) => {
      sharedDecorGroup.remove(entry.mesh);
    });
    placedObjects.clear();
    selectedPlacedUid = null;
    isDragging = false;
  }

  function addPlacedRecordToScene(record) {
    const def = getItemDefinition(record.itemId);
    if (!def) return;

    const mesh = buildItemMesh(def);
    mesh.position.set(record.x, record.y, record.z);
    mesh.rotation.y = record.rotationY || 0;
    mesh.userData.uid = record.uid;
    mesh.userData.def = def;

    let surfaceCollider = null;
    if (def.surfaceHeight) {
      const box = new THREE.Box3().setFromObject(mesh);
      const size = new THREE.Vector3();
      box.getSize(size);
      surfaceCollider = new THREE.Mesh(
        new THREE.BoxGeometry(Math.max(0.4, size.x * 0.9), 0.04, Math.max(0.4, size.z * 0.9)),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      surfaceCollider.position.set(0, def.surfaceHeight, 0);
      surfaceCollider.userData.supportCategory = def.category;
      surfaceCollider.userData.surfaceTopY = def.surfaceHeight;
      mesh.add(surfaceCollider);
    }

    sharedDecorGroup.add(mesh);
    upgradeGroupWithGlbIfAvailable(mesh, def, { isGhost: false });
    placedObjects.set(record.uid, { record, mesh, surfaceCollider });
  }

  function syncFromPlacedList(placedList = []) {
    clearAllMeshes();
    placedList.forEach((rec) => addPlacedRecordToScene(rec));
  }

  function updatePointerFromEvent(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function computeTransformForDef(def, rotationY, ignoreUid = null) {
    raycaster.setFromCamera(pointer, camera);

    if (isWallMounted(def)) {
      const hitBack = new THREE.Vector3();
      const hitLeft = new THREE.Vector3();
      const hasBack = raycaster.ray.intersectPlane(backWallPlane, hitBack);
      const hasLeft = raycaster.ray.intersectPlane(leftWallPlane, hitLeft);

      const validBack =
        hasBack &&
        hitBack.x >= -half + 0.7 &&
        hitBack.x <= half - 0.7 &&
        hitBack.y >= 0.65 &&
        hitBack.y <= WALL_HEIGHT_WORLD - 0.55;

      const validLeft =
        hasLeft &&
        hitLeft.z >= -half + 0.7 &&
        hitLeft.z <= half - 0.7 &&
        hitLeft.y >= 0.65 &&
        hitLeft.y <= WALL_HEIGHT_WORLD - 0.55;

      if (validBack && (!validLeft || camera.position.distanceTo(hitBack) <= camera.position.distanceTo(hitLeft))) {
        return {
          x: Math.round(hitBack.x * 4) / 4,
          y: Math.round(hitBack.y * 4) / 4,
          z: -half + 0.045,
          rotationY: 0,
          mountType: 'wall_back',
        };
      }
      if (validLeft) {
        return {
          x: -half + 0.045,
          y: Math.round(hitLeft.y * 4) / 4,
          z: Math.round(hitLeft.z * 4) / 4,
          rotationY: Math.PI / 2,
          mountType: 'wall_left',
        };
      }
      return {
        x: 0,
        y: 1.55,
        z: -half + 0.045,
        rotationY: 0,
        mountType: 'wall_back',
      };
    }

    if (supportsFurnitureTop(def)) {
      const colliders = [];
      placedObjects.forEach((entry, uid) => {
        if (
          uid !== ignoreUid &&
          entry.surfaceCollider &&
          def.supportTargets.includes(entry.surfaceCollider.userData.supportCategory)
        ) {
          colliders.push(entry.surfaceCollider);
        }
      });

      if (colliders.length > 0) {
        const hits = raycaster.intersectObjects(colliders, false);
        if (hits.length > 0) {
          const hit = hits[0];
          const topY = hit.object.userData.surfaceTopY || 0.72;
          return {
            x: Math.round(hit.point.x * 10) / 10,
            y: topY,
            z: Math.round(hit.point.z * 10) / 10,
            rotationY,
            mountType: hit.object.userData.supportCategory,
          };
        }
      }
    }

    const floorHit = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(floorPlane, floorHit)) {
      const clamped = clampFloorPosition(def, floorHit.x, floorHit.z, rotationY);
      return {
        x: clamped.x,
        y: 0,
        z: clamped.z,
        rotationY,
        mountType: 'floor',
      };
    }

    return { x: 0, y: 0, z: 0, rotationY, mountType: 'floor' };
  }

  function startPlacement(itemId, options = {}) {
    cancelPlacement();
    const def = getItemDefinition(itemId);
    if (!def) return false;

    const isPreview = Boolean(options.isPreview);
    const opacity = isPreview ? 0.72 : 0.88;
    const ghostMesh = buildItemMesh(def);
    ghostMesh.traverse((c) => {
      if (c.isMesh) {
        c.material = c.material.clone();
        c.material.transparent = true;
        c.material.opacity = opacity;
      }
    });
    setMeshHighlight(ghostMesh, true);

    const initial = getDefaultSpawnTransform(def);
    ghostMesh.position.set(initial.x, initial.y, initial.z);
    ghostMesh.rotation.y = initial.rotationY;
    sharedDecorGroup.add(ghostMesh);
    upgradeGroupWithGlbIfAvailable(ghostMesh, def, { isGhost: true, opacity });

    isDragging = false;
    activePlacement = {
      itemId,
      def,
      ghostMesh,
      rotationY: initial.rotationY,
      currentTransform: initial,
      isPreview,
    };
    return true;
  }

  function rotateActive() {
    if (!editModeEnabled && !activePlacement) return;
    if (activePlacement) {
      if (isWallMounted(activePlacement.def)) return;
      activePlacement.rotationY = (activePlacement.rotationY + Math.PI / 2) % (Math.PI * 2);
      activePlacement.ghostMesh.rotation.y = activePlacement.rotationY;
      activePlacement.currentTransform.rotationY = activePlacement.rotationY;
      if (activePlacement.currentTransform.mountType === 'floor') {
        const clamped = clampFloorPosition(
          activePlacement.def,
          activePlacement.currentTransform.x,
          activePlacement.currentTransform.z,
          activePlacement.rotationY
        );
        activePlacement.currentTransform.x = clamped.x;
        activePlacement.currentTransform.z = clamped.z;
        activePlacement.ghostMesh.position.x = clamped.x;
        activePlacement.ghostMesh.position.z = clamped.z;
      }
      return;
    }
    if (selectedPlacedUid && placedObjects.has(selectedPlacedUid)) {
      const entry = placedObjects.get(selectedPlacedUid);
      const def = entry.mesh.userData.def;
      if (isWallMounted(def)) return;
      entry.record.rotationY = ((entry.record.rotationY || 0) + Math.PI / 2) % (Math.PI * 2);
      entry.mesh.rotation.y = entry.record.rotationY;
      if (entry.record.mountType === 'floor') {
        const clamped = clampFloorPosition(def, entry.record.x, entry.record.z, entry.record.rotationY);
        entry.record.x = clamped.x;
        entry.record.z = clamped.z;
        entry.mesh.position.x = clamped.x;
        entry.mesh.position.z = clamped.z;
      }
      if (onStateChangeCallback) onStateChangeCallback();
    }
  }

  function confirmPlacement() {
    if (!activePlacement) return null;
    const t = activePlacement.currentTransform;
    const record = {
      uid: `${activePlacement.itemId}_${Date.now()}`,
      itemId: activePlacement.itemId,
      x: t.x,
      y: t.y,
      z: t.z,
      rotationY: t.rotationY,
      mountType: t.mountType,
    };
    sharedDecorGroup.remove(activePlacement.ghostMesh);
    activePlacement = null;
    isDragging = false;

    addPlacedRecordToScene(record);
    if (onStateChangeCallback) onStateChangeCallback(record);
    return record;
  }

  function cancelPlacement() {
    isDragging = false;
    if (activePlacement) {
      sharedDecorGroup.remove(activePlacement.ghostMesh);
      activePlacement = null;
    }
    if (selectedPlacedUid) {
      setSelectedPlacedUid(null);
      if (onStateChangeCallback) onStateChangeCallback();
    }
  }

  function removeSelectedPlaced() {
    if (!selectedPlacedUid || !placedObjects.has(selectedPlacedUid)) return false;
    const entry = placedObjects.get(selectedPlacedUid);
    sharedDecorGroup.remove(entry.mesh);
    placedObjects.delete(selectedPlacedUid);
    selectedPlacedUid = null;
    isDragging = false;
    if (onStateChangeCallback) onStateChangeCallback();
    return true;
  }

  function setEditMode(enabled) {
    editModeEnabled = Boolean(enabled);
    if (!editModeEnabled) {
      cancelPlacement();
    }
  }

  function exportPlacedRecords() {
    const list = [];
    placedObjects.forEach((entry) => list.push({ ...entry.record }));
    return list;
  }

  function onPointerDown(e) {
    if (e.target !== renderer.domElement) return;
    if (e.button !== undefined && e.button !== 0) return;

    if (!editModeEnabled && !activePlacement) return;

    updatePointerFromEvent(e);

    if (activePlacement) {
      isDragging = true;
      const t = computeTransformForDef(activePlacement.def, activePlacement.rotationY);
      activePlacement.currentTransform = t;
      activePlacement.ghostMesh.position.set(t.x, t.y, t.z);
      activePlacement.ghostMesh.rotation.y = t.rotationY;
      return;
    }

    raycaster.setFromCamera(pointer, camera);
    const allMeshes = [];
    placedObjects.forEach((entry) => allMeshes.push(entry.mesh));
    const hits = raycaster.intersectObjects(allMeshes, true);
    if (hits.length > 0) {
      const rootGroup = hits[0].object.userData.itemGroup;
      const hitUid = rootGroup ? rootGroup.userData.uid : null;
      setSelectedPlacedUid(hitUid);
      isDragging = Boolean(hitUid);
    } else {
      setSelectedPlacedUid(null);
      isDragging = false;
    }
    if (onStateChangeCallback) onStateChangeCallback();
  }

  function onPointerMove(e) {
    if (!isDragging) return;
    if (!editModeEnabled && !activePlacement) return;
    updatePointerFromEvent(e);

    if (activePlacement) {
      const t = computeTransformForDef(activePlacement.def, activePlacement.rotationY);
      activePlacement.currentTransform = t;
      activePlacement.ghostMesh.position.set(t.x, t.y, t.z);
      activePlacement.ghostMesh.rotation.y = t.rotationY;
      return;
    }

    if (selectedPlacedUid && placedObjects.has(selectedPlacedUid)) {
      const entry = placedObjects.get(selectedPlacedUid);
      const def = entry.mesh.userData.def;
      const t = computeTransformForDef(def, entry.record.rotationY || 0, selectedPlacedUid);
      entry.record.x = t.x;
      entry.record.y = t.y;
      entry.record.z = t.z;
      entry.record.rotationY = t.rotationY;
      entry.record.mountType = t.mountType;
      entry.mesh.position.set(t.x, t.y, t.z);
      entry.mesh.rotation.y = t.rotationY;
    }
  }

  function onPointerUp() {
    if (!isDragging) return;
    isDragging = false;
    if (!activePlacement && selectedPlacedUid && onStateChangeCallback) {
      onStateChangeCallback();
    }
  }

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

  function getFloorObstacles() {
    const boxes = [];
    placedObjects.forEach((entry) => {
      const def = entry.mesh.userData.def;
      const rec = entry.record;
      if (!def || !rec) return;

      // Không chặn đường đối với Thảm, đồ treo tường và đồ đặt trên mặt bàn/giường/tủ
      if (def.category === 'rug') return;
      if (isWallMounted(def)) return;
      if (rec.mountType && rec.mountType !== 'floor') return;
      if ((rec.y || 0) > 0.05) return;

      const { halfX, halfZ } = getItemHalfExtents(def, rec.rotationY || 0);
      boxes.push({
        uid: rec.uid,
        category: def.category,
        minX: rec.x - halfX,
        maxX: rec.x + halfX,
        minZ: rec.z - halfZ,
        maxZ: rec.z + halfZ,
      });
    });
    return boxes;
  }

  return {
    syncFromPlacedList,
    startPlacement,
    rotateActive,
    confirmPlacement,
    cancelPlacement,
    removeSelectedPlaced,
    setEditMode,
    exportPlacedRecords,
    getFloorObstacles,
    isPlacing: () => Boolean(activePlacement),
    isPreviewPlacement: () => Boolean(activePlacement && activePlacement.isPreview),
    getActivePlacementDef: () => (activePlacement ? activePlacement.def : null),
    getSelectedUid: () => selectedPlacedUid,
    onChange: (cb) => {
      onStateChangeCallback = cb;
    },
  };
}