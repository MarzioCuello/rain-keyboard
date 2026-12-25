function degreesForArp(index,scale,base,direction){
 const steps=direction==='down'?[0,-2,-4]:direction==='bounce'?[0,2,4,2]:[0,2,4];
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
 $('arpInfo').textContent=enabled?'Cada gota inicia un arpegio de la escala. Con lluvia intensa, sigue la última gota.':$('mode').value==='chromatic'?'Al activarlo, pasás a la escala mayor de tu tonalidad.':'Una nota por gota.';
}
$('arp').onchange=()=>{
 if($('arp').checked&&$('mode').value==='chromatic'){$('mode').value='ionian';updateNotes()}
 syncArp()
};
$('direction').onchange=cancelArp;
$('speed').oninput=()=>$('speedOut').textContent=$('speed').value+' BPM';
function arpeggiate(index,velocity,manual){
 if(manual)cancelArp();
 if(arpTimer!==null){nextDrop={index,velocity};return}
 const phrase=degreesForArp(index,modes[$('mode').value],notes[0],$('direction').value);
 let cursor=0;
 function step(){
   if(cursor===phrase.length){
     const pending=nextDrop;cancelArp();
     if(pending)arpeggiate(pending.index,pending.velocity,false);
     return
   }
   const {degree,midi}=phrase[cursor];
   soundKey((degree+notes.length)%notes.length,midi,velocity*(1-.12*cursor),performance.now());
   cursor++;
   arpTimer=setTimeout(step,15000/Number($('speed').value))
 }
 step()
}
