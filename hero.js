/* Cena 3D do topo: o pátio da fábrica com as peças de verdade (modelos de pecas.js):
   poste de luz, cerca com poste 11×14 no canto e poste curvado no fim, pilha de tubos de 60, tubo de 40, dreno,
   calhas com ferro, calha meia-cana, postes 16×14 deitados, poste de varal e poste 10×10 em pé.
   Cada peça tem uma etiqueta que abre o visor 3D. */
{
const cv = document.getElementById('hero3d'), tagsEl = document.getElementById('htags'), hint = document.getElementById('hint');
const heroTx = document.querySelector('.hero-tx');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

function fallback() {
  hint.remove();
  cv.insertAdjacentHTML('afterbegin', `<svg class="fallback" viewBox="0 0 600 420" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <ellipse cx="380" cy="392" rx="230" ry="22" fill="rgba(0,0,0,.25)"/>
    <path d="M412 392h18l-4-330h-10z" fill="#cbc5b9"/>
    ${[250, 290, 330].map(x => `<path d="M${x} 392h10v-110h-10z" fill="#d8d2c6"/>`).join('')}<path d="M240 320h110M240 345h110" stroke="#5b5852" stroke-width="2"/>
    ${[[470, 360], [530, 360], [500, 309]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="30" fill="#cbc5b9"/><circle cx="${x}" cy="${y}" r="24" fill="#4a463f"/>`).join('')}
  </svg>`);
}

function init() {
  const T = THREE, P = window.PECAS, F = P.F;
  const K = P.kit({ color: 0xa9a499, edges: false });
  const fam = id => F.find(f => f.id === id);
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  cv.prepend(renderer.domElement);

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(34, 1, .1, 300);
  scene.add(new T.HemisphereLight(0xb8ccf0, 0x5d5244, .65));
  const sun = new T.DirectionalLight(0xffc68a, 1.6);
  sun.position.set(16, 13, -9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -10, near: 1, far: 70 });
  sun.shadow.bias = -.0005;
  scene.add(sun);
  const front = new T.DirectionalLight(0xdfe8ff, .4);
  front.position.set(-10, 8, 16);
  scene.add(front);

  // pátio: placas de concreto com juntas, que somem nas bordas
  let seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const ac = document.createElement('canvas'); ac.width = ac.height = 512;
  const ax = ac.getContext('2d');
  ax.fillStyle = '#a49e92'; ax.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const r = rnd() * 2 + .4; ax.fillStyle = rnd() < .5 ? `rgba(50,46,40,${rnd() * .18})` : `rgba(255,250,240,${rnd() * .16})`; ax.fillRect(rnd() * 512, rnd() * 512, r, r); }
  ax.strokeStyle = 'rgba(60,56,50,.35)'; ax.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) { ax.beginPath(); ax.moveTo(i, 0); ax.lineTo(i, 512); ax.moveTo(0, i); ax.lineTo(512, i); ax.stroke(); }
  const gr = ax.createRadialGradient(256, 256, 60, 256, 256, 256);
  gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.5, 'rgba(0,0,0,.8)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  ax.globalCompositeOperation = 'destination-in'; ax.fillStyle = gr; ax.fillRect(0, 0, 512, 512);
  const yt = new T.CanvasTexture(ac); yt.encoding = T.sRGBEncoding; yt.anisotropy = 4;
  const yard = new T.Mesh(new T.CircleGeometry(12.5, 64), new T.MeshStandardMaterial({ map: yt, transparent: true, depthWrite: false, roughness: 1 }));
  yard.rotation.x = -Math.PI / 2; yard.receiveShadow = true;
  yard.position.set(1.2, 0, .8);
  scene.add(yard);

  const rig = new T.Group();
  scene.add(rig);
  const wood = new T.MeshStandardMaterial({ color: 0x7a5a3c, roughness: .9 });
  const wire = new T.MeshStandardMaterial({ color: 0x55585c, roughness: .5, metalness: .6 });
  const put = (g, x, y, z, ry = 0) => { g.position.set(x, y, z); g.rotation.y = ry; rig.add(g); return g; };
  const piece = v => K.make(v, {}).g;
  const up = new T.Vector3(0, 1, 0);
  const rod = (a, b, r, m) => { const d = b.clone().sub(a), o = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 6), m); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(up, d.normalize()); o.castShadow = true; rig.add(o); return o; };

  // poste de luz de 6 m
  put(piece(fam('luz').v[2]), 1.3, 0, -1.7, .4);

  // cerca: poste 11×14 no canto, postes de 2,20 m com arame e um poste curvado no fim
  const A = new T.Vector3(2.6, 0, -.3), B = new T.Vector3(6.5, 0, -2.5), n = 4, dir = B.clone().sub(A), ang = -Math.atan2(dir.z, dir.x);
  const fx = [];
  for (let i = 0; i < n; i++) { const p = A.clone().lerp(B, i / n); fx.push(p); put(piece(i ? fam('cerca').v[3] : fam('p11').v[0]), p.x, 0, p.z, ang); }
  put(piece(fam('curvado').v[1]), B.x, 0, B.z, ang + Math.PI / 2);
  fx.push(B);
  [.45, .85, 1.25, 1.65].forEach(h => { for (let i = 0; i < fx.length - 1; i++) rod(fx[i].clone().setY(h), fx[i + 1].clone().setY(h), .007, wire); });

  // pilha de tubos de 60 e um tubo de 40 em pé
  const t60 = fam('tubos').v[3], ro = t60.di / 2 + t60.e, sep = ro + .02, hh = Math.sqrt(4 * ro * ro - sep * sep) + .005;
  const stack = new T.Group();
  [[-sep, 0], [sep, 0], [0, hh]].forEach(([x, y]) => { const g = piece(t60); g.position.set(x, y, 0); stack.add(g); });
  put(stack, -3.3, 0, 2.2, .55);
  const t40 = fam('tubos').v[2], g40 = piece(t40), w40 = new T.Group();
  g40.rotation.x = -Math.PI / 2; g40.position.set(0, t40.L / 2, t40.di / 2 + t40.e); w40.add(g40);
  put(w40, -1.4, 0, 3.4);
  put(piece(fam('dreno').v[2]), 0, 0, 1.9, 1.1);

  // calhas com ferro em fila
  const cal = fam('calhas').v[0];
  for (let i = 0; i < 4; i++) put(piece(cal), 2.5, 0, 2.2 + i * (cal.L + .015), 0);
  put(piece(fam('calhas').v[1]), 3.25, 0, 2.95, 0);

  // postes 16×14 deitados sobre calços de madeira
  const p16 = fam('p16').v[0], lie = new T.Group();
  for (let i = 0; i < 3; i++) { const g = K.make(p16, { lie: true }).g; g.position.set((i - 1) * (p16.a + .05), .16, 0); lie.add(g); }
  [-.5, -2.9].forEach(z => { const b = new T.Mesh(new T.BoxGeometry(.75, .16, .14), wood); b.position.set(0, .08, z); b.castShadow = b.receiveShadow = true; lie.add(b); });
  put(lie, 3.7, 0, 1.1, -1);

  // poste de varal
  put(piece(fam('varal').v[0]), -1.6, 0, -2.4, .3);

  // poste 10×10 em pé, de mourão
  put(piece(fam('p10').v[0]), -3.6, 0, -.5, .2);

  // calha meia-cana de 40 no chão, na frente do tubo em pé
  put(piece(fam('meiacana').v[2]), -2.4, 0, 5.1, 1.8);

  rig.position.set(-.6, 0, -.6);

  // etiquetas presas às peças: tocar abre a peça no visor 3D (nome e medidas vêm de pecas.js)
  const faixa = id => { const a = fam(id).aj; return P.n1(a[0]) + ' a ' + P.n1(a[1]) + ' m'; };
  const TAGS = [
    { at: new T.Vector3(1.3, 4.6, -1.7), code: faixa('luz'), id: 'luz' },
    { at: fx[2].clone().setY(2.45), code: faixa('cerca'), id: 'cerca' },
    { at: A.clone().setY(2.75), code: faixa('p11'), id: 'p11' },
    { at: new T.Vector3(B.x, 2.9, B.z), code: '45°', id: 'curvado' },
    { at: new T.Vector3(-1.6, 2.75, -2.4), code: faixa('varal'), id: 'varal' },
    { at: new T.Vector3(-3.3, 1.55, 2.2), code: 'Ø 20 a 60', id: 'tubos' },
    { at: new T.Vector3(0, .75, 1.9), code: 'Ø 20 a 60', id: 'dreno' },
    { at: new T.Vector3(2.6, .45, 3.1), code: '0,50 m', id: 'calhas' },
    { at: new T.Vector3(5.2, .5, .15), code: faixa('p16'), id: 'p16' },
    { at: new T.Vector3(-3.6, 2.75, -.5), code: faixa('p10'), id: 'p10' },
    { at: new T.Vector3(-2.4, .45, 5.1), code: 'Ø 20 a 60', id: 'meiacana' }
  ].map(t => ({ ...t, name: fam(t.id).nome }));
  tagsEl.innerHTML = TAGS.map((t, i) => `<button type="button" class="tag" data-i="${i}" aria-label="${t.name}: ver em 3D com as medidas"><b>${t.code}</b><span>${t.name}</span></button>`).join('');
  const tagBtns = [...tagsEl.children];
  tagsEl.addEventListener('click', e => { const b = e.target.closest('.tag'); if (b && window.Q && Q.open) Q.open(TAGS[+b.dataset.i].id); });
  const v = new T.Vector3();
  let cr = null; // área dos botões ▲ ▼, que as etiquetas não podem cobrir
  const offCtl = (px, py, tw, th) => cr && px + tw > cr.x && py < cr.y + cr.h && py + th > cr.y ? Math.max(8, cr.x - tw - 4) : px;
  function placeTags(w, h) {
    const placed = [];
    TAGS.forEach((t, i) => {
      v.copy(t.at).applyMatrix4(rig.matrixWorld).project(cam);
      const sx = (v.x + 1) / 2 * w, sy = (1 - v.y) / 2 * h, el = tagBtns[i];
      const tw = el.offsetWidth, th = el.offsetHeight;
      let px = Math.max(8, Math.min(sx + 10, w - tw - 8)), py = sy - th - 8;
      px = offCtl(px, py, tw, th);
      for (const p of placed) if (px < p.x + p.w && px + tw > p.x && py < p.y + p.h + 4 && py + th + 4 > p.y) py = p.y + p.h + 6;
      px = offCtl(px, py, tw, th);
      const off = v.z > 1 || sx < 8 || sx > w - 30 || py < 6 || py > h - th - 6;
      el.classList.toggle('off', off);
      if (!off) placed.push({ x: px, y: py, w: tw, h: th });
      el.style.transform = `translate(${Math.round(px)}px,${Math.round(py)}px)`;
    });
  }

  // câmera: enquadra as peças no espaço livre ao lado do título
  const tf = Math.tan(34 / 2 * Math.PI / 180), look = new T.Vector3(2, 2.9, .6);
  let W = 1, H = 1, dist = 20, ptr = { x: 0, y: 0 }, scrollK = 0, snap = true;
  function size() {
    W = cv.clientWidth; H = cv.clientHeight;
    if (!W || !H) return;
    renderer.setSize(W, H, false);
    const aspect = W / H, stacked = getComputedStyle(cv).position !== 'absolute';
    const tr = stacked ? 0 : heroTx.getBoundingClientRect().right - cv.getBoundingClientRect().left;
    const fw = Math.max(W - tr, W * .4), shift = stacked ? 0 : (tr + fw / 2 - W / 2);
    look.x = stacked ? 1.1 : 2;
    // no celular o pátio começa mais de frente, para todas as peças (e etiquetas) caberem na largura
    yaw0 = stacked ? .25 : -.3; amp = stacked ? .3 : .5;
    if (!moved) yaw = yaw0;
    dist = Math.max((stacked ? 7.4 : 7.9) / (2 * tf), (stacked ? 11 : 10.5) * W / (fw * 2 * tf * aspect));
    cam.aspect = aspect;
    if (shift) cam.setViewOffset(W, H, -shift, 0, W, H); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
    const a = ctl.getBoundingClientRect(), b = cv.getBoundingClientRect();
    cr = { x: a.left - b.left - 6, y: a.top - b.top - 6, w: a.width + 12, h: a.height + 12 };
    snap = true;
    kick();
  }

  // arrastar para os lados gira o pátio (com inércia); para cima e para baixo, sobe e desce a vista.
  // Os botões ▲ ▼ fazem o mesmo, inclusive no celular, onde arrastar para cima e para baixo rola a página.
  let yaw = -.3, yaw0 = -.3, amp = .5, moved = false, vel = 0, drag = false, lastX = 0, lastY = 0, idle = 0, last = 0, raf = 0, visible = true;
  const EL0 = -.05, EL1 = 1.1;
  let el = .2;
  const chev = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  cv.insertAdjacentHTML('beforeend', `<div class="hctl" role="group" aria-label="Altura da vista"><button type="button" data-el="1" aria-label="Subir a vista" title="Subir a vista">${chev('M6 15l6-6 6 6')}</button><button type="button" data-el="-1" aria-label="Descer a vista" title="Descer a vista">${chev('M6 9l6 6 6-6')}</button></div>`);
  const ctl = cv.querySelector('.hctl'), [bUp, bDn] = ctl.querySelectorAll('button');
  function setEl(v) {
    el = Math.max(EL0, Math.min(EL1, v));
    bUp.setAttribute('aria-disabled', String(el >= EL1 - 1e-3));
    bDn.setAttribute('aria-disabled', String(el <= EL0 + 1e-3));
    kick();
  }
  ctl.addEventListener('click', e => { const b = e.target.closest('[data-el]'); if (!b) return; hint.classList.add('off'); setEl(el + +b.dataset.el * .18); });
  setEl(el);
  cv.addEventListener('pointerdown', e => {
    if (e.target.closest('.tag, .hctl')) return;
    drag = true; moved = true; lastX = e.clientX; lastY = e.clientY; vel = 0; cv.classList.add('drag'); hint.classList.add('off');
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    kick();
  });
  cv.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect();
    ptr = { x: (e.clientX - r.left) / r.width - .5, y: (e.clientY - r.top) / r.height - .5 };
    if (!drag) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY;
    yaw += dx * .008; vel = dx * .008; idle = 0;
    setEl(el + dy * .005);
  });
  const end = () => { drag = false; cv.classList.remove('drag'); idle = 0; };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { moved = true; yaw += e.key === 'ArrowLeft' ? -.15 : .15; kick(); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); setEl(el + (e.key === 'ArrowUp' ? .12 : -.12)); }
  });
  cv.tabIndex = 0;

  function frame(now) {
    raf = 0;
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    const still = calm.matches;
    if (!drag) {
      yaw += vel; vel *= .93; idle += dt;
      if (!still && idle > 2.5) yaw += (yaw0 + Math.sin(now / 1000 * .16) * amp - yaw) * .012;
    }
    rig.rotation.y = yaw;
    const px = still ? 0 : ptr.x, py = still ? 0 : ptr.y;
    const tx = Math.sin(.18) * dist * Math.cos(el) + px * 1.2, ty = look.y + dist * Math.sin(el) + scrollK * 3 - py * .8, tz = Math.cos(.18) * dist * Math.cos(el);
    const k = still || snap ? 1 : .06;
    snap = false;
    cam.position.x += (tx - cam.position.x) * k;
    cam.position.y += (ty - cam.position.y) * k;
    cam.position.z += (tz - cam.position.z) * k;
    cam.lookAt(look);
    renderer.render(scene, cam);
    placeTags(W, H);
    const moving = drag || Math.abs(vel) > 1e-4 || !still;
    if (visible && moving && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }).observe(cv);
  new ResizeObserver(size).observe(cv);
  addEventListener('scroll', () => { scrollK = Math.min(1, scrollY / Math.max(1, cv.clientHeight)); if (calm.matches) kick(); }, { passive: true });
  document.addEventListener('visibilitychange', kick);
  calm.addEventListener && calm.addEventListener('change', kick);
  size();
}

try {
  if (!window.THREE || !window.PECAS) throw new Error('3D indisponível');
  init();
} catch (err) {
  fallback();
}
}
