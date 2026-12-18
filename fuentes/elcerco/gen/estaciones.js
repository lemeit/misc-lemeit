/* Radio de la cocina (AM/FM). Las frecuencias y nombres vienen de listados públicos y pueden estar desactualizados:
   revisar antes de publicar. fz = qué tan fuerte llega a Saladillo (0 a 1). tipo: habla | musica | clasica. */
const ALERTA_CICLO = 50, ALERTA_DURA = 10; // cada 50 s, 10 s de alerta en todas las emisoras
const ESTACIONES = [
  { b: 'FM', f: 90.7, n: 'FM 90 · Radio Saladillo', d: 'La primera radio de Saladillo: informativos, deportes y música local.', tipo: 'habla', fz: 1 },
  { b: 'FM', f: 92.9, n: 'Mix Saladillo', d: 'Música.', tipo: 'musica', fz: 0.9 },
  { b: 'FM', f: 98.9, n: 'FM 98.9 Saladillo', d: 'Música y programación local.', tipo: 'musica', fz: 0.9 },
  { b: 'FM', f: 100.5, n: 'Radio Music', d: 'Música familiar, red regional.', tipo: 'musica', fz: 0.85 },
  { b: 'FM', f: 102.3, n: 'FM Federal', d: 'Música y saludos.', tipo: 'musica', fz: 0.85 },
  { b: 'FM', f: 103.3, n: 'Radio LVA', d: 'Información y música.', tipo: 'habla', fz: 0.85 },
  { b: 'FM', f: 106.1, n: 'La 106 · Siempre Una Canción', d: 'Canciones de siempre.', tipo: 'musica', fz: 0.95 },
  { b: 'FM', f: 106.9, n: 'Radio de Clásicos', d: 'Música clásica y de archivo.', tipo: 'clasica', fz: 0.8 },
  { b: 'AM', f: 530, n: 'Somos Radio AM 530', d: 'Programa de Buenos Aires.', tipo: 'habla', fz: 0.35 },
  { b: 'AM', f: 540, n: 'AM 540 · Radio Pasión', d: 'Programa de Buenos Aires.', tipo: 'habla', fz: 0.35 },
  { b: 'AM', f: 550, n: 'CW1 Radio Colonia', d: 'Desde Colonia del Sacramento (Uruguay), llega fuerte por el río.', tipo: 'habla', fz: 0.9 },
  { b: 'AM', f: 630, n: 'LS5 Radio Rivadavia', d: 'Programa de Buenos Aires.', tipo: 'habla', fz: 0.5 },
  { b: 'AM', f: 710, n: 'Radio 10', d: 'Programa de Buenos Aires.', tipo: 'habla', fz: 0.5 },
  { b: 'AM', f: 750, n: 'AM 750', d: 'Programa de Buenos Aires.', tipo: 'habla', fz: 0.4 },
  { b: 'AM', f: 790, n: 'LR6 Radio Mitre', d: 'Programa de Buenos Aires.', tipo: 'habla', fz: 0.6 },
  { b: 'AM', f: 870, n: 'LRA1 Radio Nacional Buenos Aires', d: 'Programa de Buenos Aires.', tipo: 'habla', fz: 0.6 },
  { b: 'AM', f: 910, n: 'LR5 Radio La Red', d: 'Programa de Buenos Aires.', tipo: 'habla', fz: 0.5 },
  { b: 'AM', f: 950, n: 'LR3 CNN Radio Argentina', d: 'Noticias de Buenos Aires.', tipo: 'habla', fz: 0.45 },
  { b: 'AM', f: 960, n: 'LU13 Radio Necochea', d: 'Señal lejana, de la costa.', tipo: 'habla', fz: 0.3 },
  { b: 'AM', f: 1070, n: 'El Destape AM 1070', d: 'Programa de Buenos Aires.', tipo: 'habla', fz: 0.4 },
  { b: 'AM', f: 1080, n: 'LU3 Bahía Blanca', d: 'Señal muy lejana, del sur.', tipo: 'habla', fz: 0.2 },
  { b: 'AM', f: 1210, n: 'LRI 229 Radio Las Flores', d: 'Radio de un pueblo vecino.', tipo: 'habla', fz: 0.4 },
  { b: 'AM', f: 1270, n: 'Radio Provincia', d: 'Desde La Plata.', tipo: 'habla', fz: 0.5 },
  { b: 'AM', f: 1280, n: 'LU 11 Trenque Lauquen', d: 'Señal lejana, del oeste.', tipo: 'habla', fz: 0.3 },
  { b: 'AM', f: 1350, n: 'LS6 Radio Buenos Aires', d: 'Programa de Buenos Aires.', tipo: 'habla', fz: 0.4 },
  { b: 'AM', f: 1470, n: 'AM 1470', d: 'Música desde el sur del Gran Buenos Aires.', tipo: 'musica', fz: 0.3 },
  { b: 'AM', f: 1520, n: 'Radio Chascomús', d: 'Radio de un pueblo vecino.', tipo: 'habla', fz: 0.5 },
  { b: 'AM', f: 1530, n: 'Radio San Miguel del Monte', d: 'Radio de un pueblo vecino.', tipo: 'habla', fz: 0.4 },
  { b: 'AM', f: 1600, n: 'AM 1600', d: 'Música desde Caseros.', tipo: 'musica', fz: 0.3 }
];
