import * as THREE from 'three';

function makeSkySvgUrl(svgContent) {
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svgContent)}")`;
}

const SKY_BACKDROPS = {
  spring: makeSkySvgUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38bdf8"/>
          <stop offset="65%" stop-color="#bae6fd"/>
          <stop offset="100%" stop-color="#ecfccb"/>
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#g)"/>
      <circle cx="190" cy="145" r="56" fill="#fde047" opacity="0.95"/>
      <g fill="#ffffff" opacity="0.92">
        <path d="M120 185a38 38 0 0 1 70-15 46 46 0 0 1 82 15h-152z"/>
        <path d="M520 140a32 32 0 0 1 58-12 38 38 0 0 1 68 12H520z"/>
        <path d="M1080 170a38 38 0 0 1 72-14 48 48 0 0 1 86 14h-158z"/>
      </g>
      <path d="M0 720 Q360 610 720 700 T1440 680 L1440 900 L0 900 Z" fill="#bef264" opacity="0.45"/>
      <path d="M0 780 Q420 690 860 770 T1440 750 L1440 900 L0 900 Z" fill="#86efac" opacity="0.55"/>
    </svg>
  `),
  summer: makeSkySvgUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7dd3fc"/>
          <stop offset="62%" stop-color="#e0f2fe"/>
          <stop offset="100%" stop-color="#fef9c3"/>
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#g)"/>
      <circle cx="210" cy="150" r="68" fill="#ffffff" opacity="0.85"/>
      <circle cx="210" cy="150" r="46" fill="#facc15"/>
      <g fill="#ffffff" opacity="0.92">
        <path d="M410 175a30 30 0 0 1 56-12 38 38 0 0 1 66 12H410z"/>
        <path d="M980 155a36 36 0 0 1 68-14 44 44 0 0 1 80 14H980z"/>
      </g>
      <g fill="none" stroke="#334155" stroke-width="5" stroke-linecap="round" opacity="0.55">
        <path d="M1140 135 q14-14 28 0 q14-14 28 0"/>
        <path d="M1230 185 q12-12 24 0 q12-12 24 0"/>
      </g>
      <path d="M0 725 Q360 685 720 725 T1440 715 L1440 900 L0 900 Z" fill="#38bdf8" opacity="0.32"/>
      <path d="M0 785 Q360 760 720 785 T1440 780 L1440 900 L0 900 Z" fill="#fde047" opacity="0.35"/>
    </svg>
  `),
  autumn: makeSkySvgUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f59e0b"/>
          <stop offset="55%" stop-color="#fde68a"/>
          <stop offset="100%" stop-color="#ffedd5"/>
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#g)"/>
      <g fill="#ffffff" opacity="0.9">
        <path d="M180 165a34 34 0 0 1 64-14 42 42 0 0 1 76 14H180z"/>
        <path d="M740 135a30 30 0 0 1 56-12 38 38 0 0 1 68 12H740z"/>
        <path d="M1120 175a36 36 0 0 1 68-14 44 44 0 0 1 80 14h-148z"/>
      </g>
      <path d="M0 730 Q360 630 720 715 T1440 695 L1440 900 L0 900 Z" fill="#fb923c" opacity="0.35"/>
      <path d="M0 790 Q420 715 860 785 T1440 765 L1440 900 L0 900 Z" fill="#ea580c" opacity="0.28"/>
    </svg>
  `),
  winter: makeSkySvgUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0e7490"/>
          <stop offset="58%" stop-color="#38bdf8"/>
          <stop offset="100%" stop-color="#e0f2fe"/>
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#g)"/>
      <g fill="#ffffff" opacity="0.92">
        <path d="M160 160a34 34 0 0 1 64-14 42 42 0 0 1 76 14H160z"/>
        <path d="M680 130a32 32 0 0 1 60-12 40 40 0 0 1 72 12H680z"/>
        <path d="M1140 170a36 36 0 0 1 68-14 44 44 0 0 1 80 14h-148z"/>
        <circle cx="320" cy="260" r="6"/><circle cx="480" cy="210" r="5"/>
        <circle cx="620" cy="290" r="7"/><circle cx="880" cy="230" r="6"/>
        <circle cx="1040" cy="280" r="5"/><circle cx="1260" cy="240" r="7"/>
        <circle cx="210" cy="390" r="5"/><circle cx="1310" cy="360" r="6"/>
      </g>
      <path d="M0 740 Q360 660 720 730 T1440 710 L1440 900 L0 900 Z" fill="#ffffff" opacity="0.45"/>
      <path d="M0 800 Q420 740 860 795 T1440 780 L1440 900 L0 900 Z" fill="#ffffff" opacity="0.72"/>
    </svg>
  `),
};

// NƠI QUẢN LÝ CHUNG DANH SÁCH LOẠI PHÒNG / CẢNH QUAN
// Sau này muốn thêm loại phòng mới chỉ cần thêm 1 object vào mảng này.
export const ROOM_SCENES_CONFIG = [
  {
    id: 'spring',
    roomName: 'Phòng Mùa Xuân',
    seasonLabel: 'Xuân • Hoa Nở, Thỏ Trắng & Mưa Xuân',
    unlockCurrency: 'diamonds',
    unlockPrice: 120,
    crystalTier: null,
    bgImage: SKY_BACKDROPS.spring,
    hemiSky: '#f0fbff',
    hemiGround: '#c7f0bd',
    hemiIntensity: 1.25,
    dirColor: '#fff6e8',
    dirIntensity: 1.38,
    outerGroundColor: '#9be065',
    outerPlinthColor: '#6cb83b',
  },
  {
    id: 'summer',
    roomName: 'Phòng Mùa Hạ',
    seasonLabel: 'Hạ • Biển Xanh, Cát Vàng & Cây Dừa',
    unlockCurrency: 'diamonds',
    unlockPrice: 120,
    crystalTier: null,
    bgImage: SKY_BACKDROPS.summer,
    hemiSky: '#e8f9ff',
    hemiGround: '#ffe8a3',
    hemiIntensity: 1.3,
    dirColor: '#fffbe0',
    dirIntensity: 1.48,
    outerGroundColor: '#ffd966',
    outerPlinthColor: '#3ec1d3',
  },
  {
    id: 'autumn',
    roomName: 'Phòng Mùa Thu',
    seasonLabel: 'Thu • Lá Đỏ, Bí Ngô & Gió Chiều',
    unlockCurrency: 'diamonds',
    unlockPrice: 120,
    crystalTier: null,
    bgImage: SKY_BACKDROPS.autumn,
    hemiSky: '#fff1d6',
    hemiGround: '#f0a265',
    hemiIntensity: 1.2,
    dirColor: '#ffd09b',
    dirIntensity: 1.35,
    outerGroundColor: '#e87a41',
    outerPlinthColor: '#b84c24',
  },
  {
    id: 'winter',
    roomName: 'Phòng Mùa Đông',
    seasonLabel: 'Đông • Tuyết Trắng, Cây Thông & Người Tuyết',
    unlockCurrency: 'crystal',
    unlockPrice: 10,
    crystalTier: 'sky',
    bgImage: SKY_BACKDROPS.winter,
    hemiSky: '#eef7ff',
    hemiGround: '#cfe2f3',
    hemiIntensity: 1.28,
    dirColor: '#e6f3ff',
    dirIntensity: 1.25,
    outerGroundColor: '#f5faff',
    outerPlinthColor: '#7eb2d6',
  },
];

function createSeasonGroundTexture(seasonId) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (seasonId === 'spring') {
    ctx.fillStyle = '#9be065';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#84cc4e';
    for (let i = 0; i < 28; i++) {
      ctx.beginPath();
      ctx.ellipse((i * 97) % 512, (i * 151) % 512, 26, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 32; i++) {
      const x = ((i * 73 + 24) % 480) + 16;
      const y = ((i * 137 + 19) % 480) + 16;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (seasonId === 'summer') {
    ctx.fillStyle = '#ffd966';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#f4c44e';
    for (let i = 0; i < 40; i++) {
      ctx.fillRect((i * 83) % 490, (i * 127) % 490, 18, 4);
    }
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(390, 0, 122, 512);
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(435, 0, 77, 512);
    ctx.fillStyle = '#ffffff';
    for (let y = 0; y < 512; y += 32) {
      ctx.beginPath();
      ctx.arc(392, y + 16, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (seasonId === 'autumn') {
    ctx.fillStyle = '#e87a41';
    ctx.fillRect(0, 0, 512, 512);
    const leafColors = ['#fbbf24', '#f97316', '#dc2626', '#fde047'];
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = leafColors[i % leafColors.length];
      ctx.save();
      ctx.translate(((i * 67 + 15) % 490) + 10, ((i * 113 + 25) % 490) + 10);
      ctx.rotate((i * 0.7) % Math.PI);
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else {
    ctx.fillStyle = '#f8fbff';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#dbeafe';
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      ctx.ellipse(((i * 89) % 480) + 16, ((i * 149) % 480) + 16, 30, 16, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.ellipse(410, 320, 42, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createSpringProps(group) {
  const groundY = -0.18;
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#8d5b3e', roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#7ed957', roughness: 0.75 });
  const flowerWhiteMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55 });
  const flowerYellowMat = new THREE.MeshStandardMaterial({ color: '#ffd43b', roughness: 0.55 });

  function addSpringTree(x, z, scale = 1) {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * scale, 0.09 * scale, 0.75 * scale, 8), trunkMat);
    trunk.position.y = 0.375 * scale;
    trunk.castShadow = true;
    tree.add(trunk);

    const canopy = new THREE.Mesh(new THREE.CapsuleGeometry(0.32 * scale, 0.55 * scale, 8, 12), leafMat);
    canopy.position.y = 0.95 * scale;
    canopy.castShadow = true;
    tree.add(canopy);

    for (const [fx, fy, fz] of [[0.24, 1.05, 0.18], [-0.22, 0.85, 0.22], [0.14, 1.22, -0.15]]) {
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.075 * scale, 8, 8), flowerWhiteMat);
      petal.position.set(fx * scale, fy * scale, fz * scale);
      tree.add(petal);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.035 * scale, 6, 6), flowerYellowMat);
      core.position.set(fx * scale * 1.08, fy * scale, fz * scale * 1.08);
      tree.add(core);
    }

    tree.position.set(x, groundY, z);
    group.add(tree);
  }

  addSpringTree(-3.5, -1.6, 1.05);
  addSpringTree(3.5, -1.4, 1.1);
  addSpringTree(3.5, 2.4, 0.85);

  const bunny = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.65 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: '#ff9ebb', roughness: 0.7 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#2b2d42', roughness: 0.5 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), whiteMat);
  body.scale.set(1, 0.9, 1.15);
  body.position.set(0, 0.2, 0);
  body.castShadow = true;
  bunny.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), whiteMat);
  head.position.set(0, 0.42, 0.08);
  head.castShadow = true;
  bunny.add(head);

  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.18, 6, 8), whiteMat);
    ear.position.set(side * 0.06, 0.64, 0.06);
    ear.rotation.z = -side * 0.12;
    bunny.add(ear);
    const innerEar = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.12, 4, 6), pinkMat);
    innerEar.position.set(side * 0.06, 0.64, 0.09);
    innerEar.rotation.z = -side * 0.12;
    bunny.add(innerEar);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), darkMat);
    eye.position.set(side * 0.055, 0.44, 0.22);
    bunny.add(eye);
  }

  bunny.position.set(-3.4, groundY, 1.1);
  bunny.rotation.y = Math.PI / 4;
  group.add(bunny);

  return (elapsed) => {
    bunny.position.y = groundY + Math.abs(Math.sin(elapsed * 2.2)) * 0.03;
  };
}

function createSummerProps(group) {
  const groundY = -0.18;
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#c67d3b', roughness: 0.88 });
  const frondMat = new THREE.MeshStandardMaterial({ color: '#58b32b', roughness: 0.72 });
  const coconutMat = new THREE.MeshStandardMaterial({ color: '#6f4518', roughness: 0.85 });

  function addPalmTree(x, z, scale = 1, leanAngle = 0.12) {
    const palm = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry((0.08 - i * 0.005) * scale, (0.095 - i * 0.005) * scale, 0.22 * scale, 7),
        trunkMat
      );
      seg.position.set(i * 0.035 * scale, (0.11 + i * 0.2) * scale, 0);
      seg.rotation.z = -leanAngle;
      seg.castShadow = true;
      palm.add(seg);
    }

    const topX = 5 * 0.035 * scale;
    const topY = 1.25 * scale;
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.14 * scale, 0.72 * scale, 5), frondMat);
      frond.scale.set(1, 1, 0.35);
      frond.position.set(topX + Math.cos(angle) * 0.3 * scale, topY, Math.sin(angle) * 0.3 * scale);
      frond.rotation.z = -Math.PI / 2.4;
      frond.rotation.y = -angle;
      frond.castShadow = true;
      palm.add(frond);
    }

    for (const side of [-1, 1]) {
      const nut = new THREE.Mesh(new THREE.SphereGeometry(0.07 * scale, 8, 8), coconutMat);
      nut.position.set(topX + side * 0.07 * scale, topY - 0.08 * scale, 0.05 * scale);
      palm.add(nut);
    }

    palm.position.set(x, groundY, z);
    group.add(palm);
  }

  addPalmTree(-3.5, -1.5, 1.05, 0.1);
  addPalmTree(-3.5, 1.6, 0.9, -0.08);
  addPalmTree(3.0, -2.2, 1.0, 0.12);

  const shellMat = new THREE.MeshStandardMaterial({ color: '#ff8a5b', roughness: 0.65 });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8, 0, Math.PI), shellMat);
  shell.scale.set(1.1, 0.6, 1);
  shell.position.set(-3.2, groundY + 0.05, 2.8);
  shell.castShadow = true;
  group.add(shell);

  return null;
}

function createAutumnProps(group) {
  const groundY = -0.18;
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#7a3e1d', roughness: 0.9 });
  const redLeafMat = new THREE.MeshStandardMaterial({ color: '#e85d04', roughness: 0.75 });
  const goldLeafMat = new THREE.MeshStandardMaterial({ color: '#faa307', roughness: 0.75 });
  const pumpkinMat = new THREE.MeshStandardMaterial({ color: '#ff6d00', roughness: 0.65 });
  const stemMat = new THREE.MeshStandardMaterial({ color: '#4f772d', roughness: 0.85 });

  function addAutumnTree(x, z, scale = 1) {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * scale, 0.1 * scale, 0.7 * scale, 8), trunkMat);
    trunk.position.y = 0.35 * scale;
    trunk.castShadow = true;
    tree.add(trunk);

    const mainCanopy = new THREE.Mesh(new THREE.CapsuleGeometry(0.32 * scale, 0.45 * scale, 8, 12), redLeafMat);
    mainCanopy.position.y = 0.9 * scale;
    mainCanopy.castShadow = true;
    tree.add(mainCanopy);

    const sidePuff = new THREE.Mesh(new THREE.SphereGeometry(0.24 * scale, 10, 8), goldLeafMat);
    sidePuff.position.set(0.2 * scale, 0.75 * scale, 0.12 * scale);
    sidePuff.castShadow = true;
    tree.add(sidePuff);

    tree.position.set(x, groundY, z);
    group.add(tree);
  }

  addAutumnTree(-3.5, -1.6, 1.05);
  addAutumnTree(3.5, -1.5, 1.0);
  addAutumnTree(3.5, 2.0, 0.88);

  function addPumpkin(x, z, scale = 1) {
    const p = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.22 * scale, 12, 10), pumpkinMat);
    body.scale.set(1.2, 0.85, 1.2);
    body.position.y = 0.18 * scale;
    body.castShadow = true;
    p.add(body);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * scale, 0.045 * scale, 0.12 * scale, 6), stemMat);
    stem.position.y = 0.37 * scale;
    stem.rotation.z = 0.2;
    p.add(stem);
    p.position.set(x, groundY, z);
    group.add(p);
  }

  addPumpkin(-3.3, 1.9, 1.0);
  addPumpkin(3.3, 2.7, 0.8);

  return null;
}

function createWinterProps(group) {
  const groundY = -0.18;
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#6f4e37', roughness: 0.9 });
  const pineMat = new THREE.MeshStandardMaterial({ color: '#7dd3fc', roughness: 0.72 });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 });

  function addSnowyPine(x, z, scale = 1) {
    const pine = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * scale, 0.08 * scale, 0.32 * scale, 8), trunkMat);
    trunk.position.y = 0.16 * scale;
    trunk.castShadow = true;
    pine.add(trunk);

    const lowerCone = new THREE.Mesh(new THREE.ConeGeometry(0.42 * scale, 0.7 * scale, 8), pineMat);
    lowerCone.position.y = 0.62 * scale;
    lowerCone.castShadow = true;
    pine.add(lowerCone);

    const upperCone = new THREE.Mesh(new THREE.ConeGeometry(0.32 * scale, 0.62 * scale, 8), snowMat);
    upperCone.position.y = 0.98 * scale;
    upperCone.castShadow = true;
    pine.add(upperCone);

    pine.position.set(x, groundY, z);
    group.add(pine);
  }

  addSnowyPine(-3.5, -1.6, 1.15);
  addSnowyPine(3.5, -1.6, 1.1);
  addSnowyPine(3.5, 2.3, 0.88);

  const snowman = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.6 });
  const redMat = new THREE.MeshStandardMaterial({ color: '#e63946', roughness: 0.7 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: '#ff7b00', roughness: 0.7 });

  const bottomBall = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), snowMat);
  bottomBall.position.y = 0.22;
  bottomBall.castShadow = true;
  snowman.add(bottomBall);

  const headBall = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), snowMat);
  headBall.position.y = 0.52;
  headBall.castShadow = true;
  snowman.add(headBall);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.038, 8, 16), redMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.39;
  snowman.add(scarf);

  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 12), darkMat);
  hatBrim.position.y = 0.66;
  snowman.add(hatBrim);

  const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.16, 12), darkMat);
  hatTop.position.y = 0.75;
  hatTop.castShadow = true;
  snowman.add(hatTop);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.14, 6), orangeMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.52, 0.2);
  snowman.add(nose);

  snowman.position.set(-3.4, groundY, 1.3);
  snowman.rotation.y = Math.PI / 4;
  group.add(snowman);

  return null;
}

export function createSeasonalOutdoorGroup(config) {
  const group = new THREE.Group();

  const groundTexture = createSeasonGroundTexture(config.id);
  const sideMat = new THREE.MeshStandardMaterial({
    color: config.outerGroundColor,
    roughness: 0.86,
  });
  const topMat = new THREE.MeshStandardMaterial({
    map: groundTexture,
    roughness: 0.82,
  });

  const baseMesh = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 0.36, 8.8),
    [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
  );
  baseMesh.position.set(0, -0.36, 0);
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  const skirtMesh = new THREE.Mesh(
    new THREE.BoxGeometry(8.88, 0.24, 8.88),
    new THREE.MeshStandardMaterial({ color: config.outerPlinthColor, roughness: 0.9 })
  );
  skirtMesh.position.set(0, -0.64, 0);
  skirtMesh.receiveShadow = true;
  group.add(skirtMesh);

  let animFn = null;
  if (config.id === 'spring') animFn = createSpringProps(group);
  else if (config.id === 'summer') animFn = createSummerProps(group);
  else if (config.id === 'autumn') animFn = createAutumnProps(group);
  else if (config.id === 'winter') animFn = createWinterProps(group);

  return {
    group,
    updateAnimation: (elapsed) => {
      if (animFn) animFn(elapsed);
    },
  };
}