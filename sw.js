// Generated offline manifest is inserted by scripts/release.mjs.
const release = {"version":"1d14d160b2f215f746781df7bb9e74fa9df3274ae3c9d3dff32d26e8e34b95ea","assets":[["app.js","2f1843e6f884747804a71c90ff92cd4033716db358050f9ed975f5af3fb3113e"],["chapters.js","43e6150b26525b3c1014db8bd999401f61962a62aa66e08302984ec5ec76eb63"],["data/questions.json","241a8da21974ddb7e9b8a6d4cc8c0d1ae849b3cfea4e4d078e8979b447bcbda3"],["data/tools.json","fc6e595fd7f0ab15fe379f628ce508d8c35ed1d25dc035cffe5c7fc0a3e965eb"],["index.html","c86181c4dc02ba462109a0a7774ddfde5f4ce0898aff17256107ade21790187c"],["practice.js","b76f169b617eae5501e06b82489f6296a7c75eecd38118538058c60f1a71bbdc"],["style.css","1d0714aada49c42a47809aefb64c25a843d87367c555a296be5f0bc6da0f132a"],["tools.js","59e5cffe46028ac2b7aa8401e7a85c987a934f359352078b348b5ee627a9aecc"]]};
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
 if (urls.has(target)) event.respondWith(caches.open(name).then(async cache => await cache.match(target,{ignoreVary:true}) || fetch(event.request)));
});
