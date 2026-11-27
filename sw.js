// Funciona sem internet: responde do cache e atualiza em segundo plano.
// Suba a versÃ£o a cada mudanÃ§a publicada.
const CACHE = 'meu_treino-v4';
const GRUPOS = ['peito', 'costas', 'ombro', 'biceps', 'triceps', 'antebraco', 'trapezio', 'abdominal', 'perna', 'posterior', 'gluteos', 'panturrilha', 'cardio', 'modo-musc', 'modo-cross'];
const CROSS = ['snatch', 'clean_and_jerk', 'agachamento_com_barra', 'levantamento_terra', 'thruster', 'kettlebell_swing', 'wall_ball', 'box_jump', 'burpee', 'pull_up', 'toes_to_bar', 'handstand_push_up', 'double_unders', 'air_bike', 'remo'];
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', ...GRUPOS.map(g => `img/${g}.webp`), ...CROSS.map(g => `img/cross/${g}.webp`)];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(r => {
      if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone());
      return r;
    }).catch(() => hit);
    return hit || net;
  }));
});
