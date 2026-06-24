export const PLAYER_ANIMATIONS = [
  "Idle", "Walk", "Run", "Interact", "PickUp", "Talk", "MountHorse", "RideHorse",
] as const;

export type PlayerAnimation = (typeof PLAYER_ANIMATIONS)[number];
