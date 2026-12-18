(function(){'use strict';
var KEY='resistencia_v1';
var S=null, hist=[], buf=[];
function say(t,c){buf.push({t:t,c:c||'txt'});}

/* ================= utilidades ================= */
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();}
function joinEs(a){return a.length<=1?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];}
var STOP=new Set(['el','la','los','las','un','una','unos','unas','mi','tu','su','lo','le','me','te','se','de','del','que','y','por','favor']);
var PREP=new Set(['con','en','a','sobre','contra','para','hacia','dentro']);
var DIRS={n:'n',norte:'n',s:'s',sur:'s',e:'e',este:'e',o:'o',oeste:'o',u:'u',arriba:'u',d:'d',abajo:'d',afuera:'out',adentro:'in'};
var VERBDIR={entrar:'in',entra:'in',salir:'out',sal:'out',subir:'u',sube:'u',trepar:'u',trepa:'u',bajar:'d',baja:'d'};
var VERBS={};
function V(c,l){l.forEach(function(w){VERBS[w]=c;});}
V('go',['ir','ve','anda','caminar','camina','avanzar','avanza','correr','corre','entrar','entra','salir','sal','subir','sube','trepar','trepa','bajar','baja']);
V('look',['mirar','mira','m','l','ver','examinar','examina','x','observar','observa','revisar','revisa','inspeccionar','inspecciona','registrar','registra','buscar','busca']);
V('read',['leer','lee']);
V('take',['agarrar','agarra','tomar','toma','levantar','levanta','recoger','recoge','llevar','lleva','sacar','saca']);
V('drop',['dejar','deja','soltar','suelta','tirar','tira']);
V('inv',['inventario','i','inv']);
V('open',['abrir','abri','abre']);
V('close',['cerrar','cierra','cerra']);
V('wear',['ponerse','ponete','ponerme','poner','pone','poneme','vestir','vestirse','vestite','colocar','colocarse','calzar','calzarse','calzate']);
V('remove',['quitarse','quitate','quitar','quita','sacarse','sacate','desvestirse','desvestite']);
V('on',['encender','enciende','encende','prender','prende','activar','activa']);
V('off',['apagar','apaga']);
V('use',['usar','usa','utilizar','utiliza','aplicar','aplica']);
V('connect',['conectar','conecta','enchufar','enchufa','unir','une','acoplar','acopla','arreglar','arregla','reparar','repara','instalar','instala','empalmar','empalma']);
V('tune',['sintonizar','sintoniza','sintonia','frecuencia','tunear']);
V('listen',['escuchar','escucha','oir','oi']);
V('talk',['hablar','habla','charlar','charla','decir','deci','di','preguntar','pregunta','conversar','conversa','saludar','saluda']);
V('transmit',['transmitir','transmite','llamar','llama','gritar','grita']);
V('give',['dar','da','entregar','entrega','pasar','pasa','ofrecer','ofrece','regalar']);
V('hide',['esconderse','escondete','esconderme','esconder','ocultarse','ocultate','agacharse','agachate','agachar','cubrirse','cubrite']);
V('wait',['esperar','espera','z','aguardar','aguarda','quedarse','quedate']);
V('seal',['sellar','sella','pegar','pega','atar','ata','encintar','encinta']);
V('lead',['vamos','seguime','segui','seguir','venite','veni','acompaname']);
V('help',['ayuda','ayudame','help','comandos','instrucciones']);
V('hint',['pista','pistas','hint']);
V('undo',['deshacer','undo','volver']);
V('restart',['reiniciar','reinicio','restart','recomenzar']);
V('save',['guardar','save']);

/* ================= mundo ================= */
var R={
 living:{name:'Living',short:'el living',words:['living','sala','comedor'],exits:{n:'vereda',s:'cocina',o:'escritorio',e:'pasillo',out:'vereda'},
  d:function(){return 'Las cartas quedaron a medio jugar y el mate ya se enfrió. Tu pareja y los chicos están pegados al sillón, con el perro entre ellos, mirando la ventana sin decir nada. El router no tiene una sola luz y la tele es un espejo negro. Por la ventana entra un resplandor blanquecino que se arrastra lento por el techo.';}},
 cocina:{name:'Cocina',short:'la cocina',words:['cocina'],exits:{n:'living',s:'patio',out:'patio'},
  d:function(){return 'La heladera, muerta desde el apagón, todavía conserva el frío. Hay un cajón junto a la pileta y una alacena sobre la mesada. Al fondo, la puerta que da al patio: su vidrio esmerilado brilla con un blanco enfermizo.';}},
 escritorio:{name:'Tu escritorio',short:'tu escritorio',words:['escritorio','taller','shack','estudio'],exits:{e:'living'},
  d:function(){return 'Tu rincón de radioaficionado: el equipo de HF con las perillas quietas, la fuente de 12 voltios sin vida, un mapa de Saladillo con alfileres clavado en la pared. Todo huele a estaño y a mate. Hay un cajón con repuestos.';}},
 pasillo:{name:'Pasillo',short:'el pasillo',words:['pasillo'],dark:true,exits:{o:'living',e:'garage',s:'dormitorio'},
  dark_d:'El pasillo está completamente a oscuras. Tanteás la pared: al oeste el living, al este el garage, al sur el dormitorio.',
  d:function(){return 'Con la linterna, el pasillo es corto y angosto: fotos familiares en la pared, una puerta al sur y el garage al fondo.';}},
 dormitorio:{name:'Dormitorio',short:'el dormitorio',words:['dormitorio','pieza','cuarto'],dark:true,exits:{n:'pasillo'},
  dark_d:'Oscuro como boca de lobo. Sólo sabés que la cama está ahí. Una linterna ayudaría.',
  d:function(){return 'Tu cama sin hacer, el placard entreabierto y, sobre la cómoda, una foto enmarcada de tu tío Beto en medio de las colmenas.';}},
 garage:{name:'Garage',short:'el garage',words:['garage','cochera'],dark:true,exits:{o:'pasillo',n:'vereda',out:'vereda'},
  dark_d:'Olor a nafta y a cera de abejas. No se ve nada: ni el auto, ni las paredes. Necesitás luz.',
  d:function(){return 'Olor a nafta y a cera de abejas. El auto duerme con el capó cerrado. Hay un perchero con las cosas de tu tío Beto y un estante con una caja de herramientas. El portón de chapa, al norte, está cerrado, pero del otro lado se oye el zumbido.';}},
 patio:{name:'Patio',short:'el patio',words:['patio'],exposed:true,exits:{n:'cocina',e:'raul',u:'terraza',in:'cocina'},
  d:function(){return 'Un patio de baldosas, un limonero, la parrilla. Y encima de todo, la nevada: copos grandes, blancos, que brillan con luz propia y caen sin viento y sin apuro. Una escalera marinera sube a la terraza; en la medianera, al este, un portoncito de chapa da a lo de Don Raúl.';}},
 terraza:{name:'Terraza',short:'la terraza',words:['terraza','techo','azotea'],exposed:true,exits:{d:'patio',out:'patio'},
  d:function(){return 'Saladillo, a oscuras, hasta donde alcanza la vista: ni una luz, ni un semáforo, ni los faroles de la ruta. Sólo la nevada brillando sobre los techos como una segunda luna y, en el cielo, luces azules que se mueven en formación. A tu lado está el mástil de la antena.';}},
 raul:{name:'Casa de Don Raúl',short:'la casa de Don Raúl',words:['raul','casa','vecino'],exits:{o:'patio',out:'patio'},
  d:function(){
   if(S.fl.followers) return 'La cocina de Don Raúl, ahora vacía. La vela quedó apagada dentro del frasco.';
   return 'Una cocina chica, con una vela metida en un frasco para que no se vea desde afuera. Don Raúl, setenta y pico, jubilado de la cooperativa eléctrica y radioaficionado como vos, está sentado junto a un equipo de VHF, con la mano en el micrófono sin apretarlo. En el sofá duerme (o hace como que duerme) su nieta Cami, de nueve años, abrazada a un osito.';}},
 vereda:{name:'Vereda',short:'la vereda',words:['vereda','calle','frente'],exposed:true,emit:true,exits:{s:'living',e:'garage',n:'rivadavia',in:'living'},
  d:function(){
   var t='La calle de siempre, irreconocible: la vereda cubierta por un manto blanco que brilla, los autos sepultados hasta las ventanillas, el farol muerto. No se oye un solo ruido humano. Al norte, la calle Rivadavia y el centro. Al sur, tu puerta; al este, el portón del garage.';
   if(!S.fl.v1){S.fl.v1=true;t+='\n\nA lo lejos, un dron barre la cuadra con un haz azul. Todavía no te vio.';}
   return t;}},
 rivadavia:{name:'Calle Rivadavia',short:'calle Rivadavia',words:['rivadavia','centro'],exposed:true,emit:true,exits:{s:'vereda',o:'plaza'},
  d:function(){return 'La calle Rivadavia, vacía. Autos detenidos, la persiana de un comercio a medio bajar, una bicicleta caída. Bajo el manto blanco hay formas que preferís no mirar. El zumbido viene del oeste: de la plaza. Ahí se decide todo.';}},
 plaza:{name:'Plaza',short:'la plaza',words:['plaza'],exposed:true,emit:true,exits:{e:'rivadavia',s:'escuela'},
  d:function(){
   var t='La plaza principal. Árboles con las copas cargadas de nieve brillante, los bancos sepultados y, en el centro, el monumento: un pedestal ancho de granito con un prócer de bronce. Al sur, del otro lado, se adivina el Industrial.';
   if(S.fl.drone_gone) t+='\n\nEl dron se alejó hacia el norte. Por ahora, el camino está libre.';
   else if(S.fl.hidden) t+='\n\nEstás agachado detrás del pedestal. El zumbido sigue cerca.';
   else t+='\n\nUn dron del tamaño de una moto flota a diez metros del suelo y recorre la plaza con un haz azul, de punta a punta. Cruzar ahora es suicida. Necesitás cubrirte.';
   return t;}},
 escuela:{name:'El Industrial',short:'el Industrial',words:['industrial','escuela','tecnica','eest','colegio'],exits:{s:'plaza'},d:function(){return '';}}
};
var EXLBL={n:'N',s:'S',e:'E',o:'O',u:'arriba',d:'abajo'};

var O={};
function ob(id,o){o.id=id;o.w=o.w||[];O[id]=o;}
/* --- living --- */
ob('ventana',{at:'living',scen:1,w:['ventana','vidrio','cortina','persiana'],d:function(){S.fl.vio=true;return 'Corrés la cortina un palmo. Afuera no es nieve de verdad: son copos grandes que brillan, blancos como ceniza con luz propia. Caen despacio, sin viento, sobre el techo del auto del vecino, la vereda, el cantero. Un perro, quieto en la esquina, ya no se mueve. Más arriba, entre las copas del paraíso, un zumbido y una luz azul que barre las casas: un dron, grande, recorriendo la cuadra. No hace falta que alguien te explique que no se sale así.';},open:'Estás por abrirla y te detenés a tiempo. Mirar está bien; abrir, no.'});
ob('mesa',{at:'living',scen:1,w:['mesa','truco','cartas','naipes','mazo'],d:'Un mazo de cartas desparramado, a medio jugar. Tu amigo se fue corriendo a buscar a su familia justo antes de que se cortara todo. Ojalá haya llegado.'});
ob('router',{at:'living',scen:1,w:['router','modem','wifi','internet'],d:'Ni una luz. Hace una hora que "se cayó internet". Ahora sabés que no era el router.'});
ob('tele',{at:'living',scen:1,w:['tele','television','televisor','pantalla'],d:'Una pantalla negra donde te ves reflejado, con cara de no entender.'});
ob('mate',{at:'living',scen:1,w:['mate','termo','yerba'],d:'Frío. Y no es noche de mates.',noTake:'Está frío. No es momento.'});
ob('puerta_calle',{at:'living',scen:1,w:['puerta','calle','cerradura'],opens:'n',d:'La puerta de calle, con doble cerradura. Del otro lado, el zumbido y la luz blanca.'});
ob('mueble',{at:'living',scen:1,w:['mueble','cajon','aparador'],reveal:['linterna'],openTxt:'Abrís el cajón del mueble y revolvés entre carpetas, pilas viejas y facturas.'});
ob('linterna',{at:'living',in:'mueble',n:'una linterna',w:['linterna','lampara'],d:function(){return 'Una linterna grande, de tres pilas. Alumbra un montón; en una noche como esta, quizá demasiado.'+(S.fl.luz?' Está encendida.':'');}});
ob('familia',{at:'living',scen:1,w:['familia','pareja','chicos','hijos','nenes','pibes','perro','esposa','esposo'],noTake:'Están con vos, y se quedan acá: es el lugar más seguro. Hablales.',d:function(){return S.fl.casaOk?'Tu pareja y los chicos, con el perro, se acomodan bajo las mantas, lejos de la ventana. La casa está cerrada. Están tan seguros como se puede estar.':'Tu pareja abraza a los dos chicos en el sillón; el perro tiembla entre sus piernas. Nadie habla. El resplandor de la ventana se les mete en los ojos.';}});
ob('celular',{at:'living',n:'tu celular',w:['celular','telefono','movil','cel'],d:'Sin señal, sin datos, sin wifi. 71% de batería y ningún lugar al que llamar.'});
/* --- cocina --- */
ob('heladera',{at:'cocina',scen:1,w:['heladera','refrigerador','freezer'],d:'Muerta desde el apagón. Todavía está fría, pero se le nota la cuenta regresiva.'});
ob('cajon_cocina',{at:'cocina',scen:1,w:['cajon','cajones','pileta'],reveal:['cinta'],openTxt:'Abrís el cajón junto a la pileta: repasadores, cuchillos, una pila de bolsitas.'});
ob('cinta',{at:'cocina',in:'cajon_cocina',n:'un rollo de cinta de embalar',w:['cinta','embalar','rollo','adhesiva'],d:'Cinta de embalar, ancha y resistente. Sirve para cerrar cualquier cosa. Incluso un traje.'});
ob('alacena',{at:'cocina',scen:1,w:['alacena','armario','mesada'],reveal:['guantes'],openTxt:'Abrís la alacena: fideos, latas, un frasco de dulce de leche y, al fondo, los productos de limpieza.'});
ob('guantes',{at:'cocina',in:'alacena',n:'unos guantes de goma',w:['guantes','guante','amarillos'],wear:1,wearTxt:'Te calzás los guantes de goma, largos hasta el antebrazo.',d:'Guantes de goma amarillos, largos hasta el antebrazo. Los usás para lavar los platos.'});
ob('puerta_trasera',{at:'cocina',scen:1,w:['puerta','vidrio','patio','esmerilado'],opens:'s',d:'Vidrio esmerilado, del otro lado un resplandor que baja despacio. Es la salida al patio.'});
/* --- escritorio --- */
ob('radio',{at:'escritorio',scen:1,w:['radio','equipo','transceptor','hf','transmisor','estacion'],d:function(){
  var t='Tu equipo de HF, el corazón de este cuarto.';
  if(!S.fl.bat) t+=' Sin energía es un ladrillo con perillas. Atrás tiene la ficha de 12 voltios y el cable coaxil que sube hacia el techo.';
  else if(!S.fl.radio) t+=' Ya está conectado a la batería: sólo falta encenderlo.';
  else if(!S.fl.antena) t+=' Está encendido, pero el S-meter ni se mueve: la antena no entrega nada.';
  else if(!S.fl.tuned) t+=' Encendido, con estática. Falta sintonizar la frecuencia correcta.';
  else t+=' Sintonizado en 7120 kHz. De fondo, la voz de Marta repite su mensaje.';
  return t;}});
ob('fuente',{at:'escritorio',scen:1,w:['fuente','alimentacion','transformador'],d:'La fuente de 220 a 12 volts, muerta como todo lo demás. Necesitás 12 voltios que no dependan de la red eléctrica.'});
ob('cuaderno',{at:'escritorio',n:'un cuaderno de guardia',w:['cuaderno','libreta','guardia','libro','bitacora'],d:'Tu cuaderno de guardia, con la letra apretada de tantos años. La última página tiene una tabla subrayada dos veces:\n\nRED VECINAL DE EMERGENCIA\nBanda de 40 metros: 7120 kHz. Si se cae todo, escuchar a cualquier hora y NO transmitir salvo urgencia.\nParticipantes: Don Raúl (el vecino de al lado), el Industrial (tiene generador propio), la Cooperativa Eléctrica.'});
ob('pinzas',{at:'escritorio',n:'unos cables con pinzas cocodrilo',w:['cables','cable','pinzas','pinza','cocodrilo'],d:'Dos cables gruesos, uno rojo y uno negro, con pinzas cocodrilo. Hechos para conectar el equipo a una batería de auto.'});
ob('cajon_shack',{at:'escritorio',scen:1,w:['cajon','cajonera','repuestos'],reveal:['conector'],openTxt:'Abrís el cajón de repuestos: fusibles, estaño, fichas sueltas, una bolsita con tornillitos.'});
ob('conector',{at:'escritorio',in:'cajon_shack',n:'un conector PL-259',w:['conector','pl','ficha','macho','pl259'],d:'Un conector PL-259, de los que van en la punta de un cable coaxil. Un repuesto: siempre guardás uno.'});
ob('mapa',{at:'escritorio',scen:1,w:['mapa','pared','alfileres'],d:'Un mapa de Saladillo con alfileres de colores. Rojo: tu casa. Azul: la Cooperativa. Verde: el Industrial, unas cuadras al sur de la plaza, siguiendo la calle Rivadavia. Al margen, con tu letra: "si todo falla, el Industrial".'});
ob('handy',{at:'escritorio',n:'tu handy',w:['handy','walkie','portatil','vhf'],d:function(){return 'Un handy VHF con las pilas recién cargadas. Alcanza para hablar con unas pocas cuadras a la redonda.'+(S.fl.handy?' Está prendido, en recepción.':'');}});
/* --- dormitorio --- */
ob('foto',{at:'dormitorio',scen:1,w:['foto','fotografia','marco','retrato','tio','beto','comoda'],d:'El tío Beto, en su campo, entre las colmenas, con su traje blanco de apicultor. Atrás, con birome: "Dejé los trajes en tu garage por si acaso. Y no te olvides del respirador: el humo y el polvo no son amigos. B."'});
ob('cama',{at:'dormitorio',scen:1,w:['cama','placard','almohada'],d:'Sin hacer, como siempre. Esta noche nadie va a dormir.'});
/* --- garage --- */
ob('auto',{at:'garage',scen:1,w:['auto','coche','capo','motor','vehiculo'],reveal:['bateria'],openTxt:'Levantás el capó. Entre el motor y el filtro de aire está la batería, con los bornes cubiertos de sulfato.'});
ob('bateria',{at:'garage',in:'auto',n:'una batería de auto',w:['bateria','acumulador','bornes'],d:'12 voltios, pesada como una bolsa de cemento. Los bornes están ajustados con tuercas.'});
ob('herramientas',{at:'garage',scen:1,w:['caja','herramientas','estante','cajon'],reveal:['llave'],openTxt:'Abrís la caja de herramientas: destornilladores, un martillo, alicates, tarugos sueltos.'});
ob('llave',{at:'garage',in:'herramientas',n:'una llave inglesa',w:['llave','inglesa','herramienta'],d:'Una llave inglesa grande, ajustable. Sirve para aflojar tuercas.'});
ob('perchero',{at:'garage',scen:1,w:['perchero','percha','gancho','ganchos'],d:'Del perchero cuelgan las cosas que tu tío Beto dejó cuando abandonó las colmenas.'});
ob('traje',{at:'garage',n:'un traje de apicultor',w:['traje','apicultor','velo','mono','overol','blanco','sombrero'],wear:1,wearTxt:'Te metés en el traje blanco de apicultor, te calzás el sombrero y bajás el velo de malla. Pesa, pero te cubre de pies a cabeza.',d:'Traje blanco de apicultor, entero, de tela gruesa, con sombrero de ala ancha y velo de malla. Huele a humo y a cera. Cubre de la cabeza a los pies; sólo hay que cuidar que no quede un hueco en puños y tobillos.'});
ob('botas',{at:'garage',n:'unas botas de goma',w:['botas','bota','borcegos'],wear:1,wearTxt:'Te calzás las botas de goma, altas, de las de pisar barro.',d:'Botas de goma altas, de las de pisar barro.'});
ob('capas',{at:'garage',n:'tres capas de lluvia',w:['capas','capa','lluvia','impermeables','impermeable','ponchos','poncho'],d:'Tres capas de lluvia amarillas, con capucha. Solas no sirven; con cinta y un respirador, podrían salvar a alguien que no tenga traje.'});
ob('respiradores',{at:'garage',n:'una caja de respiradores',w:['respiradores','respirador','mascara','mascaras','barbijo','filtro','filtros'],wear:1,d:'Una caja con tres respiradores de media cara, de los que se usan para pintar, con filtro de partículas.'});
ob('porton',{at:'garage',scen:1,w:['porton','chapa'],opens:'n',d:'El portón de chapa. Del otro lado se oye la nevada caer como una lluvia sin ruido.'});
/* --- exteriores --- */
ob('copos',{ev:1,scen:1,w:['copos','copo','nieve','nevada','ceniza','caida'],d:'Copos grandes, de un blanco que no es de este mundo. Caen despacio. Un solo contacto con la piel desnuda y no hace falta que termines de pensar la frase.'});
ob('dron',{ev:1,scen:1,w:['dron','drones','drone','haz','luz'],d:function(){return (S.room==='terraza'?'Desde acá se ven al menos cuatro, en formación, silenciosos como depredadores. ':'')+'Del tamaño de una moto, ocho rotores y una cámara sin ojos. Bajo el vientre lleva una tolva que gotea polvo fosforescente: de ahí sale la nevada. No hay nadie adentro. Se guía por la luz y por todo lo que transmita.';}});
ob('escalera',{at:'patio',scen:1,w:['escalera','marinera','escalones'],opens:'u',d:'Una escalera marinera de hierro pegada a la pared, hasta la terraza.'});
ob('portoncito',{at:'patio',scen:1,w:['portoncito','porton','reja','medianera','muro'],opens:'e',d:'Un portoncito de chapa en la medianera. Del otro lado, la casa de Don Raúl.'});
ob('antena',{at:'terraza',scen:1,w:['antena','mastil','dipolo','coaxil','coaxial','cable','conector'],d:function(){
  return S.fl.antena?'El mástil, el dipolo tendido hasta la chimenea y el coaxil, ahora bien conectado. Todo en su lugar.':'Un mástil de tres metros con el dipolo tendido hasta la chimenea. El cable coaxil baja por la pared... y ahí está el problema: el conector se soltó del empalme y cuelga al aire, golpeando contra el ladrillo. Con un conector de repuesto se arregla.';}});
/* --- Raúl --- */
ob('raul',{at:'raul',scen:1,w:['raul','don','vecino','viejo','hombre','abuelo'],d:'Don Raúl: setenta y pico, manos de electricista, voz de quien conoce todas las bandas. Te estudia sin decir nada.'});
ob('cami',{at:'raul',scen:1,w:['cami','camila','nena','nieta','chica','nina','osito'],d:'Cami, nueve años, el osito agarrado de una oreja. Ya no duerme: te mira con los ojos muy abiertos.'});
/* --- plaza --- */
ob('pedestal',{at:'plaza',scen:1,w:['pedestal','monumento','estatua','granito','bronce','prócer','procer'],d:'El monumento de la plaza: un pedestal ancho, de granito, con sombra suficiente para esconder a alguien agachado.'});

/* ================= estado ================= */
function fresh(){
  var s={room:'living',loc:{},fl:{},over:false,ended:null};
  Object.keys(O).forEach(function(id){if(O[id].at)s.loc[id]=O[id].at;});
  return s;
}
function lit(){var r=R[S.room];return !r.dark||!!S.fl.luz;}
function isVisible(id){
  var o=O[id],l=S.loc[id];
  if(o.ev)return !!R[S.room].exposed;
  if(l==='inv'||l==='worn')return true;
  if(l!==S.room)return false;
  if(o.in&&!S.fl['rev_'+o.in])return false;
  if(!lit())return false;
  return true;
}
function has(id){return S.loc[id]==='inv'||S.loc[id]==='worn';}
function rank(id){var l=S.loc[id];return l===S.room?0:(l==='inv'?1:(l==='worn'?2:3));}
function resolve(tokens){
  if(!tokens.length)return {id:null,none:true};
  var c=Object.keys(O).filter(isVisible).filter(function(id){return tokens.every(function(t){return O[id].w.indexOf(t)>=0;});});
  if(!c.length)return {id:null,unk:true};
  c.sort(function(a,b){return rank(a)-rank(b);});
  return {id:c[0]};
}

/* ================= descripción ================= */
function exitsLine(r){
  var p=Object.keys(r.exits).filter(function(k){return EXLBL[k];}).map(function(k){return EXLBL[k]+': '+R[r.exits[k]].short;});
  return 'Salidas → '+p.join(' · ');
}
function listItems(){
  return Object.keys(O).filter(function(id){return !O[id].scen&&!O[id].ev&&S.loc[id]===S.room&&isVisible(id);}).map(function(id){return O[id].n;});
}
function text(d){return typeof d==='function'?d():d;}
function describe(){
  var r=R[S.room];
  say(r.name,'room');
  if(!lit()){say(r.dark_d,'txt');say(exitsLine(r),'sys');return;}
  say(r.d(),'txt');
  if(S.fl.followers&&r.exposed)say('Raúl y Cami te siguen de cerca, tapados hasta los ojos.','txt');
  var it=listItems();
  if(it.length)say('Ves: '+it.join(', ')+'.','items');
  say(exitsLine(r),'sys');
}
function missing(){
  var m=[];
  if(S.loc.traje!=='worn')m.push('un traje que te cubra entero');
  if(S.loc.guantes!=='worn')m.push('guantes');
  if(S.loc.botas!=='worn')m.push('botas');
  if(!S.fl.resp)m.push('algo que te proteja la respiración');
  if(!m.length&&!S.fl.sellado)m.push('sellar con cinta los puños y los tobillos');
  return m;
}

/* ================= acciones ================= */
function die(msg){say(msg,'dead');say('Escribí DESHACER para volver un paso atrás, o REINICIAR para empezar de cero.','sys');S.over=true;}

function enter(to){
  var tr=R[to];
  if(tr.exposed&&!R[S.room].exposed&&!S.fl.casaOk){say('No podés irte y dejarlos así: todavía entra el aire de afuera por '+joinEs(houseMissing())+'. En la cocina debe haber algo para sellar.');return;}
  if(tr.exposed){
    var m=missing();
    if(m.length){say('Te frenás antes de salir. Afuera cae la nevada, y un solo copo sobre la piel alcanza. Todavía no estás listo: te falta '+joinEs(m)+'.');return;}
    if(tr.emit&&S.fl.luz){say('Con la linterna encendida serías un faro para los drones. Apagala antes de salir.');return;}
  }
  if(S.room==='plaza'&&to==='escuela'&&!S.fl.drone_gone){
    if(S.fl.hidden){say('Asomás apenas la cabeza: el haz azul sigue ahí, barriendo el otro lado. Todavía no. Esperá.');return;}
    die('Salís corriendo a campo abierto. Estás a mitad de la plaza cuando el zumbido cambia de tono. El haz azul gira, te encuentra y se queda. No sentís el frío: sólo una luz, y después nada.');return;
  }
  if(tr.exposed&&!R[S.room].exposed&&!S.fl.salio){S.fl.salio=true;say('Detrás de vos, tu pareja sella la salida con cinta, desde adentro. Después, nada: sólo vos y la nevada.','sys');}
  S.room=to;S.fl.hidden=false;
  if(to==='plaza'){S.fl.drone_gone=false;S.fl.waited=0;}
  if(to==='escuela'){finish();return;}
  describe();
}
function go(dir){
  var r=R[S.room],to=r.exits[dir];
  if(!to){say('No podés ir por ahí.');return;}
  enter(to);
}
function goTokens(verb,rest){
  var dir=null;
  for(var i=0;i<rest.length;i++){if(DIRS[rest[i]]){dir=DIRS[rest[i]];break;}}
  if(!dir&&VERBDIR[verb])dir=VERBDIR[verb];
  if(!dir){
    var r=R[S.room],ks=Object.keys(r.exits);
    for(var k=0;k<ks.length;k++){
      var rw=R[r.exits[ks[k]]].words;
      if(rest.some(function(t){return rw.indexOf(t)>=0;})){dir=ks[k];break;}
    }
  }
  if(!dir){say('¿Hacia dónde? (N, S, E, O, arriba, abajo, afuera)');return;}
  go(dir);
}
function reveal(cid){
  var c=O[cid];
  if(S.fl['rev_'+cid]){
    var left=c.reveal.filter(function(id){return S.loc[id]===S.room;});
    say(left.length?'Ya lo abriste. Todavía hay: '+left.map(function(id){return O[id].n;}).join(', ')+'.':'Ya lo revisaste: no queda nada útil.');
    return;
  }
  S.fl['rev_'+cid]=true;
  say(c.openTxt);
  var f=c.reveal.filter(function(id){return S.loc[id]===S.room;});
  if(f.length)say('Encontrás: '+f.map(function(id){return O[id].n;}).join(', ')+'.','items');
  else say('No hay nada más.');
}
function lookAt(id){
  var o=O[id];
  if(o.reveal){reveal(id);return;}
  say(text(o.d)||'Nada especial.');
}
function take(id){
  var o=O[id];
  if(id==='raul'||id==='cami'){lead();return;}
  if(o.scen||o.ev){say(o.noTake||'No podés llevarte eso.');return;}
  if(has(id)){say(S.loc[id]==='worn'?'Ya lo tenés puesto.':'Ya lo tenés.');return;}
  if(S.fl.bat&&(id==='bateria'||id==='pinzas')){say('Ya están conectados al equipo. Mejor dejarlos así.');return;}
  if(id==='bateria'){
    if(!has('llave')){say('Está sujeta a los bornes con tuercas. Sin una herramienta no la sacás.');return;}
    S.loc.bateria='inv';say('Aflojás las tuercas con la llave inglesa y levantás la batería. Pesa como un chico de cuatro años.');return;
  }
  S.loc[id]='inv';
  say('Tomado.');
}
function drop(id){
  if(!has(id)){say('No tenés eso.');return;}
  if(S.loc[id]==='worn'){say('Primero sacátelo.');return;}
  S.loc[id]=S.room;say('Lo dejás acá.');
}
function inventory(){
  var inv=Object.keys(O).filter(function(id){return S.loc[id]==='inv';}).map(function(id){return O[id].n;});
  var w=Object.keys(O).filter(function(id){return S.loc[id]==='worn';}).map(function(id){return O[id].n;});
  if(S.fl.resp)w.push('un respirador');
  if(!inv.length&&!w.length){say('No llevás nada.');return;}
  if(inv.length)say('Llevás: '+inv.join(', ')+'.');
  if(w.length)say('Puesto: '+w.join(', ')+(S.fl.sellado?' (sellado con cinta)':'')+'.');
}
function wear(id){
  var o=O[id];
  if(id==='capas'){say('Con el traje no las necesitás: son para alguien más.');return;}
  if(!o.wear){say('No podés ponerte eso.');return;}
  if(id==='respiradores'){
    if(!has(id)){say('Primero tenés que tenerlos.');return;}
    if(S.fl.resp){say('Ya tenés uno puesto.');return;}
    S.fl.resp=true;S.fl.sellado=false;say('Sacás un respirador de la caja, te lo acomodás sobre la nariz y la boca, y ajustás las tiras. Respirás con un leve ruido de fuelle. Quedan dos en la caja.');return;
  }
  if(S.loc[id]==='worn'){say('Ya lo tenés puesto.');return;}
  if(S.loc[id]!=='inv'){S.loc[id]='inv';}
  S.loc[id]='worn';S.fl.sellado=false;say(o.wearTxt);
}
function removeIt(id){
  if(id==='respiradores'){if(!S.fl.resp){say('No tenés ninguno puesto.');return;}S.fl.resp=false;S.fl.sellado=false;say('Te sacás el respirador.');return;}
  if(S.loc[id]!=='worn'){say('No lo tenés puesto.');return;}
  S.loc[id]='inv';S.fl.sellado=false;say('Te lo sacás. El sellado de cinta se rompe.');
}
function houseMissing(){
  var m=[];
  if(!S.fl.selV)m.push('la ventana del living');
  if(!S.fl.selP)m.push('la puerta de calle');
  if(!S.fl.selC)m.push('la puerta de la cocina');
  return m;
}
function houseHint(){
  if(!has('cinta'))return 'Primero los tuyos: hay que cerrar la casa. La cinta de embalar está en la cocina, en el cajón junto a la pileta.';
  return 'Primero los tuyos: con la cinta, sellá '+joinEs(houseMissing())+' (por ejemplo SELLAR PUERTA CON CINTA).';
}
function sealHouse(id){
  if(!has('cinta')){say('No tenés cinta a mano. En la cocina, en el cajón junto a la pileta, había un rollo.');return;}
  var F=S.fl;
  if(id==='ventana'){
    if(F.selV){say('La ventana ya está sellada.');return;}
    F.selV=true;F.vio=true;
    say('Cerrás la cortina, trabás la persiana y pegás cinta de embalar por todo el marco, tira sobre tira. El resplandor queda reducido a un halo en los bordes.');
  } else if(id==='puerta_calle'){
    if(F.selP){say('La puerta de calle ya está sellada.');return;}
    F.selP=true;
    say('Pasás cinta por el borde de la puerta y por la hendija de abajo, y apoyás una toalla enrollada contra el umbral. Que no entre ni un copo.');
  } else {
    if(F.selC){say('La puerta de la cocina ya está sellada.');return;}
    F.selC=true;
    say('Sellás el marco del vidrio esmerilado y la rendija inferior. Del otro lado el resplandor sigue bajando, pero ya no encuentra por dónde entrar.');
  }
  var m=houseMissing();
  if(m.length){say('Todavía falta sellar '+joinEs(m)+'.','sys');return;}
  F.casaOk=true;
  say('La casa quedó cerrada. Tu pareja te aprieta el brazo: «Andá. Alguien tiene que avisar a los demás: nadie se salva solo. Nosotros nos quedamos acá, bajo las mantas, con el perro. Volvé». Los chicos te miran sin decir nada. Les prometés que volvés.','good');
}
function seal(){
  if(!has('cinta')){say('No tenés cinta a mano.');return;}
  if(S.loc.traje!=='worn'||S.loc.guantes!=='worn'||S.loc.botas!=='worn'){say('Primero tenés que tener puestos el traje, los guantes y las botas.');return;}
  if(S.fl.sellado){say('Ya está sellado.');return;}
  S.fl.sellado=true;
  say('Enrollás cinta de embalar vuelta tras vuelta: el puño del traje sobre el guante, el ruedo sobre la bota, el velo contra el cuello. No queda un solo hueco por donde se cuele un copo.');
}
function turn(id,on){
  if(id==='linterna'){
    if(!has('linterna')){say('No la tenés a mano.');return;}
    if(on){
      if(S.fl.luz){say('Ya está encendida.');return;}
      S.fl.luz=true;
      if(R[S.room].emit){die('Click. En el mismo segundo en que la luz parte la oscuridad, el zumbido cambia de tono. El haz azul gira, te encuentra y no te suelta. Una linterna, en una noche así, es un grito.');return;}
      say('Click. Un cono de luz blanca recorta la oscuridad.'+(R[S.room].exposed?' Es demasiada luz para estar afuera...':''));
    } else {
      if(!S.fl.luz){say('Ya está apagada.');return;}
      S.fl.luz=false;say('Click. Oscuridad, y el alivio de saber que nadie te ve.');
    }
    return;
  }
  if(id==='handy'){
    if(!has('handy')){say('No lo tenés a mano.');return;}
    if(on){
      if(S.fl.handy){say('Ya está prendido.');return;}
      S.fl.handy=true;S.fl.oyoRaul=true;
      say('Prendés el handy en la frecuencia vecinal, sólo en recepción. Silencio... y después, seis segundos de una voz que conocés bien, entrecortada:\n\n«...si alguien me escucha, soy Raúl, el de al lado. Estoy en casa con la nena. Hablo diez segundos cada tanto y no más, por los drones. Cambio...»\n\nSe corta. Vive, entonces, al otro lado de la medianera del patio.');
    } else {S.fl.handy=false;say('Apagás el handy.');}
    return;
  }
  if(id==='radio'){
    if(S.room!=='escritorio'){say('El equipo está en tu escritorio.');return;}
    if(!on){S.fl.radio=false;S.fl.tuned=false;say('Apagás el equipo.');return;}
    if(S.fl.radio){say('Ya está encendido.');return;}
    if(!S.fl.bat){say('Nada. Ni un LED. Al equipo le falta energía: necesita 12 voltios, y la fuente de la casa está muerta.');return;}
    S.fl.radio=true;
    if(!S.fl.antena)say('Se enciende el display, las perillas recobran vida... pero el S-meter ni se mueve. El equipo funciona; lo que no entra es señal. Algo anda mal con el cable que sube al techo.');
    else say('Se enciende el display. Estática, un silbido que sube y baja y, debajo, algo: voces lejanas. Hay que sintonizar. El cuaderno dice dónde.');
    return;
  }
  say(on?'No se enciende.':'No hace falta apagarlo.');
}
function connectPower(){
  if(S.room!=='escritorio'){say('Eso va junto al equipo, en tu escritorio.');return;}
  if(S.fl.bat){say('Ya está conectado.');return;}
  if(!has('bateria')){say('No tenés ninguna fuente de 12 voltios a mano.');return;}
  if(!has('pinzas')){say('Te falta algo que una la batería con el equipo: los cables con pinzas.');return;}
  S.fl.bat=true;S.loc.bateria='escritorio';S.loc.pinzas='escritorio';
  say('Enganchás la pinza roja al positivo, la negra al negativo, y los otros extremos a la ficha del equipo. Un relámpago de chispa, nada más. El equipo ya tiene energía.');
}
function fixAntenna(){
  if(S.room!=='terraza'){say('No hay nada que conectar acá.');return;}
  if(S.fl.antena){say('Ya está arreglada.');return;}
  if(!has('conector')){say('Te falta una pieza: un conector de repuesto para el coaxil.');return;}
  S.fl.antena=true;S.loc.conector='gone';
  say('Con los dedos torpes dentro del guante, enroscás el conector PL-259 al empalme. Encaja con un clic. El coaxil vuelve a estar firme contra la pared. Ahora sí: la antena está viva.');
}
function useWith(a,b){
  function pair(x,y){return (a===x&&b===y)||(a===y&&b===x);}
  if(a==='cinta'||b==='cinta'){
    var o=a==='cinta'?b:a;
    if(!o||o==='traje'||o==='guantes'||o==='botas'||o==='respiradores'){seal();return;}
    if(o==='capas'||o==='raul'||o==='cami'){say('Hace falta que se las pongan primero. Dáselas a Raúl: cuando tengan todo, los sellás.');return;}
    say('No se te ocurre cómo usar la cinta así.');return;
  }
  if(pair('llave','auto')||pair('llave','bateria')){
    if(S.room!=='garage'){say('No hay nada que aflojar acá.');return;}
    if(!S.fl.rev_auto){reveal('auto');}
    if(S.loc.bateria==='garage'){take('bateria');}else say('Ya sacaste la batería.');
    return;
  }
  if(pair('conector','antena')||pair('conector',null)||pair('antena',null)){fixAntenna();return;}
  if(pair('pinzas','bateria')||pair('pinzas','radio')||pair('bateria','radio')||pair('bateria',null)||pair('pinzas',null)||pair('radio',null)&&!S.fl.bat){connectPower();return;}
  var s=a||b;
  if(s&&!(a&&b)){
    if(O[s].wear||s==='respiradores'){wear(s);return;}
    if(s==='linterna'||s==='handy'||s==='radio'){turn(s,true);return;}
    if(s==='cuaderno'||s==='mapa'||s==='foto'){lookAt(s);return;}
    if(s==='capas'){wear(s);return;}
    if(s==='llave'){say('¿Con qué? Probá USAR LLAVE CON AUTO.');return;}
    if(s==='conector'||s==='antena'){fixAntenna();return;}
  }
  say('No se te ocurre cómo usar eso así. Probá USAR X CON Y.');
}
function tune(raw){
  if(S.room!=='escritorio'){say('El equipo de radio está en tu escritorio.');return;}
  if(!S.fl.radio){say('Primero encendé la radio.');return;}
  var m=raw.match(/(\d+)\s*[.,]?\s*(\d*)/);
  if(!m){say('¿En qué frecuencia? Por ejemplo: SINTONIZAR 7000.');return;}
  var n;
  if(m[2]){n=parseInt(m[1]+(m[2]+'000').slice(0,3),10);}
  else{n=parseInt(m[1],10);if(n<100)n=n*1000;}
  if(!S.fl.antena){say('Movés el dial, pero hasta el ruido es igual en todas partes: la antena no está entregando nada.');return;}
  if(n!==7120){say('Estática pura en '+n+' kHz. Ruido, un crepitar, una portadora muda. Nada para vos.');return;}
  S.fl.tuned=true;S.fl.escuchaste=true;
  say('Estática, un silbido que sube y baja... y, debajo de todo, una voz de mujer, cansada pero clara, que repite el mismo mensaje:\n\n«...red vecinal, red vecinal. Habla Marta, desdel Industrial. Estamos cuarenta y tres personas en el taller; la cooperativa nos dejó un generador. Escuchen bien: los drones siguen la luz y todo lo que transmita. Nada de linternas afuera. No transmitan. Si pueden salir con protección completa, vengan por Rivadavia hasta la plaza y crucen al norte. Esperen a que el dron se aleje. Repito...»','good');
}
function listen(){
  if(S.fl.tuned&&S.room==='escritorio'){say('La voz de Marta repite su mensaje: el Industrial, el generador, los drones que siguen la luz y todo lo que transmita. Ir por Rivadavia hasta la plaza y cruzar al sur, cuando el dron se aleje.');return;}
  if(S.fl.handy){say('Por el handy, nada. Sólo silencio y, cada tanto, una respiración.');return;}
  say('Afuera, el zumbido de los drones, constante, lejano.');
}
function talk(id){
  if(!id&&S.room==='raul')id='raul';
  if(!id&&S.room==='living')id='familia';
  if(id==='familia'){
    if(S.fl.casaOk){say('«Andá. Alguien tiene que avisar a los demás: nadie se salva solo. Nosotros estamos bien acá. Volvé».');return;}
    say('Tu pareja te agarra del brazo: «¿Qué es eso que cae? No dejes que toque a los chicos». Uno de ellos susurra: «¿Se va a ir la luz para siempre?». Hay que cerrar la casa: la ventana del living, la puerta de calle y la puerta de la cocina. En la cocina hay cinta.');return;
  }
  if(id!=='raul'&&id!=='cami'){say('No hay con quién hablar acá.');return;}
  if(id==='cami'){say(S.fl.ready?'Cami te muestra el osito: «¿Ya nos vamos? Mi abuelo dice que hay que ir calladitos».':'Cami te mira por encima del osito: «¿Vos sos el de la radio de al lado? Mi abuelo dice que hay unos bichos del cielo que tiran nieve».');return;}
  var F=S.fl;
  if(!F.raul1){
    F.raul1=true;
    say('Don Raúl te mira entrar y suelta una risa corta, nerviosa: «Qué susto. Pensé que era uno de los zánganos del cielo». Hace lugar a su lado.\n\n«Escuchá: yo ya sé del Industrial, hace rato que estoy en la red. Pero con la nena no puedo salir: no tengo traje, no tengo máscaras, no tengo ni una cinta. Si conseguís cómo cubrirnos a los dos, vamos juntos. Solo, me quedo.»');return;
  }
  if(F.ready){say('«Cuando quieras. Decí "vamos" y salimos. Y nada de luces, hijo.»');return;}
  if(!F.escuchaste){say('«Prendé tu equipo y escuchá el 7120. Ahí están. Después hablamos.»');return;}
  say('«Para llevar a la nena necesito capas, respiradores y cinta. Tu tío Beto guardaba de todo en el garage, y vos tenés cinta en la cocina. Con eso nos arreglamos.»');
}
function checkReady(){
  var F=S.fl;
  if(F.capasR&&F.respR&&has('cinta')&&!F.ready){
    F.ready=true;
    say('Entre los tres se arreglan: Raúl se acomoda la capa, vos le sellás con cinta las muñecas, las botamangas y las capuchas; después hacés lo mismo con Cami, que se deja hacer con el osito apretado contra el pecho. Con los respiradores puestos parecen dos astronautas amarillos.\n\n«Listo», dice Raúl, y su voz suena rara, apagada. «Cuando quieras».','good');
  } else if(F.capasR&&F.respR&&!F.ready){
    say('Les falta algo para sellarse: la cinta.');
  }
}
function give(a,b){
  if(!a){say('¿Qué querés dar?');return;}
  if(!b&&S.room==='raul')b='raul';
  if(b!=='raul'&&b!=='cami'){say('¿A quién?');return;}
  if(!has(a)){say('No lo tenés.');return;}
  if(a==='capas'){
    if(S.fl.capasR){say('Ya las tienen.');return;}
    S.fl.capasR=true;S.loc.capas='raul';say('Raúl se acomoda una capa amarilla y ajusta otra sobre los hombros de Cami: «Con esto y cinta, más o menos».');checkReady();return;
  }
  if(a==='respiradores'){
    if(S.fl.respR){say('Ya los tienen.');return;}
    if(!S.fl.resp){say('Antes ponete uno vos: son tres, uno para cada uno.');return;}
    S.fl.respR=true;S.loc.respiradores='raul';say('Le dejás a Raúl los dos respiradores que sobran. Él le ajusta uno a Cami con una delicadeza que no esperabas.');checkReady();return;
  }
  say('Raúl lo mira y te lo devuelve: «Guardalo vos, que lo vas a necesitar».');
}
function lead(){
  if(S.room!=='raul'){say(S.fl.followers?'Ya vienen con vos.':'No hay nadie a quien llevar.');return;}
  if(S.fl.followers){say('Ya vienen con vos.');return;}
  if(!S.fl.ready){say('Raúl niega con la cabeza: «Así no. Primero cubrinos a los dos».');return;}
  S.fl.followers=true;S.loc.raul='with';S.loc.cami='with';
  say('Raúl asiente, levanta a Cami en brazos con la capa amarilla bien cerrada y apaga la vela de un soplido. «Vamos. Yo atrás tuyo».','good');
}
function hide(){
  if(S.room==='plaza'){
    if(S.fl.hidden){say('Ya estás agachado detrás del pedestal.');return;}
    S.fl.hidden=true;
    say('Te agachás detrás del pedestal, pegado al granito frío'+(S.fl.followers?', con Raúl y Cami apretados a tu lado':'')+'. El haz azul pasa por arriba, lento, y vuelve. Tenés que esperar a que se vaya.');
  } else say('No hay dónde esconderse, ni hace falta por ahora.');
}
function wait(){
  if(S.room==='plaza'&&!S.fl.drone_gone){
    if(!S.fl.hidden){die('Te quedás parado a campo abierto, esperando. El haz azul vuelve, se detiene sobre vos y esta vez no se mueve.');return;}
    S.fl.waited=(S.fl.waited||0)+1;
    if(S.fl.waited===1)say('Esperás sin respirar. El zumbido se acerca, el haz azul barre el pedestal... y sigue de largo. Todavía suena cerca.');
    else{S.fl.drone_gone=true;say('El zumbido se aleja hacia el norte, cada vez más débil. El haz azul se apaga entre los árboles. Tenés un momento: ahora o nunca, al sur.','good');}
    return;
  }
  say('Pasa un rato. El zumbido de los drones va y viene a lo lejos.');
}
function transmit(){
  say('Tu mano se detiene sobre el PTT. Lo que dijo la red es claro: los drones siguen todo lo que transmita. Mejor escuchar y no decir nada.');
}

/* ================= finales ================= */
function finish(){
  S.room='escuela';S.over=true;
  var B=!!S.fl.followers;S.ended=B?'B':'A';
  say('El Industrial','room');
  if(!B){
    say('Cruzás la calle corriendo, sin luz y sin ruido, hasta el portón del Industrial. Antes de que llegues a golpear, una linterna con filtro rojo parpadea tres veces desde adentro. El portón se abre lo justo. Unas manos te agarran del traje, te meten, lo cierran.');
    say('Adentro huele a café quemado y a soldadura. Hay cuarenta y tres personas en el taller, mantas en el piso y un generador que zumba bajito detrás de una pared de bolsas de arena. Una mujer de campera naranja te mira de arriba abajo y sonríe por primera vez en horas: es Marta, la voz de la radio.\n\n—Sabía que alguien iba a venir —dice.');
    say('Te sacan el traje con cuidado, por abajo, sin tocar la tela. Por primera vez desde que se cortó internet, respirás sin miedo.\n\nMás tarde, sentado frente al equipo del taller, escuchás la red vecinal buscando una voz que ya no se oye. La esperás un rato largo. No vuelve.');
    say('FINAL: «Llegaste».\nEstás a salvo. Pero la casa de al lado quedó con la vela encendida, y esa luz te va a acompañar un tiempo.','good');
  } else {
    say('Cruzás la calle de a tres: vos adelante, Raúl atrás con Cami en brazos, tapada con la capa amarilla. Nadie habla. Sin luces, sin radios, sin un ruido de más. En el portón del Industrial, Raúl da tres golpes cortos y uno largo, el código de la red vecinal. Una linterna con filtro rojo parpadea tres veces desde adentro y el portón se abre.');
    say('Adentro, cuarenta y tres personas, mantas, un generador zumbando bajito. Marta, la voz de la radio, los recibe sin preguntar nada; sólo cuenta, en voz baja: «Cuarenta y seis». Raúl se sienta frente al equipo del taller como quien vuelve a su casa y empieza a pedirle a la red lo que sabe pedirle. Cami se duerme sobre las mantas, con el osito.');
    say('Hay algo que entendés esa noche, con las manos todavía temblando: nadie se salva solo. Mientras la nevada siga cayendo, los drones seguirán buscando una luz. La respuesta no va a ser un traje, ni un héroe. Va a ser la red: muchas voces chicas, hablando de a diez segundos. Y hay algo más: todo lo nuevo se cayó junto, pero lo viejo —una radio de válvulas, un cuaderno de frecuencias, un cable— siguió andando. Lo viejo siempre funciona.');
    say('FINAL: «Juntos».\nLa red vecinal pasó de tres voces a cuatro. Alcanza para empezar.','good');
  }
  say('Fin del Acto I. En el recorrido completo, resistencIA sigue con el barrio, el centro y la ruta hacia 25 de Mayo y General Alvear. (Prototipo)','sys');
  say('resistencIA — Acto I, «La caída». Aventura de texto inspirada en El Eternauta, de H. G. Oesterheld y F. Solano López. Obra de ficción sin fines de lucro. Historia nueva y derivada, inspirada en El Eternauta (H. G. Oesterheld y F. Solano López), sin vínculo ni aval de sus titulares. Extiende libremente la idea de «La nevada mortal en el pueblo», de Valentino Méndez. Ver Créditos en la portada.','sys');
  say('Escribí REINICIAR para jugar de nuevo'+(B?' y probar el otro final.':' y probar el otro final: ¿qué pasa si no vas solo?'),'sys');
}

/* ================= ayuda y pistas ================= */
function help(){
  say('CÓMO SE JUEGA','room');
  say('Prototipo del Acto I. Escribí órdenes cortas en español. Por ejemplo:\n• MIRAR  ·  MIRAR VENTANA  ·  LEER CUADERNO\n• IR NORTE  (o sólo N, S, E, O, ARRIBA, ABAJO)\n• AGARRAR LINTERNA  ·  DEJAR CINTA  ·  INVENTARIO (I)\n• ABRIR MUEBLE  ·  ABRIR AUTO\n• PONERSE TRAJE  ·  SACARSE BOTAS\n• USAR CINTA CON TRAJE  ·  USAR CABLES CON BATERÍA\n• ENCENDER LINTERNA  ·  APAGAR RADIO\n• SINTONIZAR 7000  ·  ESCUCHAR\n• HABLAR CON RAÚL  ·  DAR CAPAS A RAÚL\n• ESCONDERSE  ·  ESPERAR (Z)\n\nOtras: PISTA (te orienta), DESHACER (vuelve un paso), REINICIAR. El juego se guarda solo en este navegador.');
}
function hintText(){
  var L=S.loc,F=S.fl;
  if(!F.vio)return 'Empezá por mirar por la ventana del living. Conviene entender qué pasa afuera.';
  if(!F.casaOk)return houseHint();
  if(!has('linterna'))return 'La casa se oscurece hacia el fondo. Revisá el mueble del living: seguro hay algo para alumbrar.';
  if(!F.bat){
    if(!has('llave'))return 'Tu equipo necesita 12 voltios que no dependan de la red. En el garage hay un auto con batería y una caja de herramientas (encendé la linterna allá).';
    if(!has('bateria'))return 'Con la llave inglesa podés sacar la batería del auto. Abrí el capó.';
    if(!has('pinzas'))return 'En tu escritorio hay unos cables con pinzas: sirven para conectar la batería al equipo.';
    return 'Ya tenés batería y cables: usalos en tu escritorio (USAR CABLES CON BATERÍA).';
  }
  if(!F.antena){
    if(!F.radio)return 'Encendé el equipo en el escritorio y mirá qué pasa.';
    if(!has('conector'))return 'El equipo enciende pero no recibe nada: el problema está en la antena, arriba. En el cajón del escritorio hay repuestos: buscá un conector.';
    var m=missing();
    if(m.length)return 'Para salir al patio y subir a la terraza necesitás protección completa. Te falta: '+joinEs(m)+'. (Traje, botas y respiradores están en el garage; guantes y cinta, en la cocina.)';
    return 'Estás listo: cocina, patio, subí por la escalera y conectá el conector en la terraza.';
  }
  if(!F.escuchaste)return 'Con la antena arreglada, volvé al escritorio y sintonizá la frecuencia que figura en el cuaderno.';
  if(!F.followers)return 'Ya sabés adónde ir: el Industrial, al sur de la plaza. Dos cosas: apagá la linterna y no transmitas. Si querés, Don Raúl (por el patio, portoncito del este) y su nieta no tienen protección: las capas de lluvia, los respiradores y la cinta podrían servirles. En la plaza: ESCONDERSE detrás del pedestal y ESPERAR.';
  return 'Van por Rivadavia hacia el oeste, hasta la plaza, y de ahí al sur, al Industrial. Linterna apagada. En la plaza, ESCONDERSE detrás del pedestal y ESPERAR a que el dron se aleje.';
}

/* ================= intérprete ================= */
function exec(raw){
  var t=norm(raw);
  if(raw.trim()==='?'){help();return;}
  var toks=t.split(' ').filter(Boolean).map(function(x){return x==='al'?'a':x;});
  if(!toks.length)return;
  var verb=VERBS[toks[0]],rest=toks.slice(1);
  if(!verb){
    if(DIRS[toks[0]]){verb='go';rest=toks;}
    else{say('No te entiendo. Probá con órdenes cortas: MIRAR, IR NORTE, AGARRAR LINTERNA... AYUDA te muestra ejemplos.','sys');return;}
  }
  if(S.over&&verb!=='undo'&&verb!=='restart'&&verb!=='help'){
    say(S.ended?'Fin de la historia. Escribí REINICIAR para jugar de nuevo, o DESHACER para volver un paso.':'Estás fuera de juego. Escribí DESHACER o REINICIAR.','sys');return;
  }
  var r2=rest.filter(function(x){return !STOP.has(x);});
  var i=r2.findIndex(function(x){return PREP.has(x);});
  var ta,tb;
  if(i<0){ta=r2;tb=[];}else{ta=r2.slice(0,i);tb=r2.slice(i+1);}
  if(!ta.length&&tb.length){ta=tb;tb=[];}
  var A=resolve(ta),B=resolve(tb);
  function needA(){
    if(A.none){return false;}
    if(A.unk){say('No ves eso por aquí.');return false;}
    return true;
  }
  function needB(){
    if(B.unk){say('No ves eso por aquí.');return false;}
    return true;
  }
  var ia=A.id,ib=B.id;
  switch(verb){
    case 'go':goTokens(toks[0],rest);return;
    case 'look':
      if(!ta.length||ta.every(function(x){return ['alrededor','todo','lugar','aqui','cuarto','habitacion'].indexOf(x)>=0;})){if(S.room==='living'&&!S.fl.vio){lookAt('ventana');return;}describe();return;}
      if(!needA())return;lookAt(ia);return;
    case 'read':
      if(!needA())return;if(!ia){say('¿Qué querés leer?');return;}
      if(['cuaderno','mapa','foto'].indexOf(ia)<0){say('No hay nada para leer ahí.');return;}
      lookAt(ia);return;
    case 'take':
      if(!needA())return;if(!ia){say('¿Qué querés agarrar?');return;}
      if(ia==='mate'){say(O.mate.noTake);return;}
      if(S.loc[ia]==='worn'&&toks[0].indexOf('sac')===0){removeIt(ia);return;}
      take(ia);return;
    case 'drop':if(!needA())return;if(!ia){say('¿Qué querés dejar?');return;}drop(ia);return;
    case 'inv':inventory();return;
    case 'open':
      if(!needA())return;if(!ia){say('¿Qué querés abrir?');return;}
      if(O[ia].reveal){reveal(ia);return;}
      if(O[ia].opens){go(O[ia].opens);return;}
      if(O[ia].open){say(O[ia].open);return;}
      say('No se abre.');return;
    case 'close':say('No hace falta cerrar nada.');return;
    case 'wear':
      if(!needA())return;if(!ia){say('¿Qué querés ponerte?');return;}
      if(ia==='cinta'){seal();return;}
      wear(ia);return;
    case 'remove':
      if(!needA())return;if(!ia){say('¿Qué querés sacarte?');return;}
      removeIt(ia);return;
    case 'on':case 'off':
      if(!needA())return;if(!ia){say('¿Qué querés '+(verb==='on'?'encender':'apagar')+'?');return;}
      turn(ia,verb==='on');return;
    case 'use':
    case 'connect':
      if(!needA())return;if(!needB())return;
      useWith(ia||null,ib||null);return;
    case 'seal':
      if(!needA())return;
      if(ia==='ventana'||ia==='puerta_calle'||ia==='puerta_trasera'){sealHouse(ia);return;}
      if(ia==='raul'||ia==='cami'){say('Primero tienen que ponerse las capas y los respiradores: dáselos.');return;}
      seal();return;
    case 'tune':tune(raw);return;
    case 'listen':listen();return;
    case 'talk':
      if(A.unk){say('No hay con quién hablar acá.');return;}
      talk(ia);return;
    case 'transmit':transmit();return;
    case 'give':
      if(!needA())return;if(!needB())return;
      give(ia,ib);return;
    case 'hide':hide();return;
    case 'wait':wait();return;
    case 'lead':lead();return;
    case 'help':help();return;
    case 'hint':say('Pista: '+hintText(),'sys');return;
    case 'save':say('La partida se guarda sola en este navegador después de cada orden.','sys');return;
    case 'undo':
      if(!hist.length){say('No hay nada para deshacer.','sys');return;}
      S=JSON.parse(hist.pop());say('Volvés un paso atrás.','sys');describe();return;
    case 'restart':
      newGame();return;
  }
}

function persist(){
  try{if(!S.over)localStorage.setItem(KEY,JSON.stringify(S));else if(S.ended)localStorage.removeItem(KEY);}catch(e){}
}
function intro(){
  say('resistencIA','big');
  say('Inteligencia colectiva · Acto I — La caída','sys');
  say('Sábado a la noche, diciembre. Estabas en el living, cebando mate y jugando a las cartas con un amigo, cuando se cortó internet. Después el celular. Después la luz. Tu amigo salió corriendo a buscar a su familia y no volvió a llamar: no hay con qué. Los tuyos —tu pareja, los dos chicos y el perro— están con vos, pegados al sillón. Antes de pensar en salir, hay que cuidarlos.\n\nSos radioaficionado desde los quince. Sabés lo que significa el silencio en todas las bandas a la vez: no es una falla. Es un apagón hecho a propósito.');
  say('Escribí órdenes cortas (MIRAR, IR NORTE, AGARRAR LINTERNA). Si te trabás, PISTA. Si no sabés cómo jugar, AYUDA.','sys');
}
function newGame(){
  S=fresh();hist=[];
  try{localStorage.removeItem(KEY);}catch(e){}
  intro();describe();
}
function run(raw){
  buf=[];
  var text=(raw||'').trim();
  if(!text)return buf;
  say('> '+text,'cmd');
  var before=JSON.stringify(S);
  var v=VERBS[norm(text).split(' ')[0]];
  exec(text);
  var after=JSON.stringify(S);
  if(v!=='undo'&&v!=='restart'&&before!==after)hist.push(before);
  if(hist.length>60)hist.shift();
  persist();
  return buf;
}
function init(){
  var saved=null;
  try{saved=localStorage.getItem(KEY);}catch(e){}
  if(saved){
    try{S=JSON.parse(saved);hist=[];buf=[];say('Partida recuperada. (REINICIAR para empezar de cero)','sys');describe();return;}catch(e){}
  }
  newGame();
}


if(typeof module!=='undefined'){module.exports={run:run,newGame:newGame,state:function(){return S;},setState:function(s){S=s;}};}
})();