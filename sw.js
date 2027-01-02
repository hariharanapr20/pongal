/* Opens the app without internet and keeps downloads small, because the free plan has a daily limit.
   Pictures, fonts and libraries come from the saved copy. After changing one of them, raise the number in N.
   The page itself comes from the network; after 4 seconds without an answer the saved copy opens. */
const N='pongal-v27',F=['./','config.js','lang.js','hero.jpg','kadampari.woff2','lib/qrcode.js','manifest.webmanifest','logo.webp','logo-192.png','lib/firebase-app-compat.js','lib/firebase-auth-compat.js','lib/firebase-firestore-compat.js'];
const FIX=/\/lib\/|\.(jpg|png|webp|woff2)$/;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(N).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==N&&x.startsWith('pongal-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url),me=u.origin===location.origin;if(q.method!=='GET'||!(me||/^fonts\.(googleapis|gstatic)\.com$/.test(u.host)))return;
 const nav=q.mode==='navigate',old=()=>caches.open(N).then(c=>c.match(nav?'./':q,{ignoreSearch:me}));
 const net=()=>{const p=me&&!FIX.test(u.pathname)?fetch(q,{cache:'no-cache'}):fetch(q);e.waitUntil(p.then(r=>{if(r.ok||r.type==='opaque'){const c=r.clone();return caches.open(N).then(x=>x.put(nav&&/\/(index\.html)?$/.test(u.pathname)?'./':q,c))}}).catch(()=>{}));return p};
 if(!me||FIX.test(u.pathname)){e.respondWith(old().then(r=>r||net()));return}
 e.respondWith((async()=>{const p=net();let tm;const slow=new Promise(k=>tm=setTimeout(()=>old().then(r=>r&&k(r)),4000));try{return await Promise.race([p,slow])}catch{return await old()||Response.error()}finally{clearTimeout(tm)}})())});
/* A tap on a payment alert opens the app */
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l[0]?l[0].focus():self.clients.openWindow('./')))});
