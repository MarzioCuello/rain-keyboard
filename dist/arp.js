function degreesForArp(index,scale,base,direction,count=3){
 const stride=scale.length===12?1:2;
 const steps=Array.from({length:count},(_,i)=>i*stride*(direction==='down'?-1:1));
 if(direction==='bounce')steps.push(...steps.slice(1,-1).reverse());
 const n=scale.length;
 return steps.map(d=>{
   const degree=index+d, pos=(degree%n+n)%n;
   return {degree,midi:base+12*Math.floor(degree/n)+scale[pos]};
 });
}
let arpTimer=null, nextDrop=null;
function cancelArp(){clearTimeout(arpTimer);arpTimer=null;nextDrop=null}
function syncArp(){
 cancelArp();
 const enabled=$('arp').checked;
 $('arpOptions').hidden=!enabled;
 const follow=$('arpScale').value==='follow';
 const chromatic=(follow?$('mode').value:$('arpScale').value)==='chromatic';
 $('arpInfo').textContent=enabled?((follow?'Usa la escala del instrumento. ':'Cada gota es la tónica del modo elegido. ')+(chromatic?'Avanza por semitonos.':'Salta un grado entre notas.')+($('direction').value==='bounce'?' La vuelta repite las notas interiores.':'')):'Una nota por gota.';
}
$('arp').onchange=syncArp;
$('arpScale').onchange=syncArp;
$('arpCount').onchange=cancelArp;
$('direction').onchange=syncArp;
$('speed').oninput=()=>$('speedOut').textContent=$('speed').value+' BPM';
function arpeggiate(index,velocity,manual){
 if(manual)cancelArp();
 if(arpTimer!==null){nextDrop={index,velocity};return}
 const follow=$('arpScale').value==='follow';
 const scale=modes[follow?$('mode').value:$('arpScale').value];
 const phrase=degreesForArp(follow?index:0,scale,follow?notes[0]:notes[index],$('direction').value,Number($('arpCount').value));
 let cursor=0;
 function step(){
   if(cursor===phrase.length){
     const pending=nextDrop;cancelArp();
     if(pending)arpeggiate(pending.index,pending.velocity,false);
     return
   }
   const {degree,midi}=phrase[cursor];
   const key=follow?((degree%notes.length)+notes.length)%notes.length:
     (notes.includes(midi)?notes.indexOf(midi):notes.findIndex(n=>(midi-n)%12===0));
   soundKey(key,midi,velocity*(1-.36*cursor/(phrase.length-1)),performance.now());
   cursor++;
   arpTimer=setTimeout(step,15000/Number($('speed').value))
 }
 step()
}
