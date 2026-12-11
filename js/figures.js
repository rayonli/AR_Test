// Catálogo de figuras. Para añadir una nueva, copia un bloque y cambia los datos.
// glb:   modelo para la web y para Android (obligatorio)
// usdz:  modelo para la AR de iPhone (opcional; si falta, se genera uno sin animación)
// idle:  animación en bucle en la estantería (nombre de la animación dentro del .glb)
// tap:   animación al tocarla
// Si el modelo no trae animaciones, se mueve con una animación simple por código.
// arHeight: altura en metros al verla en AR (luego se puede ajustar con los dedos)
export const FIGURES = [
  {
    id: 'zorro',
    name: 'Zorro curioso',
    glb: 'models/fox.glb',
    idle: 'Survey',
    tap: 'Run',
    arHeight: 0.6,
    credit: 'Modelo de prueba: PixelMannen (CC0) y tomkranis (CC-BY 4.0)',
  },
  {
    id: 'robot-saludo',
    name: 'Robot saludador',
    glb: 'models/robot.glb',
    idle: 'Idle',
    tap: 'Wave',
    arHeight: 1.2,
    credit: 'Modelo de prueba: Tomás Laulhé / Quaternius (CC0)',
  },
  {
    id: 'robot-baile',
    name: 'Robot bailarín',
    glb: 'models/robot.glb',
    idle: 'Dance',
    tap: 'Jump',
    tint: 0x4fa3ff,
    arHeight: 1.2,
    credit: 'Modelo de prueba: Tomás Laulhé / Quaternius (CC0)',
  },
  {
    id: 'robot-ok',
    name: 'Robot OK',
    glb: 'models/robot.glb',
    idle: 'Yes',
    tap: 'ThumbsUp',
    tint: 0x7bd36b,
    arHeight: 1.2,
    credit: 'Modelo de prueba: Tomás Laulhé / Quaternius (CC0)',
  },
  {
    id: 'buzz_move',
    name: 'Buzz',
    glb: 'models/buzz_lightyear_toy_story_5_rig.glb',
    arHeight: 1.2,
    credit: 'Sketchfab',
  },
    {
    id: 'buzz_move',
    name: 'Buzz',
    usdz: 'models/Buzz_Lightyear_Toy_Story_5_Rig.usdz',
    arHeight: 1.2,
    credit: 'Sketchfab',
  },
];

export function getFigure(id) {
  return FIGURES.find((f) => f.id === id) || FIGURES[0];
}
