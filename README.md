# El Camino de los Orientales

**Una aventura por la memoria del Uruguay.**

Prototipo de aventura narrativa 3D inspirado libremente en los caminos de
campaña, el monte nativo y la memoria del período artiguista. Esta primera escena,
“El Fogón del Camino”, conserva el paisaje técnico de la base original y suma
exploración en tercera persona, campamento, carta interactiva y estructura narrativa.

## Features

- **WebGPU + TSL** node materials throughout (no GLSL strings).
- **Instanced grass** with per-clump color variation, ground-color projection,
  translucency and a Fresnel rim.
- **Directional wind node** shared by the grass and the tree: a circular-arc
  bend driven by a travelling gust wave, breeze, chop and tip flutter. See
  [`src/materials/wind.ts`](src/materials/wind.ts).
- **Layered ground** material blending grass and dirt with a painted path mask.
- A live **controls panel** for tuning colors, wind and debug views.
- Jugador con placeholder, movimiento WASD y cámara cinematográfica.
- Menú inicial, HUD, diálogo y primer objetivo narrativo.
- Estructura preparada para modelos GLB generados externamente.

## Running

```sh
npm install
npm run dev
```

Requires a **WebGPU-capable browser** (recent Chrome, Edge, or Safari).

## Controles

- `WASD`: caminar
- `Shift`: correr
- Botón derecho + movimiento del mouse: rotar cámara
- `E`: leer la carta al acercarse al fogón

Colocar el futuro protagonista en:

`public/models/player/protagonista.glb`

## Scripts

- `npm run dev` — start the Vite dev server
- `npm run build` — type-check and build for production
- `npm run lint` — run ESLint

## Layout

```
src/
  game/        # estado y controles de entrada
  player/      # protagonista, movimiento y animaciones previstas
  world/       # sistemas del paisaje y campamento oriental
  narrative/   # catálogo y tipos de historia
  effects/     # fuego, humo, polvo y viento ambiental
  assets/      # carga y catálogo de modelos
  materials/   # TSL node materials (grass, ground, wind, normals)
  scene/       # R3F components (grass, ground, tree, scene root)
  ui/          # menú, HUD, diálogo e interacción
  utils/       # geometry, texture and uniform helpers
  config/      # scene constants and asset paths
```

## Origen y licencia

Este proyecto deriva y adapta
[dedekpo/stylized-scene](https://github.com/dedekpo/stylized-scene), publicado
bajo licencia MIT. Se conserva la licencia original en [LICENSE](LICENSE).
