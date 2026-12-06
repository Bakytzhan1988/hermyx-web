// Service worker Hermyx: приём файлов из «Поделиться» (Web Share Target).
// Принимает POST на ./share, складывает файлы в кэш, перенаправляет на ./?shared=1.
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function(e){
  var url=new URL(e.request.url);
  if(e.request.method==='POST' && url.pathname.endsWith('/share')){
    e.respondWith((async function(){
      try{
        var form=await e.request.formData();
        var files=form.getAll('las');
        var cache=await caches.open('hermyx-shared');
        for(var i=0;i<files.length;i++){
          var f=files[i];
          if(!f || typeof f==='string') continue;
          var name=f.name || ('file-'+Date.now()+'.las');
          await cache.put('./shared/'+encodeURIComponent(name), new Response(f, {headers:{'Content-Type': f.type||'application/octet-stream'}}));
        }
      }catch(err){}
      return Response.redirect('./?shared=1', 303);
    })());
  }
});
