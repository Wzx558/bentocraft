import { useEffect, useState } from 'react';
import { Clock, MapPin, Timer, TrendingUp, ExternalLink } from 'lucide-react';
import type {
  ClockCardItem,
  CountdownCardItem,
  MapCardItem,
  StatsCardItem,
} from '../../types/page';

function formatClockParts(now: Date, timezone: string, format24h: boolean, showSeconds: boolean) {
  try {
    const timeStr = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone || 'Asia/Shanghai',
      hour: '2-digit',
      minute: '2-digit',
      second: showSeconds ? '2-digit' : undefined,
      hour12: !format24h,
    }).format(now);
    const dateStr = new Intl.DateTimeFormat('zh-CN', {
      timeZone: timezone || 'Asia/Shanghai',
      month: 'short',
      day: 'numeric',
      weekday: 'short',
    }).format(now);
    return { timeStr, dateStr };
  } catch {
    return {
      timeStr: now.toTimeString().slice(0, showSeconds ? 8 : 5),
      dateStr: now.toLocaleDateString('zh-CN'),
    };
  }
}

export function ClockCard({ card }: { card: ClockCardItem }) {
  const { data } = card;
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { timeStr, dateStr } = formatClockParts(
    now,
    data.timezone,
    data.format24h,
    data.showSeconds
  );
  const compact = card.size === '1x1' || card.shape === 'circle';
  const centered = card.shape === 'circle' || card.align === 'center';

  return (
    <div
      className={`h-full w-full p-4 flex flex-col justify-between gap-2 ${
        centered ? 'items-center text-center' : ''
      }`}
    >
      <div className={`flex items-center justify-between gap-2 w-full ${centered ? 'justify-center' : ''}`}>
        <span
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] truncate"
          style={{ color: 'var(--bc-text-muted)', fontFamily: 'var(--mono)' }}
        >
          <Clock className="w-3.5 h-3.5 shrink-0" style={{ color: data.accentColor || '#2563eb' }} />
          <span className="truncate">{data.title || '本地时间'}</span>
        </span>
        {!compact && data.statusText && (
          <span
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10.5px] font-medium shrink-0"
            style={{ backgroundColor: 'var(--bc-chip-bg)', color: 'var(--bc-chip-text)' }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: data.statusColor || '#16a34a' }}
            />
            {data.statusText}
          </span>
        )}
      </div>

      <div className="my-auto">
        <div
          className={`font-bold tracking-[-0.04em] leading-none tabular-nums ${
            compact ? 'text-[24px]' : card.size === '2x2' ? 'text-[44px]' : 'text-[34px]'
          }`}
          style={{ color: 'var(--bc-text)', fontFamily: 'var(--mono)' }}
        >
          {timeStr}
        </div>
        <div
          className="mt-1.5 text-[11.5px] flex items-center gap-2 flex-wrap"
          style={{ color: 'var(--bc-text-muted)', justifyContent: centered ? 'center' : 'flex-start' }}
        >
          <span>{dateStr}</span>
          {!compact && (
            <span style={{ fontFamily: 'var(--mono)', opacity: 0.8 }}>{data.timezone}</span>
          )}
        </div>
      </div>
    </div>
  );
}

export function MapCard({ card, isPreview }: { card: MapCardItem; isPreview: boolean }) {
  const { data } = card;
  const isDark = data.mapTheme === 'dark';
  const isBlueprint = data.mapTheme === 'blueprint';
  const accent = data.accentColor || '#266df0';

  const bg = isDark ? '#0f172a' : isBlueprint ? '#102a5c' : '#eef3f8';
  const roadMain = isDark ? '#1e293b' : isBlueprint ? 'rgba(147,197,253,0.22)' : '#ffffff';
  const roadSub = isDark ? '#334155' : isBlueprint ? 'rgba(147,197,253,0.14)' : '#dce5ef';
  const water = isDark ? '#172554' : isBlueprint ? 'rgba(59,130,246,0.22)' : '#d5e6f7';
  const park = isDark ? '#132a24' : isBlueprint ? 'rgba(56,189,248,0.12)' : '#d7eedd';

  const mapHref =
    data.linkUrl ||
    `https://maps.google.com/?q=${encodeURIComponent(`${data.lat},${data.lng}`)}`;

  const inner = (
    <div
      className="relative h-full w-full overflow-hidden flex flex-col justify-between p-3.5"
      style={{ backgroundColor: bg }}
    >
      {/* Stylized Architectural Vector Map */}
      <svg
        viewBox="0 0 320 220"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        {/* River / Water */}
        <path
          d="M -10 165 C 70 140, 125 190, 210 145 C 260 118, 295 135, 335 105 L 335 230 L -10 230 Z"
          fill={water}
        />
        {/* Park block */}
        <rect x="26" y="24" width="68" height="44" rx="10" fill={park} />
        <rect x="224" y="34" width="60" height="36" rx="10" fill={park} />
        {/* Secondary grid streets */}
        <g stroke={roadSub} strokeWidth="2.5" fill="none">
          <path d="M 0 56 L 320 44" />
          <path d="M 0 112 L 320 100" />
          <path d="M 74 0 L 92 220" />
          <path d="M 164 0 L 154 220" />
          <path d="M 244 0 L 236 220" />
        </g>
        {/* Primary avenues */}
        <g stroke={roadMain} strokeWidth="7" strokeLinecap="round" fill="none">
          <path d="M -10 86 Q 150 68 330 92" />
          <path d="M 118 -10 Q 134 110 120 230" />
          <path d="M 206 -10 Q 194 112 226 230" />
        </g>
        {/* Subtle compass grid */}
        <circle cx="160" cy="108" r="56" stroke={accent} strokeOpacity="0.18" strokeDasharray="4 4" fill="none" />
        <circle cx="160" cy="108" r="28" stroke={accent} strokeOpacity="0.24" fill="none" />
      </svg>

      {/* Center Pulsing Location Pin */}
      <div className="relative z-10 m-auto flex flex-col items-center">
        <div className="relative grid place-items-center">
          <span
            className="w-11 h-11 rounded-full animate-ping absolute opacity-25"
            style={{ backgroundColor: accent }}
          />
          <span
            className="w-7 h-7 rounded-full grid place-items-center shadow-lg border-2 border-white relative"
            style={{ backgroundColor: accent }}
          >
            <MapPin className="w-3.5 h-3.5 text-white" />
          </span>
        </div>
        {data.pinLabel && (
          <span
            className="mt-1.5 px-2 py-0.5 rounded-full text-[10.5px] font-semibold shadow-sm border"
            style={{
              backgroundColor: isDark || isBlueprint ? 'rgba(15,23,42,0.88)' : 'rgba(255,255,255,0.94)',
              borderColor: isDark || isBlueprint ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.08)',
              color: isDark || isBlueprint ? '#f8fafc' : '#0f172a',
            }}
          >
            {data.pinLabel}
          </span>
        )}
      </div>

      {/* Bottom Floating Location Pill */}
      <div
        className="relative z-10 px-2.5 py-1.5 rounded-[10px] backdrop-blur-md border flex items-center justify-between gap-2"
        style={{
          backgroundColor: isDark || isBlueprint ? 'rgba(15,23,42,0.82)' : 'rgba(255,255,255,0.88)',
          borderColor: isDark || isBlueprint ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.08)',
          color: isDark || isBlueprint ? '#f8fafc' : '#0f172a',
        }}
      >
        <div className="min-w-0">
          <div className="text-[12.5px] font-semibold truncate">{data.title || '所在城市'}</div>
          {data.subtitle && (
            <div
              className="text-[10px] opacity-70 truncate"
              style={{ fontFamily: 'var(--mono)' }}
            >
              {data.subtitle}
            </div>
          )}
        </div>
        <ExternalLink className="w-3.5 h-3.5 opacity-60 shrink-0" />
      </div>
    </div>
  );

  if (isPreview) {
    return (
      <a
        href={mapHref}
        target="_blank"
        rel="noopener noreferrer"
        className="block h-full w-full"
      >
        {inner}
      </a>
    );
  }
  return inner;
}

export function StatsCard({ card }: { card: StatsCardItem }) {
  const { data } = card;
  const items = data.items && data.items.length > 0 ? data.items : [{ label: '核心指标', value: '100+' }];
  const isSingle = card.size === '1x1' || items.length === 1;
  const visibleItems = isSingle ? items.slice(0, 1) : items.slice(0, 4);
  const gridCols =
    visibleItems.length === 1
      ? 'grid-cols-1'
      : visibleItems.length === 2
        ? 'grid-cols-2'
        : card.size === '2x2'
          ? 'grid-cols-2'
          : visibleItems.length === 3
            ? 'grid-cols-3'
            : 'grid-cols-2 sm:grid-cols-4';

  return (
    <div className="h-full w-full p-4 flex flex-col justify-between gap-2.5">
      {data.title && (
        <div
          className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em]"
          style={{ color: 'var(--bc-text-muted)', fontFamily: 'var(--mono)' }}
        >
          <TrendingUp className="w-3 h-3" style={{ color: data.accentColor || '#4f46e5' }} />
          <span className="truncate">{data.title}</span>
        </div>
      )}

      <div className={`grid ${gridCols} gap-2.5 flex-1 items-center`}>
        {visibleItems.map((item, idx) => (
          <div
            key={idx}
            className="min-w-0 rounded-[9px] px-2.5 py-2 border"
            style={{
              backgroundColor: 'var(--bc-chip-bg)',
              borderColor: 'var(--bc-card-border)',
            }}
          >
            <div
              className={`font-bold tracking-[-0.035em] leading-none truncate ${
                isSingle ? 'text-[34px]' : 'text-[22px]'
              }`}
              style={{
                color: idx === 0 ? data.accentColor || 'var(--bc-text)' : 'var(--bc-text)',
                fontFamily: 'var(--mono)',
              }}
            >
              {item.value || '0'}
            </div>
            <div
              className="mt-1.5 text-[11.5px] font-medium truncate"
              style={{ color: 'var(--bc-text)' }}
            >
              {item.label}
            </div>
            {item.note && (
              <div
                className="text-[10px] truncate mt-0.5"
                style={{ color: 'var(--bc-text-muted)' }}
              >
                {item.note}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function calcCountdown(targetDate: string, nowMs: number) {
  const target = Date.parse(`${targetDate}T00:00:00`);
  if (!Number.isFinite(target)) {
    return { days: 0, hours: 0, mins: 0, secs: 0, reached: false };
  }
  const diff = Math.max(0, target - nowMs);
  const reached = target <= nowMs;
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return { days, hours, mins, secs, reached };
}

export function CountdownCard({ card }: { card: CountdownCardItem }) {
  const { data } = card;
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (data.mode !== 'countdown') return;
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [data.mode]);

  const accent = data.accentColor || '#ea580c';
  const pct = Math.max(0, Math.min(100, Number(data.progress) || 0));
  const cd = calcCountdown(data.targetDate, nowMs);

  return (
    <div className="h-full w-full p-4 flex flex-col justify-between gap-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Timer className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
            <h3
              className="text-[13.5px] font-semibold truncate"
              style={{ color: 'var(--bc-text)' }}
            >
              {data.title || '重要倒计时'}
            </h3>
          </div>
          {data.subtitle && (
            <p
              className="text-[11.5px] truncate mt-0.5"
              style={{ color: 'var(--bc-text-muted)' }}
            >
              {data.subtitle}
            </p>
          )}
        </div>
        <span
          className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold shrink-0"
          style={{
            backgroundColor: 'var(--bc-chip-bg)',
            color: accent,
            fontFamily: 'var(--mono)',
          }}
        >
          {data.mode === 'progress' ? `${pct}%` : data.targetDate}
        </span>
      </div>

      {data.mode === 'progress' ? (
        <div className="space-y-2 my-auto">
          <div
            className="h-3 w-full rounded-full overflow-hidden border"
            style={{
              backgroundColor: 'var(--bc-chip-bg)',
              borderColor: 'var(--bc-card-border)',
            }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${pct}%`, backgroundColor: accent }}
            />
          </div>
          <div className="flex items-center justify-between text-[11.5px]" style={{ color: 'var(--bc-text-muted)' }}>
            <span>{data.progressLabel || `当前进度 ${pct}%`}</span>
            <span style={{ fontFamily: 'var(--mono)' }}>{pct} / 100</span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2 my-auto">
          {[
            { val: cd.days, unit: '天' },
            { val: String(cd.hours).padStart(2, '0'), unit: '时' },
            { val: String(cd.mins).padStart(2, '0'), unit: '分' },
            { val: String(cd.secs).padStart(2, '0'), unit: '秒' },
          ].map((box, i) => (
            <div
              key={i}
              className="rounded-[9px] py-2 px-1.5 text-center border"
              style={{
                backgroundColor: 'var(--bc-chip-bg)',
                borderColor: 'var(--bc-card-border)',
              }}
            >
              <div
                className="text-[20px] font-bold leading-none tabular-nums"
                style={{
                  color: i === 0 ? accent : 'var(--bc-text)',
                  fontFamily: 'var(--mono)',
                }}
              >
                {box.val}
              </div>
              <div className="text-[10px] mt-1" style={{ color: 'var(--bc-text-muted)' }}>
                {box.unit}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
