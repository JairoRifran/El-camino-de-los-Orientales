export class Controls {
  private keys = new Set<string>();
  private dragging = false;
  // The opening angle places the camera over the clear edge of the path while
  // keeping the camp visible beyond the player.
  yawOffset = -0.52;
  pitch = 0.16;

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
    if (event.button === 2) this.dragging = true;
  };
  private onMouseUp = () => (this.dragging = false);
  private onMouseMove = (event: MouseEvent) => {
    if (!this.dragging) return;
    this.yawOffset -= event.movementX * 0.004;
    this.pitch = Math.max(-0.08, Math.min(0.42, this.pitch - event.movementY * 0.003));
  };
  private onContextMenu = (event: Event) => event.preventDefault();

  attach() {
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("mousedown", this.onMouseDown);
    window.addEventListener("mouseup", this.onMouseUp);
    window.addEventListener("mousemove", this.onMouseMove);
    window.addEventListener("contextmenu", this.onContextMenu);
  }

  detach() {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("mousedown", this.onMouseDown);
    window.removeEventListener("mouseup", this.onMouseUp);
    window.removeEventListener("mousemove", this.onMouseMove);
    window.removeEventListener("contextmenu", this.onContextMenu);
    this.keys.clear();
  }

  pressed(code: string) {
    return this.keys.has(code);
  }
}
