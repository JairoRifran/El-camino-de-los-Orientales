export class Controls {
  private keys = new Set<string>();
  private dragging = false;
  private canvas: HTMLCanvasElement | null = null;
  private pointerLockListeners = new Set<(locked: boolean) => void>();
  private targetYaw = -0.52;
  private targetPitch = 0.16;
  cameraYaw = -0.52;
  cameraPitch = 0.16;
  mouseSensitivityX = 0.0032;
  mouseSensitivityY = 0.0022;
  pitchMin = -0.25;
  pitchMax = 0.45;

  private keyNames(event: KeyboardEvent) {
    const normalized =
      event.key.length === 1
        ? `Key${event.key.toUpperCase()}`
        : event.key === "Shift"
          ? "ShiftLeft"
          : event.key;
    return [event.code, normalized].filter(Boolean);
  }
  private onKeyDown = (event: KeyboardEvent) => {
    for (const key of this.keyNames(event)) this.keys.add(key);
  };
  private onKeyUp = (event: KeyboardEvent) => {
    for (const key of this.keyNames(event)) this.keys.delete(key);
  };
  private onMouseDown = (event: MouseEvent) => {
    if (event.button === 2 && document.pointerLockElement !== this.canvas) {
      this.dragging = true;
    }
  };
  private onMouseUp = () => (this.dragging = false);
  private onMouseMove = (event: MouseEvent) => {
    const pointerLocked = document.pointerLockElement === this.canvas;
    if (!pointerLocked && !this.dragging) return;
    this.targetYaw -= event.movementX * this.mouseSensitivityX;
    this.targetPitch = Math.max(
      this.pitchMin,
      Math.min(this.pitchMax, this.targetPitch - event.movementY * this.mouseSensitivityY)
    );
  };
  private onCanvasClick = () => {
    if (document.pointerLockElement !== this.canvas) {
      this.canvas?.requestPointerLock().catch(() => {
        // Browsers may deny pointer lock without a trusted user gesture.
        // Right-button drag remains available as a fallback.
      });
    }
  };
  private onPointerLockChange = () => {
    const locked = document.pointerLockElement === this.canvas;
    for (const listener of this.pointerLockListeners) listener(locked);
  };
  private onContextMenu = (event: Event) => event.preventDefault();

  bindCanvas(canvas: HTMLCanvasElement) {
    this.canvas?.removeEventListener("click", this.onCanvasClick);
    this.canvas = canvas;
    canvas.addEventListener("click", this.onCanvasClick);
  }

  onPointerLock(listener: (locked: boolean) => void) {
    this.pointerLockListeners.add(listener);
    return () => this.pointerLockListeners.delete(listener);
  }

  updateCamera(delta: number) {
    const blend = 1 - Math.exp(-delta * 7);
    this.cameraYaw += (this.targetYaw - this.cameraYaw) * blend;
    this.cameraPitch += (this.targetPitch - this.cameraPitch) * blend;
  }

  attach() {
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("mousedown", this.onMouseDown);
    window.addEventListener("mouseup", this.onMouseUp);
    window.addEventListener("mousemove", this.onMouseMove);
    window.addEventListener("contextmenu", this.onContextMenu);
    document.addEventListener("pointerlockchange", this.onPointerLockChange);
  }

  detach() {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("mousedown", this.onMouseDown);
    window.removeEventListener("mouseup", this.onMouseUp);
    window.removeEventListener("mousemove", this.onMouseMove);
    window.removeEventListener("contextmenu", this.onContextMenu);
    document.removeEventListener("pointerlockchange", this.onPointerLockChange);
    this.canvas?.removeEventListener("click", this.onCanvasClick);
    this.canvas = null;
    this.keys.clear();
  }

  pressed(code: string) {
    return this.keys.has(code);
  }
}
