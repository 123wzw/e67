import { CameraParams } from '../webgpu/renderer';

export class CameraController {
  private position: [number, number, number];
  private yaw = 0;
  private pitch = 0;
  private fov: number;
  private isDragging = false;
  private lastX = 0;
  private lastY = 0;
  private onMoveCallback: (() => void) | null = null;
  private moveSpeed = 0.1;
  private keys = new Set<string>();

  constructor(initialPosition: [number, number, number], fov: number) {
    this.position = [...initialPosition];
    this.fov = fov;
    this.updateInitialRotation();
  }

  private updateInitialRotation() {
    const dir = [0, 0, -1] as [number, number, number];
    this.yaw = Math.atan2(dir[2], dir[0]);
    this.pitch = Math.asin(dir[1]);
  }

  setOnMoveCallback(callback: () => void) {
    this.onMoveCallback = callback;
  }

  getParams(): CameraParams {
    const forward = this.getForward();
    const right = this.getRight();
    const up = this.cross(forward, right);
    
    return {
      position: [...this.position],
      forward,
      right,
      up: this.normalize(up),
      fov: this.fov,
    };
  }

  private getForward(): [number, number, number] {
    return this.normalize([
      Math.cos(this.pitch) * Math.cos(this.yaw),
      Math.sin(this.pitch),
      Math.cos(this.pitch) * Math.sin(this.yaw),
    ]);
  }

  private getRight(): [number, number, number] {
    return this.normalize([
      Math.cos(this.yaw + Math.PI / 2),
      0,
      Math.sin(this.yaw + Math.PI / 2),
    ]);
  }

  private cross(a: [number, number, number], b: [number, number, number]): [number, number, number] {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
  }

  private normalize(v: [number, number, number]): [number, number, number] {
    const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
    return [v[0] / len, v[1] / len, v[2] / len];
  }

  onMouseDown(e: MouseEvent) {
    if (e.button === 0) {
      this.isDragging = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    }
  }

  onMouseUp(e: MouseEvent) {
    if (e.button === 0) {
      this.isDragging = false;
    }
  }

  onMouseMove(e: MouseEvent) {
    if (!this.isDragging) return;

    const dx = e.clientX - this.lastX;
    const dy = e.clientY - this.lastY;

    this.yaw += dx * 0.005;
    this.pitch -= dy * 0.005;
    this.pitch = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, this.pitch));

    this.lastX = e.clientX;
    this.lastY = e.clientY;
    this.notifyMoved();
  }

  onWheel(e: WheelEvent) {
    e.preventDefault();
    const forward = this.getForward();
    const scale = e.deltaY > 0 ? -1 : 1;
    
    this.position[0] += forward[0] * this.moveSpeed * scale * 5;
    this.position[1] += forward[1] * this.moveSpeed * scale * 5;
    this.position[2] += forward[2] * this.moveSpeed * scale * 5;
    this.notifyMoved();
  }

  onKeyDown(e: KeyboardEvent) {
    this.keys.add(e.key.toLowerCase());
  }

  onKeyUp(e: KeyboardEvent) {
    this.keys.delete(e.key.toLowerCase());
  }

  update() {
    let moved = false;
    const forward = this.getForward();
    const right = this.getRight();

    if (this.keys.has('w')) {
      this.position[0] += forward[0] * this.moveSpeed;
      this.position[1] += forward[1] * this.moveSpeed;
      this.position[2] += forward[2] * this.moveSpeed;
      moved = true;
    }
    if (this.keys.has('s')) {
      this.position[0] -= forward[0] * this.moveSpeed;
      this.position[1] -= forward[1] * this.moveSpeed;
      this.position[2] -= forward[2] * this.moveSpeed;
      moved = true;
    }
    if (this.keys.has('a')) {
      this.position[0] -= right[0] * this.moveSpeed;
      this.position[2] -= right[2] * this.moveSpeed;
      moved = true;
    }
    if (this.keys.has('d')) {
      this.position[0] += right[0] * this.moveSpeed;
      this.position[2] += right[2] * this.moveSpeed;
      moved = true;
    }
    if (this.keys.has('q')) {
      this.position[1] += this.moveSpeed;
      moved = true;
    }
    if (this.keys.has('e')) {
      this.position[1] -= this.moveSpeed;
      moved = true;
    }

    if (moved) {
      this.notifyMoved();
    }
  }

  reset(position: [number, number, number]) {
    this.position = [...position];
    this.updateInitialRotation();
    this.notifyMoved();
  }

  private notifyMoved() {
    if (this.onMoveCallback) {
      this.onMoveCallback();
    }
  }
}
