import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ComponentConfig, ComponentItem, ThemeMode } from '../types/catalog';
import { PopupPreview } from './previews/PopupPreviews';
import { WhatsAppPreview } from './previews/WhatsAppPreviews';
import { InteractivityPreview } from './previews/InteractivityPreviews';
import { LiveScrollTelemetry, ScrollCtaPreview } from './previews/ScrollCtaPreviews';
import { LeadFormsPreview } from './previews/LeadFormsPreviews';

interface LivePopupOverlayProps {
  item: ComponentItem | null;
  config: ComponentConfig;
  theme: ThemeMode;
  onSetTheme: (theme: ThemeMode) => void;
  onClose: () => void;
  onCopy: () => void;
  onToast: (msg: string) => void;
}

const MODAL_POPUPS = new Set([
  'popup-exit-intent',
  'popup-hidden-perk',
  'ic-command-sheet',
  'ic-timeline-scroll',
  'ic-roi-calculator',
  'ic-black-card-3d',
  'ic-segmented-tabs',
  'ic-hardware-switch',
  'ic-split-inspector',
]);
const BOTTOM_LEFT_POPUPS = new Set([
  'popup-live-purchase',
  'popup-24h-volume',
  'popup-active-viewers',
  'popup-tier-anchor',
]);

export const LivePopupOverlay: React.FC<LivePopupOverlayProps> = ({
  item,
  config,
  theme,
  onSetTheme,
  onClose,
  onCopy,
  onToast,
}) => {
  const [visible, setVisible] = useState(true);
  const [exitArmed, setExitArmed] = useState(false);

  // Full-viewport Scroll-CTA simulator state
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const lastTopRef = useRef(0);
  const lastTimeRef = useRef(0);
  const fastTimerRef = useRef<number | null>(null);
  const rafSmoothRef = useRef<number | null>(null);

  const [liveScrollState, setLiveScrollState] = useState<LiveScrollTelemetry>({
    direction: 'idle',
    depthPct: 0,
    reached65: false,
    fastScrollTriggered: false,
    activeSection: 'pricing',
    scrollTop: 0,
  });

  useEffect(() => {
    if (!item) return;
    setVisible(true);
    setExitArmed(false);
    lastTopRef.current = 0;
    lastTimeRef.current = 0;
    setLiveScrollState({
      direction: 'idle',
      depthPct: 0,
      reached65: false,
      fastScrollTriggered: false,
      activeSection: 'pricing',
      scrollTop: 0,
    });
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (fastTimerRef.current) window.clearTimeout(fastTimerRef.current);
      if (rafSmoothRef.current) cancelAnimationFrame(rafSmoothRef.current);
    };
  }, [item, onClose]);

  // Real exit-intent listener when armed by user
  useEffect(() => {
    if (!item || item.templateKey !== 'popup-exit-intent' || !exitArmed) return;
    const onMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 12) {
        setVisible(true);
        setExitArmed(false);
        onToast('Gatilho Exit-Intent disparado!');
      }
    };
    document.addEventListener('mouseleave', onMouseLeave);
    return () => document.removeEventListener('mouseleave', onMouseLeave);
  }, [item, exitArmed, onToast]);

  const handleLiveScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el || !item) return;
    const now = performance.now();
    const top = el.scrollTop;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const depthPct = Math.min(100, Math.max(0, Math.round((top / max) * 100)));
    const delta = top - lastTopRef.current;
    const dt = Math.max(8, now - (lastTimeRef.current || now));
    const velocity = (Math.abs(delta) / dt) * 1000;

    const activeSection: 'pricing' | 'testimonials' | 'faq' =
      depthPct < 38 ? 'pricing' : depthPct < 74 ? 'testimonials' : 'faq';

    const isFast = item.templateKey === 'scta-fast-rescue' && velocity > 900 && Math.abs(delta) > 18;

    lastTopRef.current = top;
    lastTimeRef.current = now;

    if (isFast) {
      if (fastTimerRef.current) window.clearTimeout(fastTimerRef.current);
      fastTimerRef.current = window.setTimeout(() => {
        setLiveScrollState((prev) => ({ ...prev, fastScrollTriggered: false }));
      }, 4800);
    }

    setLiveScrollState((prev) => {
      let direction: 'up' | 'down' | 'idle' = prev.direction;
      if (delta > 3) direction = 'down';
      else if (delta < -3) direction = 'up';
      return {
        direction,
        depthPct,
        reached65: prev.reached65 || depthPct >= 65,
        fastScrollTriggered: isFast ? true : prev.fastScrollTriggered,
        activeSection,
        scrollTop: top,
      };
    });
  }, [item]);

  const animateLiveScrollTo = useCallback((targetTop: number, duration = 380, forceFast = false) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    if (rafSmoothRef.current) cancelAnimationFrame(rafSmoothRef.current);
    const start = el.scrollTop;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const clamped = Math.max(0, Math.min(max, targetTop));
    const t0 = performance.now();
    if (forceFast) {
      setLiveScrollState((prev) => ({ ...prev, fastScrollTriggered: true }));
    }
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      el.scrollTop = start + (clamped - start) * ease;
      if (p < 1) rafSmoothRef.current = requestAnimationFrame(step);
    };
    rafSmoothRef.current = requestAnimationFrame(step);
  }, []);

  if (!item) return null;

  const isInteractivity = item.category === 'interactivity';
  const isScrollCta = item.category === 'scroll-ctas';
  const isLeadDrawer = item.templateKey === 'lead-gaveta-deslizante';
  const isModal = MODAL_POPUPS.has(item.templateKey);
  const isBottomLeft = BOTTOM_LEFT_POPUPS.has(item.templateKey);
  const isScrollCtaCorner =
    item.templateKey === 'scta-corner-toast' || item.templateKey === 'scta-thumb-pill';
  const isBottomCenter =
    item.templateKey === 'wa-sticky-mobile-bar' ||
    item.templateKey === 'wa-offer-sticky-offer' ||
    item.templateKey === 'ic-dynamic-scroll-pill' ||
    item.templateKey === 'ic-quick-dock' ||
    (isScrollCta && !isScrollCtaCorner);

  return (
    <div className="fixed inset-0 z-[95] pointer-events-none">
      {/* Full-Viewport Scrollable Page Canvas for Scroll CTAs */}
      {isScrollCta && (
        <div
          ref={scrollContainerRef}
          onScroll={handleLiveScroll}
          className="fixed inset-0 z-[94] overflow-y-auto pointer-events-auto bg-[var(--page-bg)]/95 backdrop-blur-md"
        >
          <div className="max-w-3xl mx-auto px-4 pt-24 pb-44 flex flex-col gap-6">
            <div className="p-6 rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                01 · Simulador Real de Rolagem · Profundidade {liveScrollState.depthPct}%
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                Role esta página para baixo e depois para cima
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Enquanto você lê descendo, o gatilho recolhe silenciosamente. Assim que você inicia a rolagem para cima (Scroll-Up Intent), o componente surge com botão intercalado entre prova social e ação.
              </p>
            </div>

            <section className="p-6 rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col gap-3 min-h-[260px]">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                02 · Seção de Preços &amp; Ancoragem
              </span>
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                Estrutura completa para conversão direta no WhatsApp
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                O botão intercalado pausa automaticamente quando o visitante passa o cursor ou foca o elemento, garantindo zero cliques acidentais e maior taxa de resposta.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)]">
                  <span className="text-xs text-[var(--text-muted)]">Plano Padrão</span>
                  <div className="text-lg font-bold text-[var(--text-primary)] tabular-nums mt-1">
                    R$ 197 / acesso
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)]">
                  <span className="text-xs text-[var(--text-muted)]">Plano Completo + Bônus</span>
                  <div className="text-lg font-bold text-[var(--text-primary)] tabular-nums mt-1">
                    12x de R$ 29,70
                  </div>
                </div>
              </div>
            </section>

            <section className="p-6 rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col gap-3 min-h-[280px]">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                03 · Seção de Depoimentos Verificados
              </span>
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                Prova social ativa e contextualizada ao momento da leitura
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Continue descendo para testar o marco de 65% de profundidade ou role rapidamente para testar o resgate por velocidade acelerada.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] leading-relaxed">
                  “Subimos a conversão no WhatsApp em 34% já na primeira semana usando a barra scroll-up com prova dinâmica.” — Leonardo M.
                </div>
                <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] leading-relaxed">
                  “O botão pausar no hover deixou o clique super confortável no celular e no desktop.” — Camila S.
                </div>
              </div>
            </section>

            <section className="p-6 rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col gap-3 min-h-[280px]">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                04 · FAQ &amp; Fechamento ({liveScrollState.depthPct}%)
              </span>
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                Agora role para cima para ativar o gatilho
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Dica: no topo da tela você também pode usar os botões “↓ Descer” e “↑ Subir” para testar instantaneamente.
              </p>
            </section>
          </div>
        </div>
      )}

      {/* Backdrop for modal popups & solid lead drawer (strictly opaque solid for interactivity/lead-forms) */}
      {(isModal || isLeadDrawer) && visible && (
        <div
          className={`fixed inset-0 pointer-events-auto ${
            isInteractivity || isLeadDrawer ? 'bg-black/75' : 'bg-black/55 backdrop-blur-sm'
          }`}
          onClick={() => {
            setVisible(false);
            if (isLeadDrawer) onClose();
          }}
          aria-hidden="true"
        />
      )}

      {/* Top Live Simulator Control Pill */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[98] w-[calc(100%-24px)] max-w-[780px] pointer-events-auto">
        <div className="px-3.5 py-2 rounded-2xl bg-[var(--surface-1)]/95 backdrop-blur-xl border border-[var(--border-strong)] shadow-2xl flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[#22c55e] shrink-0" />
            <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
              Simulando ao vivo: {item.title}
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {isScrollCta && (
              <>
                <span className="px-2 py-0.5 rounded-md bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[10.5px] font-mono text-[var(--text-secondary)] tabular-nums">
                  {liveScrollState.direction === 'down'
                    ? '↓ Descendo'
                    : liveScrollState.direction === 'up'
                    ? '↑ Subindo'
                    : 'Pronto'}{' '}
                  · {liveScrollState.depthPct}%
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const el = scrollContainerRef.current;
                    if (!el) return;
                    const max = Math.max(1, el.scrollHeight - el.clientHeight);
                    animateLiveScrollTo(Math.min(max, el.scrollTop + max * 0.42), 360);
                  }}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
                >
                  ↓ Descer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const el = scrollContainerRef.current;
                    if (!el) return;
                    const max = Math.max(1, el.scrollHeight - el.clientHeight);
                    if (el.scrollTop < 60) {
                      el.scrollTop = max * 0.78;
                      lastTopRef.current = max * 0.78;
                    }
                    animateLiveScrollTo(Math.max(24, el.scrollTop - max * 0.34), 360);
                  }}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-[var(--border-strong)] bg-[var(--surface-2)] text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
                >
                  ↑ Subir
                </button>
                {item.templateKey === 'scta-fast-rescue' && (
                  <button
                    type="button"
                    onClick={() => {
                      const el = scrollContainerRef.current;
                      if (!el) return;
                      const max = Math.max(1, el.scrollHeight - el.clientHeight);
                      animateLiveScrollTo(el.scrollTop > max * 0.5 ? 20 : max * 0.86, 150, true);
                    }}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-[var(--border-strong)] text-[var(--text-primary)] cursor-pointer"
                  >
                    ⚡ Rápida
                  </button>
                )}
              </>
            )}

            {item.templateKey === 'popup-exit-intent' && (
              <button
                type="button"
                onClick={() => {
                  setVisible(false);
                  setExitArmed(true);
                  onToast('Mova o cursor para fora do topo da janela para disparar!');
                }}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors cursor-pointer ${
                  exitArmed
                    ? 'bg-[#f59e0b]/15 border-[#f59e0b]/40 text-[#f59e0b]'
                    : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {exitArmed ? 'Exit-Intent armado (mova ao topo)' : 'Armar Exit-Intent'}
              </button>
            )}

            {!visible && (
              <button
                type="button"
                onClick={() => {
                  setExitArmed(false);
                  setVisible(true);
                }}
                className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] text-[var(--text-primary)] cursor-pointer"
              >
                Disparar novamente
              </button>
            )}

            <div className="inline-flex bg-[var(--surface-2)] border border-[var(--border-subtle)] p-0.5 rounded-full">
              {(['dark', 'light'] as ThemeMode[]).map((tMode) => (
                <button
                  key={tMode}
                  type="button"
                  onClick={() => onSetTheme(tMode)}
                  className={`px-2.5 py-0.5 text-[11px] font-medium rounded-full cursor-pointer ${
                    theme === tMode
                      ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {tMode === 'dark' ? 'Escuro' : 'Claro'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onCopy}
              className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] cursor-pointer"
            >
              Copiar
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>

      {/* Live Simulated Popup Positioning */}
      {visible && (
        <div
          className={
            isLeadDrawer
              ? 'fixed inset-0 z-[96] flex items-end sm:items-stretch justify-center sm:justify-end p-0 sm:p-4 pointer-events-none'
              : isModal
              ? 'fixed inset-0 z-[96] flex items-center justify-center p-4 pointer-events-none'
              : isBottomCenter
              ? 'fixed bottom-4 left-3 right-3 z-[96] flex justify-center pointer-events-none'
              : isBottomLeft
              ? 'fixed bottom-5 left-4 right-4 sm:right-auto sm:left-5 z-[96] flex justify-start pointer-events-none'
              : 'fixed bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-[96] flex justify-end pointer-events-none'
          }
        >
          <div
            className={`pointer-events-auto popup-slide-in ${
              isLeadDrawer
                ? 'w-full sm:w-[460px] max-w-full flex flex-col justify-end sm:justify-center'
                : isBottomCenter
                ? 'w-full max-w-[680px]'
                : isInteractivity && isModal
                ? 'w-full max-w-[680px]'
                : 'max-w-full'
            }`}
          >
            {item.category === 'whatsapp' ? (
              <WhatsAppPreview
                templateKey={item.templateKey}
                config={config}
                theme={theme}
                onToast={onToast}
                isLive
                onDismissLive={() => setVisible(false)}
              />
            ) : item.category === 'interactivity' ? (
              <InteractivityPreview
                templateKey={item.templateKey}
                config={config}
                theme={theme}
                onToast={onToast}
                isLive
                onDismissLive={() => setVisible(false)}
              />
            ) : item.category === 'scroll-ctas' ? (
              <ScrollCtaPreview
                templateKey={item.templateKey}
                config={config}
                theme={theme}
                onToast={onToast}
                isLive
                liveScrollState={liveScrollState}
                onDismissLive={() => setVisible(false)}
              />
            ) : item.category === 'lead-forms' ? (
              <LeadFormsPreview
                templateKey={item.templateKey}
                config={config}
                theme={theme}
                onToast={onToast}
                isLive
                onDismissLive={() => {
                  setVisible(false);
                  onClose();
                }}
              />
            ) : (
              <PopupPreview
                templateKey={item.templateKey}
                config={config}
                theme={theme}
                onToast={onToast}
                isLive
                onDismissLive={() => setVisible(false)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

