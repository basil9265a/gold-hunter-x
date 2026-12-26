// GHX UI 2.1. Bump this version with each release.
const version='2.1';
self.addEventListener('message',e=>{
 if(e.data==='ACTIVATE')e.waitUntil(self.skipWaiting());
});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 if(e.request.mode!=='navigate')return;
 e.respondWith(fetch(e.request,{cache:'no-cache'}).catch(()=>new Response(
  '<!doctype html><html dir="rtl" lang="ar"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Gold Hunter X</title><body style="background:#090a0c;color:#ebc479;text-align:center;font:17px sans-serif;padding:20vh 6vw"><h2>GOLD HUNTER X</h2><p>الاتصال مقطوع. لا يمكن إرسال أوامر من هنا.</p><p lang="en">Offline · Controls unavailable</p><a style="color:white" href="./">إعادة المحاولة / Retry</a></body></html>',
  {headers:{'Content-Type':'text/html;charset=UTF-8','Cache-Control':'no-store'}}
 )));
});
