// Texturas dibujadas en canvas y materiales compartidos.
THREE.ColorManagement.legacyMode = false;
const M = {};
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

function canvasTexture(size, metres, draw, color = true) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / metres, 1 / metres);
  t.anisotropy = 8;
  if (color) t.encoding = THREE.sRGBEncoding;
  return t;
}
function speckle(g, s, n, lo, hi, r) {
  for (let i = 0; i < n; i++) {
    const v = lo + rnd() * (hi - lo) | 0;
    g.fillStyle = `rgba(${v},${v},${v},.35)`;
    g.beginPath(); g.arc(rnd() * s, rnd() * s, rnd() * r + .4, 0, 7); g.fill();
  }
}

function makeMaterials() {
  const std = o => new THREE.MeshStandardMaterial(o);
  const stucco = canvasTexture(512, 1.5, (g, s) => { g.fillStyle = '#eee'; g.fillRect(0, 0, s, s); speckle(g, s, 9000, 205, 255, 2.4); });
  const stuccoBump = canvasTexture(512, 1.5, (g, s) => { g.fillStyle = '#888'; g.fillRect(0, 0, s, s); speckle(g, s, 9000, 60, 200, 2.6); }, false);
  const tile = canvasTexture(1024, 0.9, (g, s) => {
    const h = s / 2;
    for (let i = 0; i < 4; i++) {
      const v = 226 + rnd() * 24 | 0;
      g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect((i % 2) * h, (i >> 1) * h, h, h);
    }
    speckle(g, s, 5000, 190, 255, 3);
    g.strokeStyle = '#fff'; g.lineWidth = 7;
    for (const p of [0, h, s]) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, s); g.moveTo(0, p); g.lineTo(s, p); g.stroke(); }
  });
  const wood = canvasTexture(512, 0.8, (g, s) => {
    g.fillStyle = '#ddd'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 420; i++) {
      const v = 120 + rnd() * 135 | 0, x = rnd() * s, k = rnd() * 9 - 4;
      g.strokeStyle = `rgba(${v},${v},${v},.28)`; g.lineWidth = rnd() * 2.4 + .4;
      g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + k, s * .3, x - k, s * .7, x, s); g.stroke();
    }
  });
  const gravel = canvasTexture(1024, 2.2, (g, s) => {
    g.fillStyle = '#a9684a'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 15000; i++) {
      g.fillStyle = `hsl(${14 + rnd() * 14},${32 + rnd() * 24}%,${38 + rnd() * 34}%)`;
      g.beginPath(); g.ellipse(rnd() * s, rnd() * s, 2 + rnd() * 5, 1.5 + rnd() * 3, rnd() * 3, 0, 7); g.fill();
    }
  });
  const lawn = canvasTexture(512, 2, (g, s) => {
    g.fillStyle = '#5d8a34'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 9000; i++) {
      g.strokeStyle = `hsl(${82 + rnd() * 24},${40 + rnd() * 20}%,${24 + rnd() * 24}%)`;
      const x = rnd() * s, y = rnd() * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 8 - 4, y - 9); g.stroke();
    }
  });
  const blocks = canvasTexture(512, 0.8, (g, s) => {
    g.fillStyle = '#a5a49f'; g.fillRect(0, 0, s, s); speckle(g, s, 5000, 110, 200, 3);
    g.strokeStyle = '#7d7c78'; g.lineWidth = 6;
    for (const [x, y] of [[0, 0], [s / 2, s / 2]]) { g.beginPath(); g.moveTo(0, y); g.lineTo(s, y); g.moveTo(x, y); g.lineTo(x, y + s / 2); g.stroke(); }
  });
  const granite = canvasTexture(1024, 0.5, (g, s) => {
    g.fillStyle = '#e9e8e4'; g.fillRect(0, 0, s, s); speckle(g, s, 5000, 200, 255, 3);
    for (let i = 0; i < 1900; i++) {
      const x = rnd() * s, y = rnd() * s, r = 2 + rnd() * rnd() * 9, v = 22 + rnd() * 75 | 0;
      g.fillStyle = `rgb(${v},${v},${v + 2})`; g.beginPath();
      for (let k = 0; k < 6; k++) { const a = k * 1.047 + rnd() * .6, q = r * (.6 + rnd() * .5); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
      g.fill();
    }
  });
  Object.assign(M, {
    granite: std({ map: granite, roughness: .38 }),
    graniteTop: std({ map: granite, roughness: .38, vertexColors: true }),
    wall: std({ map: stucco, bumpMap: stuccoBump, bumpScale: .006, roughness: .95 }),
    trim: std({ color: 0xf7f5f0, roughness: .8 }),
    tile: std({ map: tile, roughness: .28 }),
    base: std({ map: stucco, color: 0x3a3d41, roughness: .8 }),
    door: std({ map: wood, roughness: .5 }),
    frame: std({ map: wood, roughness: .55 }),
    timber: std({ map: wood, color: 0xb98350, roughness: .75 }),
    sheet: std({ color: 0x3d4147, roughness: .42, metalness: .2, side: THREE.DoubleSide }),
    gutter: std({ color: 0xf0eeea, roughness: .45, side: THREE.DoubleSide }),
    black: std({ color: 0x17181a, roughness: .5, metalness: .3 }),
    tank: std({ color: 0x1b1d20, roughness: .42 }),
    ceramic: std({ color: 0xffffff, roughness: .12 }),
    chrome: std({ color: 0xdddddd, roughness: .15, metalness: 1 }),
    mirror: std({ color: 0xe8eef2, roughness: .03, metalness: 1 }),
    glass: std({ color: 0xbfd8e2, roughness: .08, metalness: .4 }),
    towel: std({ color: 0x35383d, roughness: 1, side: THREE.DoubleSide }),
    slab: std({ map: stucco, color: 0xb9b6ae, roughness: 1 }),
    bulb: new THREE.MeshBasicMaterial({ color: 0xfffaf0 }),
    gravel: std({ map: gravel, bumpMap: gravel, bumpScale: .02, roughness: 1 }),
    lawn: std({ map: lawn, roughness: 1 }),
    blocks: std({ map: blocks, roughness: 1 }),
    leaf: std({ color: 0xffffff, roughness: .6, side: THREE.DoubleSide }),
    blade: std({ vertexColors: true, roughness: .5, side: THREE.DoubleSide }),
    bark: std({ color: 0x6d5139, roughness: 1 }),
  });
  const small = canvasTexture(512, 0.4, (g, s) => {
    const h = s / 4;
    for (let i = 0; i < 16; i++) { const v = 205 + rnd() * 50 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i % 4 * h, (i >> 2) * h, h, h); }
    g.strokeStyle = '#fff'; g.lineWidth = 5;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * h, 0); g.lineTo(i * h, s); g.moveTo(0, i * h); g.lineTo(s, i * h); g.stroke(); }
  });
  Object.assign(M, {
    block: std({ color: 0xdcecea, roughness: .35, transparent: true, opacity: .82 }),
    cement: std({ map: stucco, bumpMap: stuccoBump, bumpScale: .002, color: 0xa3a29d, roughness: .7 }),
    white: std({ map: tile, color: 0xf2f0ea, roughness: .22 }),
    shelf: std({ color: 0xf2f0ea, roughness: .3 }),
    bathA: std({ map: small, color: 0x2c7377, roughness: .2 }),
    bathB: std({ map: small, color: 0xc0603a, roughness: .2 }),
  });
  const glow = document.createElement('canvas'); glow.width = 128; glow.height = 256;
  const g = glow.getContext('2d');
  for (let y = 0; y < 256; y++) {
    const a = Math.pow(1 - y / 256, 1.6), w = 22 + y * .38, gr = g.createLinearGradient(64 - w, 0, 64 + w, 0);
    gr.addColorStop(0, 'rgba(255,196,110,0)'); gr.addColorStop(.5, `rgba(255,214,140,${a})`); gr.addColorStop(1, 'rgba(255,196,110,0)');
    g.fillStyle = gr; g.fillRect(0, y, 128, 1);
  }
  M.glow = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glow), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
}

// Cerámicas nacionales. Dibujo propio que imita cada modelo; tono y formato tomados de la página del fabricante.
// [marca, modelo, dibujo, color, color de veta, ancho, alto, brillo]
const CERAMICAS = {
  adis: ['Faboce', 'Adis Blanco', 'liso', '#e9ebea', '#dfe1e0', .3, .4, 1],
  alicante: ['Faboce', 'Alicante', 'marmol', '#fdfcf9', '#dcb68c', .42, .42, 1],
  arezzo: ['Faboce', 'Arezzo Beige', 'marmol', '#faf8f5', '#cfbfae', .42, .42, 1],
  carson: ['Faboce', 'Carson Beige', 'liso', '#ecdfcc', '#dfcbb0', .495, .495, 0],
  esparta: ['Faboce', 'Esparta Gris', 'piedra', '#d6d7d5', '#c3c4c1', .42, .42, 0],
  forte: ['Faboce', 'Forte Arena', 'marmol', '#b9b7b4', '#d2d0cc', .6, .6, 0],
  pedra: ['Faboce', 'Pedra Gris', 'roca', '#80837d', '#5f6058', .61, .61, 0],
  mante: ['Faboce', 'Mante Gris', 'madera', '#928b80', '#6f695f', 1.22, .2, 0],
  sidra: ['Coboce', 'Sidra', 'marmol', '#f8f6f7', '#c9b48e', .6, .6, 1],
  rigel: ['Coboce', 'Rigel Beige', 'liso', '#e8dfd7', '#dccfc2', .6, .6, 1],
  mira: ['Coboce', 'Mira Gris', 'terrazo', '#d3cfcc', '#a9a5a3', .6, .6, 1],
  vela: ['Coboce', 'Vela', 'liso', '#d7dae1', '#c9cedb', .6, .6, 0],
  atlasv: ['Coboce', 'Atlas Verde', 'liso', '#a0a39d', '#8d948e', .6, .6, 0],
  atlas: ['Coboce', 'Atlas', 'liso', '#e1dfd8', '#d3d0c6', .6, .6, 0],
  taurus: ['Coboce', 'Taurus', 'piedra', '#e3d9cc', '#d3c6b4', .6, .6, 0],
};
const ceramicMaps = {};
function ceramicMap(id) {
  if (ceramicMaps[id]) return ceramicMaps[id];
  const [, , kind, base, vein, w, h] = CERAMICAS[id], nx = kind === 'madera' ? 1 : 2, ny = kind === 'madera' ? 4 : 2, keep = seed; seed = 4321 + id.length * 97 + id.charCodeAt(0);
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), W = 1024 / nx, H = 1024 / ny, px = W / w, py = H / h;
  function piece(x0, y0) {
    g.save(); g.beginPath(); g.rect(x0, y0, W, H); g.clip(); g.fillStyle = base; g.fillRect(x0, y0, W, H); g.strokeStyle = g.fillStyle = vein;
    if (kind === 'madera') for (let i = 0; i < 70; i++) { const y = y0 + rnd() * H, k = rnd() * 10 - 5; g.globalAlpha = .12 + rnd() * .25; g.lineWidth = .6 + rnd() * 2; g.beginPath(); g.moveTo(x0, y); g.bezierCurveTo(x0 + W * .3, y + k, x0 + W * .7, y - k, x0 + W, y); g.stroke(); }
    if (kind !== 'madera') for (let i = 0; i < 26; i++) { const r = (.05 + rnd() * .12) * px, x = x0 + rnd() * W, y = y0 + rnd() * H, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, vein); q.addColorStop(1, vein + '00'); g.globalAlpha = kind === 'roca' ? .5 : kind === 'marmol' ? .1 : .22; g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    if (kind === 'marmol' || kind === 'roca') for (let i = 0; i < (kind === 'roca' ? 16 : 9); i++) {
      let x = x0 + rnd() * W * 1.3 - W * .3, y = y0 + H + 10; g.beginPath(); g.moveTo(x, y);
      while (y > y0 - 10) { x += (rnd() * .75 - .12) * W * .1; y -= rnd() * H * .1; g.lineTo(x, y); }
      g.globalAlpha = .1; g.lineWidth = 9 + rnd() * 10; g.stroke(); g.globalAlpha = .3 + rnd() * .4; g.lineWidth = .8 + rnd() * 2; g.stroke();
    }
    if (kind === 'piedra' || kind === 'roca') for (let i = 0; i < 5000; i++) { g.globalAlpha = .1 + rnd() * .3; g.fillStyle = rnd() < .5 ? vein : '#fff'; g.fillRect(x0 + rnd() * W, y0 + rnd() * H, 1 + rnd() * 3, 1 + rnd() * 2); }
    if (kind === 'terrazo') for (let i = 0; i < 420; i++) {
      const x = x0 + rnd() * W, y = y0 + rnd() * H, r = 2 + rnd() * rnd() * 20; g.globalAlpha = .85; g.fillStyle = ['#efece8', '#bdb9b6', '#e2deda', vein][rnd() * 4 | 0]; g.beginPath();
      for (let k = 0; k < 7; k++) { const a = k * .9 + rnd() * .5, q = r * (.65 + rnd() * .45); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill();
    }
    // Junta
    g.globalAlpha = 1; g.fillStyle = '#c9c7c2'; const jx = .0015 * px, jy = .0015 * py; g.fillRect(x0, y0, jx, H); g.fillRect(x0 + W - jx, y0, jx, H); g.fillRect(x0, y0, W, jy); g.fillRect(x0, y0 + H - jy, W, jy);
    g.restore();
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (kind === 'madera') { const o = (j * .37 % 1) * W; piece(o, j * H); piece(o - W, j * H); } else piece(i * W, j * H);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / (nx * w), 1 / (ny * h)); t.anisotropy = 8; t.encoding = THREE.sRGBEncoding; seed = keep;
  return ceramicMaps[id] = t;
}
// Pone una cerámica en un material, o le devuelve su acabado original con un color liso
function setTile(mat, id, plain) {
  const o = mat.userData.o || (mat.userData.o = { map: mat.map, color: mat.color.clone(), roughness: mat.roughness }), k = CERAMICAS[id];
  mat.map = k ? ceramicMap(id) : o.map; k ? mat.color.set('#fff') : plain ? mat.color.set(plain) : mat.color.copy(o.color); mat.roughness = k ? (k[7] ? .16 : .55) : o.roughness;
}

// Suelo del patio y pasto.
function makeGround(scene) {
  const ground = new THREE.Group(); scene.add(ground);
  const mesh = (p, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.receiveShadow = true; p.add(m); return m; };
  // Suelo
  const lawn = mesh(ground, new THREE.CircleGeometry(60, 48), M.lawn, 0, 0, 0); lawn.rotation.x = -Math.PI / 2; lawn.castShadow = false;
  const path = mesh(ground, new THREE.PlaneGeometry(9.4, 8.2), M.gravel, .3, .012, .2); path.rotation.x = -Math.PI / 2; path.castShadow = false;
  for (const [m, w, h] of [[lawn, 120, 120], [path, 9.4, 8.2]]) { const q = m.geometry.attributes.uv; for (let i = 0; i < q.count; i++) q.setXY(i, q.getX(i) * w, q.getY(i) * h); }
  const tuft = new THREE.BufferGeometry();
  tuft.setAttribute('position', new THREE.Float32BufferAttribute([-.012, 0, 0, .012, 0, 0, .02, .11, .02, -.02, 0, .02, .005, 0, .02, -.03, .09, -.01], 3)); tuft.computeVertexNormals();
  const grass = new THREE.InstancedMesh(tuft, M.leaf, 9000), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < 9000; i++) {
    let x, z; do { x = rnd() * 18 - 9; z = rnd() * 13 - 5; } while (Math.abs(x - .3) < 4.68 && z < 4.28);
    o.position.set(x, 0, z); o.rotation.y = rnd() * 6; o.scale.setScalar(.7 + rnd() * .8); o.updateMatrix(); grass.setMatrixAt(i, o.matrix);
    grass.setColorAt(i, c.setHSL(.24 + rnd() * .05, .5, .2 + rnd() * .16));
  }
  grass.receiveShadow = true; grass.frustumCulled = false; ground.add(grass);
}

// La construcción según el plano: baño, ducha y lavandería en fila.
// Unidades en metros; x derecha, y arriba, z hacia el frente. Las medidas de s son interiores.
const T = .12, FLOOR = .15, GAP = .45, MURO = 2;

function buildHouse(s) {
  const g = new THREE.Group(), roof = new THREE.Group(), cover = new THREE.Group(), tBack = new THREE.Group(), tRight = new THREE.Group();
  g.add(roof, tBack, tRight); roof.add(cover); roof.name = 'techo'; tBack.name = 'muro_atras'; tRight.name = 'muro_derecho';
  const total = 3 * T + s.bano + s.ducha + s.lav, x0 = -total / 2, xR = total / 2, z1 = (s.fondo + 2 * T) / 2, z0 = -z1, top = FLOOR + s.alto;
  const b0 = x0 + T, b1 = b0 + s.bano, d0 = b1 + T, d1 = d0 + s.ducha, l0 = d1 + T, zi = z0 + T, zf = z1 - T;
  const lamps = [], leaves = [];

  // Caja por esquinas, con textura a escala real
  function box(ax, bx, ay, by, az, bz, mat, parent = g, turn = false) {
    const w = bx - ax, h = by - ay, d = bz - az, geo = new THREE.BoxGeometry(w, h, d), uv = geo.attributes.uv, off = turn ? rnd() : 0;
    for (let i = 0; i < 24; i++) {
      const f = i >> 2, u = uv.getX(i) * (f < 2 ? d : w), v = uv.getY(i) * (f === 2 || f === 3 ? d : h);
      turn ? uv.setXY(i, v + off, u + off) : uv.setXY(i, u, v);
    }
    const m = new THREE.Mesh(geo, mat); m.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
    m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  }
  const add = (geo, mat, x, y, z, parent = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const lathe = (pts, n = 32) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n);
  const cyl = (r, h, n = 16) => new THREE.CylinderGeometry(r, r, h, n);
  // Paredes con huecos [inicio, fin, y inicial, y final], a lo largo de x o de z
  function run(put, from, to, ay, by, holes) {
    for (const [a, b, u, v] of holes) { put(from, a, ay, by); if (u > ay) put(a, b, ay, u); if (by > v) put(a, b, v, by); from = b; }
    put(from, to, ay, by);
  }
  const wallX = (ax, bx, ay, by, az, bz, mat, holes = []) => run((p, q, u, v) => box(p, q, u, v, az, bz, mat), ax, bx, ay, by, holes);
  const wallZ = (az, bz, ay, by, ax, bx, mat, holes = []) => run((p, q, u, v) => box(ax, bx, u, v, p, q, mat), az, bz, ay, by, holes);

  // Ventilaciones a los costados: la pared de atrás va cerrada
  const v0 = FLOOR + 1.97, v1 = FLOOR + 2.27, cb = (b0 + b1) / 2, cd = (d0 + d1) / 2, cl = (l0 + xR) / 2, sideVent = [-.28, .08, v0, v1];
  const dw = .7, dh = 2.05, doors = [cb, d0 + s.ducha * .56], doorHoles = doors.map(x => [x - dw / 2, x + dw / 2, FLOOR, FLOOR + dh]);

  // Piso y vereda
  box(x0, xR, 0, FLOOR, z0, z1, M.tile);
  box(x0 - .1, xR, 0, .07, z1, z1 + .9, M.cement);

  // Paredes
  wallX(x0, xR, FLOOR, top, z0, zi, M.wall);
  wallX(x0, l0, FLOOR, top, zf, z1, M.wall, doorHoles);
  wallZ(zi, zf, FLOOR, top, x0, b0, M.wall, [sideVent]);
  wallZ(zi, zf, FLOOR, top, b1, d0, M.wall);
  wallZ(zi, zf, FLOOR, top, d1, l0, M.wall, [sideVent]);
  // Zócalo oscuro contra la humedad
  wallX(x0 - .012, l0 + .012, FLOOR, FLOOR + .3, z1, z1 + .012, M.base, doorHoles.map(([a, b]) => [a - .04, b + .04, FLOOR, FLOOR + .3]));
  box(x0 - .012, x0, 0, FLOOR + .3, z0, z1, M.base);

  // Ventana de aletas de vidrio opaco: ventila, da luz y no deja ver
  function vent([a, b, u, v], wa, wb) {
    const put = (p, q, y, w, m, k = .012) => box(wa - k, wb + k, y, w, p, q, m);
    put(a, b, u, u + .025, M.black); put(a, b, v - .025, v, M.black); put(a, a + .025, u + .025, v - .025, M.black); put(b - .025, b, u + .025, v - .025, M.black);
    for (let i = 0; i < 3; i++) {
      const len = b - a - .05, p = box(-.055, .055, -.003, .003, -len / 2, len / 2, M.block);
      const y = u + .07 + i * .08; p.castShadow = false;
      p.position.set((wa + wb) / 2, y, (a + b) / 2); p.rotation.z = wa < 0 ? .75 : -.75;
    }
  }
  vent(sideVent, x0, b0); vent(sideVent, d1, l0);

  // Puertas con ventana, abren hacia afuera
  doors.forEach(x => {
    const a = x - dw / 2, b = x + dw / 2, h = dh - .03, w = dw - .06, ya = 1.42, yb = 1.82, xa = .15, xb = w - .15;
    for (const [p, q] of [[a, a + .03], [b - .03, b]]) box(p, q, FLOOR, FLOOR + dh, zf - .01, z1 + .025, M.frame);
    box(a, b, FLOOR + dh - .03, FLOOR + dh, zf - .009, z1 + .024, M.frame);
    const leaf = new THREE.Group(); leaf.position.set(a + .03, FLOOR + .012, z1 - .02); g.add(leaf); leaves.push(leaf);
    const L = (p, q, u, v, n, f, m) => box(p, q, u, v, n, f, m, leaf);
    L(0, w, 0, ya, 0, .04, M.door); L(0, w, yb, h - .012, 0, .04, M.door); L(0, xa, ya, yb, 0, .04, M.door); L(xb, w, ya, yb, 0, .04, M.door);
    L(xa, xb, ya, yb, .016, .024, M.block).castShadow = false;
    for (const [p, q, u, v] of [[xa - .02, xb + .02, ya - .02, ya], [xa - .02, xb + .02, yb, yb + .02], [xa - .02, xa, ya, yb], [xb, xb + .02, ya, yb]]) L(p, q, u, v, -.006, .046, M.frame);
    for (const [u, v] of [[.12, .68], [.76, 1.3]]) { L(.1, w - .1, u, u + .012, .04, .045, M.frame); L(.1, w - .1, v - .012, v, .04, .045, M.frame); L(.1, .112, u, v, .04, .045, M.frame); L(w - .112, w - .1, u, v, .04, .045, M.frame); }
    for (const [n, f, o] of [[.04, .048, .075], [-.008, 0, -.05]]) { L(w - .085, w - .045, .93, 1.12, n, f, M.chrome); L(w - .18, w - .06, 1.04, 1.06, o, o + .016, M.chrome); L(w - .074, w - .058, 1.04, 1.06, Math.min(0, o), Math.max(.04, o), M.chrome); }
  });

  // Baldosas de un cuarto: color al fondo y claro en los demás lados
  function lining(xa, xb, h, accent, hole) {
    const t = .012, y = FLOOR + h;
    box(xa, xb, FLOOR, y, zi, zi + t, accent); box(xa, xa + t, FLOOR, y, zi + t, zf - t, M.white); box(xb - t, xb, FLOOR, y, zi + t, zf - t, M.white);
    box(xa, hole[0], FLOOR, y, zf - t, zf, M.white); box(hole[1], xb, FLOOR, y, zf - t, zf, M.white);
  }
  function bulb(x) {
    const y = top - .12; add(new THREE.SphereGeometry(.045, 20, 14), M.bulb, x, y, 0).castShadow = false; add(cyl(.02, .06), M.trim, x, y + .06, 0); add(cyl(.004, .3, 6), M.black, x, y + .23, 0);
    const l = new THREE.PointLight(0xffe9c8, 0, 3.5, 2); l.position.set(x, y - .08, 0); g.add(l); lamps.push(l);
  }
  [cb, cd, cl].forEach(bulb);

  // Baño: solo inodoro
  lining(b0, b1, 1.6, M.bathB, doorHoles[0]);
  {
    const p = new THREE.Group(); p.position.set(cb, FLOOR, zi + .012); p.rotation.y = Math.PI / 2; g.add(p);
    box(-.19, -.01, .38, .76, -.19, .19, M.ceramic, p); box(-.2, 0, .76, .79, -.2, .2, M.ceramic, p); box(-.3, -.1, 0, .38, -.1, .1, M.ceramic, p);
    const b = add(lathe([[.001, 0], [.12, 0], [.11, .15], [.17, .3], [.2, .39], [.17, .4], [.13, .33], [.001, .24]], 48), M.ceramic, -.42, 0, 0, p); b.scale.x = 1.25;
    const roll = add(cyl(.05, .1, 24), M.trim, b1 - .075, FLOOR + .7, zi + .62); roll.rotation.x = Math.PI / 2; box(b1 - .08, b1 - .012, FLOOR + .695, FLOOR + .705, zi + .555, zi + .565, M.chrome);
  }

  // Ducha: regadera y llave en la pared del fondo, mirando a la puerta; desagüe y repisa para los champús
  lining(d0, d1, 1.95, M.bathA, doorHoles[1]);
  {
    const x = d0 + s.ducha * .36, w = zi + .012, y = FLOOR + 1.92, flat = (r, h, z, yy) => { const m = add(cyl(r, h, 32), M.chrome, x, yy, z); m.rotation.x = Math.PI / 2; return m; };
    flat(.035, .012, w + .006, y); flat(.011, .3, w + .15, y); add(cyl(.011, .06), M.chrome, x, y - .025, w + .3);
    add(new THREE.CylinderGeometry(.03, .1, .035, 40), M.chrome, x, y - .07, w + .3); add(cyl(.1, .012, 40), M.chrome, x, y - .092, w + .3);
    flat(.055, .012, w + .006, FLOOR + 1.1); flat(.026, .05, w + .035, FLOOR + 1.1); box(x - .045, x + .045, FLOOR + 1.093, FLOOR + 1.107, w + .045, w + .06, M.chrome);
    const f = w + .3; box(x - .06, x + .06, FLOOR, FLOOR + .004, f - .06, f + .06, M.chrome); for (let k = 0; k < 5; k++) box(x - .045, x + .045, FLOOR + .004, FLOOR + .0055, f - .044 + k * .02, f - .036 + k * .02, M.black);
    const sy = FLOOR + 1.15, e = d1 - .012; box(e - .36, e, sy - .05, sy, w, w + .13, M.shelf); box(e - .36, e, sy, sy + .025, w + .118, w + .13, M.shelf);
    box(doorHoles[1][0], doorHoles[1][1], FLOOR, FLOOR + .07, zf - .06, zf + .02, M.shelf);
  }

  // Lavandería de granito de lado a lado: poza y batán
  laundry();
  function laundry() {
    const W = .5, Z = s.lav - .015, y = FLOOR + .88, p = new THREE.Group();
    p.position.set(xR - .015, 0, zi + .015); p.rotation.y = -Math.PI / 2; g.add(p); // u sale de la pared; v va hacia la izquierda
    const B = (a, b, c, d, e, f, m = M.granite) => box(a, b, c, d, e, f, m, p);
    box(l0, xR - .015, FLOOR, y, zi, zi + .015, M.tile); box(l0, xR - .015, y, FLOOR + 1.5, zi, zi + .015, M.bathA);
    box(l0, l0 + .015, FLOOR, FLOOR + 1.5, zi + .015, z1, M.tile); box(xR - .015, xR, FLOOR, FLOOR + 1.5, zi, z1, M.tile, tRight);
    const a0 = .1, span = Z - .1 - a0, a1 = a0 + span * .43, c0 = a1 + .05, c1 = Z - .1;
    const rib = (t, step) => .007 * Math.cos(t / step * 6.28318), inside = (u, v, a, b, c, e) => Math.min(u - a, b - u, v - c, e - v);
    const height = (u, v) => {
      const edge = Math.min(u, W - u, v, Z - v); if (edge < .03) return -.02 * Math.max(0, (edge - .019) / .011);
      let h = -.02;
      const A = inside(u, v, .07, .45, a0, a1), C = inside(u, v, .07, .36, c0, c1);
      if (A > 0) { h -= Math.min(.25, A * 6); if (u > .23) h = Math.max(h, -.03 - .24 * (.45 - u) / .22 + rib(u, .028)); }
      else if (C > 0) h -= Math.min(.27, C * 6);
      else if (u > .375 && v > c0 - .01) h += rib(u, .032);
      return h;
    };
    const nu = 110, nv = 260, pos = [], uv = [], col = [], idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = W * i / nu, v = Z * j / nv, h = height(u, v), deep = Math.max(0, -h - .045); pos.push(u, h, v); uv.push(u - deep, v - deep);
      const near = (height(u - .012, v) + height(u + .012, v) + height(u, v - .012) + height(u, v + .012)) / 4, c = Math.max(.45, Math.min(1, 1 - Math.max(0, near - h) * 45) - deep * .9); col.push(c, c, c);
      if (i < nu && j < nv) { const k = j * (nu + 1) + i, n = k + nu + 1; idx.push(k, n, k + 1, k + 1, n, n + 1); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    add(geo, M.graniteTop, 0, y, 0, p);
    B(W - .02, W, y - .07, y - .001, 0, Z); B(0, W - .02, y - .07, y - .001, 0, .02); B(0, W - .02, y - .07, y - .001, Z - .02, Z);
    // Cuerpo de cada poza por fuera
    const body = (a, b, c, e, dep) => { B(a, b, y - dep - .02, y - dep, c, e); B(a, a + .015, y - dep, y - .05, c, e); B(b - .015, b, y - dep, y - .05, c, e); B(a + .015, b - .015, y - dep, y - .05, c, c + .015); B(a + .015, b - .015, y - dep, y - .05, e - .015, e); };
    body(.05, .47, a0 - .02, a1 + .02, .29); body(.05, .385, c0 - .018, c1 + .016, .31);
    for (const [v, dep, u, rim] of [[(a0 + a1) / 2, .29, .15, .266], [(c0 + c1) / 2, .31, .21, .286]]) {
      add(cyl(.022, .006, 24), M.chrome, u, y - rim, v, p); const low = y - dep - .02; add(cyl(.02, low - FLOOR), M.gutter, u, (low + FLOOR) / 2, v, p);
      // Caño de pared
      const r = add(cyl(.024, .008, 24), M.chrome, .004, y + .22, v, p); r.rotation.z = Math.PI / 2; const arm = add(cyl(.011, .15), M.chrome, .075, y + .22, v, p); arm.rotation.z = Math.PI / 2;
      add(cyl(.011, .05), M.chrome, .145, y + .2, v, p); add(cyl(.007, .035), M.chrome, .05, y + .245, v, p); B(.045, .055, y + .26, y + .27, v - .03, v + .03, M.chrome);
    }
    // Muretes de cemento
    for (const [a, b] of [[0, .08], [Z - .08, Z]]) B(0, W - .05, FLOOR, y - .07, a, b, M.cement);
  }

  // Techo recto de calamina oscura sobre palos: 2 m de atrás hacia adelante, cae al frente
  const a = 14 * Math.PI / 180, k = Math.tan(a), back = .1, front = 2 - back - (z1 - z0), under = z => top + .1 + (z1 - z) * k, rise = (z1 - zi) * k;
  const ax = x0 - .25, bx = xR - .01, half = (bx - ax) / 2, mx = (ax + bx) / 2, L = 2 / Math.cos(a);
  const shape = new THREE.Shape([[zi, top], [zi, under(zi) + .1], [z1, top + .2], [z1, top]].map(p => new THREE.Vector2(...p)));
  for (const x of [b0, d0, l0]) { const m = add(new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: false }), M.wall, x, 0, 0, roof); m.rotation.y = -Math.PI / 2; }
  box(x0, xR, top, top + rise, z0, zi, M.wall, roof);
  box(ax + .02, bx, top, top + .1, z1 - .11, z1 - .01, M.timber, roof, true);
  box(ax + .02, bx, top + rise, top + rise + .1, z0 + .01, z0 + .11, M.timber, roof, true);
  box(xR - .115, xR - .02, FLOOR + .06, top, z1 - .108, z1 - .012, M.timber); box(xR - .13, xR - .016, FLOOR, FLOOR + .06, z1 - .125, z1 - .001, M.cement);
  const nR = Math.round(2 * half / .6), rows = Math.ceil(L / .35), pitch = (L + .02) / rows;
  const place = parent => { const p = new THREE.Group(); p.position.set(mx, under(z0 - back), z0 - back); p.rotation.x = a; parent.add(p); return p; };
  const beams = place(roof), skin = place(cover);
  for (let i = 0; i <= nR; i++) { const x = -half + .03 + i * (2 * half - .06) / nR; box(x - .028, x + .028, 0, .11, 0, L - .02, M.timber, beams); }
  for (let i = 0; i <= rows; i++) { const z = Math.min(L - .05, i * pitch + .04); box(-half, half, .11, .15, z - .025, z + .025, M.timber, beams, true); }
  add(tileSheet(-half - .03, half, rows, pitch), M.sheet, 0, .155, 0, skin);
  box(-half - .035, half, .09, .235, -.03, -.012, M.sheet, skin); box(-half - .035, half, .222, .235, -.012, .16, M.sheet, skin);
  // Canaleta y bajante por la pared izquierda
  const gz = z1 + front + .06, gy = under(z1 + front) + .1, r = .06, px = x0 - .055, pz = z1 - .1;
  add(new THREE.CylinderGeometry(r, r, 2 * half + .03, 20, 1, true, 0, Math.PI), M.gutter, mx - .015, gy, gz, cover).rotation.set(0, 0, -Math.PI / 2);
  for (const x of [ax - .03, bx]) add(new THREE.CircleGeometry(r, 20, Math.PI, Math.PI), M.gutter, x, gy, gz, cover).rotation.y = Math.PI / 2;
  const pipe = (p, q) => {
    const A = new THREE.Vector3(...p), B = new THREE.Vector3(...q), m = add(cyl(.03, A.distanceTo(B), 14), M.gutter, 0, 0, 0, cover);
    m.position.copy(A).lerp(B, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); add(new THREE.SphereGeometry(.032, 12, 8), M.gutter, ...q, cover);
  };
  pipe([px, gy - r + .01, gz], [px, gy - .12, gz]); pipe([px, gy - .12, gz], [px, gy - .36, pz]); pipe([px, gy - .36, pz], [px, .16, pz]); pipe([px, .16, pz], [px - .16, .06, pz]);

  // Muros del terreno: al costado de la lavandería y atrás, con el espacio libre del plano
  box(xR, xR + .15, 0, MURO, z0 - GAP, 4.2, M.blocks, tRight); box(x0 - 2.2, xR + .15, 0, MURO, z0 - GAP - .15, z0 - GAP, M.blocks, tBack);
  return { group: g, roof, cover, lamps, leaves, tBack, tRight, x0, xR, z0, z1, b0, b1, d0, d1, l0, cb, cd, cl, top };

  function tileSheet(xa, xb, rows, pitch) {
    const w = xb - xa, pos = [], idx = [], n = Math.max(4, Math.round(w / .2 * 14)), wave = x => .042 * Math.pow(.5 + .5 * Math.cos(x / .2 * 6.28318), .75);
    const strip = (za, ya, zb, yb) => {
      const q = pos.length / 3;
      for (let i = 0; i <= n; i++) { const x = xa + w * i / n, h = wave(x); pos.push(x, h + ya, za, x, h + yb, zb); }
      for (let i = 0; i < n; i++) { const k = q + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    };
    for (let r = 0; r < rows; r++) { strip(r * pitch, 0, (r + 1) * pitch, .028); strip((r + 1) * pitch, .028, (r + 1) * pitch + .002, 0); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return geo;
  }
}

{
const $ = id => document.getElementById(id), stage = $('stage');
const BASE = { pared: '#e6cda0', puerta: '#8a3f1f', piso: '#8f9296', muro: 'color', chapa: '#3d4147', bano: 1.2, ducha: 1.2, lav: 1.25, fondo: 1.3, alto: 2.35, abiertas: false, noche: false };
// Cada opción: [valor, nombre, grupo]. Los tonos Monopol son los de su página de baños y cocina.
const cer = ids => ids.split(' ').map(id => [id, CERAMICAS[id][1], CERAMICAS[id][0]]);
const COLORS = [
  ['chapa', 'Techo', [['#3d4147', 'Gris oscuro'], ['#b4532f', 'Terracota'], ['#8f2f2a', 'Rojo'], ['#2f6b45', 'Verde']]],
  ['pared', 'Pintura de paredes', [['#e6cda0', 'Crema'], ['#f3f1ec', 'Blanco'], ['#c97b5a', 'Terracota'], ['#a9b8a0', 'Verde suave'], ['#9fa6ad', 'Gris'],
    ...[['#ffffff', 'Blanco'], ['#dcd8bb', 'Blanco Hueso'], ['#f3efd2', 'Marfil'], ['#e8dac0', 'Pastel Crema'], ['#eed5b8', 'Arena'], ['#ffe18f', 'Crema Claro'], ['#f9c7a8', 'Durazno Suave'], ['#d1b28a', 'Otoño'], ['#86878b', 'Gris Claro'], ['#2ca8b5', 'Celeste'], ['#48a067', 'Verde Turqui'], ['#3d4f40', 'Verde Jade']].map(c => [...c, 'Monopol'])]],
  ['muro', 'Cerámica de paredes', [['color', 'Color al fondo'], ...cer('adis alicante arezzo carson esparta forte mante sidra rigel mira vela atlasv')]],
  ['piso', 'Cerámica del piso', [['#8f9296', 'Gris'], ['#4d5157', 'Gris oscuro'], ['#d9cdb8', 'Arena'], ['#b5694a', 'Barro'], ['#eceae6', 'Blanco'], ...cer('esparta forte pedra mante atlas atlasv taurus')]],
  ['puerta', 'Puertas', [['#8a3f1f', 'Caoba'], ['#4a2c1c', 'Nogal'], ['#c98d52', 'Pino'], ['#f0eeea', 'Blanco'], ['#33373c', 'Grafito'], ['#6e2614', 'Roble', 'Monopol'], ['#c16824', 'Canela', 'Monopol'], ['#6b5a48', 'Café Oscuro', 'Monopol'], ['#56585d', 'Gris Oscuro', 'Monopol']]]];
const chosen = (k, o) => o.find(c => c[0] === s[k]) || o[0], full = c => (c[2] ? c[2] + ' ' : '') + c[1];
const SIZES = [['bano', 'Ancho del baño', 1, 2], ['ducha', 'Ancho de la ducha', .9, 2], ['lav', 'Ancho de la lavandería', 1.1, 2.2], ['fondo', 'Largo por dentro', 1.2, 1.5], ['alto', 'Alto', 2.3, 2.8]];
const TOGGLES = [['abiertas', 'Puertas abiertas'], ['noche', 'De noche']];
const KEY = 'casa3d-plano1';
let s = { ...BASE }, past = [];
try { Object.assign(s, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}

let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true }); }
catch (e) { $('hint').textContent = 'No se pudo cargar el 3D en este navegador. Prueba en Chrome.'; throw e; }
renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
stage.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, .05, 150), orbit = new THREE.OrbitControls(camera, renderer.domElement);
Object.assign(orbit, { enableDamping: true, dampingFactor: .09, minDistance: .6, maxDistance: 22, maxPolarAngle: 1.555 });
makeMaterials();
// Adentro no se refleja el cielo: así los colores de pintura y cerámica se ven sin tinte azul
for (const k of ['tile', 'white', 'shelf', 'bathA', 'bathB', 'wall', 'granite', 'graniteTop', 'ceramic', 'cement', 'trim']) M[k].envMapIntensity = .22;
makeGround(scene);

// Cielo, sol y ambiente
const sun = new THREE.DirectionalLight(0xffffff, 1); sun.position.set(-5.5, 8.5, 7.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 26 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; scene.add(sun);
const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1); scene.add(hemi);
function sky(stops, clouds) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 1024);
  stops.forEach(([p, v]) => gr.addColorStop(p, v)); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  if (clouds) for (let i = 0; i < 26; i++) { const x = rnd() * 2048, y = 250 + rnd() * 190; for (let k = 0; k < 22; k++) { const r = 12 + rnd() * 30, X = x + rnd() * 170 - 85, Y = y + rnd() * 26 - 13, q = g.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, 'rgba(255,255,255,.28)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(X - r, Y - r, 2 * r, 2 * r); } }
  else for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * .8})`; g.fillRect(rnd() * 2048, rnd() * 480, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.encoding = THREE.sRGBEncoding; return t;
}
const pm = new THREE.PMREMGenerator(renderer), SKY = {
  day: sky([[0, '#2f7fd0'], [.35, '#5aa3e4'], [.5, '#cfe6f5'], [.51, '#8d8a72'], [1, '#9a7058']], true),
  night: sky([[0, '#070b18'], [.35, '#101a33'], [.5, '#2b3a5c'], [.51, '#14161a'], [1, '#0e0d0d']], false) };
const ENV = { day: pm.fromEquirectangular(SKY.day).texture, night: pm.fromEquirectangular(SKY.night).texture };
// El fondo visible sigue con el color del horizonte; el reflejo conserva el suelo
SKY.day = sky([[0, '#2f7fd0'], [.35, '#5aa3e4'], [.5, '#cfe6f5'], [1, '#cfe6f5']], true); SKY.night = sky([[0, '#070b18'], [.35, '#101a33'], [.5, '#2b3a5c'], [1, '#2b3a5c']], false);
scene.fog = new THREE.Fog(0xcfe6f5, 20, 58);

let house, roofOff = false, dirty = true, view = 'principal', anim = null;
const touch = () => { dirty = true; };
function swing() { house.leaves.forEach((l, i) => { l.rotation.y = s.abiertas || view === ['bano', 'duchav'][i] ? -1.5 : 0; }); }
function build() {
  if (house) { scene.remove(house.group); house.group.traverse(o => o.geometry && o.geometry.dispose()); }
  seed = 99; house = buildHouse(s); scene.add(house.group);
  swing(); paint();
}
function paint() {
  M.wall.color.set(s.pared); M.door.color.set(s.puerta); M.frame.color.set(s.puerta).multiplyScalar(.62); setTile(M.tile, s.piso, s.piso); for (const m of [M.white, M.bathA, M.bathB]) setTile(m, s.muro); M.sheet.color.set(s.chapa);
  const n = s.noche;
  scene.background = n ? SKY.night : SKY.day; scene.environment = n ? ENV.night : ENV.day; scene.fog.color.set(n ? 0x3e4b6e : 0xc9d2d7);
  sun.color.set(n ? 0x9db7ff : 0xfff0d6); sun.intensity = n ? .32 : 2.5; hemi.intensity = n ? .3 : 1.05;
  hemi.color.set(n ? 0x6f86c0 : 0xfffdf8); hemi.groundColor.set(n ? 0x15151a : 0xd9cdc0);
  house.lamps.forEach(l => { l.intensity = n ? 1.6 : .25; });
  house.roof.visible = !roofOff; house.cover.visible = view !== 'palos'; renderer.toneMappingExposure = n ? 1.15 : .82; hideBlocking(); renderer.shadowMap.needsUpdate = true; touch();
}
// Los muros del terreno se esconden cuando tapan la vista
function hideBlocking() {
  const p = camera.position, b = p.z > house.z0 - GAP - .1, r = p.x < house.xR + .05;
  if (b !== house.tBack.visible || r !== house.tRight.visible) { house.tBack.visible = b; house.tRight.visible = r; renderer.shadowMap.needsUpdate = true; }
}

// Ángulos
const VIEWS = [
  ['principal', 'Principal', h => fit([-.14, .2, 1], 1, 1.35)], ['frente', 'Frente', h => fit([0, .1, 1], .95, 1.3)],
  ['plano', 'Como tu plano', h => fit([0, 1, .12], .92, .6)],
  ['lavanderia', 'Lavandería', h => [[h.l0 + .12, FLOOR + 1.85, h.z1 + 1.15], [h.cl + .05, FLOOR + .85, h.z0 + .4]], 60],
  ['bano', 'Baño', h => [[h.cb, FLOOR + 1.6, h.z1 + .08], [h.cb, FLOOR + .85, h.z0 + .3]], 78],
  ['duchav', 'Ducha', h => [[h.cd + .2, FLOOR + 1.55, h.z1 + .04], [h.d0 + .5, FLOOR + 1.22, h.z0 + .3]], 86],
  ['derecha', 'Derecha', h => fit([1, .25, .7], 1, 1.35)], ['atras', 'Atrás', h => fit([-.4, .3, -1], 1, 1.35)],
  ['techo', 'Desde arriba', h => fit([-.45, 1.05, .9], 1, 1.1)], ['palos', 'Palos del techo', h => fit([-.45, .7, 1], .95, 1.6)]];
function fit(d, k, ty) {
  const v = camera.fov * Math.PI / 360, hh = Math.atan(Math.tan(v) * camera.aspect), wide = Math.hypot(s.bano + s.ducha + s.lav + .8, s.fondo + .7) / 2 + .05, tall = (s.alto + 1.6) / 2;
  const dist = Math.max(wide / Math.tan(hh) + wide * .55, tall / Math.tan(v) + wide * .6) * k, dir = new THREE.Vector3(...d).normalize().multiplyScalar(dist);
  return [[dir.x, ty + dir.y, dir.z], [0, ty, 0]];
}
function go(id, jump) {
  view = id; roofOff = id === 'plano'; house.roof.visible = !roofOff; house.cover.visible = id !== 'palos'; renderer.shadowMap.needsUpdate = true;
  swing(); const spec = VIEWS.find(v => v[0] === id), f0 = camera.fov, f1 = spec[3] || 38; camera.fov = f1;
  const [p, t] = spec[2](house), P = new THREE.Vector3(...p), Q = new THREE.Vector3(...t);
  if (jump || matchMedia('(prefers-reduced-motion:reduce)').matches) { camera.position.copy(P); orbit.target.copy(Q); anim = null; camera.updateProjectionMatrix(); orbit.update(); }
  else { camera.fov = f0; anim = { f0, f1, t0: performance.now(), a: new THREE.Spherical().setFromVector3(camera.position.clone().sub(orbit.target)), b: new THREE.Spherical().setFromVector3(P.clone().sub(Q)), q0: orbit.target.clone(), Q }; }
  marks(); hideBlocking(); touch();
  const b = $('v-' + id), n = $('views'); n.scrollLeft = b.offsetLeft - (n.clientWidth - b.offsetWidth) / 2;
}
orbit.addEventListener('start', () => { anim = null; if (view && view !== 'palos' && view !== 'plano') { view = ''; marks(); } });
orbit.addEventListener('change', () => { hideBlocking(); touch(); });
function frame(now) {
  if (anim) {
    const k = Math.min(1, (now - anim.t0) / 900), e = k * k * (3 - 2 * k), { a, b } = anim; let dt = b.theta - a.theta; dt -= Math.round(dt / 6.28318) * 6.28318;
    orbit.target.lerpVectors(anim.q0, anim.Q, e);
    camera.position.setFromSpherical(new THREE.Spherical(a.radius + (b.radius - a.radius) * e, a.phi + (b.phi - a.phi) * e, a.theta + dt * e)).add(orbit.target);
    camera.fov = anim.f0 + (anim.f1 - anim.f0) * e; camera.updateProjectionMatrix();
    if (k === 1) anim = null; touch();
  }
  orbit.update();
  if (dirty) { dirty = false; renderer.render(scene, camera); }
}
function size() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); if (view) go(view, true); touch();
}

// Controles
$('views').innerHTML = VIEWS.map(([id, n]) => `<button type="button" id="v-${id}">${n}</button>`).join('');
const face = c => CERAMICAS[c] ? `url(${thumb(c)}) center/cover` : c === 'color' ? 'linear-gradient(90deg,#c0603a 50%,#2c7377 50%)' : c;
function thumb(id) { const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').drawImage(ceramicMap(id).image, 40, 30, 440, 440 * (id === 'mante' ? .45 : 1), 0, 0, 64, 64); return c.toDataURL('image/jpeg', .85); }
$('colors').innerHTML = COLORS.map(([k, n, o]) => {
  const groups = [...new Set(o.map(c => c[2] || ''))], sw = c => `<button type="button" data-k="${k}" data-c="${c[0]}" aria-label="${full(c)}" title="${full(c)}"><i style="background:${face(c[0])}"></i></button>`;
  return `<div class="pick"><p><b>${n}</b> <span id="n-${k}"></span></p>${groups.map(q => `${q ? `<small>${q}</small>` : ''}<div class="sw" role="group" aria-label="${n} ${q}">${o.filter(c => (c[2] || '') === q).map(sw).join('')}</div>`).join('')}</div>`;
}).join('');
$('sizes').innerHTML = SIZES.map(([k, n, a, b]) => `<label class="size" for="m-${k}"><span>${n}</span><input type="range" id="m-${k}" min="${a}" max="${b}" step=".05"><output id="o-${k}"></output></label>`).join('');
$('toggles').innerHTML = TOGGLES.map(([k, n]) => `<label><input type="checkbox" id="t-${k}">${n}</label>`).join('');
const metres = v => v.toFixed(2).replace('.', ',') + ' m';
function marks() {
  VIEWS.forEach(([id]) => $('v-' + id).setAttribute('aria-pressed', id === view));
  document.querySelectorAll('.sw button').forEach(b => b.setAttribute('aria-pressed', s[b.dataset.k] === b.dataset.c));
  COLORS.forEach(([k, , o]) => { $('n-' + k).textContent = full(chosen(k, o)); });
  SIZES.forEach(([k]) => { $('m-' + k).value = s[k]; $('o-' + k).textContent = metres(+s[k]); });
  TOGGLES.forEach(([k]) => { $('t-' + k).checked = s[k]; }); $('undo').disabled = !past.length;
}
function set(next, keep) {
  if (!keep) past.push({ ...s }); s = { ...s, ...next }; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  build(); marks();
}
$('views').onclick = e => { const b = e.target.closest('button'); if (b) go(b.id.slice(2)); };
$('colors').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; set({ [k]: b.dataset.c });
  // La cerámica casi no se ve desde afuera: lleva la vista adonde se nota
  if (k === 'muro' && !['bano', 'duchav', 'lavanderia', 'plano'].includes(view)) go('bano'); if (k === 'piso' && !['bano', 'duchav', 'lavanderia', 'plano'].includes(view)) go('plano'); };
let sliding = false;
$('sizes').oninput = e => { set({ [e.target.id.slice(2)]: +e.target.value }, sliding); sliding = true; };
$('sizes').onchange = () => { sliding = false; if (view) go(view); };
$('toggles').onchange = e => set({ [e.target.id.slice(2)]: e.target.checked });
$('undo').onclick = () => { const p = past.pop(); if (p) set(p, true); };
$('reset').onclick = () => { set({ ...BASE }); go('principal'); };
$('copy').onclick = async () => {
  const text = 'Mi casa en 3D: ' + [...COLORS.map(([k, n, o]) => `${n.toLowerCase()} ${full(chosen(k, o))}`), ...SIZES.map(([k, n]) => `${n.toLowerCase()} ${metres(+s[k])}`), ].join('; ') + '.';
  try { await navigator.clipboard.writeText(text); $('copy').textContent = 'Copiado'; setTimeout(() => { $('copy').textContent = 'Copiar mis cambios'; }, 1800); } catch (e) { $('note').textContent = text; }
};

build(); marks(); size(); const ro = new ResizeObserver(size); ro.observe(stage);
$('hint').textContent = matchMedia('(pointer:fine)').matches ? 'Arrastra para girar, usa la rueda para acercar' : 'Arrastra para girar, pellizca para acercar';
window.casa = { go: id => { go(id, true); frame(performance.now()); }, set, frame };
if (location.hash !== '#quieto') renderer.setAnimationLoop(frame);
}
