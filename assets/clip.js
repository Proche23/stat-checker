/* Save a tagged moment as a video file. The clip is played again in a small second player and recorded on this device; nothing is sent anywhere.
   scClip.how() says what this browser can do. scClip.save(url, clips, say) gives {done: promise of {blob, ext, sound}, stop()} */
(function(){
var C=window.scClip={},TYPES=['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
C.NO='This browser cannot save a clip as a video. Use a current version of Chrome, Edge, Firefox or Safari. Your tags are safe, and you can still export them.';
C.types=function(){return window.MediaRecorder&&MediaRecorder.isTypeSupported?TYPES.filter(function(t){return MediaRecorder.isTypeSupported(t)}):[]};
/* 'video' keeps picture and sound; 'canvas' (Safari) can only record the picture; '' cannot do it */
C.how=function(){if(!C.types().length)return'';var p=HTMLMediaElement.prototype;return p.captureStream||p.mozCaptureStream?'video':HTMLCanvasElement.prototype.captureStream?'canvas':''};
C.save=function(url,clips,say,box){var how=C.how(),types=C.types(),stopped=false,v=null,rec=null,quit=null,total=clips.reduce(function(a,c){return a+c.e-c.s},0);
  function wait(ev,ms){return new Promise(function(ok,no){var t=setTimeout(function(){off();no(Error('The video did not respond. Try again.'))},ms||15000),f=function(){off();ok()},g=function(){off();no(Error('This browser cannot play that part of the video.'))};function off(){clearTimeout(t);v.removeEventListener(ev,f);v.removeEventListener('error',g)}v.addEventListener(ev,f);v.addEventListener('error',g)})}
  async function seek(t){if(Math.abs(v.currentTime-t)<.01&&v.readyState>=2)return;var w=wait('seeked');v.currentTime=t;await w}
  async function run(type){
    v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.setAttribute('aria-hidden','true');box.textContent='';box.appendChild(v);
    var draw=0,stream,w=wait('loadeddata');v.src=url;await w;await seek(clips[0].s);
    if(how==='canvas'){var c=document.createElement('canvas'),k=Math.min(1,1280/v.videoWidth);c.width=Math.round(v.videoWidth*k/2)*2;c.height=Math.round(v.videoHeight*k/2)*2;var x=c.getContext('2d');(function paint(){x.drawImage(v,0,0,c.width,c.height);draw=requestAnimationFrame(paint)})();stream=c.captureStream(30)}
    else stream=(v.captureStream||v.mozCaptureStream).call(v);
    var parts=[],px=v.videoWidth*v.videoHeight,sound=how==='video'&&stream.getAudioTracks().length>0;rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:Math.max(2.5e6,Math.min(12e6,px*4.5))});
    rec.ondataavailable=function(e){if(e.data&&e.data.size)parts.push(e.data)};var fail=new Promise(function(a,no){rec.onerror=function(e){no(Object.assign(Error('This browser could not record the clip.'),{retry:true,why:e.error}))}});fail.catch(function(){});
    var over=new Promise(function(ok){rec.onstop=ok}),gone=0;
    try{for(var i=0;i<clips.length&&!stopped;i++){var q=clips[i];if(i){await seek(q.s)}
        await v.play();if(rec.state==='inactive')rec.start(1000);else if(rec.state==='paused')rec.resume();
        await Promise.race([fail,new Promise(function(ok,no){var last=v.currentTime,still=0,t=setInterval(function(){if(v.currentTime===last)still++;else{still=0;last=v.currentTime}
          say('Recording'+(clips.length>1?' clip '+(i+1)+' of '+clips.length:'')+': '+Math.min(99,Math.floor(100*(gone+Math.max(0,v.currentTime-q.s))/total))+'%. Keep this page open.');
          if(stopped||v.currentTime>=q.e-.03||v.ended){clearInterval(t);ok()}else if(still>200){clearInterval(t);no(Error('The video stopped playing, so the clip was not saved. Keep this page in front and try again.'))}},40);quit=function(){clearInterval(t);ok()}})]);
        if(rec.state==='recording'&&i<clips.length-1)rec.pause();v.pause();gone+=q.e-q.s}
      if(rec.state!=='inactive'){rec.stop();await Promise.race([fail,over])}}
    finally{cancelAnimationFrame(draw);if(rec&&rec.state!=='inactive')try{rec.stop()}catch(e){}stream.getTracks().forEach(function(t){t.stop()});v.pause();v.removeAttribute('src');v.load();box.textContent=''}
    if(stopped)return null;var b=new Blob(parts,{type:type.split(';')[0]});if(b.size<1000)throw Object.assign(Error('The recording came out empty.'),{retry:true});return{blob:b,ext:/mp4/.test(type)?'mp4':'webm',sound:sound}}
  return{total:total,stop:function(){stopped=true;if(quit)quit()},done:(async function(){if(!how)throw Error(C.NO);var err;for(var i=0;i<types.length;i++){try{return await run(types[i])}catch(e){err=e;if(!(e&&(e.retry||e.name==='NotSupportedError'))||stopped)throw e}}throw err})()}};
})();
