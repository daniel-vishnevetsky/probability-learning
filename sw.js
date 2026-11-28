// Generated offline manifest is inserted by scripts/release.mjs.
const release = {"version":"f1652bfccee389621d720c55a459ca379b24dae86a6c8acd086652cf278370f0","assets":[["app.js","56cd1325995add849396d6a459f4006d955a6fdc461e2ad3cccf988dd0929a43"],["data/questions.json","241a8da21974ddb7e9b8a6d4cc8c0d1ae849b3cfea4e4d078e8979b447bcbda3"],["data/tools.json","3a9ad6ad2c392189fb6e09c667a501373d53c99ff9c11e81682d637a53753e63"],["index.html","fdbcaa7bb36aa9e3f64ab164b5573a7f34c433bf721a9c5692831b112496cd84"],["practice.js","6b8b000a4beb57e2f78425421eaff851788f67f7e19eb2ad5b89a3f06866945c"],["style.css","ce3824f3151b970f04569465c70f98492a429d6e6edd9a0a78a2d7b4def51d21"],["tools.js","ce4bd9a6d9b01f0ff179111d0b833705697199c762b4ba9412544509e7cd9ab2"]]};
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
