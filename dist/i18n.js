// Spanish is the source language. Keep the system preference separate from the resolved locale.
const translations = {
 'Ajuste fino de la línea':'Fine-tune detection line',
 'Posición horizontal · extremo izquierdo':'Left handle · horizontal position',
 'Altura · extremo izquierdo':'Left handle · height',
 'Posición horizontal · extremo derecho':'Right handle · horizontal position',
 'Altura · extremo derecho':'Right handle · height',
 "activá la cámara trasera y mantené el celular fijo, en vertical u horizontal. En vertical se recorta el centro a formato 9:16. Arrastrá los dos círculos verdes para que la franja quede justo debajo del borde inclinado del toldo, sin incluir el techo. Cada división es una nota, de grave a aguda. Si toca por movimiento del fondo, bajá la sensibilidad y estrechá la franja. Tocá las teclas para probar el sonido. Elegí la orientación arriba. En Grabación, podés guardar o compartir la imagen del instrumento con el sonido del piano.":'Keep the camera steady. Drag the two handles just below the dripping edge. Each zone plays a note from low to high. Reduce sensitivity or narrow the band if the background triggers notes. Tap the keys to test the sound. Choose orientation at the top. Recording captures the instrument view and piano audio.',
 'Piano de lluvia':'Rain Keyboard',
 'Orientación del video':'Video orientation','Orientación auto':'Auto orientation',
 'Vertical 9:16':'Portrait 9:16','Horizontal 16:9':'Landscape 16:9',
 'Listo para empezar':'Ready','0 gotas':'0 drops',' gota':' drop',' gotas':' drops',
 'Vista de cámara y línea de detección ajustable':'Camera preview and adjustable detection line',
 'Alineá los extremos verdes con el goteo del toldo.':'Align the green handles with the dripping edge.',
 'Reproductor':'Video player','Detener y volver al inicio':'Stop and rewind',
 'Reproducir':'Play','Pausar':'Pause','Posición del video':'Video position','Teclado de notas':'Piano keyboard',
 'Cámara':'Camera','Simular':'Simulate','Abrir video':'Open video','Detener':'Stop','Cerrar':'Close',
 '● Grabar pantalla':'● Record screen','■ Terminar':'■ Finish','Compartir':'Share','Últimas notas':'Recent notes',
 'Reiniciar línea':'Reset line','Instrumento':'Instrument','Tonalidad':'Key','Escala / modo':'Scale / mode',
 'Cromática':'Chromatic','Mayor · Jónico':'Major · Ionian','Dórico':'Dorian','Frigio':'Phrygian',
 'Lidio':'Lydian','Mixolidio':'Mixolydian','Menor · Eólico':'Minor · Aeolian','Locrio':'Locrian',
 'Pentatónica mayor':'Major pentatonic','Pentatónica menor':'Minor pentatonic','Menor armónica':'Harmonic minor','Tonos enteros':'Whole tone',
 'Octava inicial':'Starting octave','Extensión':'Range','1 octava':'1 octave','2 octavas':'2 octaves',
 'Arpegiador':'Arpeggiator','Escala del arpegio':'Arpeggio scale','Seguir instrumento':'Follow instrument',
 'Notas por arpegio':'Arpeggio notes','Volumen':'Volume','Resonancia':'Sustain','0,8 s':'0.8 s',
 'Detección':'Detection','Detección de gotas':'Drop detection','Sensibilidad':'Sensitivity','Altura de franja':'Band height',
 'Separación mínima':'Minimum gap','Goteo continuo':'Continuous flow','Solo impactos nuevos':'New hits only',
 'Repetir mientras cae':'Repeat while falling','Ocultar zonas':'Hide zones','Mostrar zonas':'Show zones',
 'Cómo usarlo:':'Quick start','Idioma':'Language','Automático':'Automatic','Sonido':'Sound','Grabación':'Recording',
 'Guía rápida':'Quick guide','Apagado':'Off',' notas · Por gota':' notes · Per drop','● Grabando':'● Recording',
 'La imagen se analiza en tu dispositivo. No se usa el micrófono ni se envía el video.':'Video is processed on your device. The microphone is never used and the video is never uploaded.',
 'Una nota por gota.':'One note per drop.',
 'La primera gota inicia el arpegio. Una nota más aguda lo hace subir un paso y una más grave lo hace bajar. Si se repite, suena el mismo paso. Al salir del rango, el arpegio vuelve por el otro extremo.':'The first drop starts the arpeggio. Higher notes move up one step, lower notes move down and repeated notes stay on the same step. The pattern wraps at the ends of the selected range.',
 'Detenido':'Stopped','En pausa':'Paused','Reproduciendo':'Playing','Abriendo video…':'Opening video…',
 'Tocá una tecla para habilitar el piano.':'Tap a key to enable audio.',
 'Video cargado. Tocá reproducir para empezar.':'Video loaded. Tap Play to start.',
 'No se pudo reproducir este formato. Probá con un MP4 compatible.':'Unsupported format. Try a compatible MP4.',
 'No se pudo leer el video. Probá con otro archivo MP4.':'Cannot read the video. Try another MP4.',
 'Este navegador no dispone de audio Web Audio.':'This browser does not support Web Audio.',
 'Solicitando cámara…':'Requesting camera…','Cámara en vivo':'Live camera',
 'La cámara requiere una página HTTPS. Abrí el sitio directamente en el navegador.':'Camera access requires HTTPS. Open the site directly in your browser.',
 'Arrastrá los círculos para ajustar la franja al goteo.':'Drag the handles to align the band with the drops.',
 'Permiso de cámara denegado. En tu navegador, permití la cámara para este sitio y volvé a intentar.':'Camera access denied. Allow camera access in your browser and try again.',
 'Simulación':'Simulation','Gotas simuladas · ajustá la escala o la línea.':'Simulated drops · adjust the scale or line.',
 'La lluvia se convierte en sonido':'Rain turns into sound',
 'Reproducí el video antes de grabar.':'Play the video before recording.',
 'Primero activá la cámara, el simulador o un video.':'Start the camera, simulator or a video first.',
 'Este navegador no permite grabar la vista desde la web. Usá la grabación de pantalla de tu dispositivo.':'Recording is unavailable here. Try your device’s screen recorder.',
 'No se puede capturar el audio del instrumento en este navegador.':'This browser cannot record the instrument audio.',
 'La grabación no pudo comenzar.':'Recording could not start.','Error al grabar.':'Recording error.',
 'La grabación quedó vacía. Probá de nuevo.':'Empty recording. Please try again.',
 'Video listo. Compartilo o guardalo para Instagram.':'Video ready. Share it or save it for Instagram.',
 'Se alcanzó el límite de grabación.':'Recording limit reached.',
 'La grabación se detiene a los 3 minutos o 96 MiB. Guardá el clip antes de grabar otro.':'Recording stops at 3 minutes or 96 MiB. Save your clip before recording another one.'
};
const englishNotes=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
function resolveLocale(preference,languages){
 if(['en','es'].includes(preference))return preference;
 return languages.map(code=>code.toLowerCase().split(/[-_]/)[0]).find(code=>code==='es'||code==='en')||'en';
}
let locale='es';
const tr=key=>locale==='en'&&Object.hasOwn(translations,key)?translations[key]:key;
function initializeLanguage(){
 const selector=$('language'), key='rain-keyboard.language';
 const staticLabels=[];
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
   const node=walker.currentNode, source=node.data.trim();
   if(source&&Object.hasOwn(translations,source)&&!node.parentElement.closest('#status,#hint,#counter,#error,#arpInfo,#gridToggle,#stop,#rec,small,output')){
     staticLabels.push(()=>{node.data=tr(source)})
   }
 }
 for(const el of document.querySelectorAll('[aria-label]')){
   const label=el.getAttribute('aria-label');
   staticLabels.push(()=>el.setAttribute('aria-label',tr(label)))
 }
 const roots=Array.from($('root').options,o=>o.textContent);
 try{const saved=localStorage.getItem(key);if(saved==='es'||saved==='en')selector.value=saved}catch{}
 function apply(){
   locale=resolveLocale(selector.value,navigator.languages?.length?navigator.languages:[navigator.language||'en']);
   document.documentElement.lang=locale;
   document.title=tr('Piano de lluvia');
   staticLabels.forEach(update=>update());
   names=locale==='en'?englishNotes:spanishNotes;
   roots.forEach((text,i)=>$('root').options[i].textContent=locale==='en'?names[i]:text);
   Array.from($('keys').children).forEach((button,i)=>{
     button.firstChild.textContent=names[notes[i]%12];button.setAttribute('aria-label',midiName(notes[i]))
   });
   $('last').textContent=recent.map(midiName).join(' · ')||'—';
   $('counter').textContent=count+tr(count===1?' gota':' gotas');
   $('gridToggle').textContent=tr(grid?'Ocultar zonas':'Mostrar zonas');
   $('stop').textContent=tr(mode==='file'?'Cerrar':'Detener');
   $('rec').textContent=tr(recorder?'■ Terminar':'● Grabar pantalla');
   $('sustainOut').textContent=(+$('sustain').value/100).toLocaleString(locale,{minimumFractionDigits:1,maximumFractionDigits:2})+' s';
   for(const id of ['status','hint','arpInfo','error']){
     const el=$(id),value=el.textContent;
     el.textContent=tr(Object.keys(translations).find(k=>translations[k]===value)||value)
   }
   document.dispatchEvent(new Event('localechange'));
   invalidateView()
 }
 selector.onchange=()=>{
   try{if(selector.value==='auto')localStorage.removeItem(key);else localStorage.setItem(key,selector.value)}catch{}
   apply()
 };
 window.addEventListener('languagechange',()=>{if(selector.value==='auto')apply()});
 apply()
}
document.addEventListener('DOMContentLoaded',initializeLanguage);
