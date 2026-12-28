import type { SectionCardData } from '../../types/page';

interface SectionEditorProps {
  data: SectionCardData;
  onChange: (next: SectionCardData) => void;
}

const INPUT_CLS =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-[13px] shadow-[var(--shadow-xs)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)] transition';

export function SectionEditor({ data, onChange }: SectionEditorProps) {
  return (
    <div className="space-y-3.5">
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
          分组标题文字
        </label>
        <input
          type="text"
          value={data.title}
          maxLength={50}
          onChange={(e) => onChange({ ...data, title: e.target.value })}
          placeholder="例如：作品与常用入口 / 联系我"
          className={INPUT_CLS}
        />
      </div>
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
          副标题说明（可选）
        </label>
        <input
          type="text"
          value={data.subtitle}
          maxLength={100}
          onChange={(e) => onChange({ ...data, subtitle: e.target.value })}
          placeholder="例如：精选公开项目与社交频道"
          className={INPUT_CLS}
        />
      </div>
    </div>
  );
}
