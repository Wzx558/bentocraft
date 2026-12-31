import { useRef, useState } from 'react';
import { Upload, Trash2 } from 'lucide-react';
import type { QrCodeCardData } from '../../types/page';
import { compressQrImageFile } from '../../utils/image';

interface QrCodeEditorProps {
  data: QrCodeCardData;
  onChange: (next: QrCodeCardData) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

const INPUT_CLS =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-[13px] shadow-[var(--shadow-xs)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)] transition';

export function QrCodeEditor({ data, onChange, onNotify }: QrCodeEditorProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const patch = (partial: Partial<QrCodeCardData>) => onChange({ ...data, ...partial });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressQrImageFile(file);
      patch({ qrImage: compressed });
      onNotify('二维码已上传，访客点击即可放大扫码', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '二维码上传失败', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="p-3 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--line)] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-semibold text-[var(--ink-2)]">
            微信 / 公众号 / 赞赏码图片
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="bc-btn-outline !min-h-[28px] !px-2.5 !text-[11.5px] cursor-pointer"
            >
              <Upload className="w-3 h-3" />
              <span>{uploading ? '处理中…' : '上传二维码'}</span>
            </button>
            {data.qrImage && (
              <button
                type="button"
                onClick={() => patch({ qrImage: '' })}
                className="w-7 h-7 rounded-[7px] border border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--stretch-bg)] text-[var(--ink-3)] hover:text-[var(--stretch-fg)] grid place-items-center cursor-pointer"
                title="移除二维码"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
          />
        </div>
        {data.qrImage && (
          <div className="flex justify-center p-2 bg-white rounded-[8px] border border-[var(--line)]">
            <img src={data.qrImage} alt="二维码预览" className="w-28 h-28 object-contain" />
          </div>
        )}
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
          卡片标题
        </label>
        <input
          type="text"
          value={data.title}
          maxLength={40}
          onChange={(e) => patch({ title: e.target.value })}
          placeholder="例如：扫码加微信 / 关注公众号"
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
          扫码说明
        </label>
        <input
          type="text"
          value={data.subtitle}
          maxLength={80}
          onChange={(e) => patch({ subtitle: e.target.value })}
          placeholder="例如：请备注来意，看到后会第一时间回复"
          className={INPUT_CLS}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            备用微信号 / 账号
          </label>
          <input
            type="text"
            value={data.accountText}
            maxLength={60}
            onChange={(e) => patch({ accountText: e.target.value })}
            placeholder="弹窗支持一键复制"
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            按钮文案
          </label>
          <input
            type="text"
            value={data.buttonLabel}
            maxLength={16}
            onChange={(e) => patch({ buttonLabel: e.target.value })}
            placeholder="点击扫码"
            className={INPUT_CLS}
          />
        </div>
      </div>
    </div>
  );
}
