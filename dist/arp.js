let arpState=null;
function cancelArp(){arpState=null}
function syncArp(){
 cancelArp();
 const enabled=$('arp').checked;
 $('arpOptions').hidden=!enabled;
 $('arpInfo').textContent=enabled?'La primera gota inicia el arpegio. Una nota más aguda lo hace subir un paso y una más grave lo hace bajar. Si se repite, suena el mismo paso.':'Una nota por gota.';
}
$('arp').onchange=syncArp;
$('arpScale').onchange=syncArp;
$('arpCount').onchange=cancelArp;
function arpeggiate(index,velocity,t){
 const input=notes[index];
 if(!arpState){
   const follow=$('arpScale').value==='follow';
   const scale=modes[follow?$('mode').value:$('arpScale').value];
   const start=follow?index:0, base=follow?notes[0]:input;
   const tones=Array.from({length:Number($('arpCount').value)},(_,i)=>{
     const d=start+i*(scale.length===12?1:2);
     return base+scale[d%scale.length]+12*Math.floor(d/scale.length);
   });
   const span=12*(1+Math.floor((tones[tones.length-1]-input)/12));
   arpState={previous:input,position:0,tones,span};
 }
 const s=arpState,n=s.tones.length;
 s.position+=Math.sign(input-s.previous);
 s.previous=input;
 const cycle=Math.floor(s.position/n);
 let midi=s.tones[s.position-cycle*n]+cycle*s.span;
 while(midi>108)midi-=12;
 while(midi<21)midi+=12;
 const key=notes.includes(midi)?notes.indexOf(midi):notes.findIndex(note=>(midi-note)%12===0);
 soundKey(key,midi,velocity,t)
}
