/* Concretos Royer: lista de orçamento, envio pelo WhatsApp, menu e etapas.
   Para trocar o WhatsApp, mude só a linha "whats" em CONFIG. Os produtos e as medidas ficam em pecas.js. */
{
const CONFIG = {
  marca: 'Concretos Royer',
  whats: '51997523725',  // WhatsApp com DDD, só números. Para trocar o número, mude esta linha e o contato em privacidade.html.
  email: '',             // opcional: preencha (ex.: 'contato@suaempresa.com.br') para mostrar o e-mail no site
  contador: '',          // código da conta no GoatCounter (o "nome" em nome.goatcounter.com); vazio = contador desligado.
                         // Ao ligar, conferir a seção "O que o site guarda" em privacidade.html.
  local: [-29.368368, -51.371613],   // latitude e longitude do galpão da fábrica (mapa e Google)
  entrada: [-29.367925, -51.372094]  // ponto de chegada do botão "Como chegar": fim do acesso pela Rua 1º de Junho.
                                     // O Google não conhece o caminho até o galpão; com o galpão como destino, ele manda pelo terreno vizinho.
};
window.CONFIG = CONFIG;
const DIG = CONFIG.whats.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
const WA = '55' + DIG;
const TEL = DIG.length === 11 ? `(${DIG.slice(0, 2)}) ${DIG.slice(2, 7)}-${DIG.slice(7)}` : DIG.length === 10 ? `(${DIG.slice(0, 2)}) ${DIG.slice(2, 6)}-${DIG.slice(6)}` : DIG;

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clampQ = n => Math.max(1, Math.min(999, Math.round(n) || 1));
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- utilidades ---------- */
const go = id => document.getElementById(id).scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });
const T = $('#toast');
let tt = 0;
const hideToast = () => T.classList.remove('on');
function toast(msg, label, fn) {
  $('#tmsg').textContent = msg;
  const b = $('#tbtn');
  b.textContent = label;
  b.onclick = () => { hideToast(); fn && fn(); };
  T.classList.add('on');
  clearTimeout(tt);
  tt = setTimeout(hideToast, 5000);
}
const fill = r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%');

/* ---------- lista de orçamento ---------- */
const KEY = 'royer-lista', KEYD = 'royer-cliente';
const kgf = k => '≈ ' + Math.round(k).toLocaleString('pt-BR') + ' kg';
let cart = [];
try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { cart = []; }
if (!Array.isArray(cart)) cart = [];
cart = cart.filter(x => x && typeof x.name === 'string' && typeof x.v === 'string').map(x => ({ name: x.name, v: x.v, q: clampQ(+x.q), kg: +x.kg > 0 ? +x.kg : 0 }));
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };
const TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>';
function renderCart(focusSel) {
  const n = cart.reduce((s, x) => s + x.q, 0);
  ['#count', '#count2'].forEach(s => { $(s).textContent = n; });
  const kg = cart.reduce((s, x) => s + x.kg * x.q, 0);
  $('#tot').hidden = !kg;
  $('#tot').innerHTML = `<span>Peso aproximado da lista</span><span class="nowrap">${kgf(kg)}</span>`;
  $('#items').innerHTML = cart.map((x, i) => `<li class="item" data-i="${i}"><div><b>${esc(x.name)}</b><span>${esc(x.v)}${x.kg ? ' · ' + kgf(x.kg * x.q) : ''}</span></div>
    <div class="qty"><button type="button" data-d="-1" aria-label="Menos uma unidade">−</button><input type="number" min="1" max="999" value="${x.q}" inputmode="numeric" aria-label="Quantidade: ${esc(x.name)}"><button type="button" data-d="1" aria-label="Mais uma unidade">+</button></div>
    <button class="x" type="button" aria-label="Remover ${esc(x.name)}">${TRASH}</button></li>`).join('');
  $('#empty').hidden = cart.length > 0;
  $('#clear').hidden = !cart.length;
  if (focusSel) { const f = $(focusSel); if (f) f.focus(); }
  updateMsg();
}
function bump() { const c = $('#count'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
function add(it) {
  it = { name: it.name, v: it.v, q: clampQ(it.q), kg: +it.kg > 0 ? +it.kg : 0 };
  const f = cart.find(x => x.name === it.name && x.v === it.v);
  if (f) f.q = clampQ(f.q + it.q); else cart.push(it);
  save(); renderCart(); bump();
  toast(`${it.q} × ${it.name} na lista`, 'Ver lista', () => go('orcamento'));
}
function removeAt(i) {
  const [it] = cart.splice(i, 1);
  save(); renderCart();
  toast(`${it.name} saiu da lista`, 'Desfazer', () => { cart.splice(i, 0, it); save(); renderCart(); });
}
$('#items').addEventListener('click', e => {
  const li = e.target.closest('.item'); if (!li) return;
  const i = +li.dataset.i, d = e.target.closest('[data-d]');
  if (d) { cart[i].q = clampQ(cart[i].q + +d.dataset.d); save(); renderCart(`.item[data-i="${i}"] [data-d="${d.dataset.d}"]`); return; }
  if (e.target.closest('.x')) removeAt(i);
});
$('#items').addEventListener('change', e => {
  const li = e.target.closest('.item'); if (!li) return;
  cart[+li.dataset.i].q = clampQ(+e.target.value); save(); renderCart();
});
$('#clear').addEventListener('click', () => {
  const old = cart; cart = []; save(); renderCart();
  toast('Lista limpa', 'Desfazer', () => { cart = old; save(); renderCart(); });
});

/* ---------- dados do cliente e mensagem ---------- */
const F = ['nome', 'tel', 'cid', 'ent', 'obs'];
const val = id => $('#' + id).value.trim();
try { const d = JSON.parse(localStorage.getItem(KEYD)) || {}; F.forEach(k => { if (typeof d[k] === 'string') $('#' + k).value = d[k]; }); } catch (e) {}
function msg() {
  const L = ['Olá! Quero um orçamento.', ''];
  if (cart.length) {
    L.push('*Itens*'); cart.forEach(x => L.push(`• ${x.q} × ${x.name} (${x.v})`));
    const kg = cart.reduce((s, x) => s + x.kg * x.q, 0);
    if (kg) L.push(`Peso aproximado: ${kgf(kg)}`);
    L.push('');
  }
  if (val('nome')) L.push(`Nome: ${val('nome')}`);
  if (val('tel')) L.push(`Outro telefone: ${val('tel')}`);
  if (val('cid')) L.push(`Cidade: ${val('cid')}`);
  L.push(`Retirada ou entrega: ${val('ent')}`);
  if (val('obs')) L.push(`Obs.: ${val('obs')}`);
  return L.join('\n');
}
function updateMsg() { $('#wa').href = `https://wa.me/${WA}?text=${encodeURIComponent(msg())}`; }
const RULES = [['nome', v => v.length >= 2, 'Escreva seu nome.'], ['tel', v => !v || v.replace(/\D/g, '').length >= 10, 'Informe o número com DDD ou deixe em branco.'], ['cid', v => v.length >= 2, 'Diga a sua cidade.']];
function mark(id, ok, m) {
  const inp = $('#' + id), f = inp.closest('.f');
  f.classList.toggle('bad', !ok); $('.msg', f).textContent = ok ? '' : m; inp.setAttribute('aria-invalid', String(!ok));
}
function check() {
  let first = null;
  RULES.forEach(([id, t, m]) => { const ok = t(val(id)); mark(id, ok, m); if (!ok && !first) first = $('#' + id); });
  if (first) { first.focus(); return false; }
  if (!cart.length && !val('obs')) { toast('Adicione um item ou escreva o que precisa', 'Ver produtos', () => go('produtos')); return false; }
  return true;
}
$('#tel').addEventListener('input', e => {
  const d = e.target.value.replace(/\D/g, '').slice(0, 11);
  e.target.value = d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
});
$('#form').addEventListener('input', e => {
  const r = RULES.find(([id]) => id === e.target.id);
  if (r && e.target.closest('.f').classList.contains('bad') && r[1](val(r[0]))) mark(r[0], true, '');
  try { localStorage.setItem(KEYD, JSON.stringify(Object.fromEntries(F.map(k => [k, $('#' + k).value])))); } catch (er) {}
  updateMsg();
});
$('#form').addEventListener('submit', e => { e.preventDefault(); if (check()) $('#wa').click(); });
$('#wa').addEventListener('click', e => {
  if (!check()) { e.preventDefault(); return; }
  updateMsg();
  evento('whatsapp-pedido', 'Enviou o pedido pelo WhatsApp');
  toast('Abrindo o WhatsApp com o seu pedido', 'Ok');
});
$('#copy').addEventListener('click', async () => {
  const t = msg();
  evento('copiar-pedido', 'Copiou o pedido');
  try { await navigator.clipboard.writeText(t); $('#copied').hidden = true; toast('Pedido copiado: cole no WhatsApp ou no e-mail', 'Ok'); }
  catch (er) { $('#ctext').value = t; $('#copied').hidden = false; $('#ctext').select(); }
});

/* ---------- contador de visitas (GoatCounter, sem cookies) ----------
   Liga quando CONFIG.contador tem o código da conta. Só conta no site publicado: não conta no artifact
   (que abre dentro de outra página), no próprio computador (localhost) nem em arquivo aberto direto.
   Além das visitas, conta os toques nos botões de WhatsApp, em "Copiar pedido" e em "Como chegar". */
const conta = !!CONFIG.contador && window.top === window && location.protocol === 'https:' && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
if (conta) {
  const s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${CONFIG.contador}.goatcounter.com/count`;
  document.head.appendChild(s);
}
function evento(path, title) { if (conta && window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path, title, event: true }); }
[['#fab', 'whatsapp-botao', 'Abriu o WhatsApp pelo botão flutuante'], ['#fwa', 'whatsapp-rodape', 'Abriu o WhatsApp pelo rodapé'], ['#vask', 'whatsapp-peca', 'Perguntou sobre uma peça no WhatsApp']]
  .forEach(([s, p, t]) => $(s).addEventListener('click', () => evento(p, t)));
$$('[data-mapa]').forEach(a => a.addEventListener('click', () => evento('como-chegar', 'Abriu o mapa de como chegar')));

/* ---------- contato, menu e atalhos ---------- */
const hello = `https://wa.me/${WA}?text=${encodeURIComponent('Olá! Vim pelo site e quero falar sobre tubos, calhas e postes de concreto.')}`;
$('#wnum').textContent = TEL;
$('#fwa').textContent = `WhatsApp ${TEL}`;
$('#fwa').href = hello;
$('#fab').href = hello;
['#mail', '#fmail'].forEach(s => { $(s).textContent = CONFIG.email; });
$('#mailw').hidden = $('#fmail').hidden = !CONFIG.email;
const LL = CONFIG.local.join(',');
const ROTA = `https://www.google.com/maps/dir/?api=1&destination=${CONFIG.entrada.join(',')}&travelmode=driving`;
$$('[data-mapa]').forEach(a => { a.href = ROTA; });

/* ---------- ficha da empresa para o Google (dados estruturados de negócio local) ---------- */
const SITE = 'https://feliperoyer10.github.io/tubos-e-postes/';
const ld = document.createElement('script');
ld.type = 'application/ld+json';
ld.textContent = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: CONFIG.marca,
  description: 'Fábrica de tubos, drenos, calhas e postes de concreto em São Vendelino – RS.',
  url: SITE,
  image: SITE + 'og.png',
  logo: SITE + 'apple-touch-icon.png',
  telephone: '+' + WA,
  ...(CONFIG.email ? { email: CONFIG.email } : {}),
  address: { '@type': 'PostalAddress', addressLocality: 'São Vendelino', addressRegion: 'RS', addressCountry: 'BR' },
  geo: { '@type': 'GeoCoordinates', latitude: CONFIG.local[0], longitude: CONFIG.local[1] },
  hasMap: `https://www.google.com/maps/search/?api=1&query=${LL}`
});
document.head.appendChild(ld);
const nav = $('#nav'), mb = $('#menu');
const setMenu = o => { nav.classList.toggle('open', o); mb.setAttribute('aria-expanded', String(o)); mb.setAttribute('aria-label', o ? 'Fechar menu' : 'Abrir menu'); };
mb.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); mb.focus(); } });

/* ---------- etapas: o caminhão anda com a rolagem ---------- */
const route = $('#route'), stops = $$('.stop', route);
let ticking = false;
function prog() {
  ticking = false;
  const r = route.getBoundingClientRect(), vh = innerHeight;
  const t = Math.max(0, Math.min(1, (vh * .8 - r.top) / (r.height + vh * .3)));
  route.style.setProperty('--t', t.toFixed(3));
  stops.forEach((s, i) => s.classList.toggle('on', t >= i / (stops.length - 1) - .02));
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(prog); } }, { passive: true });
addEventListener('resize', prog);

window.Q = { add, esc, go, toast, fill, clampQ, kgf, WA, TEL, $, $$ };
renderCart();
prog();
}
