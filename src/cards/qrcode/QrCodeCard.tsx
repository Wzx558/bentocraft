import { QrCode, Maximize2 } from 'lucide-react';
import type { PreviewModalPayload, QrCodeCardItem } from '../../types/page';
import { isDarkColor } from '../profile/ProfileCard';

interface QrCodeCardProps {
  card: QrCodeCardItem;
  isPreview: boolean;
  onOpenModal?: (payload: PreviewModalPayload) => void;
}

export function QrCodeCard({ card, isPreview, onOpenModal }: QrCodeCardProps) {
  const { data, shape, align, size } = card;
  const isCircle = shape === 'circle';
  const centered = isCircle || align === 'center';
  const isWide = !isCircle && (size === '2x1' || size === '3x1' || size === '4x1');

  const hasCustomBg = Boolean(data.cardBg);
  const darkCustom = hasCustomBg && isDarkColor(data.cardBg);
  const lightCustom = hasCustomBg && !darkCustom;

  const textPrimary =
    card.textColor ||
    (darkCustom ? '#f7f8f9' : lightCustom ? '#131517' : 'var(--bc-text-primary)');
  const textSecondary =
    card.textColor ||
    (darkCustom ? '#a6adb9' : lightCustom ? '#525866' : 'var(--bc-text-secondary)');

  const handleOpen = () => {
    if (!isPreview || !onOpenModal) return;
    onOpenModal({
      kind: 'qrcode',
      title: data.title || '扫码联系',
      subtitle: data.subtitle,
      image: data.qrImage || undefined,
      copyText: data.accountText || undefined,
    });
  };

  const qrThumb = data.qrImage ? (
    <div className="w-16 h-16 rounded-[10px] bg-white p-1 border border-black/10 shrink-0 overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
      <img
        src={data.qrImage}
        alt={data.title}
        className="w-full h-full object-contain"
        draggable={false}
      />
    </div>
  ) : (
    <div
      className="w-12 h-12 rounded-[10px] border border-dashed grid place-items-center shrink-0"
      style={{
        borderColor: 'var(--bc-card-border)',
        color: data.accentColor || textPrimary,
      }}
    >
      <QrCode className="w-6 h-6" />
    </div>
  );

  return (
    <div
      role={isPreview ? 'button' : undefined}
      tabIndex={isPreview ? 0 : undefined}
      onClick={isPreview ? handleOpen : undefined}
      onKeyDown={
        isPreview
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleOpen();
              }
            }
          : undefined
      }
      className={`h-full w-full flex select-none ${
        isCircle
          ? 'flex-col items-center justify-center text-center px-5 py-4 gap-2'
          : isWide
            ? 'flex-row items-center justify-between gap-4 p-4 sm:p-5'
            : `flex-col justify-between gap-2 p-4 ${centered ? 'items-center text-center' : ''}`
      } ${isPreview ? 'cursor-pointer' : ''}`}
      style={{ color: textPrimary }}
    >
      {isWide ? (
        <>
          <div className={`min-w-0 flex-1 flex flex-col gap-1 ${centered ? 'items-center text-center' : ''}`}>
            <span
              className="inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] opacity-70"
              style={{ fontFamily: 'var(--mono)' }}
            >
              <QrCode className="w-3 h-3" />
              <span>QR CODE</span>
            </span>
            <h3 className="text-[14.5px] font-semibold tracking-[-0.02em] truncate max-w-full">
              {data.title || '微信二维码'}
            </h3>
            {data.subtitle && (
              <p className="text-[12px] line-clamp-1" style={{ color: textSecondary }}>
                {data.subtitle}
              </p>
            )}
            <span
              className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium px-2 py-[2px] rounded-[6px] border w-fit"
              style={{
                borderColor: 'var(--bc-card-border)',
                backgroundColor: 'var(--bc-chip-bg)',
                color: textPrimary,
              }}
            >
              <Maximize2 className="w-2.5 h-2.5" />
              <span>{data.buttonLabel || '点击放大扫码'}</span>
            </span>
          </div>
          {qrThumb}
        </>
      ) : (
        <>
          <div className={`flex items-center ${centered ? 'justify-center' : 'justify-between w-full'} gap-2`}>
            {qrThumb}
            {!centered && (
              <span
                className="inline-flex items-center gap-1 px-2 py-[3px] rounded-[6px] text-[10.5px] font-medium border shrink-0"
                style={{
                  borderColor: 'var(--bc-card-border)',
                  backgroundColor: 'var(--bc-chip-bg)',
                  color: textPrimary,
                }}
              >
                <Maximize2 className="w-2.5 h-2.5" />
                <span>{data.buttonLabel || '扫码'}</span>
              </span>
            )}
          </div>
          <div className="min-w-0 max-w-full">
            <h3 className="text-[13.5px] font-semibold tracking-[-0.02em] truncate">
              {data.title || '微信二维码'}
            </h3>
            {!isCircle && data.subtitle && (
              <p className="text-[11.5px] line-clamp-1 mt-0.5" style={{ color: textSecondary }}>
                {data.subtitle}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
