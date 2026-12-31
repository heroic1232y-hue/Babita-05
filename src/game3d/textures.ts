import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export interface ProceduralTextures {
  ballast: THREE.CanvasTexture;
  ballastBump: THREE.CanvasTexture;
  platform: THREE.CanvasTexture;
  platformBump: THREE.CanvasTexture;
  woodPlank: THREE.CanvasTexture;
  coinFace: THREE.CanvasTexture;
  coinBump: THREE.CanvasTexture;
  giftRed: THREE.CanvasTexture;
  giftTeal: THREE.CanvasTexture;
  giftPink: THREE.CanvasTexture;
  hazardYellow: THREE.CanvasTexture;
  barrierRed: THREE.CanvasTexture;
  rampChevron: THREE.CanvasTexture;
  buildingFacades: THREE.CanvasTexture[];
  questionBlue: THREE.CanvasTexture;
  questionRed: THREE.CanvasTexture;
  questionGreen: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeQuestionFaceTexture(bgHex: string, qHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  // Rich beveled golden frame border
  const frameGrad = ctx.createLinearGradient(0, 0, 512, 512);
  frameGrad.addColorStop(0, '#fff07c');
  frameGrad.addColorStop(0.42, '#f59e0b');
  frameGrad.addColorStop(1, '#b45309');
  ctx.fillStyle = frameGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Inner metallic highlight bevel
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 492);

  // Inner colored panel with radial highlight
  const panelGrad = ctx.createRadialGradient(256, 200, 30, 256, 256, 240);
  panelGrad.addColorStop(0, bgHex);
  panelGrad.addColorStop(1, '#09111f');
  ctx.fillStyle = bgHex;
  ctx.fillRect(54, 54, 404, 404);
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = panelGrad;
  ctx.fillRect(54, 54, 404, 404);
  ctx.globalAlpha = 1;

  // Inner recessed shadow frame
  ctx.strokeStyle = 'rgba(0,0,0,0.34)';
  ctx.lineWidth = 14;
  ctx.strokeRect(58, 58, 396, 396);

  // Crisp glossy white badge circle
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.32)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(256, 256, 142, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Subtle top gloss crescent
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.ellipse(256, 148, 128, 42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bold question mark
  ctx.fillStyle = qHex;
  ctx.font = '900 248px "Bricolage Grotesque", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 256, 268);

  return finalizeTexture(c, 1, 1, maxAnisotropy);
}

function makeGiftTexture(
  wrapHex: string,
  wrapDark: string,
  ribbonHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, wrapHex);
  grad.addColorStop(1, wrapDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle diagonal wrapping sheen
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 10;
  for (let x = -256; x < 512; x += 38) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 256, 256);
    ctx.stroke();
  }

  // Crisp golden/amber cross ribbons with soft shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(102, 0, 56, 256);
  ctx.fillRect(0, 102, 256, 56);

  const ribGrad = ctx.createLinearGradient(0, 0, 256, 0);
  ribGrad.addColorStop(0, '#fde68a');
  ribGrad.addColorStop(0.5, ribbonHex);
  ribGrad.addColorStop(1, '#d97706');
  ctx.fillStyle = ribGrad;
  ctx.fillRect(108, 0, 40, 256);

  const ribGradV = ctx.createLinearGradient(0, 0, 0, 256);
  ribGradV.addColorStop(0, '#fde68a');
  ribGradV.addColorStop(0.5, ribbonHex);
  ribGradV.addColorStop(1, '#d97706');
  ctx.fillStyle = ribGradV;
  ctx.fillRect(0, 108, 256, 40);

  // Subtle woven stitch edges
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(111, 0, 34, 256);
  ctx.strokeRect(0, 111, 256, 34);

  return finalizeTexture(c, 1, 1, maxAnisotropy);
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  // 1. High-Res Gravel railway ballast + matching bump map
  const [bCanvas, bCtx] = makeCanvas(512, 512);
  const [bbCanvas, bbCtx] = makeCanvas(512, 512);
  bCtx.fillStyle = '#534d58';
  bCtx.fillRect(0, 0, 512, 512);
  bbCtx.fillStyle = '#606060';
  bbCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = 3 + Math.random() * 9;
    const h = 3 + Math.random() * 8;
    const shade = 70 + Math.floor(Math.random() * 68);
    const cool = Math.floor(Math.random() * 14);
    bCtx.fillStyle = `rgb(${shade + 4}, ${shade}, ${shade + cool})`;
    bCtx.beginPath();
    bCtx.roundRect(x, y, w, h, 2);
    bCtx.fill();

    const bVal = 70 + Math.floor(Math.random() * 165);
    bbCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    bbCtx.beginPath();
    bbCtx.roundRect(x, y, w, h, 2);
    bbCtx.fill();
  }
  // Subtle rail bed oil/shadow tracks down the 3 lanes
  for (const lx of [85, 256, 427]) {
    const g = bCtx.createLinearGradient(lx - 42, 0, lx + 42, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, 'rgba(18,16,28,0.28)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    bCtx.fillStyle = g;
    bCtx.fillRect(lx - 42, 0, 84, 512);
  }
  const ballast = finalizeTexture(bCanvas, 2, 26, maxAnisotropy);
  const ballastBump = finalizeTexture(bbCanvas, 2, 26, maxAnisotropy, false);

  // 2. High-Res Concrete platform slabs + bevel bump map
  const [pCanvas, pCtx] = makeCanvas(512, 512);
  const [pbCanvas, pbCtx] = makeCanvas(512, 512);
  pCtx.fillStyle = '#9aa8b8';
  pCtx.fillRect(0, 0, 512, 512);
  pbCtx.fillStyle = '#dcdcdc';
  pbCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1200; i++) {
    const shade = 138 + Math.floor(Math.random() * 44);
    pCtx.fillStyle = `rgba(${shade},${shade + 4},${shade + 10},0.28)`;
    pCtx.fillRect(Math.random() * 512, Math.random() * 512, 10, 10);
    const bv = 175 + Math.floor(Math.random() * 45);
    pbCtx.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
    pbCtx.fillRect(Math.random() * 512, Math.random() * 512, 8, 8);
  }
  pCtx.strokeStyle = 'rgba(30, 41, 59, 0.42)';
  pCtx.lineWidth = 6;
  pbCtx.strokeStyle = '#303030';
  pbCtx.lineWidth = 8;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      pCtx.strokeRect(c * 256 + 4, r * 256 + 4, 248, 248);
      pbCtx.strokeRect(c * 256 + 4, r * 256 + 4, 248, 248);
    }
  }
  const platform = finalizeTexture(pCanvas, 2, 30, maxAnisotropy);
  const platformBump = finalizeTexture(pbCanvas, 2, 30, maxAnisotropy, false);

  // 3. Rich Warm Wood Grain texture (Tunnel ribs, sleepers, station accents)
  const [wCanvas, wCtx] = makeCanvas(512, 256);
  const wGrad = wCtx.createLinearGradient(0, 0, 0, 256);
  wGrad.addColorStop(0, '#c77a32');
  wGrad.addColorStop(0.5, '#a85f24');
  wGrad.addColorStop(1, '#7c4116');
  wCtx.fillStyle = wGrad;
  wCtx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 65; i++) {
    const y = Math.random() * 256;
    wCtx.strokeStyle = i % 3 === 0 ? 'rgba(65,28,8,0.28)' : 'rgba(255,214,153,0.16)';
    wCtx.lineWidth = 1.5 + Math.random() * 3.5;
    wCtx.beginPath();
    wCtx.moveTo(0, y);
    wCtx.bezierCurveTo(170, y + (Math.random() - 0.5) * 14, 340, y + (Math.random() - 0.5) * 14, 512, y);
    wCtx.stroke();
  }
  // Plank seam lines
  wCtx.strokeStyle = 'rgba(45,18,6,0.45)';
  wCtx.lineWidth = 4;
  for (const py of [64, 128, 192]) {
    wCtx.beginPath();
    wCtx.moveTo(0, py);
    wCtx.lineTo(512, py);
    wCtx.stroke();
  }
  const woodPlank = finalizeTexture(wCanvas, 1, 1, maxAnisotropy);

  // 4. Embossed Golden Star Coin Face + Bump Map
  const [cfCanvas, cfCtx] = makeCanvas(256, 256);
  const [cbCanvas, cbCtx] = makeCanvas(256, 256);
  const cfGrad = cfCtx.createRadialGradient(108, 92, 16, 128, 128, 128);
  cfGrad.addColorStop(0, '#fff7a8');
  cfGrad.addColorStop(0.55, '#facc15');
  cfGrad.addColorStop(1, '#d97706');
  cfCtx.fillStyle = cfGrad;
  cfCtx.fillRect(0, 0, 256, 256);
  cbCtx.fillStyle = '#909090';
  cbCtx.fillRect(0, 0, 256, 256);

  // Outer raised coin rim ring
  cfCtx.strokeStyle = '#fef08a';
  cfCtx.lineWidth = 18;
  cfCtx.beginPath();
  cfCtx.arc(128, 128, 108, 0, Math.PI * 2);
  cfCtx.stroke();
  cfCtx.strokeStyle = '#b45309';
  cfCtx.lineWidth = 6;
  cfCtx.beginPath();
  cfCtx.arc(128, 128, 94, 0, Math.PI * 2);
  cfCtx.stroke();

  cbCtx.strokeStyle = '#ffffff';
  cbCtx.lineWidth = 18;
  cbCtx.beginPath();
  cbCtx.arc(128, 128, 108, 0, Math.PI * 2);
  cbCtx.stroke();

  // Embossed 5-point Star emblem in center
  drawStar(cfCtx, 128, 130, 5, 62, 28);
  cfCtx.fillStyle = '#fde047';
  cfCtx.fill();
  cfCtx.strokeStyle = '#b45309';
  cfCtx.lineWidth = 6;
  cfCtx.stroke();

  drawStar(cbCtx, 128, 130, 5, 62, 28);
  cbCtx.fillStyle = '#ffffff';
  cbCtx.fill();

  const coinFace = finalizeTexture(cfCanvas, 1, 1, maxAnisotropy);
  const coinBump = finalizeTexture(cbCanvas, 1, 1, maxAnisotropy, false);

  // 5. Train-top Festive Cargo Gift Box wraps
  const giftRed = makeGiftTexture('#f43f5e', '#be123c', '#f59e0b', maxAnisotropy);
  const giftTeal = makeGiftTexture('#14b8a6', '#0f766e', '#fb923c', maxAnisotropy);
  const giftPink = makeGiftTexture('#ec4899', '#a21caf', '#facc15', maxAnisotropy);

  // 6. Overhead yellow-black hazard stripe (Slide Gate)
  const [hCanvas, hCtx] = makeCanvas(512, 128);
  const hGrad = hCtx.createLinearGradient(0, 0, 0, 128);
  hGrad.addColorStop(0, '#fef08a');
  hGrad.addColorStop(1, '#eab308');
  hCtx.fillStyle = hGrad;
  hCtx.fillRect(0, 0, 512, 128);
  hCtx.fillStyle = '#0f172a';
  for (let x = -128; x < 640; x += 96) {
    hCtx.beginPath();
    hCtx.moveTo(x, 128);
    hCtx.lineTo(x + 44, 128);
    hCtx.lineTo(x + 96, 0);
    hCtx.lineTo(x + 52, 0);
    hCtx.closePath();
    hCtx.fill();
  }
  const hazardYellow = finalizeTexture(hCanvas, 1, 1, maxAnisotropy);

  // 7. Red-white candy-stripe barrier & bridge awning
  const [rCanvas, rCtx] = makeCanvas(512, 128);
  rCtx.fillStyle = '#e11d48';
  rCtx.fillRect(0, 0, 512, 128);
  rCtx.fillStyle = '#f8fafc';
  for (let x = -128; x < 640; x += 108) {
    rCtx.beginPath();
    rCtx.moveTo(x, 128);
    rCtx.lineTo(x + 52, 128);
    rCtx.lineTo(x + 104, 0);
    rCtx.lineTo(x + 52, 0);
    rCtx.closePath();
    rCtx.fill();
  }
  const barrierRed = finalizeTexture(rCanvas, 1, 1, maxAnisotropy);

  // 8. Golden ramp chevron texture
  const [rmCanvas, rmCtx] = makeCanvas(256, 512);
  const rmGrad = rmCtx.createLinearGradient(0, 0, 0, 512);
  rmGrad.addColorStop(0, '#facc15');
  rmGrad.addColorStop(1, '#ea580c');
  rmCtx.fillStyle = rmGrad;
  rmCtx.fillRect(0, 0, 256, 512);
  rmCtx.strokeStyle = '#fef9c3';
  rmCtx.lineWidth = 26;
  rmCtx.lineCap = 'round';
  rmCtx.lineJoin = 'round';
  for (let y = 76; y < 512; y += 124) {
    rmCtx.beginPath();
    rmCtx.moveTo(36, y + 52);
    rmCtx.lineTo(128, y);
    rmCtx.lineTo(220, y + 52);
    rmCtx.stroke();
  }
  const rampChevron = finalizeTexture(rmCanvas, 1, 1, maxAnisotropy);

  // 9. High-Res City Building Facades (warm lit windows, trim cornices, depth)
  const palettePairs: Array<[string, string, string, string]> = [
    ['#3b4f6e', '#243248', '#fde68a', '#fb923c'],
    ['#4f4668', '#312b45', '#fef08a', '#f472b6'],
    ['#355365', '#213542', '#bae6fd', '#fde047'],
    ['#59424b', '#38282f', '#fed7aa', '#fca5a5'],
  ];
  const buildingFacades = palettePairs.map(([wall, trim, winLit, accent]) => {
    const [fc, fCtx] = makeCanvas(256, 512);
    const bGrad = fCtx.createLinearGradient(0, 0, 0, 512);
    bGrad.addColorStop(0, wall);
    bGrad.addColorStop(1, trim);
    fCtx.fillStyle = bGrad;
    fCtx.fillRect(0, 0, 256, 512);

    // Roof cornice & decorative stripe
    fCtx.fillStyle = accent;
    fCtx.fillRect(0, 0, 256, 18);
    fCtx.fillStyle = 'rgba(0,0,0,0.22)';
    fCtx.fillRect(0, 18, 256, 8);

    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 3; col++) {
        const hash = (row * 7 + col * 3) % 5;
        const lit = hash === 0 || hash === 2;
        const wx = 24 + col * 76;
        const wy = 46 + row * 64;
        if (lit) {
          fCtx.fillStyle = winLit;
          fCtx.fillRect(wx, wy, 48, 38);
          fCtx.fillStyle = 'rgba(255,255,255,0.4)';
          fCtx.fillRect(wx + 4, wy + 4, 18, 12);
        } else {
          fCtx.fillStyle = '#0f172a';
          fCtx.fillRect(wx, wy, 48, 38);
        }
        // Window crossbars & sill
        fCtx.strokeStyle = trim;
        fCtx.lineWidth = 3;
        fCtx.beginPath();
        fCtx.moveTo(wx + 24, wy);
        fCtx.lineTo(wx + 24, wy + 38);
        fCtx.moveTo(wx, wy + 19);
        fCtx.lineTo(wx + 48, wy + 19);
        fCtx.stroke();
        fCtx.fillStyle = '#94a3b8';
        fCtx.fillRect(wx - 4, wy + 38, 56, 7);
      }
    }
    return finalizeTexture(fc, 1, 1, maxAnisotropy);
  });

  // 10. Soft radial contact shadow sprite texture under runners
  const [csCanvas, csCtx] = makeCanvas(128, 128);
  const csGrad = csCtx.createRadialGradient(64, 64, 10, 64, 64, 60);
  csGrad.addColorStop(0, 'rgba(8, 12, 24, 0.58)');
  csGrad.addColorStop(0.6, 'rgba(8, 12, 24, 0.25)');
  csGrad.addColorStop(1, 'rgba(8, 12, 24, 0)');
  csCtx.fillStyle = csGrad;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadow = finalizeTexture(csCanvas, 1, 1, maxAnisotropy);

  const questionBlue = makeQuestionFaceTexture('#1d6fd6', '#0f56b8', maxAnisotropy);
  const questionRed = makeQuestionFaceTexture('#dc2626', '#b91c1c', maxAnisotropy);
  const questionGreen = makeQuestionFaceTexture('#16a34a', '#15803d', maxAnisotropy);

  return {
    ballast,
    ballastBump,
    platform,
    platformBump,
    woodPlank,
    coinFace,
    coinBump,
    giftRed,
    giftTeal,
    giftPink,
    hazardYellow,
    barrierRed,
    rampChevron,
    buildingFacades,
    questionBlue,
    questionRed,
    questionGreen,
    contactShadow,
    dispose: () => {
      ballast.dispose();
      ballastBump.dispose();
      platform.dispose();
      platformBump.dispose();
      woodPlank.dispose();
      coinFace.dispose();
      coinBump.dispose();
      giftRed.dispose();
      giftTeal.dispose();
      giftPink.dispose();
      hazardYellow.dispose();
      barrierRed.dispose();
      rampChevron.dispose();
      buildingFacades.forEach((t) => t.dispose());
      questionBlue.dispose();
      questionRed.dispose();
      questionGreen.dispose();
      contactShadow.dispose();
    },
  };
}
