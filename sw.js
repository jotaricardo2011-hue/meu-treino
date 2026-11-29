// Modo offline do Meu Treino.
// Página (HTML): busca sempre a versão nova na internet; sem internet, usa a cópia guardada.
// Imagens e o resto: usa a cópia guardada e atualiza em segundo plano.
// Suba a versão a cada mudança publicada.
const CACHE = 'meu_treino-v10';
const GRUPOS = ['peito', 'costas', 'ombro', 'biceps', 'triceps', 'antebraco', 'trapezio', 'abdominal', 'perna', 'posterior', 'gluteos', 'panturrilha', 'cardio', 'modo-musc', 'modo-cross'];
const CROSS = ['snatch', 'clean_and_jerk', 'agachamento_com_barra', 'levantamento_terra', 'thruster', 'kettlebell_swing', 'wall_ball', 'box_jump', 'burpee', 'pull_up', 'toes_to_bar', 'handstand_push_up', 'double_unders', 'air_bike', 'remo'];
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', ...GRUPOS.map(g => `img/${g}.webp`), ...CROSS.map(g => `img/cross/${g}.webp`)];

self.addEventListener('install', e => {
  // cache: 'reload' ignora o cache de 10 minutos do GitHub e pega os arquivos novos de verdade
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  // só apaga cópias antigas DESTE app: o site jotaricardo2011-hue.github.io tem outros apps (Púlpito, Jscore…) no mesmo armazenamento
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('meu_treino-') && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const pagina = req.mode === 'navigate' || /\/(index\.html)?$/.test(new URL(req.url).pathname);
  if (pagina) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        const r = await fetch(req, { cache: 'no-store' });
        if (r && r.ok) c.put('index.html', r.clone());
        return r;
      } catch (x) {
        return (await c.match('index.html')) || (await c.match('./')) || Response.error();
      }
    })());
    return;
  }
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(r => {
      if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone());
      return r;
    }).catch(() => hit);
    return hit || net;
  }));
});
