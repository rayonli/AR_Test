# Expositor de figuras en AR (prototipo)

Web para móvil: se abre desde un QR, muestras una habitación con una estantería de figuras animadas,
eliges una y te haces una foto con ella.

- `index.html`: la estantería en 3D. Las figuras se mueven en bucle y hacen una animación al tocarlas.
- `ar.html`: AR nativa del móvil (Scene Viewer en Android, Quick Look en iPhone) con model-viewer.
  La figura se coloca en el suelo a tamaño real; la foto se hace con la captura del sistema.
- `selfie.html`: cámara del navegador con la figura encima, botón de foto y compartir/guardar.

## Añadir o cambiar figuras
Edita `js/figures.js`. Cada figura necesita un `.glb` (y para iPhone, mejor un `.usdz` con animación).
Si el modelo trae animaciones, pon sus nombres en `idle` y `tap`; si no, se anima con un movimiento simple.

Las figuras actuales son modelos de prueba con licencia libre (créditos en `js/figures.js`).

## Publicar
Settings → Pages → Deploy from branch → `main` / root. La web queda en
`https://rayonli.github.io/AR_Test/`. Ese enlace es el que va en el QR.
