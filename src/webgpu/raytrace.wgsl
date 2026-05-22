struct Uniforms {
  cameraPos: vec3f,
  padding0: f32,
  cameraForward: vec3f,
  padding1: f32,
  cameraRight: vec3f,
  padding2: f32,
  cameraUp: vec3f,
  padding3: f32,
  fov: f32,
  aspectRatio: f32,
  padding4: vec2f,
  width: u32,
  height: u32,
  maxBounces: u32,
  frameIndex: u32,
  objectCount: u32,
  lightCount: u32,
  backgroundColor: vec3f,
  padding5: f32,
  samplesPerFrame: u32,
  enableDenoiser: u32,
  denoiserStrength: f32,
  padding6: vec2f,
}

struct Ray {
  origin: vec3f,
  direction: vec3f,
}

struct HitRecord {
  hit: bool,
  distance: f32,
  position: vec3f,
  normal: vec3f,
  materialType: u32,
  color: vec3f,
  roughness: f32,
  ior: f32,
  metallic: f32,
  emissive: vec3f,
  emissiveIntensity: f32,
}

struct Sphere {
  center: vec3f,
  radius: f32,
  materialType: u32,
  color: vec3f,
  roughness: f32,
  ior: f32,
  metallic: f32,
  emissive: vec3f,
  emissiveIntensity: f32,
}

struct Plane {
  position: vec3f,
  normal: vec3f,
  materialType: u32,
  color: vec3f,
  roughness: f32,
  ior: f32,
  metallic: f32,
  emissive: vec3f,
  emissiveIntensity: f32,
}

struct Light {
  position: vec3f,
  u: vec3f,
  v: vec3f,
  color: vec3f,
  intensity: f32,
  lightType: u32,
  padding: vec2f,
}

@group(0) @binding(0) var<uniform> uniforms: Uniforms;
@group(0) @binding(1) var<storage, read> spheres: array<Sphere>;
@group(0) @binding(2) var<storage, read> planes: array<Plane>;
@group(0) @binding(3) var<storage, read> lights: array<Light>;
@group(0) @binding(4) var<storage, read_write> output: texture_storage_2d<rgba8unorm, write>;
@group(0) @binding(5) var<storage, read_write> accumulator: texture_storage_2d<rgba32float, write>;
@group(0) @binding(6) var texture_sampler: sampler;
@group(0) @binding(7) var previousFrame: texture_2d<f32>;

fn randomFloat(seed: ptr<function, u32>) -> f32 {
  *seed = *seed * 747796405u + 2891336453u;
  var result: u32 = ((*seed >> ((*seed >> 28u) + 4u)) ^ *seed) * 277803737u;
  result = (result >> 22u) ^ result;
  return f32(result) / 4294967296.0;
}

fn randomVec2(seed: ptr<function, u32>) -> vec2f {
  return vec2f(randomFloat(seed), randomFloat(seed));
}

fn randomVec3(seed: ptr<function, u32>) -> vec3f {
  return vec3f(randomFloat(seed), randomFloat(seed), randomFloat(seed)) * 2.0 - 1.0;
}

fn randomInUnitSphere(seed: ptr<function, u32>) -> vec3f {
  while true {
    let p = randomVec3(seed);
    if dot(p, p) < 1.0 {
      return p;
    }
  }
  return vec3f(0.0);
}

fn randomUnitVector(seed: ptr<function, u32>) -> vec3f {
  return normalize(randomInUnitSphere(seed));
}

fn randomInHemisphere(normal: vec3f, seed: ptr<function, u32>) -> vec3f {
  let inSphere = randomInUnitSphere(seed);
  return select(-inSphere, inSphere, dot(inSphere, normal) > 0.0);
}

fn randomCosineDirection(seed: ptr<function, u32>) -> vec3f {
  let r1 = randomFloat(seed);
  let r2 = randomFloat(seed);
  let phi = 2.0 * 3.14159265359 * r1;
  let x = cos(phi) * sqrt(r2);
  let y = sin(phi) * sqrt(r2);
  let z = sqrt(1.0 - r2);
  return vec3f(x, y, z);
}

fn reflect(v: vec3f, n: vec3f) -> vec3f {
  return v - 2.0 * dot(v, n) * n;
}

fn refract(uv: vec3f, n: vec3f, etaiOverEtat: f32) -> vec3f {
  let cosTheta = min(dot(-uv, n), 1.0);
  let rOutPerp = etaiOverEtat * (uv + cosTheta * n);
  let rOutParallel = -sqrt(abs(1.0 - dot(rOutPerp, rOutPerp))) * n;
  return rOutPerp + rOutParallel;
}

fn schlick(cosine: f32, ior: f32) -> f32 {
  var r0 = (1.0 - ior) / (1.0 + ior);
  r0 = r0 * r0;
  return r0 + (1.0 - r0) * pow(1.0 - cosTheta, 5.0);
}

fn fresnelSchlick(cosTheta: f32, F0: vec3f) -> vec3f {
  return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

fn distributionGGX(N: vec3f, H: vec3f, roughness: f32) -> f32 {
  let a = roughness * roughness;
  let a2 = a * a;
  let NdotH = max(dot(N, H), 0.0);
  let NdotH2 = NdotH * NdotH;
  let nom = a2;
  var denom = (NdotH2 * (a2 - 1.0) + 1.0);
  denom = 3.14159265359 * denom * denom;
  return nom / denom;
}

fn geometrySchlickGGX(NdotV: f32, roughness: f32) -> f32 {
  let r = roughness + 1.0;
  let k = (r * r) / 8.0;
  let nom = NdotV;
  let denom = NdotV * (1.0 - k) + k;
  return nom / denom;
}

fn geometrySmith(N: vec3f, V: vec3f, L: vec3f, roughness: f32) -> f32 {
  let NdotV = max(dot(N, V), 0.0);
  let NdotL = max(dot(N, L), 0.0);
  let ggx2 = geometrySchlickGGX(NdotV, roughness);
  let ggx1 = geometrySchlickGGX(NdotL, roughness);
  return ggx1 * ggx2;
}

fn getRayOffset(position: vec3f, normal: vec3f, direction: vec3f) -> vec3f {
  let cosTheta = dot(normal, direction);
  let bias = select(0.0005, 0.02, cosTheta < 0.9);
  let dynamicBias = bias * (1.0 - abs(cosTheta));
  let totalBias = max(0.0005, dynamicBias);
  return position + totalBias * normal;
}

fn intersectSphere(ray: Ray, sphere: Sphere, tMin: f32, tMax: f32) -> HitRecord {
  var record: HitRecord;
  record.hit = false;
  
  let oc = ray.origin - sphere.center;
  let a = dot(ray.direction, ray.direction);
  let halfB = dot(oc, ray.direction);
  let c = dot(oc, oc) - sphere.radius * sphere.radius;
  let discriminant = halfB * halfB - a * c;
  
  if discriminant < 0.0 {
    return record;
  }
  
  let sqrtD = sqrt(discriminant);
  var t = (-halfB - sqrtD) / a;
  if t < tMin || t > tMax {
    t = (-halfB + sqrtD) / a;
    if t < tMin || t > tMax {
      return record;
    }
  }
  
  record.hit = true;
  record.distance = t;
  record.position = ray.origin + t * ray.direction;
  record.normal = normalize(record.position - sphere.center);
  record.materialType = sphere.materialType;
  record.color = sphere.color;
  record.roughness = sphere.roughness;
  record.ior = sphere.ior;
  record.metallic = sphere.metallic;
  record.emissive = sphere.emissive;
  record.emissiveIntensity = sphere.emissiveIntensity;
  
  return record;
}

fn intersectPlane(ray: Ray, plane: Plane, tMin: f32, tMax: f32) -> HitRecord {
  var record: HitRecord;
  record.hit = false;
  
  let denom = dot(plane.normal, ray.direction);
  if abs(denom) < 0.0001 {
    return record;
  }
  
  let t = dot(plane.position - ray.origin, plane.normal) / denom;
  if t < tMin || t > tMax {
    return record;
  }
  
  record.hit = true;
  record.distance = t;
  record.position = ray.origin + t * ray.direction;
  record.normal = plane.normal;
  record.materialType = plane.materialType;
  record.color = plane.color;
  record.roughness = plane.roughness;
  record.ior = plane.ior;
  record.metallic = plane.metallic;
  record.emissive = plane.emissive;
  record.emissiveIntensity = plane.emissiveIntensity;
  
  return record;
}

fn intersectScene(ray: Ray, tMin: f32, tMax: f32) -> HitRecord {
  var closest: HitRecord;
  closest.hit = false;
  closest.distance = tMax;
  
  for (var i: u32 = 0u; i < arrayLength(&spheres); i++) {
    let hit = intersectSphere(ray, spheres[i], tMin, closest.distance);
    if hit.hit {
      closest = hit;
    }
  }
  
  for (var i: u32 = 0u; i < arrayLength(&planes); i++) {
    let hit = intersectPlane(ray, planes[i], tMin, closest.distance);
    if hit.hit {
      closest = hit;
    }
  }
  
  return closest;
}

fn sampleLight(light: Light, hitPos: vec3f, seed: ptr<function, u32>) -> vec3f {
  if light.lightType == 2u {
    let uv = randomVec2(seed);
    let lightPoint = light.position + uv.x * light.u + uv.y * light.v;
    return normalize(lightPoint - hitPos);
  }
  return normalize(light.position - hitPos);
}

fn pdfLight(light: Light, hitPos: vec3f, wi: vec3f) -> f32 {
  if light.lightType == 2u {
    let lightNormal = normalize(cross(light.u, light.v));
    let toLight = light.position - hitPos;
    let lightDist = length(toLight);
    let lightDir = toLight / lightDist;
    let cosTheta = abs(dot(lightNormal, -lightDir));
    let area = length(cross(light.u, light.v));
    return (lightDist * lightDist) / (cosTheta * area);
  }
  return 1.0 / (4.0 * 3.14159265359);
}

fn evaluatePBR(hit: HitRecord, wo: vec3f, wi: vec3f) -> vec3f {
  let N = hit.normal;
  let V = -wo;
  let L = wi;
  let H = normalize(V + L);
  
  let F0 = mix(vec3f(0.04), hit.color, hit.metallic);
  
  let F = fresnelSchlick(max(dot(H, V), 0.0), F0);
  let D = distributionGGX(N, H, max(0.001, hit.roughness));
  let G = geometrySmith(N, V, L, max(0.001, hit.roughness));
  
  let kD = (1.0 - F) * (1.0 - hit.metallic);
  
  let NdotL = max(dot(N, L), 0.0);
  let NdotV = max(dot(N, V), 0.0);
  
  let specular = (D * F * G) / max(4.0 * NdotV * NdotL, 0.0001);
  let diffuse = kD * hit.color / 3.14159265359;
  
  return (diffuse + specular) * NdotL;
}

fn samplePBR(hit: HitRecord, wo: vec3f, seed: ptr<function, u32>) -> vec3f {
  if hit.metallic > 0.5 || hit.roughness < 0.3 {
    let reflected = reflect(wo, hit.normal);
    let fuzz = hit.roughness * randomInUnitSphere(seed);
    return normalize(reflected + fuzz);
  }
  return normalize(hit.normal + randomUnitVector(seed));
}

fn tracePath(ray: Ray, seed: ptr<function, u32>) -> vec3f {
  var color = vec3f(0.0);
  var throughput = vec3f(1.0);
  var currentRay = ray;
  
  for (var bounce: u32 = 0u; bounce < uniforms.maxBounces; bounce++) {
    let tMin = select(0.0005, 0.001, bounce > 0u);
    let hit = intersectScene(currentRay, tMin, 1000.0);
    
    if !hit.hit {
      color += throughput * uniforms.backgroundColor;
      break;
    }
    
    if hit.emissiveIntensity > 0.0 {
      color += throughput * hit.emissive * hit.emissiveIntensity;
      break;
    }
    
    var directLight = vec3f(0.0);
    for (var i: u32 = 0u; i < arrayLength(&lights); i++) {
      let light = lights[i];
      
      var lightDir: vec3f;
      var lightDist: f32;
      
      if light.lightType == 2u {
        let uv = randomVec2(seed);
        let lightPoint = light.position + uv.x * light.u + uv.y * light.v;
        let toLight = lightPoint - hit.position;
        lightDist = length(toLight);
        lightDir = toLight / lightDist;
      } else if light.lightType == 1u {
        lightDir = -light.position;
        lightDist = 1000.0;
      } else {
        let toLight = light.position - hit.position;
        lightDist = length(toLight);
        lightDir = toLight / lightDist;
      }
      
      let shadowOrigin = getRayOffset(hit.position, hit.normal, lightDir);
      let shadowRay = Ray(shadowOrigin, lightDir);
      let shadowHit = intersectScene(shadowRay, 0.0001, lightDist - 0.001);
      
      if !shadowHit.hit {
        let brdf = evaluatePBR(hit, -currentRay.direction, lightDir);
        var attenuation = 1.0 / (0.1 + 0.01 * lightDist * lightDist);
        if light.lightType == 1u {
          attenuation = 1.0;
        }
        directLight += brdf * light.color * light.intensity * attenuation;
      }
    }
    
    color += throughput * directLight;
    
    let nextDir = samplePBR(hit, -currentRay.direction, seed);
    let bsdf = evaluatePBR(hit, -currentRay.direction, nextDir);
    let pdf = max(dot(hit.normal, nextDir) / 3.14159265359, 0.0001);
    
    throughput *= bsdf / pdf;
    
    if all(throughput < vec3f(0.001)) {
      break;
    }
    
    let rrProb = max(throughput.r, max(throughput.g, throughput.b));
    if bounce > 3u && randomFloat(seed) > rrProb {
      break;
    }
    throughput /= rrProb;
    
    currentRay.origin = getRayOffset(hit.position, hit.normal, nextDir);
    currentRay.direction = nextDir;
  }
  
  return color;
}

fn applyTemporalDenoise(color: vec3f, texCoord: vec2f) -> vec3f {
  if uniforms.enableDenoiser == 0u || uniforms.frameIndex == 0u {
    return color;
  }
  
  let prevColor = textureSampleLevel(previousFrame, texture_sampler, texCoord, 0.0).rgb;
  let alpha = uniforms.denoiserStrength;
  
  return mix(prevColor, color, alpha);
}

@compute @workgroup_size(8, 8, 1)
fn main(@builtin(global_invocation_id) global_id: vec3u) {
  let idx = global_id.x;
  let idy = global_id.y;
  
  if idx >= uniforms.width || idy >= uniforms.height {
    return;
  }
  
  var seed = (idx * 1973u + idy * 9277u + uniforms.frameIndex * 26699u) | 1u;
  
  var totalColor = vec3f(0.0);
  
  for (var s: u32 = 0u; s < uniforms.samplesPerFrame; s++) {
    let u = (f32(idx) + randomFloat(&seed)) / f32(uniforms.width);
    let v = (f32(idy) + randomFloat(&seed)) / f32(uniforms.height);
    
    let scale = tan(radians(uniforms.fov * 0.5));
    let offsetX = (2.0 * u - 1.0) * uniforms.aspectRatio * scale;
    let offsetY = (1.0 - 2.0 * v) * scale;
    
    let rayDir = normalize(
      uniforms.cameraForward +
      offsetX * uniforms.cameraRight +
      offsetY * uniforms.cameraUp
    );
    
    let ray = Ray(uniforms.cameraPos, rayDir);
    totalColor += tracePath(ray, &seed);
  }
  
  totalColor /= f32(uniforms.samplesPerFrame);
  
  let texCoord = vec2f(f32(idx) / f32(uniforms.width), 1.0 - f32(idy) / f32(uniforms.height));
  let denoisedColor = applyTemporalDenoise(totalColor, texCoord);
  
  let prevColor = textureLoad(accumulator, vec2u(idx, idy)).rgb;
  let frame = f32(uniforms.frameIndex);
  let newColor = (prevColor * frame + denoisedColor) / (frame + 1.0);
  
  textureStore(accumulator, vec2u(idx, idy), vec4f(newColor, 1.0));
  textureStore(output, vec2u(idx, idy), vec4f(sqrt(clamp(newColor, vec3f(0.0), vec3f(1.0))), 1.0));
}
