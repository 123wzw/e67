import React, { useEffect, useRef, useState, useCallback } from 'react';
import { WebGPURenderer } from '../webgpu/renderer';
import { CameraController } from '../controls/camera';
import { SceneConfig } from '../scene/types';
import { parseScene, validateScene } from '../scene/parser';
import { PRESET_CORNEL_BOX } from '../scene/presets';
import { ControlPanel } from '../components/ControlPanel';

export const Home: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<WebGPURenderer | null>(null);
  const cameraRef = useRef<CameraController | null>(null);
  const animationRef = useRef<number>(0);
  const frameCountRef = useRef<number>(0);
  const fpsTimeRef = useRef<number>(0);
  const totalFramesRef = useRef<number>(0);

  const [isWebGPUSupported, setIsWebGPUSupported] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState(true);
  const [sceneConfig, setSceneConfig] = useState<SceneConfig>(PRESET_CORNEL_BOX);
  const [fps, setFps] = useState(0);
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [frameCount, setFrameCount] = useState(0);

  const handleSceneChange = useCallback((config: SceneConfig) => {
    if (validateScene(config)) {
      setSceneConfig(config);
      totalFramesRef.current = 0;
      setFrameCount(0);
      if (rendererRef.current) {
        const { spheres, planes, lights } = parseScene(config);
        rendererRef.current.updateScene(spheres, planes, lights);
        rendererRef.current.notifyCameraMoved();
      }
      if (cameraRef.current) {
        cameraRef.current.reset(config.camera.position);
      }
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      if (!canvasRef.current) return;

      const renderer = new WebGPURenderer(canvasRef.current);
      const supported = await renderer.init();

      if (!supported) {
        setIsWebGPUSupported(false);
        setIsLoading(false);
        return;
      }

      const width = Math.min(window.innerWidth - 384, 1000);
      const height = Math.min(window.innerHeight - 40, 700);
      renderer.setSize(width, height);
      await renderer.createPipeline();

      const { spheres, planes, lights } = parseScene(sceneConfig);
      renderer.updateScene(spheres, planes, lights);

      const camera = new CameraController(
        sceneConfig.camera.position,
        sceneConfig.camera.fov
      );
      camera.setOnMoveCallback(() => {
        renderer.notifyCameraMoved();
        totalFramesRef.current = 0;
        setFrameCount(0);
      });

      rendererRef.current = renderer;
      cameraRef.current = camera;
      setIsLoading(false);

      const animate = (time: number) => {
        if (!rendererRef.current || !cameraRef.current) return;

        cameraRef.current.update();
        rendererRef.current.render(
          cameraRef.current.getParams(),
          {
            maxBounces: sceneConfig.settings.maxBounces,
            backgroundColor: sceneConfig.settings.backgroundColor,
            samplesPerFrame: sceneConfig.settings.samplesPerFrame,
            enableDenoiser: sceneConfig.settings.enableDenoiser,
            denoiserStrength: sceneConfig.settings.denoiserStrength,
          }
        );

        frameCountRef.current++;
        totalFramesRef.current++;
        setFrameCount(totalFramesRef.current);

        if (time - fpsTimeRef.current >= 1000) {
          setFps(frameCountRef.current * 1000 / (time - fpsTimeRef.current));
          frameCountRef.current = 0;
          fpsTimeRef.current = time;
        }

        animationRef.current = requestAnimationFrame(animate);
      };

      animationRef.current = requestAnimationFrame(animate);

      const handleResize = () => {
        if (rendererRef.current) {
          const width = Math.min(window.innerWidth - (isPanelOpen ? 384 : 48), 1000);
          const height = Math.min(window.innerHeight - 40, 700);
          rendererRef.current.setSize(width, height);
        }
      };

      window.addEventListener('resize', handleResize);

      return () => {
        cancelAnimationFrame(animationRef.current);
        window.removeEventListener('resize', handleResize);
      };
    };

    init();
  }, []);

  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => cameraRef.current?.onMouseDown(e);
    const handleMouseUp = (e: MouseEvent) => cameraRef.current?.onMouseUp(e);
    const handleMouseMove = (e: MouseEvent) => cameraRef.current?.onMouseMove(e);
    const handleWheel = (e: WheelEvent) => {
      if (canvasRef.current?.contains(e.target as Node)) {
        cameraRef.current?.onWheel(e);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => cameraRef.current?.onKeyDown(e);
    const handleKeyUp = (e: KeyboardEvent) => cameraRef.current?.onKeyUp(e);

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  if (!isWebGPUSupported) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center p-8">
          <h1 className="text-2xl font-bold text-red-400 mb-4">WebGPU 不支持</h1>
          <p className="text-slate-400 mb-4">
            您的浏览器不支持 WebGPU API。请使用最新版本的 Chrome 或 Edge 浏览器。
          </p>
          <p className="text-slate-500 text-sm">
            注意：在 Chrome 中可能需要启用 WebGPU 标志
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      {isLoading && (
        <div className="absolute inset-0 bg-slate-900 flex items-center justify-center z-50">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-cyan-400">初始化 WebGPU...</p>
          </div>
        </div>
      )}

      <div className="relative">
        <div className="mb-2 text-center">
          <h1 className="text-xl font-bold text-cyan-400">
            WebGPU 路径追踪渲染器
          </h1>
          <p className="text-slate-500 text-sm">
            Monte Carlo Path Tracing with PBR &amp; Temporal Denoising
          </p>
        </div>

        <div className="rounded-lg overflow-hidden shadow-2xl shadow-cyan-500/20 border border-slate-700">
          <canvas
            ref={canvasRef}
            className="block cursor-crosshair"
            style={{ background: '#0f172a' }}
          />
        </div>

        <div className="mt-2 flex justify-center gap-4 text-xs text-slate-500">
          <span>分辨率: {canvasRef.current?.width}x{canvasRef.current?.height}</span>
          <span>材质: PBR | 金属 | 电介质</span>
          <span>特性: 软阴影 | 全局光照 | 时域降噪</span>
        </div>
      </div>

      <ControlPanel
        sceneConfig={sceneConfig}
        onSceneChange={handleSceneChange}
        fps={fps}
        isPanelOpen={isPanelOpen}
        onTogglePanel={() => setIsPanelOpen(!isPanelOpen)}
        frameCount={frameCount}
      />
    </div>
  );
};
