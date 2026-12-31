import { type ChangeEvent } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import type {
  ProjectCardData,
  SkillsCardData,
  TimelineCardData,
} from '../../types/page';
import { compressGeneralImageFile } from '../../utils/image';

const INPUT_CLS =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-[13px] shadow-[var(--shadow-xs)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)] transition';

export function ProjectEditor({
  data,
  onChange,
  onNotify,
}: {
  data: ProjectCardData;
  onChange: (next: ProjectCardData) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}) {
  const patch = (p: Partial<ProjectCardData>) => onChange({ ...data, ...p });

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await compressGeneralImageFile(file, 760, 180000);
      patch({ coverImage: url });
      onNotify('项目封面已上传', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '上传失败', 'error');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[1fr_92px] gap-2">
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">项目名称</label>
          <input
            type="text"
            value={data.title}
            maxLength={50}
            onChange={(e) => patch({ title: e.target.value })}
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">角标</label>
          <input
            type="text"
            value={data.badge}
            maxLength={16}
            onChange={(e) => patch({ badge: e.target.value })}
            placeholder="开源"
            className={INPUT_CLS}
          />
        </div>
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">项目简介</label>
        <textarea
          rows={2}
          value={data.description}
          maxLength={180}
          onChange={(e) => patch({ description: e.target.value })}
          className={`${INPUT_CLS} resize-none`}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">技术栈 / 标签（逗号分隔）</label>
        <input
          type="text"
          value={(data.tags || []).join(', ')}
          onChange={(e) =>
            patch({
              tags: e.target.value
                .split(/[,，]/)
                .map((t) => t.trim())
                .filter(Boolean)
                .slice(0, 6),
            })
          }
          placeholder="React, TypeScript, Figma"
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">项目封面图（推荐）</label>
        <div className="flex gap-2">
          <label className="bc-btn-outline !min-h-[34px] !text-[12px] flex-1 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{data.coverImage ? '更换封面图' : '上传项目截图'}</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
          </label>
          {data.coverImage && (
            <button
              type="button"
              onClick={() => patch({ coverImage: '' })}
              className="bc-btn-outline !min-h-[34px] !px-2.5 text-[var(--stretch-fg)] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">主按钮文案</label>
          <input
            type="text"
            value={data.demoLabel}
            maxLength={16}
            onChange={(e) => patch({ demoLabel: e.target.value })}
            placeholder="在线体验"
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">副按钮文案</label>
          <input
            type="text"
            value={data.repoLabel}
            maxLength={16}
            onChange={(e) => patch({ repoLabel: e.target.value })}
            placeholder="源码"
            className={INPUT_CLS}
          />
        </div>
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">体验链接</label>
        <input
          type="url"
          value={data.demoUrl}
          onChange={(e) => patch({ demoUrl: e.target.value })}
          placeholder="https://..."
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">源码 / 详情链接</label>
        <input
          type="url"
          value={data.repoUrl}
          onChange={(e) => patch({ repoUrl: e.target.value })}
          placeholder="https://github.com/..."
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">主按钮颜色</label>
        <input
          type="color"
          value={data.accentColor || '#2563eb'}
          onChange={(e) => patch({ accentColor: e.target.value })}
          className="w-full h-[34px] rounded-[7px] border border-[var(--line)] cursor-pointer"
        />
      </div>
    </div>
  );
}

export function TimelineEditor({
  data,
  onChange,
}: {
  data: TimelineCardData;
  onChange: (next: TimelineCardData) => void;
}) {
  const patch = (p: Partial<TimelineCardData>) => onChange({ ...data, ...p });

  const updateItem = (idx: number, field: 'period' | 'role' | 'org' | 'detail', val: string) => {
    patch({
      items: data.items.map((it, i) => (i === idx ? { ...it, [field]: val } : it)),
    });
  };

  const addItem = () => {
    if (data.items.length >= 6) return;
    patch({
      items: [
        ...data.items,
        { period: '2025', role: '新角色 / 里程碑', org: '机构名称', detail: '' },
      ],
    });
  };

  const removeItem = (idx: number) => {
    if (data.items.length <= 1) return;
    patch({ items: data.items.filter((_, i) => i !== idx) });
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">卡片标题</label>
          <input
            type="text"
            value={data.title}
            maxLength={32}
            onChange={(e) => patch({ title: e.target.value })}
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">右侧角标</label>
          <input
            type="text"
            value={data.subtitle}
            maxLength={24}
            onChange={(e) => patch({ subtitle: e.target.value })}
            placeholder="EXPERIENCE"
            className={INPUT_CLS}
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11.5px] font-semibold text-[var(--ink-2)]">时间轴条目（最多 6 条）</span>
          {data.items.length < 6 && (
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> 添加经历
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
                value={item.period}
                maxLength={20}
                onChange={(e) => updateItem(idx, 'period', e.target.value)}
                placeholder="2024 - 至今"
                className={`${INPUT_CLS} !py-1 !w-[98px] !text-[12px]`}
              />
              <input
                type="text"
                value={item.role}
                maxLength={32}
                onChange={(e) => updateItem(idx, 'role', e.target.value)}
                placeholder="职位 / 角色"
                className={`${INPUT_CLS} !py-1 !text-[12px] flex-1`}
              />
              {data.items.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  className="w-7 h-7 rounded hover:bg-[var(--stretch-bg)] text-[var(--ink-3)] hover:text-[var(--stretch-fg)] grid place-items-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <input
              type="text"
              value={item.org}
              maxLength={36}
              onChange={(e) => updateItem(idx, 'org', e.target.value)}
              placeholder="公司 / 学校 / 工作室"
              className={`${INPUT_CLS} !py-1 !text-[12px]`}
            />
            <input
              type="text"
              value={item.detail || ''}
              maxLength={80}
              onChange={(e) => updateItem(idx, 'detail', e.target.value)}
              placeholder="一句话亮点（可选）"
              className={`${INPUT_CLS} !py-1 !text-[12px]`}
            />
          </div>
        ))}
      </div>

      <div>
        <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">节点强调色</label>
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

export function SkillsEditor({
  data,
  onChange,
}: {
  data: SkillsCardData;
  onChange: (next: SkillsCardData) => void;
}) {
  const patch = (p: Partial<SkillsCardData>) => onChange({ ...data, ...p });

  const updateItem = (idx: number, field: 'name' | 'level', val: string | number) => {
    patch({
      items: data.items.map((it, i) => (i === idx ? { ...it, [field]: val } : it)),
    });
  };

  const addItem = () => {
    if (data.items.length >= 10) return;
    patch({ items: [...data.items, { name: '新技能', level: 80 }] });
  };

  const removeItem = (idx: number) => {
    if (data.items.length <= 1) return;
    patch({ items: data.items.filter((_, i) => i !== idx) });
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-1.5">
        {(
          [
            { id: 'bars', label: '熟练度进度条' },
            { id: 'pills', label: '彩色胶囊标签云' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => patch({ displayMode: m.id })}
            className={`h-[34px] rounded-[8px] text-[12px] font-medium border cursor-pointer transition ${
              data.displayMode === m.id
                ? 'bg-[var(--btn-dark)] text-white border-[var(--btn-dark)]'
                : 'bg-[var(--bg)] text-[var(--ink-2)] border-[var(--line)]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">标题</label>
        <input
          type="text"
          value={data.title}
          maxLength={40}
          onChange={(e) => patch({ title: e.target.value })}
          className={INPUT_CLS}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11.5px] font-semibold text-[var(--ink-2)]">技能项（最多 10 项）</span>
          {data.items.length < 10 && (
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> 添加技能
            </button>
          )}
        </div>

        {data.items.map((skill, idx) => (
          <div
            key={idx}
            className="p-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg-subtle)] space-y-1.5"
          >
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={skill.name}
                maxLength={32}
                onChange={(e) => updateItem(idx, 'name', e.target.value)}
                className={`${INPUT_CLS} !py-1 !text-[12px] flex-1`}
              />
              <span className="text-[11px] font-semibold w-9 text-right" style={{ fontFamily: 'var(--mono)' }}>
                {skill.level}%
              </span>
              {data.items.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  className="w-6 h-6 rounded hover:bg-[var(--stretch-bg)] text-[var(--ink-3)] hover:text-[var(--stretch-fg)] grid place-items-center cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={skill.level}
              onChange={(e) => updateItem(idx, 'level', Number(e.target.value))}
              className="w-full accent-[var(--accent)] h-1.5"
            />
          </div>
        ))}
      </div>

      <div>
        <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">进度条颜色</label>
        <input
          type="color"
          value={data.accentColor || '#0f766e'}
          onChange={(e) => patch({ accentColor: e.target.value })}
          className="w-full h-[34px] rounded-[7px] border border-[var(--line)] cursor-pointer"
        />
      </div>
    </div>
  );
}
