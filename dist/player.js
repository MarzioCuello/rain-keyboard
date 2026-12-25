const player=$('player'), seek=$('seek');
let playbackStopped=false;
function timeLabel(sec){
 sec=Number.isFinite(sec)?Math.floor(sec):0;
 return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
}
function transport(){
 if(mode!=='file')return;
 const paused=video.paused;
 $('play').disabled=!paused;$('pause').disabled=paused;
 $('clock').textContent=timeLabel(video.currentTime)+' / '+timeLabel(video.duration);
 seek.disabled=!Number.isFinite(video.duration);
 seek.value=video.duration?1000*video.currentTime/video.duration:0;
}
function fileStatus(){
 if(mode!=='file')return;
 setStatus(video.paused?(playbackStopped?'Detenido':'En pausa'):'Reproduciendo',true);
 transport()
}
function playLocal(){
 clearError();playbackStopped=false;
 const id=generation;
 unlockAudio().catch(()=>{if(id===generation)showError('Tocá una tecla para habilitar el piano.')});
 try{
  video.play().then(()=>{if(id===generation)fileStatus()}).catch(e=>{
   if(id!==generation||e.name==='AbortError')return;
   fileStatus();showError(e.name==='NotAllowedError'?'Video cargado. Tocá reproducir para empezar.':'No se pudo reproducir este formato. Probá con un MP4 compatible.')
  })
 }catch(e){showError(e)}
}
function startFile(file){
 ++generation;release();clearError();mode='file';resetFrame();
 player.hidden=false;$('stop').textContent=tr('Cerrar');$('hint').textContent='';
 video.defaultMuted=true;video.muted=true;video.playsInline=true;video.loop=true;video.preload='auto';
 objectUrl=URL.createObjectURL(file);video.src=objectUrl;video.load();
 setStatus('Abriendo video…',true);transport();playLocal()
}
$('play').onclick=playLocal;
$('pause').onclick=()=>{video.pause();clearDetection();fileStatus()};
$('rewind').onclick=()=>{
 playbackStopped=true;video.pause();clearDetection();
 if(video.readyState)video.currentTime=0;
 if(recorder)finishRecording();
 fileStatus()
};
seek.oninput=()=>{if(Number.isFinite(video.duration)){playbackStopped=false;video.currentTime=video.duration*seek.value/1000;clearDetection();fileStatus()}};
for(const event of ['timeupdate','durationchange','loadedmetadata'])video.addEventListener(event,transport);
video.addEventListener('playing',fileStatus);
video.addEventListener('pause',()=>{if(mode==='file'&&video.paused){clearDetection();fileStatus()}});
video.addEventListener('error',()=>{if(mode==='file'&&video.error)showError('No se pudo leer el video. Probá con otro archivo MP4.')});
const drawer=document.querySelector('.settings');
function panel(title,detail,items){
 const section=document.createElement('section');section.className='card fold';
 const index=drawer.children.length;
 section.innerHTML='<button type="button" class="lid" aria-expanded="false" aria-controls="panel'+index+'"><span>'+title+'</span><small></small><i></i></button><div class="water" id="panel'+index+'" inert><div><div class="pad"></div></div></div>';
 const lid=section.firstChild, water=section.lastChild;
 section.querySelector('.pad').append(...items);
 const refresh=()=>section.querySelector('small').textContent=detail();
 document.addEventListener('localechange',refresh);document.addEventListener('input',refresh);document.addEventListener('change',refresh);
 section.openPanel=on=>{lid.setAttribute('aria-expanded',String(on));section.classList.toggle('opened',on);water.toggleAttribute('inert',!on)};
 lid.onclick=()=>{
   const open=!section.classList.contains('opened');
   for(const other of drawer.children)other.openPanel?.(other===section&&open);
   if(open&&drawer.scrollHeight>drawer.clientHeight){
     const target=()=>{drawer.scrollTop=section.offsetTop-drawer.offsetTop};
     requestAnimationFrame(target);water.addEventListener('transitionend',target,{once:true})
   }
 };
 drawer.append(section);refresh();return section
}
const [music,detection]=drawer.children;
drawer.replaceChildren();
const choice=id=>$(id).selectedOptions[0].textContent;
panel('Instrumento',()=>choice('root').split(' ')[0]+' · '+choice('mode'),[...music.querySelectorAll('.row2')]);
panel('Arpegiador',()=>$('arp').checked?$('arpCount').value+tr(' notas · Por gota'):tr('Apagado'),[music.querySelector('.arpBox')]);
panel('Detección',()=>$('sense').value+'%',[...detection.querySelectorAll('.field'),detection.querySelector('#calibration'),detection.querySelector('#gridToggle'),$('reset')]);
panel('Sonido',()=>$('vol').value+'%',[...music.querySelectorAll('.field')]);
const recordingDetail=()=>!$('recordTime').hidden?tr('● Grabando'):!$('share').hidden?tr('Compartir'):choice('framing');
const recording=panel('Grabación',recordingDetail,[document.querySelector('.recordbar')]);
panel('Guía rápida',()=>'',[document.querySelector('.help'),document.querySelector('footer')]);
drawer.append(document.querySelector('.language'));
new MutationObserver(()=>{
 recording.querySelector('small').textContent=recordingDetail()
}).observe(recording.querySelector('.recordbar'),{attributes:true,subtree:true,attributeFilter:['hidden']});
