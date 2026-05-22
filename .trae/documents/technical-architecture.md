## 1. 架构设计

```mermaid
graph TD
    A["浏览器"] --> B["WebGPU API"]
    B --> C["Compute Shader (WGSL)"]
    C --> D["光线追踪核心算法"]
    D --> E["像素输出缓冲区"]
    E --> F["Canvas 2D 渲染"]
    
    G["UI 层 (HTML/CSS/JS)"] --> H["场景配置 JSON"]
    H --> I["Uniform 缓冲区"]
    I --> C
    
    G --> J["相机控制器"]
    J --> I
    
    K["预设场景库"] --> H
```

## 2. 技术选型

- **前端框架**: 原生 JavaScript (无框架，最小化依赖)
- **构建工具**: Vite (仅用于开发服务器，生产可直接运行)
- **GPU 编程**: WebGPU + WGSL Compute Shader
- **渲染管线**: 纯 Compute Shader 计算，输出到 Canvas
- **样式**: 原生 CSS + CSS 变量

## 3. 项目结构

```
├── index.html              # 主入口文件
├── src/
│   ├── main.js             # 主逻辑入口
│   ├── webgpu/
│   │   ├── renderer.js     # WebGPU 渲染器封装
│   │   └── raytrace.wgsl   # 光线追踪 Compute Shader
│   ├── scene/
│   │   ├── parser.js       # JSON 场景解析
│   │   └── presets.js      # 预设场景
│   └── controls/
│       └── camera.js       # 相机控制器
├── styles/
│   └── main.css            # 样式文件
└── .trae/
    └── documents/          # 项目文档
```

## 4. 核心数据结构

### 4.1 场景配置 (JSON Schema)

```typescript
interface SceneConfig {
  camera: {
    position: [number, number, number];
    fov: number;
    aperture: number;
    focusDistance: number;
  };
  objects: Array<Sphere | Plane>;
  lights: Array<PointLight | DirectionalLight>;
  settings: {
    maxBounces: number;
    samplesPerPixel: number;
    backgroundColor: [number, number, number];
  };
}

interface Sphere {
  type: 'sphere';
  center: [number, number, number];
  radius: number;
  material: Material;
}

interface Plane {
  type: 'plane';
  position: [number, number, number];
  normal: [number, number, number];
  material: Material;
}

interface Material {
  type: 'diffuse' | 'metal' | 'dielectric';
  color: [number, number, number];
  roughness?: number;
  ior?: number;
}

interface PointLight {
  type: 'point';
  position: [number, number, number];
  color: [number, number, number];
  intensity: number;
}
```

### 4.2 GPU Uniform 缓冲区布局

```
| 偏移 | 类型   | 名称           |
|------|--------|----------------|
| 0    | vec3f  | cameraPos      |
| 16   | vec3f  | cameraForward  |
| 32   | vec3f  | cameraRight    |
| 48   | vec3f  | cameraUp       |
| 64   | f32    | fov            |
| 80   | u32    | width          |
| 84   | u32    | height         |
| 88   | u32    | maxBounces     |
| 92   | u32    | frameIndex     |
| 96   | u32    | objectCount    |
| 100  | u32    | lightCount     |
```

## 5. Compute Shader 工作流程

1. **工作组配置**: 每个工作组处理 8x8 = 64 像素
2. **调度**: dispatch(width/8, height/8, 1)
3. **光线生成**: 基于相机参数为每个像素生成初始光线
4. **求交测试**: 遍历所有物体求最近交点
5. **着色计算**: 
   - 漫反射: Lambert 模型
   - 金属: 反射 + 菲涅尔
   - 电介质: 折射 + 全内反射
6. **阴影检测**: 向光源发射阴影光线
7. **递归追踪**: 最多 maxBounces 次弹射
8. **累积采样**: 多帧累积抗锯齿

## 6. 性能优化策略

- **帧累积**: 静止时累积多帧提高画质
- **绑定组复用**: 仅更新变化的 Uniform
- **半精度浮点**: 可选 f16 提高吞吐量
- **空间加速**: 简单场景用线性遍历，复杂场景预留 BVH 接口
