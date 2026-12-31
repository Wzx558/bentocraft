import { Briefcase, Code2, ExternalLink, FolderKanban, Sparkles } from 'lucide-react';
import type {
  ProjectCardItem,
  SkillsCardItem,
  TimelineCardItem,
} from '../../types/page';

export function ProjectCard({ card, isPreview }: { card: ProjectCardItem; isPreview: boolean }) {
  const { data } = card;
  const accent = data.accentColor || '#2563eb';
  const compact = card.size === '2x1' || card.size === '3x1';

  return (
    <div className={`h-full w-full flex ${compact ? 'flex-row items-stretch' : 'flex-col'} overflow-hidden`}>
      {data.coverImage ? (
        <div className={`relative shrink-0 overflow-hidden bg-black/5 ${compact ? 'w-[38%]' : 'h-[44%] w-full'}`}>
          <img src={data.coverImage} alt={data.title} className="w-full h-full object-cover" />
          {data.badge && (
            <span
              className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-semibold text-white shadow-sm"
              style={{ backgroundColor: accent }}
            >
              {data.badge}
            </span>
          )}
        </div>
      ) : null}

      <div className="flex-1 min-w-0 p-4 flex flex-col justify-between gap-2">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              {!data.coverImage && (
                <FolderKanban className="w-4 h-4 shrink-0" style={{ color: accent }} />
              )}
              <h3
                className="text-[14.5px] font-semibold truncate"
                style={{ color: 'var(--bc-text)' }}
              >
                {data.title || '精选项目'}
              </h3>
            </div>
            {!data.coverImage && data.badge && (
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0"
                style={{ backgroundColor: 'var(--bc-chip-bg)', color: accent }}
              >
                {data.badge}
              </span>
            )}
          </div>

          {data.description && (
            <p
              className="text-[12px] leading-[1.55] line-clamp-2"
              style={{ color: 'var(--bc-text-muted)' }}
            >
              {data.description}
            </p>
          )}

          {data.tags && data.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {data.tags.slice(0, 5).map((tag, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-[6px] text-[10.5px] font-medium"
                  style={{
                    backgroundColor: 'var(--bc-chip-bg)',
                    color: 'var(--bc-chip-text)',
                    fontFamily: 'var(--mono)',
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {(data.demoUrl || data.repoUrl) && (
          <div className="flex items-center gap-2 pt-1">
            {data.demoUrl && (
              <a
                href={data.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (!isPreview) e.preventDefault();
                }}
                className="inline-flex items-center gap-1 px-2.5 h-[28px] rounded-[7px] text-[11.5px] font-semibold text-white transition hover:opacity-90"
                style={{ backgroundColor: accent }}
              >
                <span>{data.demoLabel || '在线体验'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {data.repoUrl && (
              <a
                href={data.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (!isPreview) e.preventDefault();
                }}
                className="inline-flex items-center gap-1 px-2.5 h-[28px] rounded-[7px] text-[11.5px] font-medium border transition"
                style={{
                  backgroundColor: 'var(--bc-chip-bg)',
                  borderColor: 'var(--bc-card-border)',
                  color: 'var(--bc-text)',
                }}
              >
                <Code2 className="w-3 h-3" />
                <span>{data.repoLabel || '源码'}</span>
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function TimelineCard({ card }: { card: TimelineCardItem }) {
  const { data } = card;
  const accent = data.accentColor || '#266df0';
  const items = data.items || [];

  return (
    <div className="h-full w-full p-4 flex flex-col gap-3 overflow-hidden">
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <Briefcase className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
          <h3 className="text-[13.5px] font-semibold truncate" style={{ color: 'var(--bc-text)' }}>
            {data.title || '经历与履历'}
          </h3>
        </div>
        {data.subtitle && (
          <span
            className="text-[10px] font-semibold uppercase tracking-[0.06em] shrink-0"
            style={{ color: 'var(--bc-text-muted)', fontFamily: 'var(--mono)' }}
          >
            {data.subtitle}
          </span>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-1">
        {items.map((item, idx) => (
          <div key={idx} className="relative pl-4 flex flex-col">
            <span
              className="w-2 h-2 rounded-full absolute left-0 top-1.5"
              style={{ backgroundColor: idx === 0 ? accent : 'var(--bc-card-border)' }}
            />
            {idx < items.length - 1 && (
              <span
                className="w-px absolute left-[3.5px] top-3.5 bottom-[-10px]"
                style={{ backgroundColor: 'var(--bc-card-border)' }}
              />
            )}
            <div className="flex items-baseline justify-between gap-2">
              <span
                className="text-[12.5px] font-semibold truncate"
                style={{ color: 'var(--bc-text)' }}
              >
                {item.role}
              </span>
              <span
                className="text-[10px] shrink-0"
                style={{ color: 'var(--bc-text-muted)', fontFamily: 'var(--mono)' }}
              >
                {item.period}
              </span>
            </div>
            <div className="text-[11.5px] font-medium" style={{ color: accent }}>
              {item.org}
            </div>
            {item.detail && (
              <p
                className="text-[11px] leading-[1.45] mt-0.5 line-clamp-2"
                style={{ color: 'var(--bc-text-muted)' }}
              >
                {item.detail}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkillsCard({ card }: { card: SkillsCardItem }) {
  const { data } = card;
  const accent = data.accentColor || '#0f766e';
  const items = data.items || [];

  return (
    <div className="h-full w-full p-4 flex flex-col gap-3 overflow-hidden">
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
          <h3 className="text-[13.5px] font-semibold truncate" style={{ color: 'var(--bc-text)' }}>
            {data.title || '技能树与工具栈'}
          </h3>
        </div>
        {data.subtitle && (
          <span
            className="text-[10px] font-semibold uppercase tracking-[0.06em] shrink-0"
            style={{ color: 'var(--bc-text-muted)', fontFamily: 'var(--mono)' }}
          >
            {data.subtitle}
          </span>
        )}
      </div>

      {data.displayMode === 'pills' ? (
        <div className="flex flex-wrap content-start gap-1.5 flex-1 overflow-y-auto">
          {items.map((skill, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-medium border"
              style={{
                backgroundColor: 'var(--bc-chip-bg)',
                borderColor: 'var(--bc-card-border)',
                color: 'var(--bc-text)',
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accent }} />
              <span>{skill.name}</span>
              <span
                className="text-[10px] opacity-65"
                style={{ fontFamily: 'var(--mono)' }}
              >
                {skill.level}%
              </span>
            </span>
          ))}
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-0.5">
          {items.map((skill, idx) => {
            const pct = Math.max(0, Math.min(100, Number(skill.level) || 0));
            return (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-[11.5px] gap-2">
                  <span className="font-medium truncate" style={{ color: 'var(--bc-text)' }}>
                    {skill.name}
                  </span>
                  <span
                    className="text-[10.5px] font-semibold shrink-0"
                    style={{ color: accent, fontFamily: 'var(--mono)' }}
                  >
                    {pct}%
                  </span>
                </div>
                <div
                  className="h-1.5 w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--bc-chip-bg)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: accent }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
