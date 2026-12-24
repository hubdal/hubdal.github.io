// 앱 화면을 폰에 담아 두고, 인터넷이 없어도 담아 둔 것으로 연다.
// 앱을 고치면 VERSION을 올린다. 새 판은 연결될 때 받아 두었다가 다음에 열 때 쓴다.
const VERSION='tagdiary-v14';
const CORE=['./','index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||!r.url.startsWith('http'))return;
  const u=new URL(r.url);
  if(u.origin===location.origin&&u.pathname.startsWith('/choseo'))return; // 초서 수첩 문패는 이 앱이 맡지 않는다
  if(r.mode==='navigate'){
    e.respondWith(caches.open(VERSION).then(async c=>{const hit=await c.match('index.html');
      const net=fetch(r).then(res=>{if(res.ok)c.put('index.html',res.clone());return res}).catch(()=>null);
      return hit||(await net)||new Response('오프라인이라 아직 열 수 없어. 한 번은 인터넷이 될 때 열어 줘.',{headers:{'content-type':'text/plain;charset=utf-8'}})}));
    return;
  }
  const font=u.host==='fonts.googleapis.com'||u.host==='fonts.gstatic.com';
  if(u.origin===location.origin||font){
    e.respondWith(caches.open(VERSION).then(async c=>{const hit=await c.match(r);if(hit)return hit;
      try{const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}catch{return Response.error()}}));
  }
});
