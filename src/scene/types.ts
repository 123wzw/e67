export type MaterialType = 'diffuse' | 'metal' | 'dielectric' | 'pbr';

export interface Material {
  type: MaterialType;
  color: [number, number, number];
  roughness?: number;
  ior?: number;
  metallic?: number;
  emissive?: [number, number, number];
  emissiveIntensity?: number;
}

export interface Sphere {
  type: 'sphere';
  center: [number, number, number];
  radius: number;
  material: Material;
}

export interface Plane {
  type: 'plane';
  position: [number, number, number];
  normal: [number, number, number];
  material: Material;
}

export type SceneObject = Sphere | Plane;

export type LightType = 'point' | 'directional' | 'area';

export interface PointLight {
  type: 'point';
  position: [number, number, number];
  color: [number, number, number];
  intensity: number;
}

export interface DirectionalLight {
  type: 'directional';
  direction: [number, number, number];
  color: [number, number, number];
  intensity: number;
}

export interface AreaLight {
  type: 'area';
  position: [number, number, number];
  u: [number, number, number];
  v: [number, number, number];
  color: [number, number, number];
  intensity: number;
}

export type Light = PointLight | DirectionalLight | AreaLight;

export interface CameraConfig {
  position: [number, number, number];
  fov: number;
}

export interface RenderSettingsConfig {
  maxBounces: number;
  backgroundColor: [number, number, number];
  samplesPerFrame: number;
  enableDenoiser: boolean;
  denoiserStrength: number;
}

export interface SceneConfig {
  camera: CameraConfig;
  objects: SceneObject[];
  lights: Light[];
  settings: RenderSettingsConfig;
}

export const MATERIAL_TYPE_MAP: Record<MaterialType, number> = {
  diffuse: 0,
  metal: 1,
  dielectric: 2,
  pbr: 3,
};

export const LIGHT_TYPE_MAP: Record<LightType, number> = {
  point: 0,
  directional: 1,
  area: 2,
};
