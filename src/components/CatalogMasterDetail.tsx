import { useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import type { CardItem } from '../types/page';
import { PLATFORM_PRESETS } from '../data/platforms';
import { createLinkCard } from '../cards/registry';
import { LinkCard } from '../cards/link/LinkCard';

interface CatalogMasterDetailProps {
  onAddCardAndOpenWorkspace: (card: CardItem) => void;
  onEnterWorkspace: () => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

export function CatalogMasterDetail({
  onAddCardAndOpenWorkspace,
  onEnterWorkspace,
  onNotify,
}: CatalogMasterDetailProps) {
  const [activeId, setActiveId] = useState(PLATFORM_PRESETS[0].id);
  const activePreset = PLATFORM_PRESETS.find((p) => p.id === activeId) || PLATFORM_PRESETS[0];

  const previewCard = createLinkCard(activePreset.id);
  previewCard.size = '2x1';
  if (activePreset.actionType === 'copy') {
    previewCard.data.copyValue =
      activePreset.id === 'email' ? 'hello@bentocraft.app' : 'your_wechat_id';
  }

  return (
    <section id="catalog" className="bc-band">
      <div className="bc-wrap bc-rail bc-crosshair py-16 sm:py-[72px]">
        {/* Section Head */}
        <div className="flex items-end justify-between gap-5 flex-wrap">
          <div className="max-w-[600px]">
            <div className="bc-eyebrow">MODULAR DIRECTORY · PLATFORM PRESETS</div>
            <h2 className="text-[clamp(24px,2.9vw,34px)] font-semibold tracking-[-0.035em] leading-[1.16] text-[var(--ink)]">
              开箱即用的卡片模块目录
            </h2>
            <p className="text-[15px] leading-[1.6] text-[var(--ink-2)] mt-2.5">
              左侧浏览全部 14 种常用社交与网址卡片预设，右侧即时查看真实卡片质感并一键加入上方画布。
            </p>
          </div>
          <span
            className="text-[11.5px] font-medium text-[var(--ink-3)] px-2.5 py-1.5 rounded-[5px] bg-[var(--bg-subtle)] border border-[var(--line)]"
            style={{ fontFamily: 'var(--mono)' }}
          >
            {PLATFORM_PRESETS.length} PRESETS · EXTENSIBLE REGISTRY
          </span>
        </div>

        {/* Master-Detail Split Layout */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] gap-[1px] bg-[var(--line)] border border-[var(--line)] rounded-[12px] overflow-hidden shadow-[var(--shadow-xs)]">
          {/* Left Compact Index List */}
          <div className="bg-[var(--bg)] flex flex-col max-h-[470px] overflow-y-auto">
            {PLATFORM_PRESETS.map((preset) => {
              const selected = preset.id === activePreset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onMouseEnter={() => setActiveId(preset.id)}
                  onClick={() => setActiveId(preset.id)}
                  className={`grid grid-cols-[24px_minmax(0,1fr)_auto] sm:grid-cols-[24px_minmax(0,1fr)_auto_auto] gap-3 items-center px-4 py-2.5 text-left border-b border-[var(--line-subtle)] last:border-b-0 border-l-2 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[var(--bg-subtle)] border-l-[var(--accent)]'
                      : 'bg-[var(--bg)] border-l-transparent hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <span
                    className="bc-monogram w-[22px] h-[22px] text-[9.5px] rounded-[5px]"
                    style={{ backgroundColor: preset.accentColor }}
                  >
                    {preset.monogram}
                  </span>

                  <span className="min-w-0">
                    <strong className="block text-[13.5px] font-semibold text-[var(--ink)] truncate">
                      {preset.label}
                    </strong>
                    <small className="block text-[11.5px] text-[var(--ink-3)] truncate">
                      {preset.enName}
                    </small>
                  </span>

                  <span
                    className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--line)] text-[10.5px] font-medium text-[var(--ink-2)] whitespace-nowrap"
                    style={{ fontFamily: 'var(--mono)' }}
                  >
                    {preset.actionType === 'copy' ? 'COPY' : 'LINK'}
                  </span>

                  <span
                    className="text-[11.5px] font-semibold text-[var(--accent)] whitespace-nowrap"
                    style={{ fontFamily: 'var(--mono)' }}
                  >
                    {preset.actionType === 'copy' ? '1×1' : '2×1'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Live Spotlight Preview */}
          <div className="bg-[var(--bg)] p-6 sm:p-8 flex flex-col justify-center gap-5 min-w-0">
            <div className="flex items-center gap-3.5">
              <span
                className="bc-monogram w-[42px] h-[42px] text-[13px] rounded-[10px]"
                style={{ backgroundColor: activePreset.accentColor }}
              >
                {activePreset.monogram}
              </span>
              <div className="min-w-0">
                <div
                  className="text-[11px] font-medium text-[var(--ink-3)] uppercase tracking-[0.04em]"
                  style={{ fontFamily: 'var(--mono)' }}
                >
                  {activePreset.enName}
                </div>
                <h3 className="text-[22px] font-semibold tracking-[-0.03em] text-[var(--ink)] truncate">
                  {activePreset.label}卡片模块
                </h3>
              </div>
            </div>

            {/* Live Card Specimen Box */}
            <div className="p-4 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--line)]">
              <div className="bc-card-surface min-h-[138px] overflow-hidden">
                <LinkCard card={previewCard} isPreview={true} onNotify={onNotify} />
              </div>
            </div>

            {/* 3-Box Precision Spec Strip */}
            <div className="grid grid-cols-3 gap-[1px] bg-[var(--line)] border border-[var(--line)] rounded-[10px] overflow-hidden">
              <div className="bg-[var(--bg-subtle)] p-3">
                <span className="block text-[11px] text-[var(--ink-3)] mb-1">默认比例</span>
                <strong
                  className="text-[16px] font-semibold text-[var(--ink)]"
                  style={{ fontFamily: 'var(--mono)' }}
                >
                  {activePreset.actionType === 'copy' ? '1×1' : '2×1'}
                </strong>
              </div>
              <div className="bg-[var(--bg-subtle)] p-3">
                <span className="block text-[11px] text-[var(--ink-3)] mb-1">交互方式</span>
                <strong className="text-[14px] font-semibold text-[var(--ink)]">
                  {activePreset.actionType === 'copy' ? '一键复制' : '新窗跳转'}
                </strong>
              </div>
              <div className="bg-[var(--bg-subtle)] p-3">
                <span className="block text-[11px] text-[var(--ink-3)] mb-1">品牌色标</span>
                <strong
                  className="text-[13px] font-semibold text-[var(--ink)] uppercase"
                  style={{ fontFamily: 'var(--mono)' }}
                >
                  {activePreset.accentColor}
                </strong>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap pt-1">
              <button
                type="button"
                onClick={() => onAddCardAndOpenWorkspace(createLinkCard(activePreset.id))}
                className="bc-btn-dark !min-h-[38px] !px-4 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>加入画布并进入工作台</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <a
                href="/studio"
                onClick={(e) => {
                  e.preventDefault();
                  onEnterWorkspace();
                }}
                className="bc-btn-outline !min-h-[38px] !px-3.5"
              >
                打开独立工作台
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
