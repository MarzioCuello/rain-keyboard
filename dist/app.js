'use strict';
const $=id=>document.getElementById(id), canvas=$('screen'), ctx=canvas.getContext('2d'), video=$('video'), raw=document.createElement('canvas'), rc=raw.getContext('2d',{willReadFrequently:true});
const modes={chromatic:[0,1,2,3,4,5,6,7,8,9,10,11],ionian:[0,2,4,5,7,9,11],dorian:[0,2,3,5,7,9,10],phrygian:[0,1,3,5,7,8,10],lydian:[0,2,4,6,7,9,11],mixolydian:[0,2,4,5,7,9,10],aeolian:[0,2,3,5,7,8,10],locrian:[0,1,3,5,6,8,10],pentatonic:[0,2,4,7,9],minorPent:[0,3,5,7,10],harmonic:[0,2,3,5,7,8,11],whole:[0,2,4,6,8,10]};
let names;
const spanishNotes=['Do','Do♯','Re','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si'];
const defaultLine=(demo,portrait=false)=>demo?[{x:.045,y:.64},{x:.955,y:.68}]:portrait?[{x:.045,y:.52},{x:.955,y:.58}]:[{x:.045,y:.50},{x:.955,y:.62}];
let portraitFrame=null, linePresets={}, recorder=null, recordStream=null, recordAudio=null, recordStart=0, clip=null, recordChunks=[], recordPending=false, previousFraming='auto';
let points=defaultLine(false), notes=[], states=[], count=0, recent=[], mode='idle', stream=null, objectUrl=null, audio=null, master=null, compressor=null, voices=new Set(), prev=null, lastFrame=-1, lastAnalyze=0, previousTick=0, drops=[], flash=[], grid=true, drag=-1, generation=0;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), midiName=m=>names[m%12]+(Math.floor(m/12)-1);
function updateNotes(){
 invalidateView();

 syncArp();flash=[];recent=[];$('last').textContent='—';
  const root=+ $('root').value, start=(+$('octave').value+1)*12+root, octaves=+$('range').value, intervals=modes[$('mode').value];
  notes=[];for(let o=0;o<octaves;o++)for(const i of intervals)notes.push(start+i+o*12);$('keys').classList.toggle('dense',notes.length>16);
  states=notes.map(()=>({last:-1e9,above:false,hold:0,score:0,lit:0})); $('keys').replaceChildren(); 
  notes.forEach((n,i)=>{const b=document.createElement('button');b.className='key'+([1,3,6,8,10].includes(n%12)?' sharp':'');b.type='button';b.setAttribute('aria-label',midiName(n));b.innerHTML='<span>'+names[n%12]+'</span><small>'+(Math.floor(n/12)-1)+'</small>';b.addEventListener('pointerdown',e=>{e.preventDefault();unlockAudio().then(()=>hit(i,1,performance.now(),false)).catch(showError)});b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();unlockAudio().then(()=>hit(i,1,performance.now(),false)).catch(showError)}});$('keys').append(b)});prev=null;
}
function portraitWanted(){return $('framing').value==='portrait'||($('framing').value==='auto'&&window.matchMedia('(orientation: portrait)').matches)}
function setFrame(portrait){if(portraitFrame===portrait)return;if(portraitFrame!==null)linePresets[portraitFrame?'portrait':'native']=points.map(p=>({...p}));portraitFrame=portrait;points=(linePresets[portrait?'portrait':'native']||defaultLine(mode==='demo',portrait)).map(p=>({...p}));$('screen').parentElement.classList.toggle('portrait',portrait);clearDetection()}
function resetFrame(){linePresets={};points=defaultLine(mode==='demo',portraitWanted());portraitFrame=portraitWanted();$('screen').parentElement.classList.toggle('portrait',portraitFrame);clearDetection()}
function unlockAudio(){
  if(!audio){
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return Promise.reject(new Error('Este navegador no dispone de audio Web Audio.'));
    audio=new AC();master=audio.createGain();master.gain.value=(+$('vol').value/100)*.45;compressor=audio.createDynamicsCompressor();compressor.threshold.value=-19;compressor.ratio.value=5;master.connect(compressor);compressor.connect(audio.destination);if(audio.createMediaStreamDestination){recordAudio=audio.createMediaStreamDestination();compressor.connect(recordAudio)}
  }
  return audio.state==='running'?Promise.resolve():audio.resume();
}
function playNote(m,velocity){
  if(!audio||audio.state!=='running')return;
  const now=audio.currentTime, f=440*Math.pow(2,(m-69)/12), dur=+$('sustain').value/100, amp=.11+clamp(velocity,0,1)*.13;
  const voice=audio.createGain(); voice.gain.setValueAtTime(1,now); voice.connect(master); voices.add(voice);
  if(voices.size>24){const old=voices.values().next().value;old.gain.cancelScheduledValues(now);old.gain.setTargetAtTime(.0001,now,.015);voices.delete(old)}
  // A struck-string-like tone with quickly decaying upper partials.
  const partials=[[1,1,1],[2,.29,.56],[3,.15,.34],[4,.07,.22],[5,.035,.17],[7,.019,.12]];
  for(const [h,g,d] of partials){
    if(f*h>audio.sampleRate/2*.8)continue;
    const osc=audio.createOscillator(), env=audio.createGain(), end=now+Math.max(.10,dur*d*1.8);
    osc.type='sine';osc.frequency.value=f*h*Math.sqrt(1+.00018*h*h);
    env.gain.setValueAtTime(.0001,now);env.gain.exponentialRampToValueAtTime(amp*g,now+.006);env.gain.exponentialRampToValueAtTime(Math.max(.00011,amp*g*.12),now+Math.max(.04,dur*d*.33));env.gain.exponentialRampToValueAtTime(.0001,end);
    osc.connect(env);env.connect(voice);osc.start(now);osc.stop(end+.02);
  }
  setTimeout(()=>{voice.disconnect();voices.delete(voice)},(dur*1.8+.15)*1000);
}
function soundKey(i,midi,velocity,t){
 if(states[i]){states[i].lit=t+170;flash.push({i,t})}playNote(midi,velocity);
 recent=[midi,...recent.filter(x=>x!==midi)].slice(0,4);$('last').textContent=recent.map(midiName).join(' · ');
}
function hit(i,velocity,t,detected=true){
 if(!states[i])return;
 if(detected){states[i].last=t;count++;$('counter').textContent=count+tr(count===1?' gota':' gotas')}
 if($('arp').checked)arpeggiate(i,velocity,t);
 else soundKey(i,notes[i],velocity,t)
}
function setStatus(text,live=false){$('status').textContent=tr(text);$('dot').classList.toggle('live',live);$('stop').disabled=!live&&mode!=='loading';$('camera').disabled=mode==='loading'||recordPending||!!recorder;}
function showError(e){$('error').textContent=tr(e?.message||String(e));$('error').style.display='block'}
function clearError(){$('error').style.display='none'}
function clearDetection(){reverseTie=false;syncHandles();invalidateView();cancelArp();prev=null;lastFrame=-1;lastAnalyze=0;states.forEach(s=>{s.last=-1e9;s.above=false;s.hold=0;s.score=0;s.lit=0});flash=[]}
function release(){$('player').hidden=true;$('stop').textContent=tr('Detener');cancelArp();if(stream){stream.getTracks().forEach(track=>track.stop());stream=null}video.pause();video.srcObject=null;video.removeAttribute('src');video.load();if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl=null}}
function stop(){if(mode==='demo'){linePresets={};points=defaultLine(false,portraitWanted())}if(recorder||recordPending)finishRecording();generation++;release();mode='idle';clearDetection();setStatus('Listo para empezar');$('hint').textContent=tr('Alineá los extremos verdes con el goteo del toldo.')}
async function startCamera(){
  const id=++generation;if(mode==='demo'){linePresets={};points=defaultLine(false,portraitWanted())};release();clearError();mode='loading';setStatus('Solicitando cámara…');try{
    await unlockAudio();if(id!==generation)return;
    if(!navigator.mediaDevices?.getUserMedia)throw new Error('La cámara requiere una página HTTPS. Abrí el sitio directamente en el navegador.');
    const fresh=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30,max:60}}});
    if(id!==generation){fresh.getTracks().forEach(t=>t.stop());return}stream=fresh;video.srcObject=stream;video.muted=true;video.playsInline=true;await video.play();if(id!==generation)return;
    mode='camera';clearDetection();setStatus('Cámara en vivo',true);$('hint').textContent=tr('Arrastrá los círculos para ajustar la franja al goteo.');
    stream.getVideoTracks()[0].addEventListener('ended',()=>{if(id===generation&&mode==='camera')stop()});
  }catch(e){if(id!==generation)return;stop();showError(e.name==='NotAllowedError'?new Error('Permiso de cámara denegado. En tu navegador, permití la cámara para este sitio y volvé a intentar.'):e)}
}
async function startDemo(){const id=++generation;release();clearError();mode='loading';setStatus('Simulación');try{await unlockAudio()}catch(e){if(id===generation){stop();showError(e)}return}if(id!==generation)return;mode='demo';resetFrame();drops=Array.from({length:6},(_,i)=>({x:.09+i*.16,y:.1+i*.116,v:.00092,len:.105}));clearDetection();setStatus('Simulación',true);$('hint').textContent=tr('Gotas simuladas · ajustá la escala o la línea.')}
$('camera').onclick=startCamera;$('demo').onclick=startDemo;$('stop').onclick=stop;$('load').onclick=()=>{unlockAudio().catch(()=>{});$('file').value='';$('file').click()};$('file').onchange=e=>{if(e.target.files[0])startFile(e.target.files[0])};
$('reset').onclick=()=>{resetFrame()};$('gridToggle').onclick=()=>{grid=!grid;invalidateView();$('gridToggle').setAttribute('aria-pressed',String(grid));$('gridToggle').textContent=tr(grid?'Ocultar zonas':'Mostrar zonas')};
['root','mode','octave','range'].forEach(id=>$(id).addEventListener('change',updateNotes));
for(const id of ['vol','sustain','sense','band','delay'])$(id).addEventListener('input',()=>{const v=+$(id).value;$(id+'Out').textContent=id==='sustain'?(v/100).toLocaleString(locale,{minimumFractionDigits:1,maximumFractionDigits:2})+' s':id==='delay'?v+' ms':v+'%';if(id==='vol'&&master)master.gain.setTargetAtTime(v/100*.45,audio.currentTime,.02);if(id==='band')clearDetection()});
function pos(e){const r=canvas.getBoundingClientRect(), scale=Math.min(r.width/canvas.width,r.height/canvas.height), w=canvas.width*scale,h=canvas.height*scale;return {x:clamp((e.clientX-r.left-(r.width-w)/2)/w,0,1),y:clamp((e.clientY-r.top-(r.height-h)/2)/h,0,1)}}
canvas.addEventListener('pointerdown',e=>{const p=pos(e),dist=points.map(q=>Math.hypot((p.x-q.x)*canvas.width,(p.y-q.y)*canvas.height));drag=dist[0]<dist[1]?0:1;canvas.setPointerCapture(e.pointerId);movePoint(p)});
canvas.addEventListener('pointermove',e=>{if(drag!==-1)movePoint(pos(e))});
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{drag=-1;clearDetection()});
function syncHandles(){
 const maxY=100-Number($('band').value);
 points.forEach((p,i)=>{
   p.y=Math.min(p.y,maxY/100);
   for(const axis of ['x','y']){
     const input=$('handle'+i+axis);
     input.min=axis==='y'?0:i===0?1:Math.ceil(points[0].x*100+12-1e-8);
     input.max=axis==='y'?maxY:i===0?Math.floor(points[1].x*100-12+1e-8):99;
     input.value=Math.round(p[axis]*100);
   }
 })
}
for(const i of [0,1])for(const axis of ['x','y']){
 const input=$('handle'+i+axis);
 input.oninput=()=>{points[i][axis]=Number(input.value)/100;clearDetection()}
}
function movePoint(p){const other=points[1-drag], band=+$('band').value/100;points[drag]={x:drag===0?clamp(p.x,.01,other.x-.12):clamp(p.x,other.x+.12,.99),y:clamp(p.y,0,1-band)};clearDetection()}
function lineY(x){const [a,b]=points;return a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x)}
function landscapeWanted(){return $('framing').value==='landscape'||($('framing').value==='auto'&&!portraitWanted())}
function centerCrop(w,h,portrait){const original=!portrait&&!landscapeWanted();
if(original&&!recorder)return {x:0,y:0,w,h};
const ratio=original?canvas.width/canvas.height:portrait?9/16:16/9;let cw=w,ch=h;if(w/h>ratio)cw=h*ratio;else ch=w/ratio;return {x:(w-cw)/2,y:(h-ch)/2,w:cw,h:ch}}
function resize(w,h){if(recorder)return;const portrait=portraitWanted();setFrame(portrait);const width=portrait?720:landscapeWanted()?1280:Math.min(960,w),height=portrait?1280:landscapeWanted()?720:Math.max(120,Math.round(width*h/w));if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;prev=null}const aw=portrait?240:400,ah=Math.max(140,Math.round(aw*height/width));if(raw.width!==aw||raw.height!==ah){raw.width=aw;raw.height=ah;prev=null}}
function renderVideo(){const portrait=portraitWanted(),crop=centerCrop(video.videoWidth,video.videoHeight,portrait);resize(crop.w,crop.h);ctx.drawImage(video,crop.x,crop.y,crop.w,crop.h,0,0,canvas.width,canvas.height)}
function drawDemo(t,dt){
  resize(640,480);const w=canvas.width,h=canvas.height;
  if(mode!=='demo'){
  const bg=ctx.createLinearGradient(0,0,0,h);
  for(const [v,c] of [[0,'#0763d2'],[.31,'#32c8f9'],[.48,'#cffcff'],[.52,'#29bde2'],[.7,'#0085ba'],[1,'#003d83']])bg.addColorStop(v,c);
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  const light=ctx.createRadialGradient(.23*w,.34*h,0,.23*w,.34*h,.45*w);
  light.addColorStop(0,'#ffffffa8');light.addColorStop(1,'#ffffff00');ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
  ctx.save();ctx.translate(w*.5,h*.54);
  for(let k=1;k<=12;k++){
    ctx.beginPath();ctx.ellipse(0,0,w*k*k*.005,w*k*k*.00077,0,0,Math.PI*2);
    ctx.strokeStyle=k%2?'#ffffff8c':'#0038a337';ctx.lineWidth=k%2?2:4;ctx.stroke()
  }
  ctx.restore();
  function bubble(x,y,r,drop){
   ctx.save();ctx.translate(x*w,y*h);ctx.scale(r,r);ctx.beginPath();
   if(drop){ctx.moveTo(0,-1.85);ctx.bezierCurveTo(.15,-1.2,1,-.55,1,0);ctx.arc(0,0,1,0,Math.PI);ctx.bezierCurveTo(-1,-.55,-.15,-1.2,0,-1.85)}
   else ctx.arc(0,0,1,0,2*Math.PI);
   const g=ctx.createRadialGradient(-.32,-.43,.02,0,0,1.2);
   for(const [v,c] of [[0,'#fff'],[.16,'#ffffffad'],[.46,'#03baff49'],[.78,'#0054bfb8'],[.94,'#a1ffff'],[1,'#fff']])g.addColorStop(v,c);
   ctx.fillStyle=g;ctx.fill();ctx.lineWidth=.024;ctx.strokeStyle='#ffffffc9';ctx.stroke();
   ctx.beginPath();ctx.ellipse(-.43,-.35,.12,.29,.55,0,Math.PI*2);ctx.fillStyle='white';ctx.fill();ctx.restore()
  }
  const r=Math.min(w,h)*.096;bubble(.5,.34,r,true);
  bubble(.23,.23,r*.34);bubble(.74,.15,r*.5);bubble(.81,.34,r*.2);bubble(.16,.39,r*.15);
  }
  if(mode==='demo'){
    const night=ctx.createLinearGradient(0,0,w,h);
    night.addColorStop(0,'#031533');night.addColorStop(.55,'#08436b');night.addColorStop(1,'#000f29');
    ctx.fillStyle=night;ctx.fillRect(0,0,w,h);
    ctx.save();ctx.shadowColor='#6eeeff';ctx.shadowBlur=5;ctx.lineCap='round';

    if(Math.random()<dt*.007&&drops.length<35){drops.push({x:.06+Math.random()*.88,y:-.12,v:.0006+Math.random()*.00055,len:.065+Math.random()*.075})}
    for(const d of drops){d.y+=d.v*dt;ctx.strokeStyle='#fff';ctx.lineWidth=w*.0055;ctx.beginPath();ctx.moveTo(d.x*w,d.y*h);ctx.lineTo(d.x*w,(d.y+d.len)*h);ctx.stroke()}
    ctx.restore();drops=drops.filter(d=>d.y<1.08);
  }else{ctx.fillStyle='#eaffff';ctx.font='15px system-ui';ctx.textAlign='center';ctx.fillText(tr('La lluvia se convierte en sonido'),w/2,h*.86)}
}
function bandPlan(w,h,bh){
  const [a,b]=points, left=Math.max(4,Math.floor(a.x*w)),right=Math.min(w-5,Math.ceil(b.x*w));
  const starts=new Int32Array(right-left),keys=new Uint8Array(right-left);
  let top=h,bottom=0;
  for(let x=left;x<right;x++){
    const y=clamp(Math.round(lineY(x/w)*h),1,h-bh-2);
    starts[x-left]=y;top=Math.min(top,y);bottom=Math.max(bottom,y+bh);
    keys[x-left]=clamp(Math.floor((x/w-a.x)/(b.x-a.x)*notes.length),0,notes.length-1);
  }
  // Include the three pixels on either side used to measure local contrast.
  const width=right-left+6;
  for(let i=0;i<starts.length;i++)starts[i]=4*((starts[i]-top)*width+i+3);
  return {x:left-3,top,width,height:bottom-top,starts,keys,bh,scores:new Float32Array(notes.length),gray:new Uint8Array(starts.length*bh)};
}
function luminance(d,j){return (d[j]*77+d[j+1]*150+d[j+2]*29)>>8}
// Within a frame there are no sub-frame timestamps. Use signal strength,
 // alternating exact ties, only for the reactive arpeggiator.
let reverseTie=false;
function playFrame(indices,scores,t){
 if(indices.length>1&&$('arp').checked){
   indices.sort((a,b)=>scores[b]-scores[a]||(reverseTie?b-a:a-b));
   reverseTie=!reverseTie
 }
 for(const i of indices)hit(i,clamp(scores[i]/2,.25,1),t)
}
function analyze(t){
  if(t-lastAnalyze<25||drag!==-1)return;lastAnalyze=t;
  const w=raw.width,h=raw.height,bh=Math.max(6,Math.round(h*+$('band').value/100));
  const fresh=!prev||prev.bh!==bh||prev.scores.length!==notes.length;
  if(fresh)prev=bandPlan(w,h,bh);
  const {x,top,width,height,starts,keys,scores,gray}=prev;
  rc.drawImage(canvas,0,0,w,h);
  const d=rc.getImageData(x,top,width,height).data;
  const sens=+$('sense').value/100, threshold=37-23*sens, contrast=44-23*sens, peak=88-50*sens, minVertical=Math.max(2,Math.round(bh*(.37-.14*sens)));
  scores.fill(0);
  let moving=0,sampled=0;
  for(let col=0;col<starts.length;col++){
    let evidence=0,strongest=0,vertical=0,maxVertical=0;
    for(let j=starts[col],end=j+bh*width*4;j<end;j+=width*4){
      const lum=luminance(d,j),delta=lum-gray[sampled];
      gray[sampled++]=lum;
      if(Math.abs(delta)>threshold*1.7)moving++;
      if(delta<=threshold){vertical=0;continue}
      const thin=lum-(luminance(d,j-12)+luminance(d,j+12))/2;
      if(thin>contrast){evidence+=Math.min(2.8,delta/(threshold+3));strongest=Math.max(strongest,thin);vertical++;maxVertical=Math.max(maxVertical,vertical)}else vertical=0;
    }
    if(evidence<2.2||maxVertical<minVertical||strongest<peak)continue;
    const i=keys[col],v=evidence/Math.max(4,bh*.46)+strongest/220;
    scores[i]=Math.max(scores[i],v);
  }
  if(fresh)return;
  // Exclude broad frame shifts and abrupt exposure variations.
  if(moving/Math.max(1,sampled)>.30){states.forEach(s=>{s.above=false;s.hold=0;s.score=0});return}
  const triggered=[];
  const limit=1.8-sens*.92, delay=+$('delay').value, repeat=$('streamMode').value==='repeat';
  for(let i=0;i<states.length;i++){
    const s=states[i],v=scores[i], active=v>limit;
    s.score=.45*s.score+.55*v;
    if(active)s.hold=t+Math.min(130,delay*.7);
    const eligible=active&&(repeat||!s.above);
    if(eligible&&t-s.last>=delay)triggered.push(i);
    if(active)s.above=true;else if(t>s.hold)s.above=false;
  }
  playFrame(triggered,scores,t);
}
function drawOverlay(t){
  const w=canvas.width,h=canvas.height,[a,b]=points,bh=+$('band').value/100*h,n=notes.length;
  ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
  if(grid){for(let i=0;i<n;i++){const x0=a.x+(b.x-a.x)*i/n,x1=a.x+(b.x-a.x)*(i+1)/n,y0=lineY(x0)*h,y1=lineY(x1)*h,active=states[i].lit>t;ctx.beginPath();ctx.moveTo(x0*w,y0);ctx.lineTo(x1*w,y1);ctx.lineTo(x1*w,y1+bh);ctx.lineTo(x0*w,y0+bh);ctx.closePath();ctx.fillStyle=active?'rgba(143,250,209,.49)':i%2?'rgba(119,226,195,.08)':'rgba(119,226,195,.14)';ctx.fill();ctx.strokeStyle='rgba(169,243,221,.4)';ctx.lineWidth=.8;ctx.stroke();if(n<=14){ctx.font='bold '+Math.max(10,w/76)+'px system-ui';ctx.textAlign='center';ctx.fillStyle=active?'#eafff7':'#c6e7de';ctx.fillText(names[notes[i]%12],(x0+x1)*w/2,(y0+y1)/2+bh*.73)}}}
  ctx.strokeStyle='#9ce7ce';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(a.x*w,a.y*h);ctx.lineTo(b.x*w,b.y*h);ctx.stroke();ctx.setLineDash([4,4]);ctx.globalAlpha=.75;ctx.beginPath();ctx.moveTo(a.x*w,a.y*h+bh);ctx.lineTo(b.x*w,b.y*h+bh);ctx.stroke();ctx.globalAlpha=1;ctx.setLineDash([]);
  for(const p of points){ctx.beginPath();ctx.arc(p.x*w,p.y*h,Math.max(9,w*.013),0,Math.PI*2);ctx.fillStyle='#a4f5d8';ctx.fill();ctx.strokeStyle='#16483e';ctx.lineWidth=2;ctx.stroke()}
  flash=flash.filter(f=>t-f.t<450);for(const f of flash){const x=a.x+(b.x-a.x)*(f.i+.5)/n,y=lineY(x),age=(t-f.t)/450;ctx.globalAlpha=1-age;ctx.strokeStyle='#b4ffdd';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x*w,y*h+bh*.5,4+age*23,0,Math.PI*2);ctx.stroke()}
  ctx.restore();
  const buttons=$('keys').children;
  for(let i=0;i<states.length;i++){
    const active=states[i].lit>t;
    if(active!==!!states[i].illuminated){buttons[i].classList.toggle('active',active);states[i].illuminated=active}
  }
}
let viewDirty=true,paintedMode='';
function invalidateView(){viewDirty=true}
for(const event of ['loadeddata','seeked','pause','resize','playing'])video.addEventListener(event,invalidateView);
window.addEventListener('resize',invalidateView);
document.addEventListener('visibilitychange',invalidateView);
function loop(t){
 const dt=Math.min(60,t-(previousTick||t));previousTick=t;
 const still=mode==='idle'||(mode==='file'&&video.paused&&!video.seeking);
 if(still&&!viewDirty&&paintedMode===mode&&!flash.length&&!recorder&&!recordPending){
   requestAnimationFrame(loop);return
 }
 paintedMode=mode;
 viewDirty=false;
 try{
   if((mode==='camera'||mode==='file')&&video.readyState>=2&&video.videoWidth){
     renderVideo();
     if(!video.paused&&!video.seeking&&video.currentTime!==lastFrame){lastFrame=video.currentTime;analyze(t)}
   }else if(mode==='file'){ctx.fillStyle='#052647';ctx.fillRect(0,0,canvas.width,canvas.height)}else{drawDemo(t,dt);if(mode==='demo')analyze(t)}
   drawOverlay(t);if(recorder||recordPending){drawRecordOverlay(t);invalidateView()}
 }catch(e){console.warn(e);if(mode!=='idle'){stop();showError(e)}}
 requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(recorder||recordPending)finishRecording();if(mode==='file')video.pause();clearDetection();}else if(audio&&audio.state!=='running'&&mode!=='idle')audio.resume().catch(()=>{})});
window.addEventListener('pagehide',()=>{if(mode!=='idle'||recordPending)stop()});
function drawRecordOverlay(t){
  const w=canvas.width,h=canvas.height,unit=Math.min(w,h*.65);ctx.save();const g=ctx.createLinearGradient(0,h*.83,0,h);g.addColorStop(0,'rgba(2,25,45,0)');g.addColorStop(1,'rgba(4,39,60,.88)');ctx.fillStyle=g;ctx.fillRect(0,h*.83,w,h*.17);
  ctx.textAlign='center';ctx.fillStyle='#d6fbff';ctx.font='600 '+Math.round(unit*.034)+'px system-ui';ctx.fillText(tr('Piano de lluvia'),w/2,h*.9);ctx.fillStyle='#d8ffaf';ctx.font='700 '+Math.round(unit*.063)+'px system-ui';ctx.fillText(recent.slice(0,3).map(midiName).join('  ·  ')||'♪',w/2,h*.946);ctx.font='500 '+Math.round(unit*.027)+'px system-ui';ctx.fillStyle='#d7f9ff';const label=$('root').selectedOptions[0].textContent+' · '+$('mode').selectedOptions[0].textContent;ctx.fillText(label,w/2,h*.977);ctx.restore();
  if(recordStart){const seconds=Math.floor((t-recordStart)/1000);$('recordTime').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')}
}
function setRecordUI(active){$('rec').classList.toggle('recording',active);$('rec').textContent=tr(active?'■ Terminar':'● Grabar pantalla');$('framing').disabled=active;$('recordTime').hidden=!active;$('rec').disabled=false;for(const id of ['camera','demo','load'])$(id).disabled=active}
function recorderType(){const types=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];return types.find(t=>!MediaRecorder.isTypeSupported||MediaRecorder.isTypeSupported(t))||''}
let recordAttempt=0;
async function startRecording(){
  if(recorder||recordPending)return;
  clearError();if(mode==='file'&&(video.paused||video.readyState<2||video.seeking)){showError('Reproducí el video antes de grabar.');return}if(mode==='idle'||mode==='loading'){showError('Primero activá la cámara, el simulador o un video.');return}
  if(typeof MediaRecorder==='undefined'||typeof canvas.captureStream!=='function'){showError('Este navegador no permite grabar la vista desde la web. Usá la grabación de pantalla de tu dispositivo.');return}
  const attempt=++recordAttempt,sourceId=generation;setRecordUI(true);$('rec').disabled=true;recordPending=true;previousFraming=$('framing').value;if(previousFraming==='auto')$('framing').value=portraitWanted()?'portrait':'landscape';$('framing').disabled=true;setFrame(portraitWanted());
  try{
    await unlockAudio();if(attempt!==recordAttempt)return;if(!recordAudio)throw new Error('No se puede capturar el audio del instrumento en este navegador.');
    // Allow a frame to be drawn at the selected dimensions before capturing.
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    if(attempt!==recordAttempt)return;
    if(!recordPending||mode==='idle'||generation!==sourceId)throw new Error('La grabación no pudo comenzar.');
    recordStream=canvas.captureStream(30);const combined=new MediaStream([...recordStream.getVideoTracks(),...recordAudio.stream.getAudioTracks()]);const mimeType=recorderType();
    try{recorder=new MediaRecorder(combined,mimeType?{mimeType,videoBitsPerSecond:4500000}: {videoBitsPerSecond:4500000})}catch(e){recorder=new MediaRecorder(combined)}
    recordChunks=[];let bytes=0,failed=false;$('share').hidden=true;
    recorder.ondataavailable=e=>{if(e.data?.size){recordChunks.push(e.data);bytes+=e.data.size;if(recorder?.state==='recording'&&(bytes>=96*1024*1024||performance.now()-recordStart>=180000)){finishRecording();showError('Se alcanzó el límite de grabación.')}}};
    recorder.onerror=e=>{failed=true;showError(e.error||new Error('Error al grabar.'));if(recorder?.state!=='inactive')finishRecording()};
    recorder.onstop=()=>{const mime=recorder?.mimeType||recordChunks[0]?.type||'video/mp4';const result=new Blob(recordChunks,{type:mime});if(result.size&&!failed)clip=result;recordStream?.getTracks().forEach(t=>t.stop());recordStream=null;recorder=null;recordPending=false;recordStart=0;recordChunks=[];setRecordUI(false);$('framing').value=previousFraming;setFrame(portraitWanted());$('share').hidden=!clip?.size;if(failed)return;if(!result.size)showError('La grabación quedó vacía. Probá de nuevo.');else {$('hint').textContent=tr('Video listo. Compartilo o guardalo para Instagram.')}};
    recorder.start(1000);recordPending=false;recordStart=performance.now();$('recordTime').textContent='00:00';setRecordUI(true);
  }catch(e){if(attempt!==recordAttempt)return;recordStream?.getTracks().forEach(t=>t.stop());recordStream=null;recorder=null;recordPending=false;recordStart=0;$('framing').value=previousFraming;setFrame(portraitWanted());setRecordUI(false);$('share').hidden=!clip?.size;showError(e)}
}
function finishRecording(){if(recorder&&recorder.state!=='inactive'){ $('rec').disabled=true;try{recorder.stop()}catch(e){showError(e)}}else if(recordPending){recordAttempt++;recordPending=false;$('framing').value=previousFraming;setRecordUI(false);setFrame(portraitWanted())}}
$('rec').onclick=()=>recorder?finishRecording():startRecording();
$('share').onclick=async()=>{if(!clip?.size)return;const type=clip.type.split(';')[0],ext=type.includes('mp4')?'mp4':'webm',filename='rain-keyboard.'+ext;try{const file=new File([clip],filename,{type});if(navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:tr('Piano de lluvia')});return}}catch(e){if(e.name==='AbortError')return}const url=URL.createObjectURL(clip),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)};
$('framing').onchange=()=>{setFrame(portraitWanted());clearDetection()};
window.addEventListener('DOMContentLoaded',()=>{updateNotes();requestAnimationFrame(loop)});
