import { useDraggable } from '@dnd-kit/core';
import { GripVertical, Plus } from 'lucide-react';
import type { LibraryTemplateItem } from '../../data/cardLibrary';

interface DraggableLibraryItemProps {
  item: LibraryTemplateItem;
  disableDrag?: boolean;
  onClickAdd: (item: LibraryTemplateItem) => void;
}

export function DraggableLibraryItem({
  item,
  disableDrag = false,
  onClickAdd,
}: DraggableLibraryItemProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `lib:${item.id}`,
    disabled: disableDrag,
    data: {
      kind: 'library',
      templateId: item.id,
    },
  });

  return (
    <div
      ref={setNodeRef}
      {...(!disableDrag ? attributes : {})}
      {...(!disableDrag ? listeners : {})}
      role="button"
      tabIndex={0}
      onClick={() => onClickAdd(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClickAdd(item);
        }
      }}
      title="点击直接加入画布，或按住拖入右侧画布任意位置"
      className={`group flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] border transition select-none ${
        disableDrag ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
      } ${
        isDragging
          ? 'opacity-40 border-[var(--accent)] bg-[var(--accent-soft)]'
          : 'border-[var(--line)] bg-[var(--bg)] hover:border-[var(--line-strong)] hover:bg-[var(--bg-subtle)] shadow-[var(--shadow-xs)]'
      }`}
    >
      <span
        className="bc-monogram w-7 h-7 text-[10px] rounded-[6px] shrink-0"
        style={{ backgroundColor: item.accentColor }}
      >
        {item.monogram}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="text-[12.5px] font-semibold text-[var(--ink)] truncate">
            {item.label}
          </span>
        </div>
        <div className="text-[11px] text-[var(--ink-3)] truncate">{item.description}</div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <span
          className="text-[10px] font-medium px-1.5 py-[2px] rounded-[4px] bg-[var(--bg-muted)] border border-[var(--line)] text-[var(--ink-3)] group-hover:hidden"
          style={{ fontFamily: 'var(--mono)' }}
        >
          {item.badgeText}
        </span>
        <span className="hidden group-hover:inline-flex items-center gap-0.5 text-[var(--accent)]">
          <Plus className="w-3.5 h-3.5" />
          {!disableDrag && <GripVertical className="w-3 h-3 text-[var(--ink-3)]" />}
        </span>
      </div>
    </div>
  );
}
