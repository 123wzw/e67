import React, { useState } from 'react';
import { SceneConfig } from '../scene/types';
import { PRESETS, PresetKey } from '../scene/presets';

interface ControlPanelProps {
  sceneConfig: SceneConfig;
  onSceneChange: (config: SceneConfig) => void;
  fps: number;
  isPanelOpen: boolean;
  onTogglePanel: () => void;
  frameCount: number;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  sceneConfig,
  onSceneChange,
  fps,
  isPanelOpen,
  onTogglePanel,
  frameCount,
}) => {
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [jsonText, setJsonText] = useState(JSON.stringify(sceneConfig, null, 2));

  const handlePresetChange = (presetKey: PresetKey) => {
    const newConfig = PRESETS[presetKey];
    onSceneChange(newConfig);
    setJsonText(JSON.stringify(newConfig, null, 2));
    setJsonError(null);
  };

  const handleJsonChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setJsonText(text);
    try {
      const parsed = JSON.parse(text);
      onSceneChange(parsed);
      setJsonError(null);
    } catch (err) {
      setJsonError((err as Error).message);
    }
  };

  const handleMaxBouncesChange = (value: number) => {
    const newConfig = {
      ...sceneConfig,
      settings: { ...sceneConfig.settings, maxBounces: value },
    };
    onSceneChange(newConfig);
    setJsonText(JSON.stringify(newConfig, null, 2));
  };

  const handleSamplesPerFrameChange = (value: number) => {
    const newConfig = {
      ...sceneConfig,
      settings: { ...sceneConfig.settings, samplesPerFrame: value },
    };
    onSceneChange(newConfig);
    setJsonText(JSON.stringify(newConfig, null, 2));
  };

  const handleDenoiserToggle = () => {
    const newConfig = {
      ...sceneConfig,
      settings: { ...sceneConfig.settings, enableDenoiser: !sceneConfig.settings.enableDenoiser },
    };
    onSceneChange(newConfig);
    setJsonText(JSON.stringify(newConfig, null, 2));
  };

  const handleDenoiserStrengthChange = (value: number) => {
    const newConfig = {
      ...sceneConfig,
      settings: { ...sceneConfig.settings, denoiserStrength: value },
    };
    onSceneChange(newConfig);
    setJsonText(JSON.stringify(newConfig, null, 2));
  };

  return (
    <div
      className={`fixed top-0 right-0 h-full transition-all duration-300 z-50 ${
        isPanelOpen ? 'w-96' : 'w-12'
      }`}
    >
      <button
        onClick={onTogglePanel}
        className="absolute left-0 top-4 -translate-x-full bg-slate-800/90 backdrop-blur text-white px-3 py-2 rounded-l-lg hover:bg-slate-700 transition-colors"
      >
        {isPanelOpen ? '→' : '←'}
      </button>

      <div
        className={`h-full bg-slate-900/95 backdrop-blur-md border-l border-slate-700 overflow-hidden transition-opacity duration-300 ${
          isPanelOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="p-4 h-full flex flex-col gap-4 overflow-y-auto">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-cyan-400">控制面板</h2>
            <div className="text-sm text-slate-400">
              FPS: <span className="text-green-400 font-mono">{fps.toFixed(1)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-800/50 p-2 rounded">
              <span className="text-slate-400">累计帧数</span>
              <div className="text-cyan-400 font-mono text-base">{frameCount}</div>
            </div>
            <div className="bg-slate-800/50 p-2 rounded">
              <span className="text-slate-400">采样/帧</span>
              <div className="text-yellow-400 font-mono text-base">{sceneConfig.settings.samplesPerFrame}</div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-slate-300">预设场景</label>
            <div className="flex flex-wrap gap-2">
              {Object.keys(PRESETS).map((key) => (
                <button
                  key={key}
                  onClick={() => handlePresetChange(key as PresetKey)}
                  className="px-3 py-1.5 text-sm bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors"
                >
                  {key}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-slate-300">
              最大反弹次数: {sceneConfig.settings.maxBounces}
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={sceneConfig.settings.maxBounces}
              onChange={(e) => handleMaxBouncesChange(Number(e.target.value))}
              className="w-full accent-cyan-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm text-slate-300">
              每帧采样数: {sceneConfig.settings.samplesPerFrame}
            </label>
            <input
              type="range"
              min="1"
              max="16"
              value={sceneConfig.settings.samplesPerFrame}
              onChange={(e) => handleSamplesPerFrameChange(Number(e.target.value))}
              className="w-full accent-cyan-500"
            />
            <p className="text-xs text-slate-500">
              增加采样数可减少噪点，但会降低性能
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm text-slate-300">时域降噪</label>
              <button
                onClick={handleDenoiserToggle}
                className={`px-3 py-1 text-xs rounded transition-colors ${
                  sceneConfig.settings.enableDenoiser
                    ? 'bg-green-600 hover:bg-green-500 text-white'
                    : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                }`}
              >
                {sceneConfig.settings.enableDenoiser ? '开启' : '关闭'}
              </button>
            </div>
            {sceneConfig.settings.enableDenoiser && (
              <>
                <label className="text-sm text-slate-300">
                  降噪强度: {(sceneConfig.settings.denoiserStrength * 100).toFixed(0)}%
                </label>
                <input
                  type="range"
                  min="0.01"
                  max="0.5"
                  step="0.01"
                  value={sceneConfig.settings.denoiserStrength}
                  onChange={(e) => handleDenoiserStrengthChange(Number(e.target.value))}
                  className="w-full accent-cyan-500"
                />
                <p className="text-xs text-slate-500">
                  较低值 = 更强降噪但可能模糊；较高值 = 更清晰但保留更多噪点
                </p>
              </>
            )}
          </div>

          <div className="flex-1 flex flex-col min-h-0">
            <label className="text-sm text-slate-300 mb-2">场景配置 (JSON)</label>
            <textarea
              value={jsonText}
              onChange={handleJsonChange}
              className={`flex-1 min-h-[200px] p-3 font-mono text-xs bg-slate-800 border rounded resize-none ${
                jsonError ? 'border-red-500' : 'border-slate-600'
              } text-slate-200 focus:outline-none focus:border-cyan-500`}
              spellCheck={false}
            />
            {jsonError && (
              <div className="mt-2 text-xs text-red-400 bg-red-900/30 p-2 rounded">
                {jsonError}
              </div>
            )}
          </div>

          <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-700">
            <p>🖱️ 左键拖拽: 旋转视角</p>
            <p>🔄 滚轮: 缩放</p>
            <p>⌨️ WASD: 移动</p>
            <p>⌨️ Q/E: 上升/下降</p>
          </div>
        </div>
      </div>
    </div>
  );
};
