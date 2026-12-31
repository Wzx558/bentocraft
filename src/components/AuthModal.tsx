import { useEffect, useState, type FormEvent } from 'react';
import { X, Mail, Lock, User, Globe, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import type { PageDocument } from '../types/page';
import type { AuthResponse, SubdomainCheckResult } from '../types/platform';
import {
  checkSubdomainAvailability,
  loginAccount,
  registerAccount,
} from '../utils/cloudApi';

export type AuthModalMode = 'login' | 'register';

interface AuthModalProps {
  open: boolean;
  initialMode?: AuthModalMode;
  rootDomain: string;
  currentPage: PageDocument;
  onClose: () => void;
  onAuthenticated: (result: AuthResponse, isNewUser: boolean) => void;
}

export function AuthModal({
  open,
  initialMode = 'register',
  rootDomain,
  currentPage,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthModalMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [desiredSubdomain, setDesiredSubdomain] = useState('');
  const [subCheck, setSubCheck] = useState<SubdomainCheckResult | null>(null);
  const [checkingSub, setCheckingSub] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError('');
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (!open || mode !== 'register') return;
    const trimmed = desiredSubdomain.trim();
    if (!trimmed) {
      setSubCheck(null);
      setCheckingSub(false);
      return;
    }

    let cancelled = false;
    setCheckingSub(true);
    const timer = setTimeout(async () => {
      try {
        const res = await checkSubdomainAvailability(trimmed);
        if (!cancelled) setSubCheck(res);
      } catch {
        if (!cancelled) setSubCheck(null);
      } finally {
        if (!cancelled) setCheckingSub(false);
      }
    }, 320);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [desiredSubdomain, mode, open]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'register') {
        const result = await registerAccount({
          email,
          password,
          displayName: displayName.trim() || undefined,
          desiredSubdomain: desiredSubdomain.trim() || undefined,
          initialPage: currentPage,
        });
        onAuthenticated(result, true);
        onClose();
      } else {
        const result = await loginAccount({ email, password });
        onAuthenticated(result, false);
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '操作失败，请重试');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#131517]/45 backdrop-blur-[4px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'register' ? '免费注册账号' : '登录 BentoCraft'}
        className="w-full sm:max-w-[440px] max-h-[90vh] bg-[var(--bg)] text-[var(--ink)] border border-[var(--line)] rounded-t-[16px] sm:rounded-[14px] shadow-[var(--shadow-lg)] overflow-hidden flex flex-col bc-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[var(--bg-subtle)] border-b border-[var(--line)] flex items-center justify-between">
          <div>
            <h2 className="text-[15px] font-semibold">
              {mode === 'register' ? '注册账号 · 免费领取专属域名' : '登录 BentoCraft 账号'}
            </h2>
            <p className="text-[12px] text-[var(--ink-3)] mt-0.5">
              {mode === 'register'
                ? '注册后一键自动建站，支持子域名与绑定自有域名'
                : '登录以管理你的个人主页、子域名与自定义域名'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-[6px] hover:bg-[var(--bg-muted)] grid place-items-center text-[var(--ink-3)] hover:text-[var(--ink)] cursor-pointer"
            aria-label="关闭"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* Mode Tabs */}
          <div className="grid grid-cols-2 p-1 rounded-[9px] bg-[var(--bg-muted)] border border-[var(--line)]">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`h-[32px] rounded-[7px] text-[13px] font-medium transition cursor-pointer ${
                mode === 'register'
                  ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold shadow-[var(--shadow-xs)]'
                  : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
              }`}
            >
              免费注册
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`h-[32px] rounded-[7px] text-[13px] font-medium transition cursor-pointer ${
                mode === 'login'
                  ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold shadow-[var(--shadow-xs)]'
                  : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
              }`}
            >
              登录账号
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-2)] mb-1">
                  昵称（可选）
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[var(--ink-3)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="例如：林清 / Alex"
                    maxLength={40}
                    className="w-full h-[38px] pl-9 pr-3 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[13px] text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[12px] font-medium text-[var(--ink-2)] mb-1">
                电子邮箱
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[var(--ink-3)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full h-[38px] pl-9 pr-3 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[13px] text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[var(--ink-2)] mb-1">
                密码 {mode === 'register' && <span className="text-[var(--ink-3)] font-normal">（至少 6 位）</span>}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[var(--ink-3)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? '设置登录密码' : '输入账号密码'}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  minLength={6}
                  required
                  className="w-full h-[38px] pl-9 pr-3 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[13px] text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-2)] mb-1">
                  想要的网站子域名 <span className="text-[var(--ink-3)] font-normal">（选填）</span>
                </label>
                <div className="flex items-stretch rounded-[8px] border border-[var(--line)] focus-within:border-[var(--accent)] focus-within:ring-3 focus-within:ring-[var(--accent-soft)] bg-[var(--bg)] overflow-hidden">
                  <span className="pl-3 flex items-center text-[var(--ink-3)]">
                    <Globe className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    value={desiredSubdomain}
                    onChange={(e) => setDesiredSubdomain(e.target.value.toLowerCase())}
                    placeholder="如 jack（留空自动分配随机数字域名）"
                    maxLength={32}
                    className="flex-1 min-w-0 h-[38px] px-2 bg-transparent text-[13px] text-[var(--ink)] focus:outline-none"
                    style={{ fontFamily: 'var(--mono)' }}
                  />
                  <span
                    className="px-2.5 flex items-center bg-[var(--bg-subtle)] border-l border-[var(--line)] text-[12px] text-[var(--ink-3)] shrink-0"
                    style={{ fontFamily: 'var(--mono)' }}
                  >
                    .{rootDomain}
                  </span>
                </div>

                <div className="mt-1.5 text-[11.5px] leading-[1.45]">
                  {checkingSub ? (
                    <span className="text-[var(--ink-3)]">正在检查域名是否可用…</span>
                  ) : subCheck ? (
                    subCheck.available ? (
                      <span className="inline-flex items-center gap-1 text-[var(--fit-fg)] font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{subCheck.normalized}.{rootDomain} 可用！</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-start gap-1 text-[var(--reach-fg)]">
                        <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>
                          {subCheck.reason === 'TAKEN'
                            ? `「${subCheck.normalized}」已被占领，直接注册将自动为你分配随机数字域名（如 ${subCheck.suggestedRandom}.${rootDomain}）`
                            : `${subCheck.message}（留空或直接提交将自动分配随机数字域名）`}
                        </span>
                      </span>
                    )
                  ) : (
                    <span className="text-[var(--ink-3)]">
                      没想好可直接留空，系统将自动生成一个专属随机数字域名，之后随时可改或绑定你自己的独立域名。
                    </span>
                  )}
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2 text-[12.5px] text-[var(--stretch-fg)] bg-[var(--stretch-bg)] border border-[var(--stretch-border)] rounded-[8px] px-3 py-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="bc-btn-dark w-full !min-h-[40px] cursor-pointer"
            >
              <span>
                {busy
                  ? mode === 'register'
                    ? '正在创建账号与站点…'
                    : '正在登录…'
                  : mode === 'register'
                    ? '创建账号并同步当前画布'
                    : '立即登录'}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
