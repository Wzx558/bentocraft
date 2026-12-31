import type { SpacerCardData } from '../../types/page';

interface SpacerEditorProps {
  data: SpacerCardData;
  onChange: (next: SpacerCardData) => void;
}

export function SpacerEditor({ data, onChange }: SpacerEditorProps) {
  return (
    <div className="space-y-3">
      <div className="p-3 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--line)] text-[12px] text-[var(--ink-2)] leading-[1.55]">
        空白留白卡专门用来在网格排版中制造呼吸感与错落留白：编辑态显示淡虚线框，切换到<strong>预览模式</strong>或<strong>导出独立网页</strong>时会自动变为完全透明留白。
      </div>
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
          编辑态备注（仅自己可见）
        </label>
        <input
          type="text"
          value={data.label}
          maxLength={40}
          onChange={(e) => onChange({ ...data, label: e.target.value })}
          placeholder="例如：右侧呼吸留白"
          className="w-full px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-[13px] shadow-[var(--shadow-xs)] focus:outline-none focus:border-[var(--accent)]"
        />
      </div>
    </div>
  );
}
