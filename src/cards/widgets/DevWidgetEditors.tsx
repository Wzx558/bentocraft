import { Plus, Trash2 } from 'lucide-react';
import type {
  EmbedCardData,
  FaqCardData,
  GithubCardData,
} from '../../types/page';

const INPUT_CLS =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-[13px] shadow-[var(--shadow-xs)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)] transition';

export function GithubEditor({
  data,
  onChange,
}: {
  data: GithubCardData;
  onChange: (next: GithubCardData) => void;
}) {
  const patch = (p: Partial<GithubCardData>) => onChange({ ...data, ...p });

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">GitHub 用户名</label>
        <input
          type="text"
          value={data.username}
          maxLength={40}
          onChange={(e) => patch({ username: e.target.value.replace(/^@/, '') })}
          placeholder="如 Wzx558"
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">个性签名</label>
        <input
          type="text"
          value={data.tagline}
          maxLength={60}
          onChange={(e) => patch({ tagline: e.target.value })}
          className={INPUT_CLS}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">Star 数文案</label>
          <input
            type="text"
            value={data.starsText}
            maxLength={20}
            onChange={(e) => patch({ starsText: e.target.value })}
            placeholder="1.2k Stars"
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">仓库数文案</label>
          <input
            type="text"
            value={data.reposText}
            maxLength={20}
            onChange={(e) => patch({ reposText: e.target.value })}
            placeholder="24 Repos"
            className={INPUT_CLS}
          />
        </div>
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">代表开源仓库名（可选）</label>
        <input
          type="text"
          value={data.highlightRepo}
          maxLength={40}
          onChange={(e) => patch({ highlightRepo: e.target.value })}
          placeholder="bentocraft"
          className={INPUT_CLS}
        />
      </div>

      <label className="flex items-center justify-between p-2.5 rounded-[8px] border border-[var(--line)] bg-[var(--bg-subtle)] cursor-pointer text-[12px]">
        <span>显示贡献绿格子热力图</span>
        <input
          type="checkbox"
          checked={data.showHeatmap}
          onChange={(e) => patch({ showHeatmap: e.target.checked })}
          className="accent-[var(--accent)]"
        />
      </label>

      <div>
        <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">热力图颜色</label>
        <input
          type="color"
          value={data.accentColor || '#16a34a'}
          onChange={(e) => patch({ accentColor: e.target.value })}
          className="w-full h-[34px] rounded-[7px] border border-[var(--line)] cursor-pointer"
        />
      </div>
    </div>
  );
}

export function FaqEditor({
  data,
  onChange,
}: {
  data: FaqCardData;
  onChange: (next: FaqCardData) => void;
}) {
  const patch = (p: Partial<FaqCardData>) => onChange({ ...data, ...p });

  const updateItem = (
    idx: number,
    field: 'question' | 'answer' | 'price' | 'tag',
    val: string
  ) => {
    patch({
      items: data.items.map((it, i) => (i === idx ? { ...it, [field]: val } : it)),
    });
  };

  const addItem = () => {
    if (data.items.length >= 6) return;
    patch({
      items: [
        ...data.items,
        {
          question: data.mode === 'pricing' ? '新服务项目' : '新常见问题',
          answer: '在这里填写详细说明或回答',
          price: data.mode === 'pricing' ? '¥999' : '',
          tag: '',
        },
      ],
    });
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
            { id: 'pricing', label: '服务报价清单' },
            { id: 'faq', label: 'FAQ 折叠问答' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => patch({ mode: m.id })}
            className={`h-[34px] rounded-[8px] text-[12px] font-medium border cursor-pointer transition ${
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
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">卡片标题</label>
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
          <span className="text-[11.5px] font-semibold text-[var(--ink-2)]">
            {data.mode === 'pricing' ? '服务项（最多 6 项）' : '问答项（最多 6 项）'}
          </span>
          {data.items.length < 6 && (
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
                value={item.question}
                maxLength={50}
                onChange={(e) => updateItem(idx, 'question', e.target.value)}
                placeholder={data.mode === 'pricing' ? '服务名' : '问题'}
                className={`${INPUT_CLS} !py-1 !text-[12px] flex-1`}
              />
              {data.mode === 'pricing' && (
                <input
                  type="text"
                  value={item.price || ''}
                  maxLength={18}
                  onChange={(e) => updateItem(idx, 'price', e.target.value)}
                  placeholder="¥999"
                  className={`${INPUT_CLS} !py-1 !w-[76px] !text-[12px] font-semibold`}
                />
              )}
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
            <textarea
              rows={2}
              value={item.answer}
              maxLength={160}
              onChange={(e) => updateItem(idx, 'answer', e.target.value)}
              placeholder="详细说明或回答"
              className={`${INPUT_CLS} !py-1 !text-[12px] resize-none`}
            />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">底部按钮文案</label>
          <input
            type="text"
            value={data.ctaLabel}
            maxLength={20}
            onChange={(e) => patch({ ctaLabel: e.target.value })}
            placeholder="联系我聊需求"
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">按钮颜色</label>
          <input
            type="color"
            value={data.accentColor || '#7c3aed'}
            onChange={(e) => patch({ accentColor: e.target.value })}
            className="w-full h-[38px] rounded-[7px] border border-[var(--line)] cursor-pointer"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">底部按钮链接（mailto: 或网址）</label>
        <input
          type="text"
          value={data.ctaUrl}
          onChange={(e) => patch({ ctaUrl: e.target.value })}
          placeholder="mailto:hello@example.com 或 https://..."
          className={INPUT_CLS}
        />
      </div>
    </div>
  );
}

export function EmbedEditor({
  data,
  onChange,
}: {
  data: EmbedCardData;
  onChange: (next: EmbedCardData) => void;
}) {
  const patch = (p: Partial<EmbedCardData>) => onChange({ ...data, ...p });

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">组件标题</label>
        <input
          type="text"
          value={data.title}
          maxLength={50}
          onChange={(e) => patch({ title: e.target.value })}
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
          HTTPS 嵌入地址（iframe src）
        </label>
        <input
          type="url"
          value={data.embedUrl}
          onChange={(e) => patch({ embedUrl: e.target.value })}
          placeholder="https://cal.com/... 或 https://tally.so/embed/..."
          className={INPUT_CLS}
        />
        <p className="text-[11px] text-[var(--ink-3)] mt-1 leading-[1.45]">
          支持 Cal.com / Calendly 预约、Figma 原型、Tally 表单、Spotify Embed 等支持 iframe 嵌入的 HTTPS 网址。
        </p>
      </div>

      <label className="flex items-center justify-between p-2.5 rounded-[8px] border border-[var(--line)] bg-[var(--bg-subtle)] cursor-pointer text-[12px]">
        <span>显示顶部标题栏</span>
        <input
          type="checkbox"
          checked={data.showHeader}
          onChange={(e) => patch({ showHeader: e.target.checked })}
          className="accent-[var(--accent)]"
        />
      </label>
    </div>
  );
}
