import { useMemo, useState } from 'react';
import {
  ChevronDown,
  Code2,
  ExternalLink,
  GitBranch,
  Globe,
  HelpCircle,
  Star,
  Tag,
} from 'lucide-react';
import type {
  EmbedCardItem,
  FaqCardItem,
  GithubCardItem,
} from '../../types/page';

function buildContributionGrid(seedStr: string, cells = 60): number[] {
  let hash = 2166136261;
  const s = seedStr || 'bentocraft';
  for (let i = 0; i < s.length; i += 1) {
    hash ^= s.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const levels: number[] = [];
  for (let i = 0; i < cells; i += 1) {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    const r = Math.abs(hash) % 100;
    levels.push(r < 22 ? 0 : r < 48 ? 1 : r < 74 ? 2 : r < 90 ? 3 : 4);
  }
  return levels;
}

export function GithubCard({ card, isPreview }: { card: GithubCardItem; isPreview: boolean }) {
  const { data } = card;
  const accent = data.accentColor || '#16a34a';
  const username = (data.username || 'github').replace(/^@/, '').trim();
  const profileUrl = `https://github.com/${encodeURIComponent(username)}`;
  const cells = useMemo(() => buildContributionGrid(username, card.size === '2x1' ? 48 : 65), [username, card.size]);

  const cellOpacity = [0.09, 0.28, 0.52, 0.78, 1];

  const inner = (
    <div className="h-full w-full p-4 flex flex-col justify-between gap-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className="w-6 h-6 rounded-[6px] text-white grid place-items-center shrink-0"
              style={{ backgroundColor: '#141517' }}
            >
              <GitBranch className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0">
              <h3 className="text-[13.5px] font-semibold truncate" style={{ color: 'var(--bc-text)' }}>
                @{username}
              </h3>
              {data.tagline && (
                <p className="text-[11px] truncate" style={{ color: 'var(--bc-text-muted)' }}>
                  {data.tagline}
                </p>
              )}
            </div>
          </div>
        </div>
        <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-45" style={{ color: 'var(--bc-text)' }} />
      </div>

      {data.showHeatmap && (
        <div
          className="grid gap-[3px] py-1"
          style={{
            gridTemplateColumns: `repeat(${card.size === '2x1' ? 12 : 13}, minmax(0, 1fr))`,
          }}
        >
          {cells.map((lvl, idx) => (
            <span
              key={idx}
              className="aspect-square rounded-[3px]"
              style={{
                backgroundColor: accent,
                opacity: cellOpacity[lvl],
              }}
            />
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          {data.starsText && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold"
              style={{
                backgroundColor: 'var(--bc-chip-bg)',
                color: 'var(--bc-text)',
                fontFamily: 'var(--mono)',
              }}
            >
              <Star className="w-3 h-3" style={{ color: '#eab308' }} />
              {data.starsText}
            </span>
          )}
          {data.reposText && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium"
              style={{
                backgroundColor: 'var(--bc-chip-bg)',
                color: 'var(--bc-text-muted)',
                fontFamily: 'var(--mono)',
              }}
            >
              <Code2 className="w-3 h-3" />
              {data.reposText}
            </span>
          )}
        </div>
        {data.highlightRepo && (
          <span
            className="text-[10.5px] font-semibold truncate"
            style={{ color: accent, fontFamily: 'var(--mono)' }}
          >
            /{data.highlightRepo}
          </span>
        )}
      </div>
    </div>
  );

  if (isPreview) {
    return (
      <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="block h-full w-full">
        {inner}
      </a>
    );
  }
  return inner;
}

export function FaqCard({ card, isPreview }: { card: FaqCardItem; isPreview: boolean }) {
  const { data } = card;
  const accent = data.accentColor || '#7c3aed';
  const items = data.items || [];
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="h-full w-full p-4 flex flex-col gap-2.5 overflow-hidden">
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          {data.mode === 'pricing' ? (
            <Tag className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
          ) : (
            <HelpCircle className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
          )}
          <h3 className="text-[13.5px] font-semibold truncate" style={{ color: 'var(--bc-text)' }}>
            {data.title || (data.mode === 'pricing' ? '合作报价' : '常见问题')}
          </h3>
        </div>
        <span
          className="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase"
          style={{
            backgroundColor: 'var(--bc-chip-bg)',
            color: accent,
            fontFamily: 'var(--mono)',
          }}
        >
          {data.mode === 'pricing' ? 'PRICING' : 'FAQ'}
        </span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-0.5">
        {items.map((item, idx) => {
          const isOpen = data.mode === 'pricing' || openIdx === idx;
          return (
            <div
              key={idx}
              className="rounded-[9px] border overflow-hidden transition"
              style={{
                backgroundColor: 'var(--bc-chip-bg)',
                borderColor: 'var(--bc-card-border)',
              }}
            >
              <button
                type="button"
                onClick={(e) => {
                  if (data.mode !== 'faq') return;
                  e.stopPropagation();
                  setOpenIdx((prev) => (prev === idx ? null : idx));
                }}
                className={`w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left ${
                  data.mode === 'faq' ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="text-[12px] font-semibold truncate"
                    style={{ color: 'var(--bc-text)' }}
                  >
                    {item.question}
                  </span>
                  {item.tag && (
                    <span
                      className="px-1.5 py-[1px] rounded-full text-[9.5px] font-semibold text-white shrink-0"
                      style={{ backgroundColor: accent }}
                    >
                      {item.tag}
                    </span>
                  )}
                </div>
                {data.mode === 'pricing' ? (
                  <span
                    className="text-[12px] font-bold shrink-0"
                    style={{ color: accent, fontFamily: 'var(--mono)' }}
                  >
                    {item.price || ''}
                  </span>
                ) : (
                  <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    style={{ color: 'var(--bc-text-muted)' }}
                  />
                )}
              </button>
              {isOpen && item.answer && (
                <div
                  className="px-2.5 pb-2 text-[11px] leading-[1.5]"
                  style={{ color: 'var(--bc-text-muted)' }}
                >
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {data.ctaLabel && data.ctaUrl && (
        <a
          href={data.ctaUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            if (!isPreview) e.preventDefault();
          }}
          className="shrink-0 w-full h-[32px] rounded-[8px] text-[12px] font-semibold text-white inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition"
          style={{ backgroundColor: accent }}
        >
          <span>{data.ctaLabel}</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      )}
    </div>
  );
}

export function EmbedCard({ card, isPreview }: { card: EmbedCardItem; isPreview: boolean }) {
  const { data } = card;
  const safeUrl = /^https:\/\//i.test((data.embedUrl || '').trim()) ? data.embedUrl.trim() : '';

  if (!safeUrl) {
    return (
      <div className="h-full w-full p-4 flex flex-col items-center justify-center text-center gap-2">
        <span
          className="w-10 h-10 rounded-[10px] grid place-items-center"
          style={{ backgroundColor: 'var(--bc-chip-bg)', color: 'var(--bc-text-muted)' }}
        >
          <Globe className="w-5 h-5" />
        </span>
        <div className="text-[13px] font-semibold" style={{ color: 'var(--bc-text)' }}>
          {data.title || '万能 iframe 嵌入卡'}
        </div>
        <div className="text-[11.5px] max-w-[220px]" style={{ color: 'var(--bc-text-muted)' }}>
          右侧填入任意 HTTPS 嵌入网址（如 Cal.com 预约、Figma 原型、Tally 表单等）
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col overflow-hidden">
      {data.showHeader && (
        <div
          className="px-3 py-1.5 border-b flex items-center justify-between gap-2 text-[11.5px] shrink-0"
          style={{ borderColor: 'var(--bc-card-border)', color: 'var(--bc-text)' }}
        >
          <span className="font-semibold truncate">{data.title || '嵌入组件'}</span>
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              if (!isPreview) e.preventDefault();
            }}
            className="opacity-55 hover:opacity-100"
          >
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}
      <iframe
        src={safeUrl}
        title={data.title || '嵌入小组件'}
        className={`flex-1 w-full border-0 ${!isPreview ? 'pointer-events-none' : ''}`}
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        loading="lazy"
      />
    </div>
  );
}
