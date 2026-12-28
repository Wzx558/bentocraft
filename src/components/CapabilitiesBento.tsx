import { useState, type FormEvent } from 'react';
import { ArrowRight, Download, Sparkles, Check } from 'lucide-react';
import type { CardItem, PageDocument, RadiusPresetId, ThemePresetId } from '../types/page';
import { RADIUS_PRESETS, THEME_LIST } from '../data/themes';
import { createLinkCard } from '../cards/registry';
import { fetchSiteMeta } from '../utils/metaFetcher';
import { downloadStandaloneHtml } from '../utils/htmlExporter';
import { downloadJsonBackup } from '../utils/storage';

interface CapabilitiesBentoProps {
  page: PageDocument;
  onChangeTheme: (preset: ThemePresetId, radius: RadiusPresetId) => void;
  onAddCard: (card: CardItem) => void;
  onLoadStarter: () => void;
  onResetBlank: () => void;
  onOpenExport: () => void;
  onOpenInstall: () => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

const SAMPLE_URLS = [
  { label: 'Bilibili', url: 'https://www.bilibili.com' },
  { label: 'GitHub', url: 'https://github.com' },
  { label: 'Notion', url: 'https://www.notion.so' },
  { label: 'Figma', url: 'https://www.figma.com' },
];

export function CapabilitiesBento({
  page,
  onChangeTheme,
  onAddCard,
  onLoadStarter,
  onResetBlank,
  onOpenExport,
  onOpenInstall,
  onNotify,
}: CapabilitiesBentoProps) {
  const [urlInput, setUrlInput] = useState('https://github.com');
  const [fetching, setFetching] = useState(false);

  const handleQuickRecognize = async (e: FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setFetching(true);
    try {
      const meta = await fetchSiteMeta(urlInput);
      const card = createLinkCard('website');
      card.data.url = meta.url;
      card.data.title = meta.title;
      card.data.subtitle = meta.description || `点击访问 ${new URL(meta.url).hostname}`;
      card.data.icon = meta.icon;
      onAddCard(card);
      onNotify(`已生成「${meta.title}」卡片并加入上方画布`, 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '识别失败，请检查网址', 'error');
    } finally {
      setFetching(false);
    }
  };

  return (
    <section id="capabilities" className="bc-band bc-band-subtle">
      <div className="bc-wrap bc-rail bc-crosshair py-16 sm:py-[72px]">
        {/* Section Head */}
        <div className="flex items-end justify-between gap-5 flex-wrap">
          <div className="max-w-[600px]">
            <div className="bc-eyebrow">WORKBENCH · ZERO-CODE MODULAR SYSTEM</div>
            <h2 className="text-[clamp(24px,2.9vw,34px)] font-semibold tracking-[-0.035em] leading-[1.16] text-[var(--ink)]">
              把换肤、抓图标与发布装进同一套工具
            </h2>
            <p className="text-[15px] leading-[1.6] text-[var(--ink-2)] mt-2.5">
              不需要写一行 CSS，也不用研究服务器配置。在下方直接切换整站视觉皮肤、测试网址自动识别或安装本地 App。
            </p>
          </div>
          <span
            className="text-[11.5px] font-medium text-[var(--ink-3)] px-2.5 py-1.5 rounded-[5px] bg-[var(--bg)] border border-[var(--line)]"
            style={{ fontFamily: 'var(--mono)' }}
          >
            LOCAL-FIRST · MIT OPEN SOURCE
          </span>
        </div>

        {/* Asymmetric 12-Col Bento Matrix (7:5 + 5:7) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-8">
          {/* Bento 01 (Wide 7 cols): 3-Second Live Theme & Radius Lab */}
          <div className="lg:col-span-7 bg-[var(--bg)] border border-[var(--line)] rounded-[12px] p-5 sm:p-6 shadow-[var(--shadow-xs)] flex flex-col gap-4 min-w-0">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <span className="bc-kicker">01 · LIVE THEME ENGINE</span>
                <h3 className="text-[17.5px] font-semibold text-[var(--ink)] mb-1">
                  3 秒在线换肤实验室
                </h3>
                <p className="text-[13px] text-[var(--ink-2)] leading-[1.55]">
                  点选下方建筑级配色方案与圆角体系，上方实时工作台与导出网页同步切换。
                </p>
              </div>
              <div className="inline-flex p-0.5 rounded-[8px] bg-[var(--bg-muted)] border border-[var(--line)] gap-0.5">
                {(Object.keys(RADIUS_PRESETS) as RadiusPresetId[]).map((rid) => {
                  const active = page.theme.radius === rid;
                  return (
                    <button
                      key={rid}
                      type="button"
                      onClick={() => onChangeTheme(page.theme.preset, rid)}
                      className={`px-2.5 py-1 rounded-[6px] text-[11.5px] font-medium transition cursor-pointer ${
                        active
                          ? 'bg-[var(--btn-dark)] text-white'
                          : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {RADIUS_PRESETS[rid].code}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-auto">
              {THEME_LIST.map((theme) => {
                const active = page.theme.preset === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onChangeTheme(theme.id, page.theme.radius)}
                    className={`flex items-center justify-between gap-2 p-2.5 rounded-[8px] border text-left transition cursor-pointer ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--line)] bg-[var(--bg-subtle)] hover:border-[var(--line-strong)] hover:bg-[var(--bg)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <strong className="text-[12.5px] font-semibold text-[var(--ink)] truncate">
                          {theme.name}
                        </strong>
                        {active && <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />}
                      </div>
                      <small
                        className="block text-[10.5px] text-[var(--ink-3)] mt-0.5"
                        style={{ fontFamily: 'var(--mono)' }}
                      >
                        {theme.code}
                      </small>
                    </div>
                    <div className="flex -space-x-1 shrink-0">
                      {theme.previewSwatches.map((hex, i) => (
                        <span
                          key={i}
                          className="w-4 h-4 rounded-full border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bento 02 (Narrow 5 cols): Zero-Lock Publishing & Backup */}
          <div className="lg:col-span-5 bg-[var(--bg)] border border-[var(--line)] rounded-[12px] p-5 sm:p-6 shadow-[var(--shadow-xs)] flex flex-col gap-4 min-w-0">
            <div>
              <span className="bc-kicker">02 · ZERO-LOCK PUBLISHING</span>
              <h3 className="text-[17.5px] font-semibold text-[var(--ink)] mb-1">
                单文件导出与云端双轨发布
              </h3>
              <p className="text-[13px] text-[var(--ink-2)] leading-[1.55]">
                无需绑定平台账号，导出的 HTML 可永久离线打开或任意托管。
              </p>
            </div>

            <div className="flex flex-col gap-2 mt-auto">
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg-subtle)] text-[12.5px]">
                <span className="font-medium text-[var(--ink)]">独立单文件个人网页</span>
                <span className="bc-pill-status bc-pill-fit">零依赖 .HTML</span>
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg-subtle)] text-[12.5px]">
                <span className="font-medium text-[var(--ink)]">Cloudflare Workers + KV</span>
                <span className="bc-pill-status bc-pill-accent">可选云同步</span>
              </div>

              <div className="pt-2.5 mt-1 border-t border-[var(--line)]">
                <span
                  className="block text-[10.5px] font-semibold text-[var(--ink-3)] mb-2 uppercase"
                  style={{ fontFamily: 'var(--mono)' }}
                >
                  快捷数据操作
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      downloadStandaloneHtml(page);
                      onNotify('已下载独立网页文件 (.html)', 'success');
                    }}
                    className="px-2.5 py-1 rounded-[5px] border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--line-strong)] hover:text-[var(--accent)] text-[12px] font-medium text-[var(--ink-2)] cursor-pointer"
                  >
                    下载 .html
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      downloadJsonBackup(page);
                      onNotify('已导出 JSON 备份文件');
                    }}
                    className="px-2.5 py-1 rounded-[5px] border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--line-strong)] hover:text-[var(--accent)] text-[12px] font-medium text-[var(--ink-2)] cursor-pointer"
                  >
                    备份 .json
                  </button>
                  <button
                    type="button"
                    onClick={onLoadStarter}
                    className="px-2.5 py-1 rounded-[5px] border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--line-strong)] hover:text-[var(--accent)] text-[12px] font-medium text-[var(--ink-2)] cursor-pointer"
                  >
                    载入示范模板
                  </button>
                  <button
                    type="button"
                    onClick={onResetBlank}
                    className="px-2.5 py-1 rounded-[5px] border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--stretch-border)] hover:text-[var(--stretch-fg)] text-[12px] font-medium text-[var(--ink-2)] cursor-pointer"
                  >
                    清空画布
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Bento 03 (Narrow 5 cols): Installable PWA App */}
          <div className="lg:col-span-5 bg-[var(--bg)] border border-[var(--line)] rounded-[12px] p-5 sm:p-6 shadow-[var(--shadow-xs)] flex flex-col gap-4 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="bc-kicker">03 · INSTALLABLE APP</span>
                <h3 className="text-[17.5px] font-semibold text-[var(--ink)] mb-1">
                  一键安装成桌面 / 手机 App
                </h3>
                <p className="text-[13px] text-[var(--ink-2)] leading-[1.55]">
                  基于 PWA 独立窗口运行，断网离线也能随时编辑与导出。
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenInstall}
                className="bc-btn-outline !min-h-[30px] !px-2.5 !text-[12px] shrink-0 cursor-pointer"
              >
                安装指引 →
              </button>
            </div>

            <div className="flex flex-col gap-2.5 mt-auto">
              <div className="p-3 rounded-[10px] border border-[var(--line)] bg-[var(--bg-subtle)]">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[var(--ink)]">
                    <span className="bc-monogram w-[18px] h-[18px] text-[8.5px] rounded-[4px] bg-[#141517]">
                      BC
                    </span>
                    BentoCraft Studio · 离线缓存就绪
                  </span>
                  <span className="bc-pill-status bc-pill-fit">PWA</span>
                </div>
                <div className="h-[4px] rounded-full bg-[var(--bg-muted)] overflow-hidden mb-2">
                  <i className="block h-full w-full rounded-full bg-[var(--accent)]" />
                </div>
                <div
                  className="flex items-center justify-between text-[11px] text-[var(--ink-3)]"
                  style={{ fontFamily: 'var(--mono)' }}
                >
                  <span>Chrome / Edge / iOS Safari</span>
                  <button
                    type="button"
                    onClick={onOpenInstall}
                    className="text-[var(--accent)] font-semibold cursor-pointer"
                  >
                    INSTALL APP
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-[10px] border border-[var(--line)] bg-[var(--bg-subtle)] flex items-center justify-between gap-2 text-[12px]">
                <span className="text-[var(--ink-2)]">后续支持 Tauri 打包 .dmg / .exe</span>
                <button
                  type="button"
                  onClick={onOpenExport}
                  className="inline-flex items-center gap-1 font-medium text-[var(--accent)] cursor-pointer shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  立即导出
                </button>
              </div>
            </div>
          </div>

          {/* Bento 04 (Wide 7 cols): Interactive URL Auto-Recognizer */}
          <div className="lg:col-span-7 bg-[var(--bg)] border border-[var(--line)] rounded-[12px] p-5 sm:p-6 shadow-[var(--shadow-xs)] flex flex-col gap-4 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="bc-kicker">04 · SMART LINK RECOGNIZER</span>
                <h3 className="text-[17.5px] font-semibold text-[var(--ink)] mb-1">
                  粘贴任意网址，自动抓取标题与图标
                </h3>
                <p className="text-[13px] text-[var(--ink-2)] leading-[1.55]">
                  内置 SSRF 安全防护的元数据解析服务（离线时自动降级匹配域名图标），不懂代码也能 3 秒做好网址卡片。
                </p>
              </div>
            </div>

            <form
              onSubmit={handleQuickRecognize}
              className="p-3 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--line)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mt-auto"
            >
              <div className="flex items-center gap-2 flex-1 h-[38px] px-3 rounded-[8px] bg-[var(--bg)] border border-[var(--line)] focus-within:border-[var(--accent)] focus-within:ring-3 focus-within:ring-[var(--accent-soft)]">
                <Sparkles className="w-3.5 h-3.5 text-[var(--ink-3)] shrink-0" />
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://example.com"
                  aria-label="输入测试网址"
                  className="flex-1 h-full bg-transparent text-[13px] text-[var(--ink)] outline-none min-w-0"
                  style={{ fontFamily: 'var(--mono)' }}
                />
              </div>
              <button
                type="submit"
                disabled={fetching}
                className="bc-btn-dark !min-h-[38px] !px-4 shrink-0 cursor-pointer"
              >
                <span>{fetching ? '正在抓取…' : '识别并生成卡片'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SAMPLE_URLS.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => setUrlInput(sample.url)}
                  className="px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--line-strong)] hover:bg-[var(--bg-subtle)] text-left transition cursor-pointer"
                >
                  <strong className="block text-[12.5px] font-semibold text-[var(--ink)]">
                    {sample.label}
                  </strong>
                  <span
                    className="block text-[10.5px] text-[var(--ink-3)] truncate mt-0.5"
                    style={{ fontFamily: 'var(--mono)' }}
                  >
                    {sample.url.replace('https://', '')}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
