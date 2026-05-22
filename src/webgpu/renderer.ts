import shaderSource from './raytrace.wgsl?raw';

export interface CameraParams {
  position: [number, number, number];
  forward: [number, number, number];
  right: [number, number, number];
  up: [number, number, number];
  fov: number;
}

export interface SphereData {
  center: [number, number, number];
  radius: number;
  materialType: number;
  color: [number, number, number];
  roughness: number;
  ior: number;
  metallic: number;
  emissive: [number, number, number];
  emissiveIntensity: number;
}

export interface PlaneData {
  position: [number, number, number];
  normal: [number, number, number];
  materialType: number;
  color: [number, number, number];
  roughness: number;
  ior: number;
  metallic: number;
  emissive: [number, number, number];
  emissiveIntensity: number;
}

export interface LightData {
  position: [number, number, number];
  u: [number, number, number];
  v: [number, number, number];
  color: [number, number, number];
  intensity: number;
  lightType: number;
}

export interface RenderSettings {
  maxBounces: number;
  backgroundColor: [number, number, number];
  samplesPerFrame: number;
  enableDenoiser: boolean;
  denoiserStrength: number;
}

export class WebGPURenderer {
  private device: GPUDevice | null = null;
  private pipeline: GPUComputePipeline | null = null;
  private bindGroup: GPUBindGroup | null = null;
  private uniformBuffer: GPUBuffer | null = null;
  private sphereBuffer: GPUBuffer | null = null;
  private planeBuffer: GPUBuffer | null = null;
  private lightBuffer: GPUBuffer | null = null;
  private outputTexture: GPUTexture | null = null;
  private accumulatorTexture: GPUTexture | null = null;
  private previousFrameTexture: GPUTexture | null = null;
  private sampler: GPUSampler | null = null;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private frameIndex = 0;
  private width = 0;
  private height = 0;
  private cameraMoved = true;
  private isRendering = false;
  private pendingRender = false;
  private imageData: ImageData | null = null;
  private readBuffer: GPUBuffer | null = null;
  private bytesPerRow = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
  }

  async init(): Promise<boolean> {
    if (!navigator.gpu) {
      console.error('WebGPU not supported');
      return false;
    }

    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
      console.error('No GPU adapter found');
      return false;
    }

    this.device = await adapter.requestDevice();
    return true;
  }

  setSize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.canvas.width = width;
    this.canvas.height = height;
    this.imageData = this.ctx.createImageData(width, height);
    this.cameraMoved = true;
    this.createTextures();
  }

  private createUniformBuffer(): GPUBuffer {
    const uniformSize = 160;
    return this.device!.createBuffer({
      size: uniformSize,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
  }

  private createStorageBuffer(data: Float32Array): GPUBuffer {
    const buffer = this.device!.createBuffer({
      size: data.byteLength,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });
    this.device!.queue.writeBuffer(buffer, 0, data);
    return buffer;
  }

  private createTextures() {
    if (!this.device) return;

    if (this.outputTexture) {
      this.outputTexture.destroy();
      this.accumulatorTexture!.destroy();
      if (this.previousFrameTexture) {
        this.previousFrameTexture.destroy();
      }
      if (this.readBuffer) {
        this.readBuffer.destroy();
      }
    }

    this.outputTexture = this.device.createTexture({
      size: [this.width, this.height],
      format: 'rgba8unorm',
      usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.COPY_SRC,
    });

    this.accumulatorTexture = this.device.createTexture({
      size: [this.width, this.height],
      format: 'rgba32float',
      usage: GPUTextureUsage.STORAGE_BINDING,
    });

    this.previousFrameTexture = this.device.createTexture({
      size: [this.width, this.height],
      format: 'rgba32float',
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
    });

    this.sampler = this.device.createSampler({
      minFilter: 'linear',
      magFilter: 'linear',
      addressModeU: 'clamp-to-edge',
      addressModeV: 'clamp-to-edge',
    });

    this.bytesPerRow = Math.ceil(this.width * 4 / 256) * 256;
    this.readBuffer = this.device.createBuffer({
      size: this.bytesPerRow * this.height,
      usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
    });

    this.cameraMoved = true;
  }

  updateScene(
    spheres: SphereData[],
    planes: PlaneData[],
    lights: LightData[]
  ) {
    if (!this.device) return;

    const sphereData = new Float32Array(spheres.length * 20);
    spheres.forEach((s, i) => {
      const offset = i * 20;
      sphereData.set(s.center, offset);
      sphereData[offset + 3] = s.radius;
      sphereData[offset + 4] = s.materialType;
      sphereData.set(s.color, offset + 5);
      sphereData[offset + 8] = s.roughness;
      sphereData[offset + 9] = s.ior;
      sphereData[offset + 10] = s.metallic;
      sphereData.set(s.emissive, offset + 11);
      sphereData[offset + 14] = s.emissiveIntensity;
    });

    const planeData = new Float32Array(planes.length * 24);
    planes.forEach((p, i) => {
      const offset = i * 24;
      planeData.set(p.position, offset);
      planeData.set(p.normal, offset + 3);
      planeData[offset + 6] = p.materialType;
      planeData.set(p.color, offset + 7);
      planeData[offset + 10] = p.roughness;
      planeData[offset + 11] = p.ior;
      planeData[offset + 12] = p.metallic;
      planeData.set(p.emissive, offset + 13);
      planeData[offset + 16] = p.emissiveIntensity;
    });

    const lightData = new Float32Array(lights.length * 16);
    lights.forEach((l, i) => {
      const offset = i * 16;
      lightData.set(l.position, offset);
      lightData.set(l.u, offset + 4);
      lightData.set(l.v, offset + 8);
      lightData.set(l.color, offset + 12);
      lightData[offset + 15] = l.intensity;
      lightData[offset + 16] = l.lightType;
    });

    if (this.sphereBuffer) {
      this.sphereBuffer.destroy();
      this.planeBuffer!.destroy();
      this.lightBuffer!.destroy();
    }

    this.sphereBuffer = this.createStorageBuffer(sphereData);
    this.planeBuffer = this.createStorageBuffer(planeData);
    this.lightBuffer = this.createStorageBuffer(lightData);

    this.cameraMoved = true;
    this.recreateBindGroup();
  }

  private recreateBindGroup() {
    if (!this.device || !this.pipeline || !this.outputTexture) return;

    this.bindGroup = this.device.createBindGroup({
      layout: this.pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.uniformBuffer! } },
        { binding: 1, resource: { buffer: this.sphereBuffer! } },
        { binding: 2, resource: { buffer: this.planeBuffer! } },
        { binding: 3, resource: { buffer: this.lightBuffer! } },
        { binding: 4, resource: this.outputTexture.createView() },
        { binding: 5, resource: this.accumulatorTexture!.createView() },
        { binding: 6, resource: this.sampler! },
        { binding: 7, resource: this.previousFrameTexture!.createView() },
      ],
    });
  }

  async createPipeline() {
    if (!this.device) return;

    this.uniformBuffer = this.createUniformBuffer();

    const module = this.device.createShaderModule({
      code: shaderSource,
    });

    this.pipeline = this.device.createComputePipeline({
      layout: 'auto',
      compute: {
        module,
        entryPoint: 'main',
      },
    });
  }

  notifyCameraMoved() {
    this.cameraMoved = true;
  }

  render(camera: CameraParams, settings: RenderSettings) {
    if (!this.device || !this.pipeline || !this.bindGroup || !this.readBuffer) return;

    if (this.cameraMoved) {
      this.frameIndex = 0;
      this.cameraMoved = false;
    }

    this.updateUniforms(camera, settings);

    const encoder = this.device.createCommandEncoder();
    const pass = encoder.beginComputePass();
    pass.setPipeline(this.pipeline);
    pass.setBindGroup(0, this.bindGroup);
    pass.dispatchWorkgroups(Math.ceil(this.width / 8), Math.ceil(this.height / 8));
    pass.end();

    encoder.copyTextureToBuffer(
      { texture: this.outputTexture },
      { buffer: this.readBuffer, bytesPerRow: this.bytesPerRow },
      [this.width, this.height]
    );

    encoder.copyTextureToTexture(
      { texture: this.accumulatorTexture! },
      { texture: this.previousFrameTexture! },
      [this.width, this.height]
    );

    this.device.queue.submit([encoder.finish()]);
    this.frameIndex++;

    this.scheduleReadback();
  }

  private scheduleReadback() {
    if (this.isRendering) {
      this.pendingRender = true;
      return;
    }

    this.isRendering = true;
    this.performReadback();
  }

  private async performReadback() {
    if (!this.readBuffer || !this.imageData) {
      this.isRendering = false;
      return;
    }

    try {
      await this.readBuffer.mapAsync(GPUMapMode.READ);
      const data = new Uint8Array(this.readBuffer.getMappedRange());

      for (let y = 0; y < this.height; y++) {
        for (let x = 0; x < this.width; x++) {
          const srcIdx = y * this.bytesPerRow + x * 4;
          const dstIdx = (y * this.width + x) * 4;
          this.imageData.data[dstIdx] = data[srcIdx];
          this.imageData.data[dstIdx + 1] = data[srcIdx + 1];
          this.imageData.data[dstIdx + 2] = data[srcIdx + 2];
          this.imageData.data[dstIdx + 3] = 255;
        }
      }

      this.ctx.putImageData(this.imageData, 0, 0);
      this.readBuffer.unmap();
    } catch (e) {
      console.warn('Readback failed:', e);
    }

    this.isRendering = false;

    if (this.pendingRender) {
      this.pendingRender = false;
      setTimeout(() => this.scheduleReadback(), 0);
    }
  }

  private updateUniforms(camera: CameraParams, settings: RenderSettings) {
    const data = new Float32Array(40);
    const uintView = new Uint32Array(data.buffer);

    data.set(camera.position, 0);
    data.set(camera.forward, 4);
    data.set(camera.right, 8);
    data.set(camera.up, 12);
    data[16] = camera.fov;
    data[17] = this.width / this.height;

    uintView[20] = this.width;
    uintView[21] = this.height;
    uintView[22] = settings.maxBounces;
    uintView[23] = this.frameIndex;

    data.set(settings.backgroundColor, 26);

    uintView[30] = settings.samplesPerFrame;
    uintView[31] = settings.enableDenoiser ? 1 : 0;
    data[32] = settings.denoiserStrength;

    this.device!.queue.writeBuffer(this.uniformBuffer!, 0, data);
  }
}
