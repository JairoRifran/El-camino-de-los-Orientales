export const ASSETS = {
  player: "/models/player/protagonista.glb",
  horse: "/models/animals/caballo.glb",
  campfire: "/models/camp/fogon.glb",
  wagon: "/models/historical/carreta.glb",
  backpack: "/models/props/mochila.glb",
  dog: "/models/animals/perro.glb",
} as const;

export const PLAYER_ANIMATION_FILES = {
  idle: "/models/player/animations/personaje parado.glb",
  walkForward: "/models/player/animations/personaje caminando hacia adelante.glb",
  walkBackward: "/models/player/animations/personaje caminando para atras.glb",
  run: "/models/player/animations/personaje corriendo.glb",
  pickUpStoreBackPocket: "/models/player/animations/personaje recogiendo objeto.glb",
} as const;
