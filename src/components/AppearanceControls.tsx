import { useRef, useState } from 'react';
import { Check, Upload, Trash2, LayoutGrid, Move } from 'lucide-react';
import type { PageTheme, RadiusPresetId } from '../types/page';
import {
  CANVAS_PATTERNS,
  CARD_STYLES,
  DEFAULT_CANVAS_BG,
  FONT_STYLES,
  GRADIENT_PRESETS,
  HOVER_EFFECTS,
  RADIUS_PRESETS,
  THEME_LIST,
} from '../data/themes';
import { compressGeneralImageFile } from '../utils/image';

interface AppearanceControlsProps {
  theme: PageTheme;
  onPatchTheme: (partial: Partial<PageTheme>) => void;
  onNotify?: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

export function AppearanceControls({
  theme,
  onPatchTheme,
  onNotify,
}: AppearanceControlsProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const cardStyle = theme.cardStyle || 'solid';
  const fontStyle = theme.fontStyle || 'sans';
  const hoverEffect = theme.hoverEffect || 'lift';
  const pattern = theme.pattern ?? 'dots';
  const layoutMode = theme.layoutMode || 'grid';
  const canvasBg = { ...DEFAULT_CANVAS_BG, ...(theme.canvasBg || {}) };

  const patchBg = (partial: Partial<typeof canvasBg>) => {
    onPatchTheme({ canvasBg: { ...canvasBg, ...partial } });
  };

  const handleWallpaperUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressGeneralImageFile(file, 1280, 260000);
      patchBg({ mode: 'image', image: compressed });
      onNotify?.('自定义画布壁纸已应用', 'success');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : '壁纸处理失败', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Layout Mode: Grid vs Figma Freeform */}
      <div>
        <div className="text-[11.5px] font-semibold text-[var(--ink-2)] mb-1.5">画布排版模式</div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onPatchTheme({ layoutMode: 'grid' })}
            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-[8px] border text-[12px] font-medium transition cursor-pointer ${
              layoutMode === 'grid'
                ? 'border-[var(--btn-dark)] bg-[var(--btn-dark)] text-white'
                : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>经典网格</span>
          </button>
          <button
            type="button"
            onClick={() => onPatchTheme({ layoutMode: 'free' })}
            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-[8px] border text-[12px] font-medium transition cursor-pointer ${
              layoutMode === 'free'
                ? 'border-[var(--btn-dark)] bg-[var(--btn-dark)] text-white'
                : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <Move className="w-3.5 h-3.5" />
            <span>自由画布</span>
          </button>
        </div>
      </div>

      {/* 2. 4 Card Materials */}
      <div>
        <div className="text-[11.5px] font-semibold text-[var(--ink-2)] mb-1.5">卡片材质风格</div>
        <div className="grid grid-cols-2 gap-1.5">
          {CARD_STYLES.map((item) => {
            const active = cardStyle === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onPatchTheme({ cardStyle: item.id })}
                className={`p-2 rounded-[8px] border text-left transition cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--line)] bg-[var(--bg)] hover:border-[var(--line-strong)]'
                }`}
              >
                <div className="text-[12px] font-semibold text-[var(--ink)]">{item.label}</div>
                <div className="text-[10.5px] text-[var(--ink-3)] mt-0.5 truncate">{item.hint}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Theme Color Presets */}
      <div>
        <div className="text-[11.5px] font-semibold text-[var(--ink-2)] mb-1.5">基础色彩主题</div>
        <div className="space-y-1.5">
          {THEME_LIST.map((preset) => {
            const active = theme.preset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  onPatchTheme({
                    preset: preset.id,
                    canvasBg: { ...canvasBg, mode: 'theme' },
                  })
                }
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-[8px] border text-left transition cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--line)] bg-[var(--bg)] hover:border-[var(--line-strong)]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12px] font-semibold text-[var(--ink)]">
                      {preset.name}
                    </span>
                    {active && <Check className="w-3.5 h-3.5 text-[var(--accent)]" />}
                  </div>
                </div>
                <div className="flex -space-x-1 shrink-0">
                  {preset.previewSwatches.map((hex, i) => (
                    <span
                      key={i}
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Custom Canvas Background */}
      <div className="p-3 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--line)] space-y-2.5">
        <div className="text-[11.5px] font-semibold text-[var(--ink-2)]">画布背景自定义</div>
        <div className="grid grid-cols-4 gap-1 p-0.5 rounded-[7px] bg-[var(--bg-muted)] border border-[var(--line)] text-[11px]">
          {(
            [
              { id: 'theme', label: '主题' },
              { id: 'color', label: '纯色' },
              { id: 'gradient', label: '渐变' },
              { id: 'image', label: '壁纸' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => patchBg({ mode: tab.id })}
              className={`py-1 rounded-[5px] font-medium transition cursor-pointer ${
                canvasBg.mode === tab.id
                  ? 'bg-[var(--bg)] text-[var(--ink)] shadow-[var(--shadow-xs)] font-semibold'
                  : 'text-[var(--ink-3)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {canvasBg.mode === 'color' && (
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11.5px] text-[var(--ink-2)]">画布自由取色</span>
            <div className="flex items-center gap-2">
              <span
                className="text-[11px] text-[var(--ink-3)] uppercase"
                style={{ fontFamily: 'var(--mono)' }}
              >
                {canvasBg.color}
              </span>
              <input
                type="color"
                value={canvasBg.color || '#fbfbfd'}
                onChange={(e) => patchBg({ mode: 'color', color: e.target.value })}
                className="w-7 h-7 rounded cursor-pointer border border-[var(--line)] bg-transparent p-0"
              />
            </div>
          </div>
        )}

        {canvasBg.mode === 'gradient' && (
          <div className="grid grid-cols-3 gap-1.5 pt-1">
            {GRADIENT_PRESETS.map((g) => {
              const active = canvasBg.gradient === g.value;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => patchBg({ mode: 'gradient', gradient: g.value })}
                  className={`h-11 rounded-[7px] border relative overflow-hidden cursor-pointer transition ${
                    active ? 'ring-2 ring-[var(--accent)] border-transparent' : 'border-black/15'
                  }`}
                  style={{ backgroundImage: g.value }}
                >
                  <span
                    className={`absolute inset-x-1 bottom-1 text-[10px] font-medium truncate ${
                      g.dark ? 'text-white' : 'text-[#131517]'
                    }`}
                  >
                    {g.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {canvasBg.mode === 'image' && (
          <div className="space-y-2 pt-1">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="bc-btn-outline flex-1 !min-h-[30px] !text-[11.5px] cursor-pointer"
              >
                <Upload className="w-3 h-3" />
                <span>{uploading ? '压缩中…' : '上传背景壁纸'}</span>
              </button>
              {canvasBg.image && (
                <button
                  type="button"
                  onClick={() => patchBg({ image: '', mode: 'theme' })}
                  className="w-8 h-[30px] rounded-[7px] border border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--stretch-bg)] text-[var(--ink-3)] hover:text-[var(--stretch-fg)] grid place-items-center cursor-pointer"
                  title="移除壁纸"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleWallpaperUpload}
                className="hidden"
              />
            </div>

            <input
              type="url"
              value={canvasBg.image.startsWith('data:') ? '' : canvasBg.image}
              onChange={(e) => patchBg({ mode: 'image', image: e.target.value })}
              placeholder={
                canvasBg.image.startsWith('data:')
                  ? '已使用本地上传壁纸（可贴外链替换）'
                  : '或粘贴壁纸图片地址 https://...'
              }
              className="w-full px-2.5 py-1.5 rounded-[7px] border border-[var(--line)] bg-[var(--bg)] text-[11.5px] text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />

            <div>
              <div className="flex items-center justify-between text-[11px] text-[var(--ink-3)] mb-1">
                <span>壁纸暗角遮罩（提高可读性）</span>
                <span style={{ fontFamily: 'var(--mono)' }}>{canvasBg.overlayOpacity}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={75}
                value={canvasBg.overlayOpacity}
                onChange={(e) => patchBg({ overlayOpacity: Number(e.target.value) })}
                className="w-full accent-[var(--accent)] cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* Background Texture Overlay */}
        <div className="pt-2 border-t border-[var(--line-subtle)]">
          <div className="text-[11px] font-medium text-[var(--ink-3)] mb-1.5">表面纹理叠加</div>
          <div className="grid grid-cols-4 gap-1">
            {CANVAS_PATTERNS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onPatchTheme({ pattern: p.id })}
                className={`py-1 px-1 rounded-[6px] border text-[11px] font-medium transition cursor-pointer ${
                  pattern === p.id
                    ? 'border-[var(--btn-dark)] bg-[var(--btn-dark)] text-white'
                    : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-2)] hover:bg-[var(--bg-muted)]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Font Style */}
      <div>
        <div className="text-[11.5px] font-semibold text-[var(--ink-2)] mb-1.5">全局字体风格</div>
        <div className="grid grid-cols-3 gap-1.5">
          {FONT_STYLES.map((f) => {
            const active = fontStyle === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onPatchTheme({ fontStyle: f.id })}
                className={`py-2 px-2 rounded-[8px] border text-center transition cursor-pointer ${
                  active
                    ? 'border-[var(--btn-dark)] bg-[var(--btn-dark)] text-white'
                    : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="text-[13px] font-semibold" style={{ fontFamily: f.family }}>
                  {f.sample}
                </div>
                <div className={`text-[10px] mt-0.5 ${active ? 'text-white/75' : 'text-[var(--ink-3)]'}`}>
                  {f.label}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 6. Hover Effect */}
      <div>
        <div className="text-[11.5px] font-semibold text-[var(--ink-2)] mb-1.5">卡片悬停动效</div>
        <div className="grid grid-cols-2 gap-1.5">
          {HOVER_EFFECTS.map((h) => {
            const active = hoverEffect === h.id;
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => onPatchTheme({ hoverEffect: h.id })}
                className={`px-2.5 py-1.5 rounded-[7px] border text-left transition cursor-pointer ${
                  active
                    ? 'border-[var(--btn-dark)] bg-[var(--btn-dark)] text-white'
                    : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="text-[11.5px] font-semibold">{h.label}</div>
                <div className={`text-[10px] ${active ? 'text-white/75' : 'text-[var(--ink-3)]'}`}>
                  {h.hint}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 7. Corner Radius */}
      <div>
        <div className="text-[11.5px] font-semibold text-[var(--ink-2)] mb-1.5">默认矩形圆角</div>
        <div className="grid grid-cols-3 gap-1.5">
          {(Object.keys(RADIUS_PRESETS) as RadiusPresetId[]).map((rid) => {
            const active = theme.radius === rid;
            return (
              <button
                key={rid}
                type="button"
                onClick={() => onPatchTheme({ radius: rid })}
                className={`py-1.5 px-2 rounded-[7px] border text-[11.5px] font-medium transition cursor-pointer ${
                  active
                    ? 'border-[var(--btn-dark)] bg-[var(--btn-dark)] text-white'
                    : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-2)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {RADIUS_PRESETS[rid].code}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
