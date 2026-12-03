import * as THREE from 'three';

// Vẽ 10 biểu cảm gương mặt anime Chibi rõ nét (Vui, Buồn, Lạnh lùng, Nháy mắt, Mắt sao, Ngại ngùng, Cười mèo, Cười tít mắt, Tinh quái, Ngạc nhiên)
function createChibiFaceTexture(preset) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  const eyeColor = preset.eyeColor || '#3b82f6';
  const expr = preset.expression || 'happy';
  const isFemale = preset.gender === 'female';

  // Má hồng
  ctx.fillStyle =
    expr === 'shy'
      ? 'rgba(244, 114, 182, 0.72)'
      : expr === 'sad'
        ? 'rgba(244, 114, 182, 0.25)'
        : 'rgba(251, 146, 180, 0.45)';
  ctx.beginPath();
  ctx.ellipse(58, 154, 24, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(198, 154, 24, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Vạch thẹn thùng cho biểu cảm ngại ngùng
  if (expr === 'shy') {
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 3;
    for (const bx of [46, 56, 66, 186, 196, 206]) {
      ctx.beginPath();
      ctx.moveTo(bx - 3, 160);
      ctx.lineTo(bx + 3, 148);
      ctx.stroke();
    }
  }

  function drawStar(cx, cy, outerR, innerR) {
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawOpenEye(cx, cy, style = 'normal') {
    const halfLid = style === 'cool' || style === 'smug';
    const wideEye = style === 'surprised';
    const rx = wideEye ? 26 : 24;
    const ry = halfLid ? 18 : wideEye ? 28 : 26;

    // Tròng trắng
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Con ngươi màu đậm rõ
    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy + (halfLid ? 3 : 2), rx * 0.76, ry * 0.84, 0, 0, Math.PI * 2);
    ctx.fill();

    // Đồng tử
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 3, wideEye ? 6 : 9, wideEye ? 7 : 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ánh sáng mắt hoặc ngôi sao
    if (style === 'sparkle') {
      drawStar(cx, cy + 1, 13, 5);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx - 7, cy - 6, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + 7, cy + 7, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Giọt nước mắt long lanh cho biểu cảm buồn
    if (style === 'sad') {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(cx, cy + ry - 2, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + (cx < 128 ? -16 : 16), cy + ry + 10, 5.5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx + (cx < 128 ? -17 : 15), cy + ry + 8, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Viền mi trên sắc nét
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = isFemale ? 6.5 : 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (halfLid) {
      ctx.moveTo(cx - rx - 2, cy - 5);
      ctx.lineTo(cx + rx + 2, cy - 5);
    } else {
      ctx.arc(cx, cy - 2, rx, Math.PI * 1.1, Math.PI * 1.9);
    }
    ctx.stroke();

    if (isFemale && !halfLid) {
      ctx.beginPath();
      ctx.moveTo(cx + (cx < 128 ? -22 : 22), cy - 9);
      ctx.lineTo(cx + (cx < 128 ? -30 : 30), cy - 15);
      ctx.stroke();
    }
  }

  function drawWinkEye(cx, cy) {
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (cx < 128) {
      ctx.moveTo(cx - 18, cy - 10);
      ctx.lineTo(cx + 14, cy);
      ctx.lineTo(cx - 18, cy + 10);
    } else {
      ctx.moveTo(cx + 18, cy - 10);
      ctx.lineTo(cx - 14, cy);
      ctx.lineTo(cx + 18, cy + 10);
    }
    ctx.stroke();
  }

  function drawJoyArcEye(cx, cy, thick = 6.5) {
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = thick;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy + 8, 20, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  // 1. Lông mày theo 10 biểu cảm
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  if (expr === 'cool') {
    ctx.beginPath();
    ctx.moveTo(56, 84);
    ctx.lineTo(104, 96);
    ctx.moveTo(200, 84);
    ctx.lineTo(152, 96);
    ctx.stroke();
  } else if (expr === 'smug') {
    ctx.beginPath();
    ctx.moveTo(58, 92);
    ctx.lineTo(104, 86);
    ctx.moveTo(198, 78);
    ctx.lineTo(152, 94);
    ctx.stroke();
  } else if (expr === 'sad' || expr === 'shy') {
    ctx.beginPath();
    ctx.moveTo(58, 96);
    ctx.lineTo(102, 82);
    ctx.moveTo(198, 96);
    ctx.lineTo(154, 82);
    ctx.stroke();
  } else if (expr === 'surprised') {
    ctx.beginPath();
    ctx.arc(80, 84, 19, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(176, 84, 19, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(80, 94, 19, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(176, 94, 19, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  }

  // 2. Đôi mắt theo 10 biểu cảm
  if (expr === 'wink') {
    drawOpenEye(80, 124, 'normal');
    drawWinkEye(176, 124);
  } else if (expr === 'cheerful_laugh' || expr === 'cat_smile') {
    drawJoyArcEye(80, 124);
    drawJoyArcEye(176, 124);
  } else if (expr === 'cool' || expr === 'smug' || expr === 'sad' || expr === 'surprised' || expr === 'sparkle') {
    drawOpenEye(80, 124, expr);
    drawOpenEye(176, 124, expr);
  } else {
    drawOpenEye(80, 124, 'normal');
    drawOpenEye(176, 124, 'normal');
  }

  // 3. Miệng theo 10 biểu cảm
  ctx.strokeStyle = '#9f1239';
  ctx.lineWidth = 4.8;
  ctx.lineCap = 'round';
  if (expr === 'happy' || expr === 'sparkle' || expr === 'cheerful_laugh') {
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(128, 166, expr === 'cheerful_laugh' ? 20 : 16, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (expr === 'sad') {
    ctx.beginPath();
    ctx.arc(128, 184, 14, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  } else if (expr === 'cat_smile' || expr === 'shy') {
    ctx.beginPath();
    ctx.arc(119, 168, 9, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(137, 168, 9, 0, Math.PI);
    ctx.stroke();
  } else if (expr === 'surprised') {
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(128, 173, 10, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expr === 'cool') {
    ctx.beginPath();
    ctx.moveTo(114, 174);
    ctx.quadraticCurveTo(130, 174, 144, 168);
    ctx.stroke();
  } else if (expr === 'smug') {
    ctx.beginPath();
    ctx.moveTo(110, 170);
    ctx.quadraticCurveTo(128, 180, 148, 162);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(128, 166, 13, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Tạo bảng tên nổi trên đầu nhân vật (tối đa 12 ký tự)
function createNameTagSprite(nameText) {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 84;
  const ctx = canvas.getContext('2d');

  const label = (nameText || 'Bé Chibi').trim() || 'Bé Chibi';
  ctx.font = '800 31px system-ui, -apple-system, sans-serif';
  const textWidth = ctx.measureText(label).width;
  const pillW = Math.min(380, Math.max(150, textWidth + 56));
  const pillH = 54;
  const x = (canvas.width - pillW) / 2;
  const y = (canvas.height - pillH) / 2;
  const r = pillH / 2;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.beginPath();
  ctx.roundRect(x, y, pillW, pillH, r);
  ctx.fill();

  ctx.strokeStyle = '#a855f7';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#3b2454';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 1);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.6, 0.34, 1);
  return sprite;
}

// Dựng Bục Tròn 3D cho phòng chọn nhân vật
export function createCharacterPedestal() {
  const group = new THREE.Group();

  const baseStep = new THREE.Mesh(
    new THREE.CylinderGeometry(1.48, 1.58, 0.12, 36),
    new THREE.MeshStandardMaterial({ color: '#e9d5ff', roughness: 0.65 })
  );
  baseStep.position.y = 0.06;
  baseStep.receiveShadow = true;
  group.add(baseStep);

  const mainStage = new THREE.Mesh(
    new THREE.CylinderGeometry(1.22, 1.28, 0.14, 36),
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 })
  );
  mainStage.position.y = 0.18;
  mainStage.receiveShadow = true;
  group.add(mainStage);

  const goldRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.22, 0.028, 12, 40),
    new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.4, roughness: 0.3 })
  );
  goldRim.rotation.x = Math.PI / 2;
  goldRim.position.y = 0.245;
  group.add(goldRim);

  const topDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.98, 32),
    new THREE.MeshStandardMaterial({ color: '#fce7f3', roughness: 0.7 })
  );
  topDisc.rotation.x = -Math.PI / 2;
  topDisc.position.y = 0.252;
  topDisc.receiveShadow = true;
  group.add(topDisc);

  const sparkles = [];
  const starMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), starMat);
    star.position.set(Math.cos(angle) * 1.42, 0.45 + (i % 3) * 0.25, Math.sin(angle) * 1.42);
    group.add(star);
    sparkles.push({ mesh: star, angle, baseY: star.position.y });
  }

  return {
    group,
    topY: 0.25,
    update: (elapsed) => {
      sparkles.forEach((s, idx) => {
        const a = s.angle + elapsed * 0.45;
        s.mesh.position.x = Math.cos(a) * 1.42;
        s.mesh.position.z = Math.sin(a) * 1.42;
        s.mesh.position.y = s.baseY + Math.sin(elapsed * 2.5 + idx) * 0.08;
        s.mesh.rotation.y = elapsed * 2;
      });
    },
  };
}

export function createChibiCharacter() {
  const rootGroup = new THREE.Group();

  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 20),
    new THREE.MeshBasicMaterial({ color: '#3b2f4a', transparent: true, opacity: 0.22 })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.008;
  rootGroup.add(shadowDisc);

  const bodyRig = new THREE.Group();
  rootGroup.add(bodyRig);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.085, 0.34, 0);
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.085, 0.34, 0);

  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.34, 0);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.21, 0.62, 0);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.21, 0.62, 0);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.9, 0);

  bodyRig.add(leftLegPivot, rightLegPivot, torsoGroup, leftArmPivot, rightArmPivot, headGroup);

  let nameSprite = createNameTagSprite('Bé Chibi');
  nameSprite.position.set(0, 1.52, 0);
  rootGroup.add(nameSprite);

  let currentName = 'Bé Chibi';
  let isNameVisible = true;
  let targetPos = new THREE.Vector3(0, 0, 0);
  let isMoving = false;

  function clearGroup(g) {
    while (g.children.length > 0) {
      g.remove(g.children[0]);
    }
  }

  function applyPreset(preset) {
    if (!preset) return;
    clearGroup(leftLegPivot);
    clearGroup(rightLegPivot);
    clearGroup(torsoGroup);
    clearGroup(leftArmPivot);
    clearGroup(rightArmPivot);
    clearGroup(headGroup);

    const isFemale = preset.gender === 'female';

    const skinMat = new THREE.MeshStandardMaterial({ color: preset.skinColor || '#ffe4d6', roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: preset.hairColor || '#4a3525', roughness: 0.55 });
    const bobHairMat = new THREE.MeshStandardMaterial({
      color: preset.hairColor || '#4a3525',
      roughness: 0.55,
      side: THREE.DoubleSide,
    });
    const topMat = new THREE.MeshStandardMaterial({ color: preset.topColor || '#f9a8d4', roughness: 0.65 });
    const bottomMat = new THREE.MeshStandardMaterial({ color: preset.bottomColor || '#60a5fa', roughness: 0.7 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: preset.shoeColor || '#ffffff', roughness: 0.5 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.35, roughness: 0.35 });

    // 1. CHÂN, QUẦN DÀI & GIÀY (Nam mặc uniform_tie đi quần tây theo màu bottomColor)
    for (const [idx, legPivot] of [leftLegPivot, rightLegPivot].entries()) {
      const side = idx === 0 ? -1 : 1;

      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.24, 12), skinMat);
      leg.position.y = -0.12;
      leg.castShadow = true;
      legPivot.add(leg);

      if (
        preset.outfitStyle === 'uniform_tie' ||
        preset.outfitStyle === 'suit_prince' ||
        preset.outfitStyle === 'bomber_jean'
      ) {
        const legClothMat = preset.outfitStyle === 'uniform_tie' && isFemale ? whiteMat : bottomMat;
        const pantLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.23, 12), legClothMat);
        pantLeg.position.y = -0.115;
        legPivot.add(pantLeg);
      }

      const isBoot = preset.shoeStyle === 'boot';
      const shoeHeight = isBoot ? 0.13 : 0.075;
      const shoeBody = new THREE.Mesh(new THREE.BoxGeometry(0.115, shoeHeight, 0.18), shoeMat);
      shoeBody.position.set(0, -0.34 + shoeHeight / 2, 0.025);
      shoeBody.castShadow = true;
      legPivot.add(shoeBody);

      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 0.188), whiteMat);
      sole.position.set(0, -0.328, 0.025);
      legPivot.add(sole);

      if (preset.shoeStyle === 'bow' || preset.shoeStyle === 'heel') {
        const bow = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), goldMat);
        bow.position.set(side * 0.01, -0.27, 0.09);
        legPivot.add(bow);
      }
    }

    // 2. QUẦN ÁO / VÁY (Chỉ nhân vật Nữ mới mặc váy, Nam luôn mặc quần)
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.3, 16), topMat);
    torso.position.y = 0.15;
    torso.castShadow = true;
    torsoGroup.add(torso);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 16), whiteMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.29;
    torsoGroup.add(collar);

    if (preset.outfitStyle === 'uniform_tie' || preset.outfitStyle === 'suit_prince') {
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.15, 0.02), bottomMat);
      tie.position.set(0, 0.19, 0.155);
      torsoGroup.add(tie);
    } else if (preset.outfitStyle === 'dress_princess' || preset.outfitStyle === 'dress_ball') {
      const chestBow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.03), goldMat);
      chestBow.position.set(0, 0.22, 0.155);
      torsoGroup.add(chestBow);
    }

    const isSkirt =
      isFemale &&
      (preset.outfitStyle === 'dress_princess' ||
        preset.outfitStyle === 'uniform_tie' ||
        preset.outfitStyle === 'skirt_a' ||
        preset.outfitStyle === 'skirt_overall' ||
        preset.outfitStyle === 'dress_ball');

    if (isSkirt) {
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.27, 0.21, 18), bottomMat);
      skirt.position.y = 0.01;
      skirt.castShadow = true;
      torsoGroup.add(skirt);

      const lace = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.016, 8, 20), whiteMat);
      lace.rotation.x = Math.PI / 2;
      lace.position.y = -0.09;
      torsoGroup.add(lace);
    } else {
      const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.175, 0.14, 16), bottomMat);
      pelvis.position.y = 0.01;
      torsoGroup.add(pelvis);
    }

    // 3. TAY
    for (const armPivot of [leftArmPivot, rightArmPivot]) {
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.14, 12), topMat);
      sleeve.position.y = -0.06;
      sleeve.castShadow = true;
      armPivot.add(sleeve);

      const armSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.04, 0.12, 12), skinMat);
      armSkin.position.y = -0.16;
      armPivot.add(armSkin);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), skinMat);
      hand.position.y = -0.23;
      armPivot.add(hand);
    }

    // 4. ĐẦU, BIỂU CẢM GƯƠNG MẶT HƯỚNG THẲNG VỀ TRƯỚC (+Z) & 20 KIỂU TÓC
    const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.285, 26, 22), skinMat);
    headSphere.scale.set(1.05, 0.98, 1.0);
    headSphere.castShadow = true;
    headGroup.add(headSphere);

    const faceTex = createChibiFaceTexture(preset);
    const faceGeo = new THREE.SphereGeometry(
      0.293,
      28,
      22,
      Math.PI * 0.15,
      Math.PI * 0.70,
      Math.PI * 0.22,
      Math.PI * 0.58
    );
    const faceMesh = new THREE.Mesh(
      faceGeo,
      new THREE.MeshStandardMaterial({
        map: faceTex,
        emissiveMap: faceTex,
        emissive: '#ffffff',
        emissiveIntensity: 0.22,
        transparent: true,
        roughness: 0.5,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );
    faceMesh.scale.set(1.05, 0.98, 1.0);
    faceMesh.rotation.y = 0;
    headGroup.add(faceMesh);

    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.302, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat
    );
    hairCap.rotation.x = -0.42;
    hairCap.castShadow = true;
    headGroup.add(hairCap);

    // Tóc mái gọn trên trán
    for (let i = -2; i <= 2; i++) {
      const bang = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.11, 8), hairMat);
      bang.position.set(i * 0.082, 0.225, 0.22);
      bang.rotation.x = Math.PI + 0.35;
      bang.rotation.z = i * -0.14;
      headGroup.add(bang);
    }

    // Tóc mai ôm sát nhẹ hai bên má (không chĩa ra ngoài)
    for (const side of [-1, 1]) {
      const sideLock = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.22, 8), hairMat);
      sideLock.position.set(side * 0.258, -0.02, 0.04);
      sideLock.rotation.x = Math.PI;
      sideLock.rotation.z = side * -0.1;
      headGroup.add(sideLock);
    }

    const hs = preset.hairStyle;
    if (hs === 'spiky') {
      for (let i = 0; i < 6; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.24, 7), hairMat);
        const angle = (i / 6) * Math.PI * 2;
        spike.position.set(Math.cos(angle) * 0.13, 0.32, Math.sin(angle) * 0.11 - 0.04);
        spike.rotation.z = -Math.cos(angle) * 0.45;
        spike.rotation.x = Math.sin(angle) * 0.35;
        headGroup.add(spike);
      }
    } else if (hs === 'side_part') {
      const sweep = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), hairMat);
      sweep.scale.set(1.4, 0.65, 1.1);
      sweep.position.set(0.06, 0.27, 0.02);
      headGroup.add(sweep);
    } else if (hs === 'bowl_fluffy') {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.31, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.44), hairMat);
      puff.rotation.x = -0.22;
      puff.position.y = 0.04;
      const ahoge = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 8), hairMat);
      ahoge.position.set(0, 0.36, 0);
      ahoge.rotation.z = -0.35;
      headGroup.add(puff, ahoge);
    } else if (hs === 'undercut_cool') {
      const pompadour = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.28), hairMat);
      pompadour.position.set(0, 0.3, 0.02);
      pompadour.rotation.x = -0.25;
      headGroup.add(pompadour);
    } else if (hs === 'crown_prince') {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.08, 8), goldMat);
      crown.position.set(0, 0.34, 0.02);
      headGroup.add(crown);
    } else if (hs === 'messy_bangs') {
      for (const sx of [-0.12, 0, 0.12]) {
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 8), hairMat);
        tuft.position.set(sx, 0.31, -0.04);
        tuft.rotation.z = sx * -1.4;
        headGroup.add(tuft);
      }
    } else if (hs === 'curly_boy') {
      for (let i = 0; i < 7; i++) {
        const curl = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), hairMat);
        const a = (i / 7) * Math.PI * 2;
        curl.position.set(Math.cos(a) * 0.18, 0.26, Math.sin(a) * 0.15 - 0.06);
        headGroup.add(curl);
      }
    } else if (hs === 'wolf_cut') {
      const backMullet = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.16), hairMat);
      backMullet.position.set(0, -0.1, -0.22);
      headGroup.add(backMullet);
    } else if (hs === 'center_part') {
      for (const side of [-1, 1]) {
        const wave = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), hairMat);
        wave.scale.set(1.1, 0.7, 1.3);
        wave.position.set(side * 0.13, 0.26, 0.04);
        headGroup.add(wave);
      }
    } else if (hs === 'samurai_bun') {
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), hairMat);
      knot.position.set(0, 0.34, -0.12);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.015, 8, 14), goldMat);
      band.rotation.x = Math.PI / 2;
      band.position.set(0, 0.29, -0.12);
      headGroup.add(knot, band);
    } else if (hs === 'twin_tails') {
      for (const side of [-1, 1]) {
        const tie = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), goldMat);
        tie.position.set(side * 0.3, 0.14, -0.06);
        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 12), hairMat);
        tail.position.set(side * 0.37, -0.05, -0.09);
        tail.rotation.x = Math.PI;
        tail.rotation.z = side * -0.28;
        headGroup.add(tie, tail);
      }
    } else if (hs === 'long_straight') {
      const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 0.16), hairMat);
      backHair.position.set(0, -0.14, -0.22);
      backHair.castShadow = true;
      headGroup.add(backHair);
    } else if (hs === 'bob_cut') {
      // Tóc ngắn bob ôm gọn phía sau gáy & hai bên tai (chừa thoáng mặt trước +Z)
      const bob = new THREE.Mesh(
        new THREE.CylinderGeometry(0.295, 0.32, 0.32, 20, 1, true, Math.PI * 0.45, Math.PI * 1.1),
        bobHairMat
      );
      bob.position.set(0, -0.04, -0.03);
      bob.castShadow = true;
      const clip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.03), goldMat);
      clip.position.set(-0.2, 0.19, 0.21);
      headGroup.add(bob, clip);
    } else if (hs === 'high_ponytail') {
      const ribbon = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), goldMat);
      ribbon.position.set(0, 0.23, -0.27);
      const pony = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.48, 12), hairMat);
      pony.position.set(0, 0.02, -0.36);
      pony.rotation.x = Math.PI - 0.32;
      headGroup.add(ribbon, pony);
    } else if (hs === 'curly_buns' || hs === 'odango_double') {
      for (const side of [-1, 1]) {
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), hairMat);
        bun.position.set(side * 0.26, 0.27, -0.04);
        headGroup.add(bun);
        if (hs === 'curly_buns') {
          const curl = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.28, 10), hairMat);
          curl.position.set(side * 0.3, 0.04, -0.06);
          curl.rotation.x = Math.PI;
          headGroup.add(curl);
        }
      }
    } else if (hs === 'wavy_long') {
      const backWavy = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.68, 14), hairMat);
      backWavy.position.set(0, -0.08, -0.22);
      backWavy.rotation.x = Math.PI;
      headGroup.add(backWavy);
    } else if (hs === 'hime_cut') {
      const backStraight = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.54, 0.15), hairMat);
      backStraight.position.set(0, -0.14, -0.22);
      headGroup.add(backStraight);
      for (const side of [-1, 1]) {
        const cheekCut = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.28, 0.09), hairMat);
        cheekCut.position.set(side * 0.28, -0.04, 0.12);
        headGroup.add(cheekCut);
      }
    } else if (hs === 'braid_side') {
      const braid = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.44, 10), hairMat);
      braid.position.set(0.26, -0.12, 0.12);
      braid.rotation.z = -0.18;
      const bow = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), goldMat);
      bow.position.set(0.29, -0.32, 0.12);
      headGroup.add(braid, bow);
    } else if (hs === 'fairy_ribbon') {
      const bigBow = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.05), goldMat);
      bigBow.position.set(0, 0.31, -0.02);
      const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.48, 0.15), hairMat);
      backHair.position.set(0, -0.12, -0.22);
      headGroup.add(bigBow, backHair);
    }
  }

  function setName(newName) {
    const cleaned = (newName || '').trim().slice(0, 12) || 'Bé Chibi';
    if (cleaned === currentName) return;
    currentName = cleaned;
    rootGroup.remove(nameSprite);
    if (nameSprite.material.map) nameSprite.material.map.dispose();
    nameSprite.material.dispose();
    nameSprite = createNameTagSprite(currentName);
    nameSprite.position.set(0, 1.52, 0);
    nameSprite.visible = isNameVisible;
    rootGroup.add(nameSprite);
  }

  function setNameVisible(visible) {
    isNameVisible = Boolean(visible);
    nameSprite.visible = isNameVisible;
  }

  function setShowcaseMode(enabled) {
    headGroup.rotation.x = enabled ? -0.18 : 0;
  }

  const CHAR_RADIUS = 0.25;
  let pathQueue = [];
  let currentObstacles = [];
  let currentRoomSize = 5;

  function getWalkLimit() {
    return Math.max(0.5, currentRoomSize / 2 - CHAR_RADIUS - 0.08);
  }

  function isPointBlocked(x, z, radius = CHAR_RADIUS) {
    const limit = getWalkLimit();
    if (Math.abs(x) > limit + 0.02 || Math.abs(z) > limit + 0.02) return true;
    for (const box of currentObstacles) {
      const cx = THREE.MathUtils.clamp(x, box.minX, box.maxX);
      const cz = THREE.MathUtils.clamp(z, box.minZ, box.maxZ);
      const dx = x - cx;
      const dz = z - cz;
      if (dx * dx + dz * dz < radius * radius) return true;
    }
    return false;
  }

  function resolveCollisions(x, z) {
    const limit = getWalkLimit();
    let nx = THREE.MathUtils.clamp(x, -limit, limit);
    let nz = THREE.MathUtils.clamp(z, -limit, limit);

    for (let pass = 0; pass < 3; pass++) {
      for (const box of currentObstacles) {
        const cx = THREE.MathUtils.clamp(nx, box.minX, box.maxX);
        const cz = THREE.MathUtils.clamp(nz, box.minZ, box.maxZ);
        const dx = nx - cx;
        const dz = nz - cz;
        const distSq = dx * dx + dz * dz;

        if (distSq < CHAR_RADIUS * CHAR_RADIUS) {
          if (distSq > 0.00001) {
            const dist = Math.sqrt(distSq);
            const push = CHAR_RADIUS - dist + 0.004;
            nx += (dx / dist) * push;
            nz += (dz / dist) * push;
          } else {
            const dLeft = Math.abs(nx - box.minX);
            const dRight = Math.abs(box.maxX - nx);
            const dTop = Math.abs(nz - box.minZ);
            const dBottom = Math.abs(box.maxZ - nz);
            const minD = Math.min(dLeft, dRight, dTop, dBottom);
            if (minD === dLeft) nx = box.minX - CHAR_RADIUS - 0.01;
            else if (minD === dRight) nx = box.maxX + CHAR_RADIUS + 0.01;
            else if (minD === dTop) nz = box.minZ - CHAR_RADIUS - 0.01;
            else nz = box.maxZ + CHAR_RADIUS + 0.01;
          }
        }
      }
      nx = THREE.MathUtils.clamp(nx, -limit, limit);
      nz = THREE.MathUtils.clamp(nz, -limit, limit);
    }
    return { x: nx, z: nz };
  }

  function hasLineOfSight(x1, z1, x2, z2) {
    const dist = Math.hypot(x2 - x1, z2 - z1);
    const steps = Math.max(2, Math.ceil(dist / 0.09));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      if (isPointBlocked(x1 + (x2 - x1) * t, z1 + (z2 - z1) * t, CHAR_RADIUS * 0.96)) {
        return false;
      }
    }
    return true;
  }

  function findNearestFreePoint(tx, tz) {
    const limit = getWalkLimit();
    const clampedX = THREE.MathUtils.clamp(tx, -limit, limit);
    const clampedZ = THREE.MathUtils.clamp(tz, -limit, limit);
    if (!isPointBlocked(clampedX, clampedZ, CHAR_RADIUS)) {
      return { x: clampedX, z: clampedZ };
    }
    for (let r = 0.14; r <= currentRoomSize; r += 0.14) {
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        const px = clampedX + Math.cos(a) * r;
        const pz = clampedZ + Math.sin(a) * r;
        if (Math.abs(px) <= limit && Math.abs(pz) <= limit && !isPointBlocked(px, pz, CHAR_RADIUS)) {
          return { x: px, z: pz };
        }
      }
    }
    return { x: rootGroup.position.x, z: rootGroup.position.z };
  }

  function computePath(startX, startZ, goalX, goalZ) {
    const safeGoal = findNearestFreePoint(goalX, goalZ);
    if (hasLineOfSight(startX, startZ, safeGoal.x, safeGoal.z)) {
      return [new THREE.Vector3(safeGoal.x, 0, safeGoal.z)];
    }

    const GRID_N = 28;
    const limit = getWalkLimit();
    const cellToWorld = (c) => -limit + (c / (GRID_N - 1)) * (limit * 2);
    const worldToCell = (w) =>
      THREE.MathUtils.clamp(Math.round(((w + limit) / (limit * 2)) * (GRID_N - 1)), 0, GRID_N - 1);

    const blocked = new Uint8Array(GRID_N * GRID_N);
    for (let gz = 0; gz < GRID_N; gz++) {
      const wz = cellToWorld(gz);
      for (let gx = 0; gx < GRID_N; gx++) {
        const wx = cellToWorld(gx);
        if (isPointBlocked(wx, wz, CHAR_RADIUS * 0.92)) {
          blocked[gz * GRID_N + gx] = 1;
        }
      }
    }

    const sx = worldToCell(startX);
    const sz = worldToCell(startZ);
    let ex = worldToCell(safeGoal.x);
    let ez = worldToCell(safeGoal.z);
    const startIdx = sz * GRID_N + sx;
    blocked[startIdx] = 0;

    if (blocked[ez * GRID_N + ex]) {
      let bestDist = Infinity;
      for (let gz = 0; gz < GRID_N; gz++) {
        for (let gx = 0; gx < GRID_N; gx++) {
          if (blocked[gz * GRID_N + gx]) continue;
          const d = Math.hypot(cellToWorld(gx) - safeGoal.x, cellToWorld(gz) - safeGoal.z);
          if (d < bestDist) {
            bestDist = d;
            ex = gx;
            ez = gz;
          }
        }
      }
    }

    const goalIdx = ez * GRID_N + ex;
    const total = GRID_N * GRID_N;
    const gScore = new Float32Array(total).fill(Infinity);
    const fScore = new Float32Array(total).fill(Infinity);
    const cameFrom = new Int32Array(total).fill(-1);
    const closed = new Uint8Array(total);

    gScore[startIdx] = 0;
    fScore[startIdx] = Math.hypot(ex - sx, ez - sz);
    const open = [startIdx];

    const dirs = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, 1.414], [-1, 1, 1.414], [1, -1, 1.414], [-1, -1, 1.414],
    ];

    let bestVisitedIdx = startIdx;
    let bestVisitedH = Math.hypot(ex - sx, ez - sz);

    while (open.length > 0) {
      let bestPos = 0;
      for (let i = 1; i < open.length; i++) {
        if (fScore[open[i]] < fScore[open[bestPos]]) bestPos = i;
      }
      const cur = open.splice(bestPos, 1)[0];
      if (cur === goalIdx) {
        bestVisitedIdx = goalIdx;
        break;
      }
      closed[cur] = 1;

      const cx = cur % GRID_N;
      const cz = Math.floor(cur / GRID_N);
      const curH = Math.hypot(ex - cx, ez - cz);
      if (curH < bestVisitedH) {
        bestVisitedH = curH;
        bestVisitedIdx = cur;
      }

      for (const [dx, dz, cost] of dirs) {
        const nx = cx + dx;
        const nz = cz + dz;
        if (nx < 0 || nx >= GRID_N || nz < 0 || nz >= GRID_N) continue;
        const nIdx = nz * GRID_N + nx;
        if (closed[nIdx] || blocked[nIdx]) continue;
        if (dx !== 0 && dz !== 0) {
          if (blocked[cz * GRID_N + nx] || blocked[nz * GRID_N + cx]) continue;
        }
        const tentativeG = gScore[cur] + cost;
        if (tentativeG < gScore[nIdx]) {
          cameFrom[nIdx] = cur;
          gScore[nIdx] = tentativeG;
          fScore[nIdx] = tentativeG + Math.hypot(ex - nx, ez - nz);
          if (!open.includes(nIdx)) open.push(nIdx);
        }
      }
    }

    const rawPoints = [];
    let trace = bestVisitedIdx;
    while (trace !== -1 && trace !== startIdx) {
      const tx = trace % GRID_N;
      const tz = Math.floor(trace / GRID_N);
      rawPoints.push(new THREE.Vector3(cellToWorld(tx), 0, cellToWorld(tz)));
      trace = cameFrom[trace];
    }
    rawPoints.reverse();
    if (bestVisitedIdx === goalIdx && rawPoints.length > 0) {
      rawPoints[rawPoints.length - 1].set(safeGoal.x, 0, safeGoal.z);
    }

    // Làm mượt đường đi để nhân vật chạy tự nhiên, không bị giật ziczac
    const smoothed = [];
    let anchorX = startX;
    let anchorZ = startZ;
    let idx = 0;
    while (idx < rawPoints.length) {
      let furthest = idx;
      for (let j = rawPoints.length - 1; j > idx; j--) {
        if (hasLineOfSight(anchorX, anchorZ, rawPoints[j].x, rawPoints[j].z)) {
          furthest = j;
          break;
        }
      }
      smoothed.push(rawPoints[furthest]);
      anchorX = rawPoints[furthest].x;
      anchorZ = rawPoints[furthest].z;
      idx = furthest + 1;
    }

    return smoothed;
  }

  function setObstacles(obstacles = [], roomSize = 5) {
    currentObstacles = obstacles;
    currentRoomSize = roomSize;
  }

  function ensureNotStuck() {
    if (currentObstacles.length === 0) return;
    const rx = rootGroup.position.x;
    const rz = rootGroup.position.z;
    if (isPointBlocked(rx, rz, CHAR_RADIUS)) {
      const free = findNearestFreePoint(rx, rz);
      rootGroup.position.x = free.x;
      rootGroup.position.z = free.z;
      targetPos.set(free.x, rootGroup.position.y, free.z);
      pathQueue = [];
      isMoving = false;
    }
  }

  function setPosition(x, z, y = 0) {
    rootGroup.position.set(x, y, z);
    targetPos.set(x, y, z);
    pathQueue = [];
    isMoving = false;
  }

  function moveTo(x, z, y = 0) {
    pathQueue = [new THREE.Vector3(x, y, z)];
    targetPos.set(x, y, z);
    isMoving = true;
  }

  function moveToWithPath(x, z) {
    const waypoints = computePath(rootGroup.position.x, rootGroup.position.z, x, z);
    if (waypoints.length === 0) {
      isMoving = false;
      pathQueue = [];
      return;
    }
    pathQueue = waypoints;
    targetPos.copy(pathQueue[0]);
    isMoving = true;
  }

  function update(dt, elapsed) {
    if (!rootGroup.visible) return;

    if (isMoving && pathQueue.length > 0) {
      targetPos.copy(pathQueue[0]);
      const dx = targetPos.x - rootGroup.position.x;
      const dz = targetPos.z - rootGroup.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.04) {
        const speed = 2.6;
        const step = Math.min(dist, speed * dt);
        let nextX = rootGroup.position.x + (dx / dist) * step;
        let nextZ = rootGroup.position.z + (dz / dist) * step;

        if (currentObstacles.length > 0) {
          const resolved = resolveCollisions(nextX, nextZ);
          nextX = resolved.x;
          nextZ = resolved.z;
        }

        rootGroup.position.x = nextX;
        rootGroup.position.z = nextZ;
        rootGroup.position.y = THREE.MathUtils.lerp(rootGroup.position.y, targetPos.y, 0.2);

        const desiredAngle = Math.atan2(dx, dz);
        let diff = desiredAngle - rootGroup.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        rootGroup.rotation.y += diff * 0.22;

        const swing = Math.sin(elapsed * 15) * 0.58;
        leftLegPivot.rotation.x = swing;
        rightLegPivot.rotation.x = -swing;
        leftArmPivot.rotation.x = -swing * 0.85;
        rightArmPivot.rotation.x = swing * 0.85;
        bodyRig.position.y = Math.abs(Math.sin(elapsed * 15)) * 0.045;
      } else {
        pathQueue.shift();
        if (pathQueue.length === 0) {
          isMoving = false;
        }
      }
    } else {
      isMoving = false;
      leftLegPivot.rotation.x = THREE.MathUtils.lerp(leftLegPivot.rotation.x, 0, 0.2);
      rightLegPivot.rotation.x = THREE.MathUtils.lerp(rightLegPivot.rotation.x, 0, 0.2);
      leftArmPivot.rotation.x = THREE.MathUtils.lerp(leftArmPivot.rotation.x, 0, 0.2);
      rightArmPivot.rotation.x = THREE.MathUtils.lerp(rightArmPivot.rotation.x, 0, 0.2);
      bodyRig.position.y = Math.sin(elapsed * 3.2) * 0.015;
    }
  }

  return {
    group: rootGroup,
    applyPreset,
    setName,
    setNameVisible,
    setShowcaseMode,
    setObstacles,
    ensureNotStuck,
    setPosition,
    moveTo,
    moveToWithPath,
    setRotationY: (angle) => {
      rootGroup.rotation.y = angle;
    },
    rotateBy: (deltaAngle) => {
      rootGroup.rotation.y += deltaAngle;
    },
    setVisible: (v) => {
      rootGroup.visible = Boolean(v);
    },
    update,
  };
}