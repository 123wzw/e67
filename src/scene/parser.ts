import {
  SceneConfig,
  SceneObject,
  Sphere,
  Plane,
  Light,
  MATERIAL_TYPE_MAP,
  LIGHT_TYPE_MAP,
} from './types';
import { SphereData, PlaneData, LightData } from '../webgpu/renderer';

export function parseScene(config: SceneConfig): {
  spheres: SphereData[];
  planes: PlaneData[];
  lights: LightData[];
} {
  const spheres: SphereData[] = [];
  const planes: PlaneData[] = [];
  const lights: LightData[] = [];

  config.objects.forEach((obj: SceneObject) => {
    if (obj.type === 'sphere') {
      spheres.push(parseSphere(obj));
    } else if (obj.type === 'plane') {
      planes.push(parsePlane(obj));
    }
  });

  config.lights.forEach((light: Light) => {
    lights.push(parseLight(light));
  });

  return { spheres, planes, lights };
}

function parseSphere(sphere: Sphere): SphereData {
  return {
    center: sphere.center,
    radius: sphere.radius,
    materialType: MATERIAL_TYPE_MAP[sphere.material.type],
    color: sphere.material.color,
    roughness: sphere.material.roughness ?? 0.5,
    ior: sphere.material.ior ?? 1.5,
    metallic: sphere.material.metallic ?? 0,
    emissive: sphere.material.emissive ?? [0, 0, 0],
    emissiveIntensity: sphere.material.emissiveIntensity ?? 0,
  };
}

function parsePlane(plane: Plane): PlaneData {
  return {
    position: plane.position,
    normal: plane.normal,
    materialType: MATERIAL_TYPE_MAP[plane.material.type],
    color: plane.material.color,
    roughness: plane.material.roughness ?? 0.5,
    ior: plane.material.ior ?? 1.5,
    metallic: plane.material.metallic ?? 0,
    emissive: plane.material.emissive ?? [0, 0, 0],
    emissiveIntensity: plane.material.emissiveIntensity ?? 0,
  };
}

function parseLight(light: Light): LightData {
  if (light.type === 'area') {
    return {
      position: light.position,
      u: light.u,
      v: light.v,
      color: light.color,
      intensity: light.intensity,
      lightType: LIGHT_TYPE_MAP[light.type],
    };
  } else if (light.type === 'directional') {
    return {
      position: light.direction,
      u: [0, 0, 0],
      v: [0, 0, 0],
      color: light.color,
      intensity: light.intensity,
      lightType: LIGHT_TYPE_MAP[light.type],
    };
  }
  return {
    position: light.position,
    u: [0, 0, 0],
    v: [0, 0, 0],
    color: light.color,
    intensity: light.intensity,
    lightType: LIGHT_TYPE_MAP[light.type],
  };
}

export function validateScene(config: unknown): config is SceneConfig {
  if (typeof config !== 'object' || config === null) return false;
  
  const c = config as Record<string, unknown>;
  
  if (!c.camera || typeof c.camera !== 'object') return false;
  if (!Array.isArray(c.objects)) return false;
  if (!Array.isArray(c.lights)) return false;
  if (!c.settings || typeof c.settings !== 'object') return false;
  
  return true;
}
