import { SceneConfig } from './types';

export const PRESET_CORNEL_BOX: SceneConfig = {
  camera: {
    position: [0, 2, 8],
    fov: 50,
  },
  objects: [
    {
      type: 'plane',
      position: [0, -1, 0],
      normal: [0, 1, 0],
      material: {
        type: 'pbr',
        color: [0.8, 0.8, 0.8],
        roughness: 0.7,
        metallic: 0,
      },
    },
    {
      type: 'sphere',
      center: [-1.5, 0.5, 0],
      radius: 1,
      material: {
        type: 'pbr',
        color: [1, 1, 1],
        roughness: 0.1,
        metallic: 0,
        ior: 1.5,
      },
    },
    {
      type: 'sphere',
      center: [1.5, 0.5, 0],
      radius: 1,
      material: {
        type: 'pbr',
        color: [0.9, 0.2, 0.2],
        roughness: 0.2,
        metallic: 0.9,
      },
    },
    {
      type: 'sphere',
      center: [0, 2, -2],
      radius: 0.5,
      material: {
        type: 'pbr',
        color: [0.2, 0.8, 0.2],
        roughness: 0.5,
        metallic: 0,
      },
    },
  ],
  lights: [
    {
      type: 'area',
      position: [-1, 4, 1],
      u: [2, 0, 0],
      v: [0, 0, -2],
      color: [1, 1, 1],
      intensity: 30,
    },
    {
      type: 'point',
      position: [-3, 3, 3],
      color: [0.8, 0.4, 0.2],
      intensity: 20,
    },
  ],
  settings: {
    maxBounces: 4,
    backgroundColor: [0.1, 0.15, 0.25],
    samplesPerFrame: 2,
    enableDenoiser: true,
    denoiserStrength: 0.1,
  },
};

export const PRESET_PBR_DEMO: SceneConfig = {
  camera: {
    position: [0, 2, 7],
    fov: 55,
  },
  objects: [
    {
      type: 'plane',
      position: [0, 0, 0],
      normal: [0, 1, 0],
      material: {
        type: 'pbr',
        color: [0.3, 0.3, 0.35],
        roughness: 0.3,
        metallic: 0.1,
      },
    },
    {
      type: 'sphere',
      center: [-3, 0.6, 0],
      radius: 0.6,
      material: {
        type: 'pbr',
        color: [1, 0.1, 0.1],
        roughness: 0.9,
        metallic: 0,
      },
    },
    {
      type: 'sphere',
      center: [-1.5, 0.6, 0],
      radius: 0.6,
      material: {
        type: 'pbr',
        color: [1, 0.1, 0.1],
        roughness: 0.6,
        metallic: 0,
      },
    },
    {
      type: 'sphere',
      center: [0, 0.6, 0],
      radius: 0.6,
      material: {
        type: 'pbr',
        color: [1, 0.1, 0.1],
        roughness: 0.3,
        metallic: 0,
      },
    },
    {
      type: 'sphere',
      center: [1.5, 0.6, 0],
      radius: 0.6,
      material: {
        type: 'pbr',
        color: [0.95, 0.64, 0.54],
        roughness: 0.1,
        metallic: 1,
      },
    },
    {
      type: 'sphere',
      center: [3, 0.6, 0],
      radius: 0.6,
      material: {
        type: 'pbr',
        color: [1, 1, 1],
        roughness: 0.05,
        metallic: 0,
        ior: 2.4,
      },
    },
    {
      type: 'sphere',
      center: [-2.5, 0.4, 2],
      radius: 0.4,
      material: {
        type: 'pbr',
        color: [0.2, 0.5, 1],
        roughness: 0.2,
        metallic: 0.8,
      },
    },
    {
      type: 'sphere',
      center: [0, 0.35, 2.5],
      radius: 0.35,
      material: {
        type: 'pbr',
        color: [1, 0.9, 0.2],
        roughness: 0.15,
        metallic: 1,
      },
    },
    {
      type: 'sphere',
      center: [2.5, 0.4, 2],
      radius: 0.4,
      material: {
        type: 'pbr',
        color: [0.5, 1, 0.3],
        roughness: 0.4,
        metallic: 0.3,
      },
    },
  ],
  lights: [
    {
      type: 'area',
      position: [-2, 5, 2],
      u: [4, 0, 0],
      v: [0, 0, -3],
      color: [1, 1, 1],
      intensity: 25,
    },
    {
      type: 'point',
      position: [4, 4, 1],
      color: [0.3, 0.6, 1],
      intensity: 15,
    },
  ],
  settings: {
    maxBounces: 5,
    backgroundColor: [0.05, 0.05, 0.1],
    samplesPerFrame: 3,
    enableDenoiser: true,
    denoiserStrength: 0.08,
  },
};

export const PRESET_GLOBAL_ILLUMINATION: SceneConfig = {
  camera: {
    position: [0, 1.5, 5],
    fov: 60,
  },
  objects: [
    {
      type: 'plane',
      position: [0, 0, 0],
      normal: [0, 1, 0],
      material: {
        type: 'pbr',
        color: [0.7, 0.7, 0.7],
        roughness: 0.8,
        metallic: 0,
      },
    },
    {
      type: 'plane',
      position: [0, 4, 0],
      normal: [0, -1, 0],
      material: {
        type: 'pbr',
        color: [0.8, 0.8, 0.8],
        roughness: 0.9,
        metallic: 0,
      },
    },
    {
      type: 'plane',
      position: [-3, 2, 0],
      normal: [1, 0, 0],
      material: {
        type: 'pbr',
        color: [0.8, 0.2, 0.2],
        roughness: 0.7,
        metallic: 0,
      },
    },
    {
      type: 'plane',
      position: [3, 2, 0],
      normal: [-1, 0, 0],
      material: {
        type: 'pbr',
        color: [0.2, 0.8, 0.2],
        roughness: 0.7,
        metallic: 0,
      },
    },
    {
      type: 'plane',
      position: [0, 2, -3],
      normal: [0, 0, 1],
      material: {
        type: 'pbr',
        color: [0.8, 0.8, 0.8],
        roughness: 0.8,
        metallic: 0,
      },
    },
    {
      type: 'sphere',
      center: [-1.2, 0.7, -1],
      radius: 0.7,
      material: {
        type: 'pbr',
        color: [1, 1, 1],
        roughness: 0.05,
        metallic: 0,
        ior: 1.5,
      },
    },
    {
      type: 'sphere',
      center: [1.2, 0.8, -1.5],
      radius: 0.8,
      material: {
        type: 'pbr',
        color: [0.95, 0.75, 0.55],
        roughness: 0.2,
        metallic: 1,
      },
    },
    {
      type: 'sphere',
      center: [0, 1.8, -1],
      radius: 0.5,
      material: {
        type: 'pbr',
        color: [1, 1, 0.8],
        roughness: 0,
        metallic: 0,
        emissive: [1, 1, 0.8],
        emissiveIntensity: 8,
      },
    },
  ],
  lights: [
    {
      type: 'point',
      position: [0, 3.5, -1],
      color: [1, 1, 1],
      intensity: 40,
    },
  ],
  settings: {
    maxBounces: 6,
    backgroundColor: [0.02, 0.02, 0.05],
    samplesPerFrame: 4,
    enableDenoiser: true,
    denoiserStrength: 0.05,
  },
};

export const PRESET_SIMPLE: SceneConfig = {
  camera: {
    position: [0, 1, 5],
    fov: 60,
  },
  objects: [
    {
      type: 'plane',
      position: [0, 0, 0],
      normal: [0, 1, 0],
      material: {
        type: 'pbr',
        color: [0.4, 0.4, 0.4],
        roughness: 0.5,
        metallic: 0,
      },
    },
    {
      type: 'sphere',
      center: [0, 0.8, 0],
      radius: 0.8,
      material: {
        type: 'pbr',
        color: [1, 0.8, 0.2],
        roughness: 0.2,
        metallic: 0.9,
      },
    },
  ],
  lights: [
    {
      type: 'point',
      position: [3, 3, 3],
      color: [1, 1, 1],
      intensity: 40,
    },
  ],
  settings: {
    maxBounces: 3,
    backgroundColor: [0.2, 0.3, 0.4],
    samplesPerFrame: 2,
    enableDenoiser: true,
    denoiserStrength: 0.1,
  },
};

export const PRESET_SPHERES_STRESS_TEST: SceneConfig = {
  camera: {
    position: [0, 3, 12],
    fov: 60,
  },
  objects: [
    {
      type: 'plane',
      position: [0, 0, 0],
      normal: [0, 1, 0],
      material: {
        type: 'pbr',
        color: [0.3, 0.3, 0.35],
        roughness: 0.4,
        metallic: 0.1,
      },
    },
    {
      type: 'sphere',
      center: [-4, 0.5, -2],
      radius: 0.5,
      material: {
        type: 'pbr',
        color: [0.9, 0.2, 0.2],
        roughness: 0.7,
        metallic: 0,
      },
    },
    {
      type: 'sphere',
      center: [-3, 0.8, -1],
      radius: 0.8,
      material: {
        type: 'pbr',
        color: [0.9, 0.7, 0.2],
        roughness: 0.1,
        metallic: 1,
      },
    },
    {
      type: 'sphere',
      center: [-2, 0.4, 0],
      radius: 0.4,
      material: {
        type: 'pbr',
        color: [1, 1, 1],
        roughness: 0.05,
        metallic: 0,
        ior: 1.5,
      },
    },
    {
      type: 'sphere',
      center: [-1, 1.2, 1],
      radius: 1.2,
      material: {
        type: 'pbr',
        color: [0.2, 0.8, 0.2],
        roughness: 0.5,
        metallic: 0,
      },
    },
    {
      type: 'sphere',
      center: [0, 0.6, 0],
      radius: 0.6,
      material: {
        type: 'pbr',
        color: [0.2, 0.5, 0.9],
        roughness: 0.05,
        metallic: 1,
      },
    },
    {
      type: 'sphere',
      center: [1, 0.9, -1],
      radius: 0.9,
      material: {
        type: 'pbr',
        color: [0.95, 1, 0.95],
        roughness: 0.02,
        metallic: 0,
        ior: 1.33,
      },
    },
    {
      type: 'sphere',
      center: [2, 0.5, 1],
      radius: 0.5,
      material: {
        type: 'pbr',
        color: [0.8, 0.3, 0.8],
        roughness: 0.6,
        metallic: 0.2,
      },
    },
    {
      type: 'sphere',
      center: [3, 1.1, 0],
      radius: 1.1,
      material: {
        type: 'pbr',
        color: [1, 0.85, 0.6],
        roughness: 0.2,
        metallic: 0.9,
      },
    },
    {
      type: 'sphere',
      center: [4, 0.45, -1.5],
      radius: 0.45,
      material: {
        type: 'pbr',
        color: [0.3, 0.7, 0.9],
        roughness: 0.4,
        metallic: 0.5,
      },
    },
    {
      type: 'sphere',
      center: [-3.5, 0.35, 2],
      radius: 0.35,
      material: {
        type: 'pbr',
        color: [1, 1, 1],
        roughness: 0.01,
        metallic: 0,
        ior: 2.4,
      },
    },
    {
      type: 'sphere',
      center: [3.5, 0.4, 2.5],
      radius: 0.4,
      material: {
        type: 'pbr',
        color: [0.95, 0.5, 0.2],
        roughness: 0.15,
        metallic: 1,
      },
    },
    {
      type: 'sphere',
      center: [0, 0.3, -3],
      radius: 0.3,
      material: {
        type: 'pbr',
        color: [0.9, 0.9, 0.2],
        roughness: 0.8,
        metallic: 0.1,
      },
    },
    {
      type: 'sphere',
      center: [-5, 0.7, 1],
      radius: 0.7,
      material: {
        type: 'pbr',
        color: [0.7, 0.7, 0.7],
        roughness: 0.3,
        metallic: 0.8,
      },
    },
    {
      type: 'sphere',
      center: [5, 0.6, -0.5],
      radius: 0.6,
      material: {
        type: 'pbr',
        color: [0.6, 0.3, 0.8],
        roughness: 0.5,
        metallic: 0.3,
      },
    },
  ],
  lights: [
    {
      type: 'area',
      position: [-1, 6, 1],
      u: [3, 0, 0],
      v: [0, 0, -2],
      color: [1, 1, 1],
      intensity: 50,
    },
    {
      type: 'point',
      position: [-5, 5, -2],
      color: [0.5, 0.7, 1],
      intensity: 30,
    },
    {
      type: 'point',
      position: [5, 6, -3],
      color: [1, 0.7, 0.5],
      intensity: 25,
    },
  ],
  settings: {
    maxBounces: 4,
    backgroundColor: [0.08, 0.1, 0.15],
    samplesPerFrame: 2,
    enableDenoiser: true,
    denoiserStrength: 0.1,
  },
};

export const PRESETS: Record<string, SceneConfig> = {
  'Cornell Box': PRESET_CORNEL_BOX,
  'PBR Material Demo': PRESET_PBR_DEMO,
  'Global Illumination': PRESET_GLOBAL_ILLUMINATION,
  'Simple Scene': PRESET_SIMPLE,
  'Stress Test (15 spheres)': PRESET_SPHERES_STRESS_TEST,
};

export type PresetKey = keyof typeof PRESETS;
