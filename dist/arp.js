let arpState=null;
function cancelArp(){arpState=null}
function syncArp(){
 cancelArp();
 const enabled=$('arp').checked;
 $('arpOptions').hidden=!enabled;
 $('arpInfo').textContent=tr(enabled?'La primera gota inicia el arpegio. Una nota más aguda lo hace subir un paso y una más grave lo hace bajar. Si se repite, suena el mismo paso. Al salir del rango, el arpegio vuelve por el otro extremo.':'Una nota por gota.');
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
   // Repeat the same voicing in each selected octave, folding by whole octaves only.
   const octaves=Number($('range').value), low=notes[0], width=12*octaves;
   const span=12*(1+Math.floor((tones[tones.length-1]-input)/12));
   const loop=Array.from({length:span%width===0?1:octaves},(_,cycle)=>
     tones.map(note=>low+(note-low+cycle*span)%width)
   ).flat();
   arpState={previous:input,position:0,loop};
 }
 const s=arpState,n=s.loop.length;
 s.position=(s.position+Math.sign(input-s.previous)+n)%n;
 s.previous=input;
 const midi=s.loop[s.position];
 const key=notes.includes(midi)?notes.indexOf(midi):notes.findIndex(note=>(midi-note)%12===0);
 soundKey(key,midi,velocity,t)
}
