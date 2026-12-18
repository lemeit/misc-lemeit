const fs=require('fs');
const code0=fs.readFileSync('/home/claude/app/engine_test.js','utf8');
const code=code0;
const mod={exports:{}};
new Function('module',code)(mod);
const G=mod.exports;
function play(cmds,show){
  G.newGame();
  let last=[];
  for(const c of cmds){
    const out=G.run(c);
    last=out;
    if(show){console.log('\n>>',c);out.slice(1).forEach(b=>console.log('  ['+b.c+'] '+b.t.slice(0,show===2?999:110).replace(/\n/g,' / ')));}
  }
  return last;
}
module.exports={G,play};
if(require.main===module){
const B=['mirar ventana','abrir mueble','agarrar linterna','o','agarrar pinzas','agarrar cuaderno','leer cuaderno','abrir cajon','agarrar conector','agarrar handy','encender handy',
'e','e','encender linterna','e','abrir caja','agarrar llave','abrir auto','agarrar bateria','agarrar traje','agarrar botas','agarrar capas','agarrar respiradores',
'o','o','o','usar cables con bateria','encender radio','e','s','abrir cajon','agarrar cinta','abrir alacena','agarrar guantes',
'n','sellar ventana con cinta','sellar puerta con cinta','s','sellar puerta con cinta','apagar linterna','ponerse traje','ponerse botas','ponerse guantes','ponerse respirador','usar cinta con traje','s','u','conectar conector','d','n','n','o','encender radio','sintonizar 7.120',
'e','s','s','e','hablar con raul','dar capas a raul','dar respiradores a raul','vamos','o','n','n','n','n','o','esconderse','esperar','esperar','s'];
const out=play(B,process.argv[2]?+process.argv[2]:0);
console.log(out.map(b=>b.t).join('\n').slice(0,1500));
console.log('STATE',JSON.stringify(G.state().ended),G.state().over);
}
