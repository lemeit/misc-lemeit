import re,json,sys
src=open('/home/claude/la-caida.html',encoding='utf8').read()
a=src.index("var KEY=")
b=src.index("/* ================= interfaz")
eng=src[a:b]
R=[
("var KEY='lacaida_v1';","var KEY='resistencia_v1';"),
("de la Escuela Técnica","del Industrial"),
("de la escuela técnica","del Industrial"),
("la Escuela Técnica","el Industrial"),
("la escuela técnica","el Industrial"),
("'Escuela Técnica',short:'la escuela',words:['escuela']","'El Industrial',short:'el Industrial',words:['industrial','escuela','tecnica','eest','colegio']"),
("say('Escuela Técnica','room');","say('El Industrial','room');"),
("yo ya sé de la escuela","yo ya sé del Industrial"),
("En el portón de la escuela,","En el portón del Industrial,"),
("la plaza y la escuela.","la plaza y el Industrial."),
("si todo falla, la escuela","si todo falla, el Industrial"),
("say('LA CAÍDA','big');","say('resistencIA','big');"),
("say('una aventura de texto en Saladillo','sys');","say('Inteligencia colectiva · Acto I — La caída','sys');"),
("LA CAÍDA — aventura de texto inspirada","resistencIA — Acto I, «La caída». Aventura de texto inspirada"),
]
for o,n in R:
    if o not in eng: print('WARN no encontrado:',o[:50])
    eng=eng.replace(o,n)
eng=eng.replace('hablando de a diez segundos.','hablando de a diez segundos. Y hay algo más: todo lo nuevo se cayó junto, pero lo viejo —una radio de válvulas, un cuaderno de frecuencias, un cable— siguió andando. Lo viejo siempre funciona.',1)
# línea de prototipo en el final
eng=eng.replace('Historia y textos originales; homenaje sin fines de lucro.','Obra de ficción sin fines de lucro. Historia nueva y derivada, inspirada en El Eternauta (H. G. Oesterheld y F. Solano López), sin vínculo ni aval de sus titulares. Extiende libremente la idea de «La nevada mortal en el pueblo», de Valentino Méndez. Ver Créditos en la portada.')
eng=eng.replace("say('resistencIA — Acto I","say('Fin del Acto I. En el recorrido completo, resistencIA sigue con el barrio, el centro y la ruta hacia 25 de Mayo y General Alvear. (Prototipo)','sys');\n  say('resistencIA — Acto I",1)
eng=eng.replace("Escribí órdenes cortas","Prototipo del Acto I. Escribí órdenes cortas",1)

# ===== Acto I: primero, los tuyos =====
FAM=[
("La mesa conserva el truco a medio jugar y un mate que ya se enfrió.","Las cartas quedaron a medio jugar y el mate ya se enfrió. Tu pareja y los chicos están pegados al sillón, con el perro entre ellos, mirando la ventana sin decir nada."),
("Dos mazos de truco, el ancho de espadas boca arriba. Tu amigo","Un mazo de cartas desparramado, a medio jugar. Tu amigo"),
("jugando al truco con un amigo","jugando a las cartas con un amigo"),
("y no volvió a llamar: no hay con qué.","y no volvió a llamar: no hay con qué. Los tuyos —tu pareja, los dos chicos y el perro— están con vos, pegados al sillón. Antes de pensar en salir, hay que cuidarlos."),
("ob('celular',","""ob('familia',{at:'living',scen:1,w:['familia','pareja','chicos','hijos','nenes','pibes','perro','esposa','esposo'],noTake:'Están con vos, y se quedan acá: es el lugar más seguro. Hablales.',d:function(){return S.fl.casaOk?'Tu pareja y los chicos, con el perro, se acomodan bajo las mantas, lejos de la ventana. La casa está cerrada. Están tan seguros como se puede estar.':'Tu pareja abraza a los dos chicos en el sillón; el perro tiembla entre sus piernas. Nadie habla. El resplandor de la ventana se les mete en los ojos.';}});
ob('celular',"""),
("function seal(){","""function houseMissing(){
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
function seal(){"""),
("      if(ia==='raul'||ia==='cami'){say('Primero tienen que ponerse las capas","      if(ia==='ventana'||ia==='puerta_calle'||ia==='puerta_trasera'){sealHouse(ia);return;}\n      if(ia==='raul'||ia==='cami'){say('Primero tienen que ponerse las capas"),
("'aqui','cuarto','habitacion'].indexOf(x)>=0;})){describe();return;}","'aqui','cuarto','habitacion'].indexOf(x)>=0;})){if(S.room==='living'&&!S.fl.vio){lookAt('ventana');return;}describe();return;}"),
("function enter(to){\n  var tr=R[to];\n  if(tr.exposed){","function enter(to){\n  var tr=R[to];\n  if(tr.exposed&&!R[S.room].exposed&&!S.fl.casaOk){say('No podés irte y dejarlos así: todavía entra el aire de afuera por '+joinEs(houseMissing())+'. En la cocina debe haber algo para sellar.');return;}\n  if(tr.exposed){"),
("  S.room=to;S.fl.hidden=false;\n","  if(tr.exposed&&!R[S.room].exposed&&!S.fl.salio){S.fl.salio=true;say('Detrás de vos, tu pareja sella la salida con cinta, desde adentro. Después, nada: sólo vos y la nevada.','sys');}\n  S.room=to;S.fl.hidden=false;\n"),
("function talk(id){\n  if(!id&&S.room==='raul')id='raul';","function talk(id){\n  if(!id&&S.room==='raul')id='raul';\n  if(!id&&S.room==='living')id='familia';\n  if(id==='familia'){\n    if(S.fl.casaOk){say('«Andá. Alguien tiene que avisar a los demás: nadie se salva solo. Nosotros estamos bien acá. Volvé».');return;}\n    say('Tu pareja te agarra del brazo: «¿Qué es eso que cae? No dejes que toque a los chicos». Uno de ellos susurra: «¿Se va a ir la luz para siempre?». Hay que cerrar la casa: la ventana del living, la puerta de calle y la puerta de la cocina. En la cocina hay cinta.');return;\n  }"),
("if(!F.vio)return 'Empezá por mirar por la ventana del living. Conviene entender qué pasa afuera.';","if(!F.vio)return 'Empezá por mirar por la ventana del living. Conviene entender qué pasa afuera.';\n  if(!F.casaOk)return houseHint();"),
]
for o,n in FAM:
    if o not in eng: print('WARN fam no encontrado:',o[:60])
    eng=eng.replace(o,n,1)

# ===== geografía real: el Industrial queda al sur de la plaza; la plaza al oeste de Rivadavia =====
GEO=[
("cruzar al norte, cuando el dron se aleje","cruzar al sur, cuando el dron se aleje"),
("exits:{s:'vereda',n:'plaza'}","exits:{s:'vereda',o:'plaza'}"),
("exits:{s:'rivadavia',n:'escuela'}","exits:{e:'rivadavia',s:'escuela'}"),
("El zumbido viene del norte: de la plaza.","El zumbido viene del oeste: de la plaza."),
("Al norte, del otro lado, se adivina el Industrial.","Al sur, del otro lado, se adivina el Industrial."),
("El dron se alejó hacia el sur.","El dron se alejó hacia el norte."),
("ahora o nunca, al norte.","ahora o nunca, al sur."),
("unas cuadras al norte de la plaza","unas cuadras al sur de la plaza"),
("el Industrial, al norte de la plaza","el Industrial, al sur de la plaza"),
("El zumbido se aleja hacia el sur, cada","El zumbido se aleja hacia el norte, cada"),
("Van hacia el norte: Rivadavia, la plaza y el Industrial.","Van por Rivadavia hacia el oeste, hasta la plaza, y de ahí al sur, al Industrial."),
]
for o,n in GEO:
    if o not in eng: print('WARN geo no encontrado:',o[:60])
    eng=eng.replace(o,n)
left=[m for m in re.findall(r".{0,30}[Ee]scuela.{0,20}",eng)]
print('quedan escuela:',left)
open('engine_body.js','w',encoding='utf8').write(eng)
test="(function(){'use strict';\n"+eng+"\nif(typeof module!=='undefined'){module.exports={run:run,newGame:newGame,state:function(){return S;},setState:function(s){S=s;}};}\n})();"
open('engine_test.js','w',encoding='utf8').write(test)
tpl=open('template.html',encoding='utf8').read()
ui=open('game_ui.js',encoding='utf8').read().replace('/*@@SCENES@@*/{}',open('scenes.json').read().strip())
ph=open('photos.json',encoding='utf8').read()
out=tpl.replace('/*@@ENGINE@@*/',eng+"\n"+ui).replace('/*@@PHOTOS@@*/{}',ph.strip()).replace('/*@@MUSA@@*/',open('musA.b64').read().strip()).replace('/*@@MUSD@@*/',open('musD.b64').read().strip()).replace('/*@@MUSJ@@*/',open('musJ.b64').read().strip()).replace('/*@@MUSK@@*/',open('musK.b64').read().strip())
open('resistencia.html','w',encoding='utf8').write(out)
print('ok',len(out))
