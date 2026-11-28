// Generated offline manifest is inserted by scripts/release.mjs.
const release = {"version":"a9904e556d7952579499b7fd8bb41507c4be1cf992dded06eb9675d6d1f51134","assets":[["edition-v04/app.js","118d837704698a95a567a5e0f6fb73cd7066ee532496f58a79bbfec8cbe77a49"],["edition-v04/assistant.js","d8a7befb63111aa6cc917057d8312391fa0980f3d8f2123c64d64963ac0f5c84"],["edition-v04/chapters.js","86eeaefb634ac209d7131374b0525d69e9ce4972f20acca9895681a728182f9d"],["edition-v04/data/questions.json","241a8da21974ddb7e9b8a6d4cc8c0d1ae849b3cfea4e4d078e8979b447bcbda3"],["edition-v04/data/tools.json","fc6e595fd7f0ab15fe379f628ce508d8c35ed1d25dc035cffe5c7fc0a3e965eb"],["edition-v04/figures/conditioning.png","e82c03a621025e5ea6050b4c885aadd584d02de37f28730dc8b24ee2a95cccb1"],["edition-v04/figures/counting.png","a677c434360631bbfe0d61c345c801afc11685ea8e5bb2ea414dd967f369da34"],["edition-v04/figures/distributions.png","fbdf789b0422b8643d2badc8daaf837c1edc64f436e81374581a2d634e9ad440"],["edition-v04/figures/events.png","0bb4e1890008b25ed5d967948fe84bb4fc5499b9d41e0de0f6975cf13c27fc4e"],["edition-v04/figures/independence.png","d44dcc1b91e4b0215ffb5ee7826c1b357fd64b19f301f3f25593da8baec807cc"],["edition-v04/figures/reliability.png","c7c147e0d92cfb0b3410f8d369780a75efe77b95801e66e5f450f315fd35a532"],["edition-v04/figures/sequences.png","a9e067498aba4b180e647e6f1338d463ac047a0c7fbaf5e4ba5056255929a252"],["edition-v04/lesson-guide.js","d47c554bb8754013d85fff4ac1e4cc1e9958088575bc3c458ca17c25f2ef0a22"],["edition-v04/practice.js","b76f169b617eae5501e06b82489f6296a7c75eecd38118538058c60f1a71bbdc"],["edition-v04/style.css","4b3908e6d48c982e417afbc417ed2afeb76a96c562b0a058c8dc4c421345f205"],["edition-v04/tools.js","d4622be4b5760fb440d79a82bc20cbcffda21442820792e60cde9e3b2be1c064"],["index.html","b5a3f1a6d5d28ce99fc64d49415b947a5a4148b28bcee1ff7f75cbee29a37853"],["learn-v04.html","b5a3f1a6d5d28ce99fc64d49415b947a5a4148b28bcee1ff7f75cbee29a37853"]]};
const base = self.registration.scope;
const prefix = 'prob-lab-offline:' + base + ':';
const name = prefix + release.version;
const urls = new Map(release.assets.map(([path, hash]) => [new URL(path, base).href, hash]));
const hex = buffer => Array.from(new Uint8Array(buffer), x => x.toString(16).padStart(2, '0')).join('');

self.addEventListener('install', event => event.waitUntil((async () => {
 const entries = await Promise.all(Array.from(urls, async ([url, hash]) => {
  const response = await fetch(url, { cache: 'reload' });
  if (!response.ok || hex(await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer())) !== hash) {
   throw Error('Incomplete release: ' + url);
  }
  return [url, response];
 }));
 const snapshot = await caches.open(name);
 try {
  for (const [url, response] of entries) await snapshot.put(url, response);
 } catch (error) {
  await caches.delete(name);
  throw error;
 }
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
 for (const key of await caches.keys()) {
  if (key.startsWith(prefix) && key !== name) await caches.delete(key);
 }
 await self.clients.claim();
})()));

self.addEventListener('fetch', event => {
 if (event.request.method !== 'GET') return;
 const url = new URL(event.request.url);
 url.search = '';
 const target = url.href === base ? new URL('index.html',base).href : url.href;
 if (!urls.has(target)) return;
 event.respondWith((async () => {
  const cache = await caches.open(name);
  if (event.request.mode === 'navigate') {
   try {
    const current = await fetch(event.request, { cache: 'no-cache' });
    if (current.ok) return current;
   } catch {
    // Fall back to the installed snapshot when offline.
   }
  }
  return await cache.match(target, {ignoreVary:true}) || fetch(event.request);
 })());
});
