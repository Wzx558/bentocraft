import type { NoteCardData } from '../../types/page';

interface NoteEditorProps {
  data: NoteCardData;
  onChange: (next: NoteCardData) => void;
}

const INPUT_CLS =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-[13px] shadow-[var(--shadow-xs)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)] transition';

export function NoteEditor({ data, onChange }: NoteEditorProps) {
  const patch = (partial: Partial<NoteCardData>) => onChange({ ...data, ...partial });

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
          顶部角标（可选）
        </label>
        <input
          type="text"
          value={data.kicker}
          maxLength={32}
          onChange={(e) => patch({ kicker: e.target.value })}
          placeholder="例如：NOW / 座右铭 / 近期在读"
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
          主标题 / 金句
        </label>
        <input
          type="text"
          value={data.title}
          maxLength={70}
          onChange={(e) => patch({ title: e.target.value })}
          placeholder="少即是多，保持好奇与克制。"
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
          正文内容（支持换行与 - 列表项）
        </label>
        <textarea
          rows={4}
          value={data.content}
          maxLength={360}
          onChange={(e) => patch({ content: e.target.value })}
          placeholder={'- 正在打磨一款极简开源工具\n- 周末常在城市里扫街拍建筑\n- 欢迎随时发邮件或微信交流'}
          className={`${INPUT_CLS} resize-none leading-relaxed`}
        />
      </div>

      <label className="flex items-center justify-between p-2.5 rounded-[8px] border border-[var(--line)] bg-[var(--bg-subtle)] cursor-pointer">
        <span className="text-[12px] font-medium text-[var(--ink)]">杂志大标题排版</span>
        <input
          type="checkbox"
          checked={data.highlight}
          onChange={(e) => patch({ highlight: e.target.checked })}
          className="accent-[var(--accent)]"
        />
      </label>
    </div>
  );
}
