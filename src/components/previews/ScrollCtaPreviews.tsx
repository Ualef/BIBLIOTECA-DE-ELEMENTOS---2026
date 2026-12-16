import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';

export interface LiveScrollTelemetry {
  direction: 'up' | 'down' | 'idle';
  depthPct: number;
  reached65: boolean;
  fastScrollTriggered: boolean;
  activeSection: 'pricing' | 'testimonials' | 'faq';
  scrollTop: number;
}

interface ScrollCtaPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
  isLive?: boolean;
  onDismissLive?: () => void;
  liveScrollState?: LiveScrollTelemetry;
  onResetLiveScroll?: () => void;
}

const WhatsAppGlyph: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <span className="wa-icon-gleam" aria-hidden="true">
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        fill="currentColor"
        d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.79 14.07c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.14.11-1.84-.11-.42-.14-.97-.32-1.66-.62-2.92-1.26-4.83-4.21-4.98-4.4-.15-.2-1.19-1.58-1.19-3.02 0-1.44.75-2.15 1.02-2.44.27-.29.59-.36.79-.36.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.83 2.02.9 2.17.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.36 1.46.3.15.47.12.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.73.81 2.02.96.3.15.5.22.57.34.07.12.07.7-.17 1.38Z"
      />
    </svg>
  </span>
);

const ArrowRightGlyph: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

interface MorphStep {
  kind: 'proof' | 'urgency' | 'cta';
  text: string;
  dot?: boolean;
}

interface MorphingCtaButtonProps {
  steps: MorphStep[];
  cycleMs?: number;
  lockOnActionHover?: boolean;
  showTimerBar?: boolean;
  specular?: boolean;
  compact?: boolean;
  className?: string;
  onAction: () => void;
}

const MorphingCtaButton: React.FC<MorphingCtaButtonProps> = ({
  steps,
  cycleMs = 2800,
  lockOnActionHover = false,
  showTimerBar = false,
  specular = true,
  compact = false,
  className = '',
  onAction,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  const accRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);

  const ctaIndex = useMemo(() => {
    const idx = steps.findIndex((s) => s.kind === 'cta');
    return idx >= 0 ? idx : steps.length - 1;
  }, [steps]);

  useEffect(() => {
    setStepIdx((prev) => (prev >= steps.length ? 0 : prev));
  }, [steps.length]);

  useEffect(() => {
    if (paused || steps.length <= 1) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(100, now - lastFrameRef.current);
      lastFrameRef.current = now;
      accRef.current += dt;

      if (accRef.current >= cycleMs) {
        accRef.current = accRef.current % cycleMs;
        setStepIdx((i) => (i + 1) % steps.length);
      }

      if (showTimerBar) {
        setProgress(accRef.current / cycleMs);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [paused, cycleMs, steps.length, showTimerBar]);

  const effectiveIdx = lockOnActionHover && paused ? ctaIndex : stepIdx;
  const active = steps[effectiveIdx] ?? steps[0];

  return (
    <button
      type="button"
      onClick={onAction}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      className={`scta-morph-btn ${specular ? 'has-specular' : ''} ${
        active.kind === 'cta' ? 'is-cta' : active.kind === 'urgency' ? 'is-urgency' : 'is-proof'
      } ${compact ? 'is-compact' : ''} ${paused ? 'is-paused' : ''} ${className}`}
      aria-label={active.text}
    >
      <span key={`${effectiveIdx}-${active.text}`} className="scta-morph-inner">
        {active.kind === 'proof' && active.dot !== false && (
          <span className="scta-live-dot" aria-hidden="true" />
        )}
        {active.kind === 'cta' && <WhatsAppGlyph size={compact ? 15 : 16} />}
        <span className="scta-morph-text">{active.text}</span>
        {active.kind === 'cta' && <ArrowRightGlyph size={compact ? 13 : 14} />}
      </span>

      {showTimerBar && (
        <span className="scta-timer-track" aria-hidden="true">
          <span
            className="scta-timer-fill"
            style={{
              transform: `scaleX(${paused ? 1 : Math.max(0.04, progress)})`,
            }}
          />
        </span>
      )}
    </button>
  );
};

/* Inline Scroll Sandbox inside Card Preview */
const useSandboxScroll = (templateKey: string) => {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const lastTopRef = useRef(0);
  const lastTimeRef = useRef(0);
  const fastTimerRef = useRef<number | null>(null);
  const rafSmoothRef = useRef<number | null>(null);

  const [state, setState] = useState<LiveScrollTelemetry>({
    direction: 'idle',
    depthPct: 0,
    reached65: false,
    fastScrollTriggered: false,
    activeSection: 'pricing',
    scrollTop: 0,
  });

  useEffect(() => {
    return () => {
      if (fastTimerRef.current) window.clearTimeout(fastTimerRef.current);
      if (rafSmoothRef.current) cancelAnimationFrame(rafSmoothRef.current);
    };
  }, []);

  const handleScroll = useCallback(() => {
    const el = boxRef.current;
    if (!el) return;
    const now = performance.now();
    const top = el.scrollTop;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const depthPct = Math.min(100, Math.max(0, Math.round((top / max) * 100)));
    const delta = top - lastTopRef.current;
    const dt = Math.max(8, now - (lastTimeRef.current || now));
    const velocity = (Math.abs(delta) / dt) * 1000;

    let direction: 'up' | 'down' | 'idle' = state.direction;
    if (delta > 3) direction = 'down';
    else if (delta < -3) direction = 'up';

    const activeSection: 'pricing' | 'testimonials' | 'faq' =
      depthPct < 38 ? 'pricing' : depthPct < 74 ? 'testimonials' : 'faq';

    const isFast = templateKey === 'scta-fast-rescue' && velocity > 780 && Math.abs(delta) > 12;

    lastTopRef.current = top;
    lastTimeRef.current = now;

    if (isFast) {
      if (fastTimerRef.current) window.clearTimeout(fastTimerRef.current);
      fastTimerRef.current = window.setTimeout(() => {
        setState((prev) => ({ ...prev, fastScrollTriggered: false }));
      }, 4600);
    }

    setState((prev) => ({
      direction,
      depthPct,
      reached65: prev.reached65 || depthPct >= 65,
      fastScrollTriggered: isFast ? true : prev.fastScrollTriggered,
      activeSection,
      scrollTop: top,
    }));
  }, [state.direction, templateKey]);

  const animateTo = useCallback((targetTop: number, duration = 360, forceFast = false) => {
    const el = boxRef.current;
    if (!el) return;
    if (rafSmoothRef.current) cancelAnimationFrame(rafSmoothRef.current);

    const start = el.scrollTop;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const clamped = Math.max(0, Math.min(max, targetTop));
    const t0 = performance.now();

    if (forceFast) {
      setState((prev) => ({ ...prev, fastScrollTriggered: true }));
    }

    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      el.scrollTop = start + (clamped - start) * ease;
      if (p < 1) {
        rafSmoothRef.current = requestAnimationFrame(step);
      }
    };
    rafSmoothRef.current = requestAnimationFrame(step);
  }, []);

  const simulateDown = useCallback(() => {
    const el = boxRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const target = el.scrollTop < max * 0.45 ? max * 0.72 : max;
    animateTo(target, 340);
  }, [animateTo]);

  const simulateUp = useCallback(() => {
    const el = boxRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    if (el.scrollTop < 40) {
      el.scrollTop = max * 0.78;
      lastTopRef.current = max * 0.78;
    }
    animateTo(Math.max(18, el.scrollTop - max * 0.36), 340);
  }, [animateTo]);

  const simulateFast = useCallback(() => {
    const el = boxRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const target = el.scrollTop > max * 0.5 ? 20 : max * 0.85;
    animateTo(target, 160, true);
  }, [animateTo]);

  const simulateMilestone65 = useCallback(() => {
    const el = boxRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    el.scrollTop = max * 0.86;
    lastTopRef.current = max * 0.86;
    setState((prev) => ({ ...prev, depthPct: 86, reached65: true, direction: 'down' }));
    window.setTimeout(() => {
      animateTo(max * 0.58, 320);
    }, 90);
  }, [animateTo]);

  const resetTop = useCallback(() => {
    const el = boxRef.current;
    if (!el) return;
    el.scrollTop = 0;
    lastTopRef.current = 0;
    setState({
      direction: 'down',
      depthPct: 0,
      reached65: false,
      fastScrollTriggered: false,
      activeSection: 'pricing',
      scrollTop: 0,
    });
  }, []);

  return {
    boxRef,
    state,
    handleScroll,
    simulateDown,
    simulateUp,
    simulateFast,
    simulateMilestone65,
    resetTop,
  };
};

export const ScrollCtaPreview: React.FC<ScrollCtaPreviewProps> = ({
  templateKey,
  config,
  theme,
  onToast,
  isLive = false,
  liveScrollState,
}) => {
  const isLight = theme === 'light';
  const intensity = config.intensity ?? 'medium';
  const radius = config.radius ?? '999px';
  const speed = config.speed ?? '3.4s';

  const cycleMs = useMemo(() => {
    const parsed = parseFloat(config.speed ?? '');
    if (!Number.isNaN(parsed) && parsed >= 1.5 && parsed <= 6) {
      return Math.round(parsed * 1000);
    }
    return 2900;
  }, [config.speed]);

  const sandbox = useSandboxScroll(templateKey);
  const effectiveState = isLive && liveScrollState ? liveScrollState : sandbox.state;

  // Live ticking countdown for #6 Tri-State (starts at 09:40 -> 580s)
  const [bonusSec, setBonusSec] = useState(580);
  useEffect(() => {
    if (templateKey !== 'scta-tri-state') return;
    const id = window.setInterval(() => {
      setBonusSec((s) => (s > 0 ? s - 1 : 580));
    }, 1000);
    return () => window.clearInterval(id);
  }, [templateKey]);

  // #7 Quick Pre-Select choice (Orçamento / Dúvidas)
  const [preselect, setPreselect] = useState<'orcamento' | 'duvidas'>('orcamento');

  // #8 Thumb-Zone 3-second cyclic horizontal expansion when visible
  const [thumbExpandedCycle, setThumbExpandedCycle] = useState(true);
  const [thumbHoverPaused, setThumbHoverPaused] = useState(false);
  useEffect(() => {
    if (templateKey !== 'scta-thumb-pill' || thumbHoverPaused) return;
    const id = window.setInterval(() => {
      setThumbExpandedCycle((prev) => !prev);
    }, 3000);
    return () => window.clearInterval(id);
  }, [templateKey, thumbHoverPaused]);

  const fmtBonus = `${String(Math.floor(bonusSec / 60)).padStart(2, '0')}:${String(
    bonusSec % 60
  ).padStart(2, '0')}`;

  const peakColor = isLight
    ? { subtle: 'rgba(0,0,0,0.28)', medium: 'rgba(0,0,0,0.58)', strong: 'rgba(0,0,0,0.88)' }[intensity]
    : { subtle: 'rgba(255,255,255,0.42)', medium: 'rgba(255,255,255,0.88)', strong: 'rgba(255,255,255,1)' }[intensity];

  const secColor = isLight
    ? { subtle: 'rgba(0,0,0,0.08)', medium: 'rgba(0,0,0,0.16)', strong: 'rgba(0,0,0,0.28)' }[intensity]
    : { subtle: 'rgba(255,255,255,0.10)', medium: 'rgba(255,255,255,0.22)', strong: 'rgba(255,255,255,0.40)' }[intensity];

  const styleVars = {
    '--scta-r': radius,
    '--scta-spd': speed,
    '--scta-peak': peakColor,
    '--scta-sec': secColor,
  } as React.CSSProperties;

  // Visibility logic per component mechanic
  const isVisible = useMemo(() => {
    const { direction, reached65, fastScrollTriggered } = effectiveState;

    if (direction === 'idle') {
      return true;
    }

    switch (templateKey) {
      case 'scta-fast-rescue':
        return fastScrollTriggered || direction === 'up';
      case 'scta-milestone-65':
        return reached65 && direction === 'up';
      case 'scta-thumb-pill':
        return direction !== 'down';
      default:
        return direction === 'up';
    }
  }, [effectiveState, templateKey]);

  const isThumbExpanded =
    templateKey === 'scta-thumb-pill' &&
    effectiveState.direction !== 'down' &&
    thumbExpandedCycle;

  const triggerWhatsApp = (label: string) => {
    onToast(`${label} · Abrindo atendimento no WhatsApp.`);
  };

  // Render the actual floating/sticky CTA surface
  const renderWidget = () => {
    switch (templateKey) {
      case 'scta-bottom-anchor':
        return (
          <div
            className={`scta-bar scta-specular-box ${isVisible ? 'is-visible' : 'is-hidden-bottom'}`}
            style={styleVars}
          >
            <div className="scta-anchor-price">
              <span className="scta-strike tabular-nums">De R$ 99,90</span>
              <strong className="scta-offer">por Surpresa</strong>
            </div>
            <MorphingCtaButton
              cycleMs={cycleMs}
              steps={[
                { kind: 'proof', text: '• Leonardo entrou no grupo' },
                { kind: 'cta', text: 'Entrar no Grupo VIP' },
                { kind: 'proof', text: '• Paulo entrou no grupo' },
                { kind: 'cta', text: 'Entrar no Grupo VIP' },
              ]}
              onAction={() => triggerWhatsApp('Grupo VIP · Condição Surpresa')}
            />
          </div>
        );

      case 'scta-floating-island':
        return (
          <div
            className={`scta-island scta-specular-box ${isVisible ? 'is-visible' : 'is-hidden-bottom'}`}
            style={styleVars}
          >
            <span className="scta-island-tag">Lote 02</span>
            <MorphingCtaButton
              cycleMs={cycleMs}
              steps={[
                { kind: 'proof', text: '14 pessoas vendo agora' },
                { kind: 'cta', text: 'Garantir minha vaga' },
                { kind: 'proof', text: 'Restam 3 acessos hoje' },
                { kind: 'cta', text: 'Garantir minha vaga' },
              ]}
              onAction={() => triggerWhatsApp('Floating Island')}
            />
          </div>
        );

      case 'scta-timer-morph':
        return (
          <div
            className={`scta-bar scta-specular-box ${isVisible ? 'is-visible' : 'is-hidden-bottom'}`}
            style={styleVars}
          >
            <div className="scta-bar-meta">
              <span className="scta-meta-kicker">Condição Especial</span>
              <strong>Acesso imediato · Suporte 1:1</strong>
            </div>
            <MorphingCtaButton
              cycleMs={cycleMs}
              showTimerBar
              steps={[
                { kind: 'proof', text: 'Camila garantiu há 1 min' },
                { kind: 'cta', text: 'Falar no WhatsApp' },
                { kind: 'proof', text: '28 vagas preenchidas' },
                { kind: 'cta', text: 'Falar no WhatsApp' },
              ]}
              onAction={() => triggerWhatsApp('Timer Sync CTA')}
            />
          </div>
        );

      case 'scta-corner-toast':
        return (
          <div
            className={`scta-corner-toast scta-specular-box ${
              isVisible ? 'is-visible' : 'is-hidden-corner'
            }`}
            style={styleVars}
          >
            <div className="scta-toast-top">
              <div className="scta-avatar-stack" aria-hidden="true">
                <span>LM</span>
                <span>AC</span>
                <span>RF</span>
              </div>
              <div className="scta-toast-copy">
                <strong>Dúvida antes de decidir?</strong>
                <span>Especialistas online agora</span>
              </div>
            </div>
            <MorphingCtaButton
              className="w-full"
              cycleMs={cycleMs}
              steps={[
                { kind: 'proof', text: '2 consultores disponíveis' },
                { kind: 'cta', text: 'Atendimento rápido' },
                { kind: 'proof', text: 'Resposta média em 45s' },
                { kind: 'cta', text: 'Atendimento rápido' },
              ]}
              onAction={() => triggerWhatsApp('Smart Toast')}
            />
          </div>
        );

      case 'scta-tri-state':
        return (
          <div
            className={`scta-island scta-specular-box ${isVisible ? 'is-visible' : 'is-hidden-bottom'}`}
            style={styleVars}
          >
            <span className="scta-island-tag">3 Fases</span>
            <MorphingCtaButton
              lockOnActionHover
              cycleMs={cycleMs}
              steps={[
                { kind: 'proof', text: 'Mariana acabou de garantir' },
                { kind: 'urgency', text: `Bônus expira em ${fmtBonus}` },
                { kind: 'cta', text: 'Quero meu acesso' },
              ]}
              onAction={() => triggerWhatsApp('Tri-State · Quero meu acesso')}
            />
          </div>
        );

      case 'scta-quick-preselect': {
        const isBudget = preselect === 'orcamento';
        return (
          <div
            className={`scta-bar scta-specular-box ${isVisible ? 'is-visible' : 'is-hidden-bottom'}`}
            style={styleVars}
          >
            <div className="scta-preselect-pills" role="group" aria-label="Pré-seleção de assunto">
              <button
                type="button"
                onClick={() => setPreselect('orcamento')}
                className={`scta-micro-pill ${isBudget ? 'is-active' : ''}`}
              >
                Orçamento
              </button>
              <button
                type="button"
                onClick={() => setPreselect('duvidas')}
                className={`scta-micro-pill ${!isBudget ? 'is-active' : ''}`}
              >
                Dúvidas
              </button>
            </div>

            <MorphingCtaButton
              cycleMs={cycleMs}
              steps={
                isBudget
                  ? [
                      { kind: 'proof', text: '• 6 orçamentos enviados hoje' },
                      { kind: 'cta', text: 'Solicitar Orçamento' },
                      { kind: 'proof', text: '• Lucas pediu cotação há 4m' },
                      { kind: 'cta', text: 'Solicitar Orçamento' },
                    ]
                  : [
                      { kind: 'proof', text: '• Resposta média em 40s' },
                      { kind: 'cta', text: 'Tirar minhas dúvidas' },
                      { kind: 'proof', text: '• Especialista disponível' },
                      { kind: 'cta', text: 'Tirar minhas dúvidas' },
                    ]
              }
              onAction={() =>
                triggerWhatsApp(
                  isBudget
                    ? 'WhatsApp (?text=Olá! Quero solicitar um orçamento.)'
                    : 'WhatsApp (?text=Olá! Tenho uma dúvida antes de fechar.)'
                )
              }
            />
          </div>
        );
      }

      case 'scta-contextual-section': {
        const sec = effectiveState.activeSection;
        const secMeta =
          sec === 'pricing'
            ? {
                badge: 'Seção · Preços',
                proof1: 'Condição em 12x ativa',
                proof2: '82% escolhem o Plano Pro',
                cta: 'Ver melhor plano',
              }
            : sec === 'testimonials'
            ? {
                badge: 'Seção · Depoimentos',
                proof1: 'Nota 4.9/5 · 340 avaliações',
                proof2: 'Resultados na 1ª semana',
                cta: 'Quero estes resultados',
              }
            : {
                badge: 'Seção · FAQ',
                proof1: 'Resposta em menos de 1 min',
                proof2: 'Sem compromisso inicial',
                cta: 'Tirar dúvida no WhatsApp',
              };

        return (
          <div
            className={`scta-bar scta-specular-box ${isVisible ? 'is-visible' : 'is-hidden-bottom'}`}
            style={styleVars}
          >
            <div className="scta-bar-meta">
              <span className="scta-meta-kicker">{secMeta.badge}</span>
              <strong>{sec === 'faq' ? 'Suporte humano direto' : 'Oferta adaptada ao contexto'}</strong>
            </div>
            <MorphingCtaButton
              cycleMs={cycleMs}
              steps={[
                { kind: 'proof', text: secMeta.proof1 },
                { kind: 'cta', text: secMeta.cta },
                { kind: 'proof', text: secMeta.proof2 },
                { kind: 'cta', text: secMeta.cta },
              ]}
              onAction={() => triggerWhatsApp(`Contextual (${secMeta.badge})`)}
            />
          </div>
        );
      }

      case 'scta-fast-rescue':
        return (
          <div
            className={`scta-fast-card scta-specular-box ${
              isVisible ? 'is-visible' : 'is-hidden-bottom'
            }`}
            style={styleVars}
          >
            <div className="scta-fast-copy">
              <span className="scta-meta-kicker">Rolagem rápida detectada</span>
              <strong>Sem tempo para ler tudo? Resumimos em 1 min.</strong>
            </div>
            <MorphingCtaButton
              cycleMs={cycleMs}
              steps={[
                { kind: 'proof', text: 'Atendimento em 40s' },
                { kind: 'cta', text: 'WhatsApp Expresso' },
                { kind: 'proof', text: 'Resumo + Link direto' },
                { kind: 'cta', text: 'WhatsApp Expresso' },
              ]}
              onAction={() => triggerWhatsApp('WhatsApp Expresso')}
            />
          </div>
        );

      case 'scta-milestone-65':
        return (
          <div
            className={`scta-bar scta-specular-box ${isVisible ? 'is-visible' : 'is-hidden-bottom'}`}
            style={styleVars}
          >
            <div className="scta-bar-meta">
              <span className="scta-meta-kicker">65%+ Desbloqueado</span>
              <strong>Oferta secreta · -25% OFF ativo</strong>
            </div>
            <MorphingCtaButton
              cycleMs={cycleMs}
              steps={[
                { kind: 'proof', text: 'Cupom VIP25 liberado' },
                { kind: 'cta', text: 'Resgatar Desconto' },
                { kind: 'proof', text: 'Válido nesta sessão' },
                { kind: 'cta', text: 'Resgatar Desconto' },
              ]}
              onAction={() => triggerWhatsApp('Cupom VIP25 (-25%)')}
            />
          </div>
        );

      case 'scta-thumb-pill':
        return (
          <div
            className={`scta-thumb-wrap ${isVisible ? 'is-visible' : 'is-hidden-bottom'}`}
            style={styleVars}
            onMouseEnter={() => setThumbHoverPaused(true)}
            onMouseLeave={() => setThumbHoverPaused(false)}
            onTouchStart={() => setThumbHoverPaused(true)}
          >
            {isThumbExpanded ? (
              <button
                type="button"
                onClick={() => triggerWhatsApp('Thumb-Zone WhatsApp')}
                className="scta-morph-btn is-cta has-specular scta-thumb-full"
              >
                <span className="scta-morph-inner">
                  <WhatsAppGlyph size={16} />
                  <span className="scta-morph-text">Falar no WhatsApp</span>
                  <ArrowRightGlyph size={14} />
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setThumbExpandedCycle(true)}
                className="scta-thumb-compact scta-specular-box"
                aria-label="28 ativos agora - toque para expandir WhatsApp"
              >
                <span className="scta-live-dot" aria-hidden="true" />
                <span className="tabular-nums">28 ativos</span>
              </button>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  if (isLive) {
    return renderWidget();
  }

  const isCornerRight = templateKey === 'scta-corner-toast' || templateKey === 'scta-thumb-pill';

  const statusText =
    templateKey === 'scta-milestone-65'
      ? effectiveState.reached65
        ? effectiveState.direction === 'up'
          ? '65%+ · ↑ Liberado'
          : '65%+ · Suba para revelar'
        : `${effectiveState.depthPct}% · Role até 65%`
      : templateKey === 'scta-fast-rescue'
      ? effectiveState.fastScrollTriggered
        ? '⚡ Rolagem rápida ativa'
        : effectiveState.direction === 'up'
        ? '↑ Subindo'
        : effectiveState.direction === 'down'
        ? '↓ Descendo · Oculto'
        : 'Role rápido ou suba'
      : effectiveState.direction === 'down'
      ? '↓ Descendo · Oculto'
      : effectiveState.direction === 'up'
      ? '↑ Subindo · Visível'
      : 'Pronto · Role ↓ e ↑';

  return (
    <div className="scta-sandbox" style={styleVars}>
      {/* Top interactive simulator bar */}
      <div className="scta-sandbox-bar">
        <span className="scta-status-pill tabular-nums">{statusText}</span>

        <div className="scta-sim-actions">
          <button
            type="button"
            onClick={sandbox.simulateDown}
            className="scta-sim-btn"
            title="Simular rolagem para baixo (oculta)"
          >
            ↓ Descer
          </button>
          <button
            type="button"
            onClick={sandbox.simulateUp}
            className="scta-sim-btn"
            title="Simular rolagem para cima (revela)"
          >
            ↑ Subir
          </button>
          {templateKey === 'scta-fast-rescue' && (
            <button
              type="button"
              onClick={sandbox.simulateFast}
              className="scta-sim-btn"
              title="Simular rolagem acelerada"
            >
              ⚡ Rápida
            </button>
          )}
          {templateKey === 'scta-milestone-65' && (
            <>
              <button
                type="button"
                onClick={sandbox.simulateMilestone65}
                className="scta-sim-btn"
                title="Avançar para 65%+ e subir"
              >
                65%+ ↑
              </button>
              <button
                type="button"
                onClick={sandbox.resetTop}
                className="scta-sim-btn"
                title="Resetar profundidade para 0%"
              >
                0%
              </button>
            </>
          )}
        </div>
      </div>

      {/* Scrollable Inner Page Stage */}
      <div className="scta-viewport-wrap">
        <div
          ref={sandbox.boxRef}
          onScroll={sandbox.handleScroll}
          className="scta-scroll-box"
        >
          <div className="scta-mock-page">
            <div className="scta-mock-sec">
              <span className="scta-mock-tag">01 · PROPOSTA</span>
              <strong>Role para baixo para ler o conteúdo</strong>
              <p>O gatilho recolhe automaticamente ao descer para não disputar atenção.</p>
            </div>
            <div
              className={`scta-mock-sec ${
                templateKey === 'scta-contextual-section' &&
                effectiveState.activeSection === 'pricing'
                  ? 'is-current'
                  : ''
              }`}
            >
              <span className="scta-mock-tag">02 · PREÇOS</span>
              <strong>Planos e ancoragem de oferta</strong>
              <p>Estrutura transparente em 12x com acesso imediato após confirmação.</p>
            </div>
            <div
              className={`scta-mock-sec ${
                templateKey === 'scta-contextual-section' &&
                effectiveState.activeSection === 'testimonials'
                  ? 'is-current'
                  : ''
              }`}
            >
              <span className="scta-mock-tag">03 · DEPOIMENTOS</span>
              <strong>Prova social verificada</strong>
              <p>Resultados documentados de clientes ativos nos últimos 30 dias.</p>
            </div>
            <div
              className={`scta-mock-sec ${
                templateKey === 'scta-contextual-section' &&
                effectiveState.activeSection === 'faq'
                  ? 'is-current'
                  : ''
              }`}
            >
              <span className="scta-mock-tag">04 · FAQ · FIM ({effectiveState.depthPct}%)</span>
              <strong>Role para cima agora</strong>
              <p>Ao iniciar o movimento ascendente, o CTA ressurge pronto para o clique.</p>
            </div>
          </div>
        </div>

        {/* Positioned Trigger Overlay Inside Mini Viewport */}
        <div
          className={`scta-overlay-slot ${
            isCornerRight ? 'is-bottom-right' : 'is-bottom-center'
          }`}
        >
          {renderWidget()}
        </div>
      </div>
    </div>
  );
};
