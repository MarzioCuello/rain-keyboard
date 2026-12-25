// Run from the repository root with node --test tests/preflight.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=name=>fs.readFileSync('dist/'+name,'utf8');
function sandbox(){
  const elements={},events={};
  const element=()=>({
    value:'',children:[],style:{},classList:{toggle(){}},parentElement:{classList:{toggle(){}}},
    getContext(){return {}},addEventListener(){},pause(){},load(){},removeAttribute(){},
    setAttribute(){},append(){},replaceChildren(){}
  });
  const document={getElementById:id=>elements[id]??=element(),createElement:element,addEventListener(){}};
  const context=vm.createContext({document,console,Blob,performance,navigator:{},
    window:{matchMedia:()=>({matches:false}),addEventListener:(name,f)=>events[name]=f},
    requestAnimationFrame:fn=>fn()
  });
  const run=code=>vm.runInContext(code,context);
  for(const script of ['i18n.js','app.js','arp.js'])run(read(script));
  run("names=spanishNotes; $('framing').value='auto'; $('range').value='1'");
  return {run,events}
}
test('system locale, fallback and explicit overrides',()=>{
 const {run}=sandbox();
 for(const [pref,list,result] of [['auto',['es-UY'],'es'],['auto',['en-GB'],'en'],['auto',['pt-BR','es'],'es'],['auto',['fr'],'en'],['es',['en'],'es'],['en',['es'],'en']]){
   assert.equal(run('resolveLocale('+JSON.stringify(pref)+','+JSON.stringify(list)+')'),result)
 }
 assert.equal(run("locale='en';tr('Grabación')"),'Recording');
});
test('unique markup IDs and local assets',()=>{
 const html=read('index.html');
 const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]);
 assert.equal(ids.length,new Set(ids).size);
 for(const [,path] of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g))assert.ok(read(path).length);
 new vm.Script(read('player.js'));
});
test('stop invalidates pending camera access before permission prompt',async()=>{
 const {run}=sandbox();
 await run(`(async()=>{
   let done; unlockAudio=()=>new Promise(resolve=>done=resolve);
   let calls=0;navigator.mediaDevices={getUserMedia(){calls++}};
   const pending=startCamera();stop();done();await pending;
   if(mode!=='idle'||calls)throw Error('late camera request')
 })()`);
});
test('a late camera stream is released after stop',async()=>{
 const {run}=sandbox();
 await run(`(async()=>{
   let done,stopped=false; unlockAudio=async()=>{};
   navigator.mediaDevices={getUserMedia:()=>new Promise(resolve=>done=resolve)};
   const pending=startCamera();await Promise.resolve();stop();
   done({getTracks:()=>[{stop(){stopped=true}}]});await pending;
   if(!stopped||stream||mode!=='idle')throw Error('stale stream')
 })()`);
});
test('failed recording keeps the previous clip',async()=>{
 const {run}=sandbox();
 await run(`(async()=>{
   mode='demo';unlockAudio=async()=>{};recordAudio={stream:{getAudioTracks:()=>[]}};
   const saved=clip=new Blob(['saved']);canvas.captureStream=()=>({getVideoTracks:()=>[],getTracks:()=>[]});
   globalThis.MediaStream=class {};globalThis.MediaRecorder=class {start(){throw Error('unsupported')}};
   await startRecording();
   if(clip!==saved||$('share').hidden||recorder||recordPending)throw Error('lost clip')
 })()`)
});
test('each input advances one step and stays in range',()=>{
 const {run}=sandbox();
 run(`for(const modeName of Object.keys(modes))for(const size of [1,2])for(const n of [3,4,5,6]){
  notes=[60,62,64,65,67,69,71];$('arpScale').value=modeName;$('range').value=size;$('arpCount').value=n;
  let calls=0;cancelArp();soundKey=(_,m)=>{calls++;if(m<60||m>=60+size*12)throw Error('outside range')};
  for(let i=0;i<240;i++)arpeggiate(i%7,1,i);
  if(calls!==240)throw Error('extra notes')
 }`)
});
test('original framing stays fixed when the camera rotates during capture',()=>{
 const {run}=sandbox();
 run(`$('framing').value='native';resize(1280,720);recorder={};resize(720,1280);
 const crop=centerCrop(720,1280,false);
 if(canvas.width!==960||canvas.height!==540||crop.w/crop.h!==16/9)throw Error('recording resized')`)
});
test('stopping simulation before audio unlock prevents late playback',async()=>{
 const {run}=sandbox();
 await run(`(async()=>{
   let done;unlockAudio=()=>new Promise(resolve=>done=resolve);
   const pending=startDemo();stop();done();await pending;
   if(mode!=='idle')throw Error('stale simulation')
 })()`)
});
test('simultaneous arpeggio hits follow strength and alternate ties without dropping notes',()=>{
 const {run}=sandbox();
 const order=run(`let result=[];hit=i=>result.push(i);$('arp').checked=true;
 playFrame([0,1,2],[.4,.8,.6],100);
 playFrame([0,1],[1,1],200);playFrame([0,1],[1,1],300);
 $('arp').checked=false;playFrame([0,1],[.1,.9],400);result.join(',')`);
 assert.equal(order,'1,2,0,1,0,0,1,0,1')
});
test('calibration respects the image boundary and keeps the handles apart',()=>{
 const {run}=sandbox();
 run(`$('band').value=24;points=[{x:.1,y:.96},{x:.8,y:.95}];syncHandles();
 if(points[1].y!==.76||$('handle0x').max!==68||$('handle1x').min!==22)throw Error('bad range');
 $('handle0y').value=35;$('handle0y').oninput();if(points[0].y!==.35||prev!==null)throw Error('stale line')`)
});
