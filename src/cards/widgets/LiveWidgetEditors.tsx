import { Plus, Trash2 } from 'lucide-react';
import type {
  ClockCardData,
  CountdownCardData,
  MapCardData,
  StatsCardData,
} from '../../types/page';

const INPUT_CLS =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-[13px] shadow-[var(--shadow-xs)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)] transition';

const TIMEZONE_OPTIONS = [
  { value: 'Asia/Shanghai', label: '北京 / 上海 (UTC+8)' },
  { value: 'Asia/Tokyo', label: '东京 Tokyo (UTC+9)' },
  { value: 'Asia/Singapore', label: '新加坡 Singapore (UTC+8)' },
  { value: 'Europe/London', label: '伦敦 London (UTC+0/+1)' },
  { value: 'America/New_York', label: '纽约 New York (UTC-5/-4)' },
  { value: 'America/Los_Angeles', label: '旧金山 SF (UTC-8/-7)' },
  { value: 'UTC', label: '标准时间 UTC' },
];

export function ClockEditor({
  data,
  onChange,
}: {
  data: ClockCardData;
  onChange: (next: ClockCardData) => void;
}) {
  const patch = (p: Partial<ClockCardData>) => onChange({ ...data, ...p });

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">城市 / 标题</label>
        <input
          type="text"
          value={data.title}
          maxLength={40}
          onChange={(e) => patch({ title: e.target.value })}
          placeholder="上海 · Shanghai"
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">时区</label>
        <select
          value={data.timezone}
          onChange={(e) => patch({ timezone: e.target.value })}
          className={INPUT_CLS}
        >
          {TIMEZONE_OPTIONS.map((tz) => (
            <option key={tz.value} value={tz.value}>
              {tz.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">状态气泡（可留空）</label>
        <input
          type="text"
          value={data.statusText}
          maxLength={24}
          onChange={(e) => patch({ statusText: e.target.value })}
          placeholder="在线 · 欢迎交流"
          className={INPUT_CLS}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="flex items-center justify-between p-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg-subtle)] cursor-pointer text-[12px]">
          <span>24 小时制</span>
          <input
            type="checkbox"
            checked={data.format24h}
            onChange={(e) => patch({ format24h: e.target.checked })}
            className="accent-[var(--accent)]"
          />
        </label>
        <label className="flex items-center justify-between p-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg-subtle)] cursor-pointer text-[12px]">
          <span>显示秒数</span>
          <input
            type="checkbox"
            checked={data.showSeconds}
            onChange={(e) => patch({ showSeconds: e.target.checked })}
            className="accent-[var(--accent)]"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">状态灯颜色</label>
          <input
            type="color"
            value={data.statusColor || '#16a34a'}
            onChange={(e) => patch({ statusColor: e.target.value })}
            className="w-full h-[34px] rounded-[7px] border border-[var(--line)] cursor-pointer"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">强调色</label>
          <input
            type="color"
            value={data.accentColor || '#2563eb'}
            onChange={(e) => patch({ accentColor: e.target.value })}
            className="w-full h-[34px] rounded-[7px] border border-[var(--line)] cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}

export function MapEditor({
  data,
  onChange,
}: {
  data: MapCardData;
  onChange: (next: MapCardData) => void;
}) {
  const patch = (p: Partial<MapCardData>) => onChange({ ...data, ...p });

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">城市 / 地点名</label>
        <input
          type="text"
          value={data.title}
          maxLength={40}
          onChange={(e) => patch({ title: e.target.value })}
          placeholder="上海 · 静安"
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">副标题 / 坐标文字</label>
        <input
          type="text"
          value={data.subtitle}
          maxLength={50}
          onChange={(e) => patch({ subtitle: e.target.value })}
          placeholder="31.23°N, 121.47°E"
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">定位点气泡文字</label>
        <input
          type="text"
          value={data.pinLabel}
          maxLength={24}
          onChange={(e) => patch({ pinLabel: e.target.value })}
          placeholder="常驻城市 / 我在这里"
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">地图风格</label>
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: 'light', label: '浅色极简' },
              { id: 'dark', label: '暗夜雷达' },
              { id: 'blueprint', label: '建筑蓝图' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => patch({ mapTheme: opt.id })}
              className={`h-[32px] rounded-[7px] text-[12px] font-medium border cursor-pointer transition ${
                data.mapTheme === opt.id
                  ? 'bg-[var(--btn-dark)] text-white border-[var(--btn-dark)]'
                  : 'bg-[var(--bg)] text-[var(--ink-2)] border-[var(--line)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">点击跳转地图链接（选填）</label>
        <input
          type="url"
          value={data.linkUrl}
          onChange={(e) => patch({ linkUrl: e.target.value })}
          placeholder="https://maps.google.com/..."
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">光点颜色</label>
        <input
          type="color"
          value={data.accentColor || '#266df0'}
          onChange={(e) => patch({ accentColor: e.target.value })}
          className="w-full h-[34px] rounded-[7px] border border-[var(--line)] cursor-pointer"
        />
      </div>
    </div>
  );
}

export function StatsEditor({
  data,
  onChange,
}: {
  data: StatsCardData;
  onChange: (next: StatsCardData) => void;
}) {
  const patch = (p: Partial<StatsCardData>) => onChange({ ...data, ...p });

  const updateItem = (idx: number, field: 'value' | 'label' | 'note', val: string) => {
    const next = data.items.map((item, i) => (i === idx ? { ...item, [field]: val } : item));
    patch({ items: next });
  };

  const addItem = () => {
    if (data.items.length >= 4) return;
    patch({ items: [...data.items, { label: '新指标', value: '99%', note: '' }] });
  };

  const removeItem = (idx: number) => {
    if (data.items.length <= 1) return;
    patch({ items: data.items.filter((_, i) => i !== idx) });
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">顶部小标题</label>
        <input
          type="text"
          value={data.title}
          maxLength={40}
          onChange={(e) => patch({ title: e.target.value })}
          placeholder="KEY METRICS"
          className={INPUT_CLS}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11.5px] font-semibold text-[var(--ink-2)]">数据项（1~4 项）</span>
          {data.items.length < 4 && (
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> 添加一项
            </button>
          )}
        </div>

        {data.items.map((item, idx) => (
          <div
            key={idx}
            className="p-2.5 rounded-[9px] border border-[var(--line)] bg-[var(--bg-subtle)] space-y-1.5"
          >
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={item.value}
                maxLength={14}
                onChange={(e) => updateItem(idx, 'value', e.target.value)}
                placeholder="如 120K"
                className={`${INPUT_CLS} !py-1.5 !w-[92px] font-semibold`}
              />
              <input
                type="text"
                value={item.label}
                maxLength={24}
                onChange={(e) => updateItem(idx, 'label', e.target.value)}
                placeholder="指标名"
                className={`${INPUT_CLS} !py-1.5 flex-1`}
              />
              {data.items.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  className="w-7 h-7 rounded-[6px] hover:bg-[var(--stretch-bg)] text-[var(--ink-3)] hover:text-[var(--stretch-fg)] grid place-items-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <input
              type="text"
              value={item.note || ''}
              maxLength={32}
              onChange={(e) => updateItem(idx, 'note', e.target.value)}
              placeholder="补充说明（可选，如 GitHub）"
              className={`${INPUT_CLS} !py-1 !text-[12px]`}
            />
          </div>
        ))}
      </div>

      <div>
        <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">主数字强调色</label>
        <input
          type="color"
          value={data.accentColor || '#266df0'}
          onChange={(e) => patch({ accentColor: e.target.value })}
          className="w-full h-[34px] rounded-[7px] border border-[var(--line)] cursor-pointer"
        />
      </div>
    </div>
  );
}

export function CountdownEditor({
  data,
  onChange,
}: {
  data: CountdownCardData;
  onChange: (next: CountdownCardData) => void;
}) {
  const patch = (p: Partial<CountdownCardData>) => onChange({ ...data, ...p });

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-1.5">
        {(
          [
            { id: 'countdown', label: '日期倒计时' },
            { id: 'progress', label: '目标进度条' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => patch({ mode: m.id })}
            className={`h-[34px] rounded-[8px] text-[12.5px] font-medium border cursor-pointer transition ${
              data.mode === m.id
                ? 'bg-[var(--btn-dark)] text-white border-[var(--btn-dark)]'
                : 'bg-[var(--bg)] text-[var(--ink-2)] border-[var(--line)]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">主标题</label>
        <input
          type="text"
          value={data.title}
          maxLength={48}
          onChange={(e) => patch({ title: e.target.value })}
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">副标题（可选）</label>
        <input
          type="text"
          value={data.subtitle}
          maxLength={60}
          onChange={(e) => patch({ subtitle: e.target.value })}
          className={INPUT_CLS}
        />
      </div>

      {data.mode === 'countdown' ? (
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">目标日期</label>
          <input
            type="date"
            value={data.targetDate}
            onChange={(e) => patch({ targetDate: e.target.value })}
            className={INPUT_CLS}
          />
        </div>
      ) : (
        <>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11.5px] font-semibold text-[var(--ink-2)]">当前进度</label>
              <span className="text-[11.5px] font-semibold" style={{ fontFamily: 'var(--mono)' }}>
                {data.progress}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={data.progress}
              onChange={(e) => patch({ progress: Number(e.target.value) })}
              className="w-full accent-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">进度说明文字</label>
            <input
              type="text"
              value={data.progressLabel}
              maxLength={40}
              onChange={(e) => patch({ progressLabel: e.target.value })}
              placeholder="已完成 76%"
              className={INPUT_CLS}
            />
          </div>
        </>
      )}

      <div>
        <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">主题强调色</label>
        <input
          type="color"
          value={data.accentColor || '#ea580c'}
          onChange={(e) => patch({ accentColor: e.target.value })}
          className="w-full h-[34px] rounded-[7px] border border-[var(--line)] cursor-pointer"
        />
      </div>
    </div>
  );
}
