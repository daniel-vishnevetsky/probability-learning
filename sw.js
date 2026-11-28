// Generated offline manifest is inserted by scripts/release.mjs.
const release = {"version":"786c14224981b7e0e6cce9e8531a71dceef6214951f5b90aa7349bedf7128069","assets":[["app.js","b510d362d15ec7705a1e746cc52795115e1b9b18409dc817d53f23dc4d3e6080"],["assistant.js","d8a7befb63111aa6cc917057d8312391fa0980f3d8f2123c64d64963ac0f5c84"],["chapters.js","43e6150b26525b3c1014db8bd999401f61962a62aa66e08302984ec5ec76eb63"],["data/questions.json","241a8da21974ddb7e9b8a6d4cc8c0d1ae849b3cfea4e4d078e8979b447bcbda3"],["data/tools.json","fc6e595fd7f0ab15fe379f628ce508d8c35ed1d25dc035cffe5c7fc0a3e965eb"],["index.html","4b8dc1713ac6bd502ad66b0aa140cb664065b0361b5a1e392df7b5ff187a82e2"],["practice.js","b76f169b617eae5501e06b82489f6296a7c75eecd38118538058c60f1a71bbdc"],["style.css","19c608569c7df6c1b4a169361563e2db45e7b1d16bf7fb72c4758524ef8dcdae"],["tools.js","59e5cffe46028ac2b7aa8401e7a85c987a934f359352078b348b5ee627a9aecc"]]};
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
