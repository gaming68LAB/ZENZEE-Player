const $=id=>document.getElementById(id), video=$('video'), player=$('player'), overlay=$('overlay');
let edit=false, resize=false, locked=false, rotation=0, hiddenControls=false, currentDrag=null, start=null;
const defaults={back:[14,14],forward:[82,14],volume:[null,14],play:[null,null],subtitle:[14,null],rotate:[14,null],pip:[null,null],settings:[null,null],fullscreen:[null,14],prevVideo:[14,null],nextVideo:[82,null],playlistBtn:[14,65],loopBtn:[150,null],shuffleBtn:[218,null]};
let playlist=[],currentIndex=-1,shuffleOn=false,loopOn=false;
function setStatus(s){$('status').textContent=s}
function time(t){if(!isFinite(t))return '00:00';let m=Math.floor(t/60),s=Math.floor(t%60);return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
function setInitialPositions(){for(const [id,pos] of Object.entries(defaults)){let el=$(id);if(!el)continue;el.style.left=pos[0]===null?'':pos[0]+'px';el.style.right=pos[0]===null?'14px':'';el.style.top=pos[1]===null?'':'14px';el.style.bottom=pos[1]===null?'14px':''}}
setInitialPositions();
function addHandles(){document.querySelectorAll('.control').forEach(el=>{['nw','ne','sw','se'].forEach(c=>{if(!el.querySelector('.handle[data-corner="'+c+'"]')){let h=document.createElement('i');h.className='handle';h.dataset.corner=c;h.setAttribute('aria-label','Resize '+c);el.append(h)}})})}addHandles();
$('pickVideo').onclick=()=>$('fileInput').click();
$('addMore').onclick=()=>$('fileInput').click();
function formatSize(n){return n<1048576?(n/1024).toFixed(0)+' KB':(n/1048576).toFixed(1)+' MB'}
function renderQueue(){const box=$('queueBox'),floatList=$('queueFloatList');const empty='<div class="empty">No videos yet. Add multiple videos to create a playlist.</div>';if(!playlist.length){box.innerHTML=empty;if(floatList)floatList.innerHTML=empty;return}const html=playlist.map((item,i)=>`<div class="queueitem ${i===currentIndex?'current':''}"><span class="qname" data-play-index="${i}" title="${item.file.name}">${i===currentIndex?'▶ ':''}${item.file.name}<small style="display:block;color:#91a6ce">${formatSize(item.file.size)}</small></span><button data-remove-index="${i}" title="Remove">✕</button></div>`).join('');box.innerHTML=html;if(floatList)floatList.innerHTML=html}
function playIndex(i){if(!playlist.length)return; if(i<0||i>=playlist.length)return;currentIndex=i;const item=playlist[i];video.src=item.url;video.load();$('placeholder').classList.add('hidden');video.play().catch(()=>{});setStatus('Playing '+(i+1)+'/'+playlist.length+': '+item.file.name);renderQueue()}
function nextVideo(){if(!playlist.length)return;let n;if(shuffleOn&&playlist.length>1){do{n=Math.floor(Math.random()*playlist.length)}while(n===currentIndex)}else n=currentIndex+1;if(n>=playlist.length){if(loopOn)n=0;else{setStatus('Playlist finished');return}}playIndex(n)}
function previousVideo(){if(!playlist.length)return;if(video.currentTime>3){video.currentTime=0;return}let n=currentIndex-1;if(n<0)n=loopOn?playlist.length-1:0;playIndex(n)}
$('fileInput').onchange=e=>{const files=[...e.target.files].filter(f=>f.type.startsWith('video/')||/\.(mp4|webm|ogg|mov|m4v|mkv)$/i.test(f.name));e.target.value='';if(!files.length)return;files.forEach(file=>playlist.push({file,url:URL.createObjectURL(file)}));renderQueue();if(currentIndex<0)playIndex(0);else setStatus(files.length+' video(s) added to playlist')};
$('queueBox').onclick=e=>{const play=e.target.closest('[data-play-index]'),remove=e.target.closest('[data-remove-index]');if(play)playIndex(+play.dataset.playIndex);if(remove){const i=+remove.dataset.removeIndex;URL.revokeObjectURL(playlist[i].url);playlist.splice(i,1);if(i===currentIndex){currentIndex=-1;if(playlist.length)playIndex(Math.min(i,playlist.length-1));else{video.pause();video.removeAttribute('src');video.load();$('placeholder').classList.remove('hidden')}}else if(i<currentIndex)currentIndex--;renderQueue()}};
$('clearQueue').onclick=()=>{playlist.forEach(x=>URL.revokeObjectURL(x.url));playlist=[];currentIndex=-1;video.pause();video.removeAttribute('src');video.load();$('placeholder').classList.remove('hidden');renderQueue();setStatus('Playlist cleared')};
$('prevVideo').onclick=previousVideo;$('nextVideo').onclick=nextVideo;
$('playlistBtn').onclick=()=>{$('queueFloat').classList.toggle('hidden');renderQueue()};
$('closeQueue').onclick=()=> $('queueFloat').classList.add('hidden');
$('queueFloat').onclick=e=>{const play=e.target.closest('[data-play-index]'),remove=e.target.closest('[data-remove-index]');if(play)playIndex(+play.dataset.playIndex);if(remove){const i=+remove.dataset.removeIndex;URL.revokeObjectURL(playlist[i].url);playlist.splice(i,1);if(i===currentIndex){currentIndex=-1;if(playlist.length)playIndex(Math.min(i,playlist.length-1));else{video.pause();video.removeAttribute('src');video.load();$('placeholder').classList.remove('hidden')}}else if(i<currentIndex)currentIndex--;renderQueue()}};
function syncModes(){$('loopBtn').classList.toggle('active',loopOn);$('shuffleBtn').classList.toggle('active',shuffleOn);$('loopSide').textContent='🔁 Loop: '+(loopOn?'On':'Off');$('shuffleSide').textContent='🔀 Shuffle: '+(shuffleOn?'On':'Off');video.loop=loopOn}
$('loopBtn').onclick=$('loopSide').onclick=()=>{loopOn=!loopOn;syncModes()};
$('shuffleBtn').onclick=$('shuffleSide').onclick=()=>{shuffleOn=!shuffleOn;syncModes()};
video.onended=()=>{if(!video.loop)nextVideo()};
$('play').onclick=()=>{if(video.paused)video.play();else video.pause()};
video.onplay=()=>$('play').textContent='Ⅱ';video.onpause=()=>$('play').textContent='▶';
$('back').onclick=()=>video.currentTime=Math.max(0,video.currentTime-10);
$('forward').onclick=()=>video.currentTime=Math.min(video.duration||Infinity,video.currentTime+10);
$('volume').onclick=()=>{video.muted=!video.muted;$('volume').textContent=video.muted?'🔇':'🔊'};
$('volRange').oninput=e=>{video.volume=+e.target.value;video.muted=video.volume===0};
$('speed').onchange=e=>video.playbackRate=+e.target.value;
$('settings').onclick=()=>{const panel=document.querySelector('aside.panel');panel.classList.toggle('settings-highlight');panel.scrollIntoView({behavior:'smooth',block:'nearest'});$('coreOptionsPanel').classList.remove('collapsed');$('extraOptionsPanel').classList.remove('collapsed');setStatus('Layout and player settings opened')};
$('seek').oninput=e=>{if(video.duration)video.currentTime=(+e.target.value/1000)*video.duration};
video.ontimeupdate=()=>{if(video.duration){$('seek').value=video.currentTime/video.duration*1000;$('current').textContent=time(video.currentTime);$('duration').textContent=time(video.duration)}};
video.onloadedmetadata=()=>{$('duration').textContent=time(video.duration)};
$('fullscreen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else player.requestFullscreen?.()};
$('pip').onclick=async()=>{try{if(document.pictureInPictureElement)await document.exitPictureInPicture();else if(document.pictureInPictureEnabled&&video.readyState>=1)await video.requestPictureInPicture();else setStatus('PiP is available after loading a video in supported Chrome.')}catch(e){setStatus('PiP unavailable: '+e.message)}};
$('subtitle').onclick=()=>setStatus('Captions: browser demo supports captions when a subtitle track is included in the video source.');
$('rotate').onclick=()=>{rotation=(rotation+90)%360;video.style.transform=`rotate(${rotation}deg) scale(${rotation%180?'.72':'1'})`};
$('editToggle').onclick=()=>{edit=!edit;if(edit)resize=false;player.classList.toggle('edit-on',edit);player.classList.remove('resize-on');$('editToggle').classList.toggle('active',edit);$('resizeToggle').classList.remove('active');setStatus(edit?'MOVE MODE: drag any button anywhere inside the player':'Playback mode: buttons are clickable')};
$('resizeToggle').onclick=()=>{resize=!resize;if(resize)edit=false;player.classList.toggle('resize-on',resize);player.classList.remove('edit-on');$('resizeToggle').classList.toggle('active',resize);$('editToggle').classList.remove('active');setStatus(resize?'RESIZE MODE: drag any blue corner handle':'Resize mode OFF')};
$('hideToggle').onclick=()=>{hiddenControls=!hiddenControls;document.querySelectorAll('.control').forEach(x=>x.classList.toggle('hidden',hiddenControls));$('hideToggle').classList.toggle('active',!hiddenControls)};
$('opacity').oninput=e=>{let v=+e.target.value;$('opacityVal').textContent=v+'%';document.querySelectorAll('.control').forEach(x=>x.style.opacity=v/100)};
$('size').oninput=e=>{let v=+e.target.value;$('sizeVal').textContent=v+'%';document.querySelectorAll('.control').forEach(x=>{x.style.setProperty('--global-scale',v/100);x.style.transform=`scale(${v/100})`;x.style.transformOrigin='center'})};
$('theme').onchange=e=>document.documentElement.style.setProperty('--accent',e.target.value);
$('lock').onclick=()=>{locked=!locked;$('lock').textContent=locked?'🔒 Locked':'🔓 Unlock';setStatus(locked?'Layout locked':'Layout unlocked')};
$('night').onclick=()=>{document.body.classList.toggle('nightdim');document.body.style.filter=document.body.classList.contains('nightdim')?'brightness(.72)':'none'};
document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{let el=$(b.dataset.add);if(el){el.classList.remove('hidden');el.style.display='flex';setStatus(b.dataset.add+' control added — use Move mode to position it')}});
let activePointer=null;
function pointerDown(e){
 let btn=e.target.closest('.control');if(!btn||locked)return;
 const handle=e.target.closest('.handle');
 if(resize){if(!handle)return;activePointer={el:btn,mode:'resize',corner:handle.dataset.corner||'se',x:e.clientX,y:e.clientY,w:btn.getBoundingClientRect().width,h:btn.getBoundingClientRect().height,left:btn.offsetLeft,top:btn.offsetTop};btn.classList.add('selected');e.preventDefault();e.stopPropagation();return}
 if(edit&&!handle){const pr=player.getBoundingClientRect(),br=btn.getBoundingClientRect();activePointer={el:btn,mode:'move',x:e.clientX,y:e.clientY,left:br.left-pr.left,top:br.top-pr.top};btn.classList.add('selected');e.preventDefault();e.stopPropagation()}
}
function pointerMove(e){if(!activePointer)return;const d=activePointer,dx=e.clientX-d.x,dy=e.clientY-d.y,pr=player.getBoundingClientRect();if(d.mode==='move'){const x=Math.max(0,Math.min(pr.width-d.el.offsetWidth,d.left+dx)),y=Math.max(0,Math.min(pr.height-d.el.offsetHeight,d.top+dy));d.el.style.left=x+'px';d.el.style.top=y+'px';d.el.style.right='auto';d.el.style.bottom='auto'}else{let w=d.w,h=d.h,left=d.left,top=d.top;const c=d.corner;if(c.includes('e'))w=Math.max(34,d.w+dx);if(c.includes('s'))h=Math.max(32,d.h+dy);if(c.includes('w')){w=Math.max(34,d.w-dx);left=d.left+dx}if(c.includes('n')){h=Math.max(32,d.h-dy);top=d.top+dy}w=Math.min(w,pr.width);h=Math.min(h,pr.height);left=Math.max(0,Math.min(pr.width-w,left));top=Math.max(0,Math.min(pr.height-h,top));d.el.style.width=w+'px';d.el.style.height=h+'px';d.el.style.left=left+'px';d.el.style.top=top+'px';d.el.style.right='auto';d.el.style.bottom='auto';d.el.style.padding='4px';d.el.style.fontSize=Math.max(10,Math.min(40,Math.min(w,h)*.38))+'px'}e.preventDefault()}
function pointerUp(){if(activePointer){activePointer.el.classList.remove('selected');activePointer=null}}
overlay.addEventListener('pointerdown',pointerDown);window.addEventListener('pointermove',pointerMove,{passive:false});window.addEventListener('pointerup',pointerUp);window.addEventListener('pointercancel',pointerUp);
$('save').onclick=()=>{let data={};document.querySelectorAll('.control').forEach(el=>data[el.id]={left:el.style.left,top:el.style.top,right:el.style.right,bottom:el.style.bottom,width:el.style.width,height:el.style.height,opacity:el.style.opacity});localStorage.setItem('aurora-layout',JSON.stringify(data));setStatus('Layout saved in this browser ✓')};
$('reset').onclick=()=>{localStorage.removeItem('aurora-layout');document.querySelectorAll('.control').forEach(el=>{el.style.cssText='';});setInitialPositions();setStatus('Layout reset to default')};
try{let saved=JSON.parse(localStorage.getItem('aurora-layout')||'null');if(saved)Object.entries(saved).forEach(([id,styles])=>{let el=$(id);if(el)Object.assign(el.style,styles)});}catch(e){}
renderQueue();syncModes();

/* AURORA V5: browser-native player actions */
(()=>{
 const el=id=>document.getElementById(id);
 const v=el('video'), p=el('player'), overlay=el('overlay');
 if(!v||!p||!overlay)return;
 let sleepTimer=null, aspectIndex=0, contrast=100, brightness=100, zoom=1, mirrored=false, rotationDeg=0;
 const fmt=t=>{if(!Number.isFinite(t))return '00:00';return String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')};
 const status=m=>{if(el('status'))el('status').textContent=m};
 const seekBy=n=>{if(Number.isFinite(v.duration))v.currentTime=Math.max(0,Math.min(v.duration,v.currentTime+n))};
 const activeFile=()=>{try{return playlist?.[currentIndex]?.file||null}catch(_){return null}};
 const addControl=(id,fn)=>{const b=el(id);if(b)b.addEventListener('click',e=>{if(window.__auroraLayoutEdit)return;fn(e)})};
 // Collapse/expand the two independent button libraries.
 [['coreOptionsToggle','coreOptionsPanel'],['extraOptionsToggle','extraOptionsPanel']].forEach(([tid,pid])=>{
   const t=el(tid), panel=el(pid); if(t&&panel){t.addEventListener('click',()=>{const closed=panel.classList.toggle('collapsed');t.classList.toggle('active',!closed);t.setAttribute('aria-expanded',String(!closed));t.textContent=(closed?'▸ ':'▾ ')+ (tid==='coreOptionsToggle'?'Core Player Buttons':'All Player Buttons & Extra Features')})}
 });
 // Use a single predictable default layout. Extra controls stay hidden until added.
 const defaultPos={
  play:{left:'50%',top:'43%',right:'auto',bottom:'auto',transform:'translate(-50%,-50%)'},
  back:{left:'14px',top:'14px',right:'auto',bottom:'auto'},
  forward:{left:'84px',top:'14px',right:'auto',bottom:'auto'},
  volume:{left:'auto',top:'14px',right:'14px',bottom:'auto'},
  settings:{left:'auto',top:'14px',right:'76px',bottom:'auto'},
  fullscreen:{left:'auto',top:'auto',right:'14px',bottom:'62px'},
  pip:{left:'auto',top:'auto',right:'82px',bottom:'62px'},
  subtitle:{left:'14px',top:'auto',right:'auto',bottom:'62px'},
  rotate:{left:'14px',top:'auto',right:'auto',bottom:'14px'},
  prevVideo:{left:'14px',top:'auto',right:'auto',bottom:'112px'},
  nextVideo:{left:'84px',top:'auto',right:'auto',bottom:'112px'},
  playlistBtn:{left:'154px',top:'auto',right:'auto',bottom:'112px'},
  loopBtn:{left:'224px',top:'auto',right:'auto',bottom:'112px'},
  shuffleBtn:{left:'294px',top:'auto',right:'auto',bottom:'112px'}
 };
 const saved=(()=>{try{return JSON.parse(localStorage.getItem('aurora-layout-v5')||'null')}catch(_){return null}})();
 Object.entries(defaultPos).forEach(([id,st])=>{const b=el(id);if(b&&!saved?.[id])Object.assign(b.style,st)});
 // Keep core controls clear of the progress bar and each other on narrow screens.
 const responsive=()=>{if(innerWidth<600){[['back',8,8],['forward',74,8]].forEach(([id,x,y])=>{if(el(id)&&!saved?.[id]){el(id).style.left=x+'px';el(id).style.top=y+'px'}});if(el('prevVideo'))el('prevVideo').style.bottom='100px';if(el('nextVideo'))el('nextVideo').style.bottom='100px';if(el('playlistBtn'))el('playlistBtn').style.bottom='100px'}};
 responsive();window.addEventListener('resize',responsive);
 // Native playback.
 addControl('stopBtn',()=>{v.pause();v.currentTime=0;status('Playback stopped')});
 addControl('replayBtn',()=>{v.currentTime=0;v.play().catch(()=>status('Tap Play to start playback'))});
 addControl('skipBackBtn',()=>seekBy(-30)); addControl('skipForwardBtn',()=>seekBy(30));
 addControl('volUpBtn',()=>{v.muted=false;v.volume=Math.min(1,v.volume+.1);if(el('volRange'))el('volRange').value=v.volume;status('Volume '+Math.round(v.volume*100)+'%')});
 addControl('volDownBtn',()=>{v.volume=Math.max(0,v.volume-.1);if(el('volRange'))el('volRange').value=v.volume;status('Volume '+Math.round(v.volume*100)+'%')});
 addControl('muteBtn',()=>{v.muted=!v.muted;status(v.muted?'Muted':'Sound on')});
 addControl('theaterBtn',()=>{p.classList.toggle('theater-mode');status('Theater mode '+(p.classList.contains('theater-mode')?'on':'off'))});
 addControl('bookmarkBtn',()=>{if(!Number.isFinite(v.currentTime)||!v.src){status('Load a video first');return}let a=[];try{a=JSON.parse(localStorage.getItem('aurora-bookmarks')||'[]')}catch(_){}a.push({time:v.currentTime,title:activeFile()?.name||'Video'});localStorage.setItem('aurora-bookmarks',JSON.stringify(a));status('Bookmark saved at '+fmt(v.currentTime))});
 addControl('screenshotBtn',()=>{if(!v.videoWidth){status('Load and start a video first');return}try{const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='aurora-frame-'+fmt(v.currentTime).replace(':','-')+'.png';a.click();status('Screenshot saved')}catch(e){status('Screenshot blocked for this video source; try a local video file')}});
 addControl('infoBtn',()=>status(`${activeFile()?.name||'Video'} • ${v.videoWidth||'—'}×${v.videoHeight||'—'} • ${fmt(v.duration)} • ${v.playbackRate}x`));
 addControl('closeBtn',()=>{v.pause();v.removeAttribute('src');v.load();el('placeholder')?.classList.remove('hidden');status('Video closed')});
 addControl('airplayBtn',()=>{if(v.webkitShowPlaybackTargetPicker){v.webkitShowPlaybackTargetPicker()}else status('Casting is not exposed by this browser. Use Chrome Cast menu if your device supports it.')});
 addControl('nightBtn',()=>{p.classList.toggle('night-view');v.style.filter=p.classList.contains('night-view')?'brightness(.72)':'none'});
 addControl('brightnessBtn',()=>{brightness=brightness>=125?75:brightness+25;v.style.filter=`brightness(${brightness/100}) contrast(${contrast/100})`;status('Brightness '+brightness+'%')});
 addControl('contrastBtn',()=>{contrast=contrast>=150?75:contrast+25;v.style.filter=`brightness(${brightness/100}) contrast(${contrast/100})`;status('Contrast '+contrast+'%')});
 addControl('mirrorBtn',()=>{mirrored=!mirrored;v.style.transform=`rotate(${rotationDeg}deg) scale(${zoom}) scaleX(${mirrored?-1:1})`});
 addControl('zoomInBtn',()=>{zoom=Math.min(2.5,zoom+.1);v.style.transform=`rotate(${rotationDeg}deg) scale(${zoom}) scaleX(${mirrored?-1:1})`});
 addControl('zoomOutBtn',()=>{zoom=Math.max(.5,zoom-.1);v.style.transform=`rotate(${rotationDeg}deg) scale(${zoom}) scaleX(${mirrored?-1:1})`});
 addControl('shareBtn',async()=>{const f=activeFile();if(navigator.share&&f){try{await navigator.share({title:f.name,text:'Watch this video'});status('Share sheet opened')}catch(e){status('Sharing cancelled')}}else status('Share is supported on compatible HTTPS pages/devices; local file sharing may be unavailable')});
 addControl('downloadBtn',()=>{const f=activeFile();if(!f){status('Add a local video to the playlist first');return}const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);status('Download started')});
 addControl('sleepBtn',()=>{const m=prompt('Sleep timer in minutes (0 = cancel):','15');if(m===null)return;const n=Number(m);if(!Number.isFinite(n)||n<0){status('Enter a valid number');return}if(sleepTimer)clearTimeout(sleepTimer);if(n===0){sleepTimer=null;status('Sleep timer cancelled')}else{sleepTimer=setTimeout(()=>{v.pause();status('Sleep timer paused playback')},n*60000);status('Sleep timer set for '+n+' minutes')}});
 addControl('aspectBtn',()=>{const modes=['contain','cover','fill'];aspectIndex=(aspectIndex+1)%modes.length;v.style.objectFit=modes[aspectIndex];status('Video fit: '+modes[aspectIndex])});
 addControl('cropBtn',()=>{aspectIndex=(aspectIndex+1)%3;v.style.objectFit=['contain','cover','fill'][aspectIndex];status('Crop / fit: '+v.style.objectFit)});
 // Rotation overrides previous simple handler while retaining orientation.
 const rot=el('rotate');if(rot)rot.addEventListener('click',()=>{rotationDeg=(rotationDeg+90)%360;v.style.transform=`rotate(${rotationDeg}deg) scale(${zoom}) scaleX(${mirrored?-1:1})`});
 // Real caption track loading: choose a .vtt file from a prompt-generated file picker.
 const captionInput=document.createElement('input');captionInput.type='file';captionInput.accept='.vtt,text/vtt';captionInput.hidden=true;document.body.append(captionInput);
 addControl('subtitle',()=>captionInput.click());
 captionInput.addEventListener('change',()=>{const f=captionInput.files?.[0];if(!f)return;[...v.querySelectorAll('track[data-aurora]')].forEach(t=>t.remove());const tr=document.createElement('track');tr.kind='subtitles';tr.label='Subtitles';tr.srclang='en';tr.src=URL.createObjectURL(f);tr.default=true;tr.dataset.aurora='1';v.append(tr);tr.track.mode='showing';status('Subtitle track loaded')});
 // Add/remove controls; do not let editor mode swallow ordinary button clicks.
 document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>{const target=el(b.dataset.add);if(target){target.classList.remove('hidden');target.style.display='flex';status(b.dataset.add+' added to player layout')}}));
 document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>{const target=el(b.dataset.add);if(target){['nw','ne','sw','se'].forEach(c=>{if(!target.querySelector('.handle[data-corner="'+c+'"]')){const q=document.createElement('i');q.className='handle';q.dataset.corner=c;target.append(q)}})}}));
 // Edit mode is explicit. Selecting a control from designer does not accidentally activate it.
 window.__auroraLayoutEdit=false;
 const editBtn=el('editToggle');if(editBtn)editBtn.addEventListener('click',()=>{window.__auroraLayoutEdit=!window.__auroraLayoutEdit;status(window.__auroraLayoutEdit?'Layout edit: drag controls':'Playback mode: buttons are clickable')});
 // In edit mode, suppress button actions after a drag; the original pointer handlers handle move/resize.
 // Edit and resize gestures are handled by the primary pointer controller.
 // Layout save/reset includes button visibility and style. Keep compatibility with earlier saved layouts.
 const save=el('save');if(save)save.addEventListener('click',()=>{const data={};document.querySelectorAll('.control').forEach(b=>data[b.id]={left:b.style.left,top:b.style.top,right:b.style.right,bottom:b.style.bottom,width:b.style.width,height:b.style.height,opacity:b.style.opacity,color:b.style.color,background:b.style.background,borderRadius:b.style.borderRadius,display:b.classList.contains('hidden')?'none':'flex'});localStorage.setItem('aurora-layout-v5',JSON.stringify(data));status('Layout saved on this device')});
 const reset=el('reset');if(reset)reset.addEventListener('click',()=>{localStorage.removeItem('aurora-layout-v5');location.reload()});
 if(saved)Object.entries(saved).forEach(([id,st])=>{const b=el(id);if(!b)return;Object.assign(b.style,{left:st.left,top:st.top,right:st.right,bottom:st.bottom,width:st.width,height:st.height,opacity:st.opacity,color:st.color,background:st.background,borderRadius:st.borderRadius});if(st.display==='none')b.classList.add('hidden');else if(st.display==='flex')b.classList.remove('hidden')});
 // Fix play/pause glyph and volume slider sync.
 v.addEventListener('play',()=>{if(el('play'))el('play').textContent='Ⅱ'});
 v.addEventListener('pause',()=>{if(el('play'))el('play').textContent='▶'});
 v.addEventListener('volumechange',()=>{if(el('volRange'))el('volRange').value=v.muted?0:v.volume;if(el('volume'))el('volume').textContent=v.muted?'🔇':'🔊'});
 v.addEventListener('timeupdate',()=>{if(el('current'))el('current').textContent=fmt(v.currentTime);if(el('duration'))el('duration').textContent=fmt(v.duration)});
 // Extra controls should have visible resize handles in edit mode.
 // Four-corner resize handles are installed by the main layout editor.
})();
