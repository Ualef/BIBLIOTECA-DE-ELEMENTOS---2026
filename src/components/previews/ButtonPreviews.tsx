import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ComponentConfig } from '../../types/catalog';

interface ButtonPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  onToast: (msg: string) => void;
}

const HoldConfirmButton: React.FC<{
  radius?: string;
  speed?: string;
  onToast: (msg: string) => void;
}> = ({ radius, speed, onToast }) => {
  const durationMs = Math.max(400, (parseFloat(speed ?? '1s') || 1) * 1000);
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [confirmed, setConfirmed] = useState(false);

  const rafRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);
  const holdingRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const startHold = useCallback(() => {
    if (confirmed || holdingRef.current) return;
    clearTimers();
    holdingRef.current = true;
    setHolding(true);
    const startTime = performance.now();

    const step = (now: number) => {
      if (!holdingRef.current) return;
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      setProgress(pct);

      if (pct >= 100) {
        holdingRef.current = false;
        setHolding(false);
        setConfirmed(true);
        onToast('Ação crítica confirmada!');
        resetTimerRef.current = window.setTimeout(() => {
          setConfirmed(false);
          setProgress(0);
        }, 1800);
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [clearTimers, confirmed, durationMs, onToast]);

  const cancelHold = useCallback(() => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHolding(false);
    setProgress(0);
  }, []);

  return (
    <button
      type="button"
      className={`btn-hold-confirm ${holding ? 'is-holding' : ''} ${confirmed ? 'is-confirmed' : ''}`}
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          cancelHold();
        }
      }}
      style={
        {
          '--r': radius ?? '999px',
          '--hold-pct': `${progress}%`,
          '--hold-deg': `${(progress * 3.6).toFixed(1)}deg`,
        } as React.CSSProperties
      }
      aria-label="Segure para confirmar"
    >
      <span className="hold-fill" aria-hidden="true" />
      <span className="hold-content">
        {confirmed ? (
          <>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
            <span>Confirmado</span>
          </>
        ) : (
          <>
            <span className="hold-ring-dot" aria-hidden="true" />
            <span>{holding ? `Confirmando · ${Math.round(progress)}%` : 'Segure para confirmar'}</span>
          </>
        )}
      </span>
    </button>
  );
};

const MorphPillButton: React.FC<{
  radius?: string;
  onToast: (msg: string) => void;
}> = ({ radius, onToast }) => {
  const [phase, setPhase] = useState<'idle' | 'loading' | 'done'>('idle');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleClick = () => {
    if (phase === 'loading') return;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    if (phase === 'done') {
      setPhase('idle');
      return;
    }

    setPhase('loading');
    const t1 = window.setTimeout(() => {
      setPhase('done');
      onToast('Pedido confirmado!');
      const t2 = window.setTimeout(() => {
        setPhase('idle');
      }, 2100);
      timersRef.current.push(t2);
    }, 1050);
    timersRef.current.push(t1);
  };

  return (
    <button
      type="button"
      className={`btn-morph-pill is-${phase}`}
      onClick={handleClick}
      style={{ '--r': radius ?? '999px' } as React.CSSProperties}
      aria-live="polite"
    >
      <span className="morph-loader-ring" aria-hidden="true" />
      {phase === 'idle' && <span className="morph-label">Confirmar envio</span>}
      {phase === 'done' && (
        <span className="morph-label morph-done-label">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <span>Confirmado</span>
        </span>
      )}
    </button>
  );
};

const LiveKeycapButton: React.FC<{
  radius?: string;
  onToast: (msg: string) => void;
}> = ({ radius, onToast }) => {
  const [pressed, setPressed] = useState(false);
  const timerRef = useRef<number | null>(null);

  const triggerPress = useCallback(
    (source: 'click' | 'keyboard') => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      setPressed(true);
      onToast(source === 'keyboard' ? 'Atalho ↵ Enter acionado!' : 'Ação executada!');
      timerRef.current = window.setTimeout(() => setPressed(false), 180);
    },
    [onToast]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        target.closest('input, textarea, select, button, a, [contenteditable="true"], [role="dialog"]')
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"]')) return;
      triggerPress('keyboard');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [triggerPress]);

  return (
    <button
      type="button"
      className={`btn-live-keycap ${pressed ? 'is-pressed' : ''}`}
      onClick={() => triggerPress('click')}
      style={{ '--r': radius ?? '12px' } as React.CSSProperties}
    >
      <span>Continuar</span>
      <kbd className="live-kbd" aria-hidden="true">
        ↵
      </kbd>
    </button>
  );
};

const ContextualSplitPillButton: React.FC<{
  radius?: string;
  onToast: (msg: string) => void;
}> = ({ radius, onToast }) => {
  const badges = ['3 vagas', 'v2.0', 'Grátis'];
  const messages = [
    'Lote atual: 3 vagas disponíveis',
    'Versão 2.0 liberada no acesso',
    'Teste gratuito sem cartão',
  ];
  const [idx, setIdx] = useState(0);

  return (
    <div className="btn-contextual-split" style={{ '--r': radius ?? '999px' } as React.CSSProperties}>
      <button
        type="button"
        className="csplit-main"
        onClick={() => onToast('Iniciando fluxo principal...')}
      >
        Começar agora
      </button>
      <span className="csplit-divider" aria-hidden="true" />
      <button
        type="button"
        className="csplit-badge"
        onClick={() => {
          const next = (idx + 1) % badges.length;
          setIdx(next);
          onToast(messages[next]);
        }}
        title="Alternar status contextual"
      >
        <span className="csplit-dot" aria-hidden="true" />
        <span>{badges[idx]}</span>
      </button>
    </div>
  );
};

export const ButtonPreview: React.FC<ButtonPreviewProps> = ({ templateKey, config, onToast }) => {
  const intensity = config.intensity ?? 'medium';
  const radius = config.radius;
  const speed = config.speed;

  // RAF throttled pointer tracking for Spotlight, Magnetic, Dot Matrix, Iris, Prismatic
  const rafRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const [splitOpen, setSplitOpen] = useState(false);
  const [magStyle, setMagStyle] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dotLit, setDotLit] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [irisActive, setIrisActive] = useState(false);
  const [hwActive, setHwActive] = useState(false);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  const updatePointerVars = useCallback(
    (el: HTMLButtonElement, clientX: number, clientY: number, xVar = '--mx', yVar = '--my') => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty(xVar, `${clientX - rect.left}px`);
        el.style.setProperty(yVar, `${clientY - rect.top}px`);
      });
    },
    []
  );

  const handleSpotlightMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      updatePointerVars(e.currentTarget, e.clientX, e.clientY);
    },
    [updatePointerVars]
  );

  const handleMagneticMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      const el = e.currentTarget;
      const clientX = e.clientX;
      const clientY = e.clientY;
      const factor = intensity === 'strong' ? 0.38 : intensity === 'subtle' ? 0.16 : 0.26;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const dx = (clientX - rect.left - rect.width / 2) * factor;
        const dy = (clientY - rect.top - rect.height / 2) * factor;
        setMagStyle({ x: dx, y: dy });
      });
    },
    [intensity]
  );

  const resetMagnetic = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setMagStyle({ x: 0, y: 0 });
  }, []);

  const handleIrisCoord = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--ix', `${e.clientX - rect.left}px`);
    el.style.setProperty('--iy', `${e.clientY - rect.top}px`);
  }, []);

  const handlePrismMove = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const angle = Math.atan2(y - rect.height / 2, x - rect.width / 2) * (180 / Math.PI) + 90;
      el.style.setProperty('--px', `${x}px`);
      el.style.setProperty('--py', `${y}px`);
      el.style.setProperty('--prism-ang', `${angle.toFixed(1)}deg`);
    });
  }, []);

  const handleSpotlightEdgeMove = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, []);

  const [kineticRollTouch, setKineticRollTouch] = useState(false);

  switch (templateKey) {
    case 'reflexo-btn':
      return (
        <button
          className="btn-reflexo"
          type="button"
          onClick={() => onToast('Ação do Botão com Reflexo executada!')}
        >
          <span>Explorar plataforma</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </button>
      );

    case 'spotlight': {
      const spotSize = { subtle: '85px', medium: '110px', strong: '145px' }[intensity];
      const spotAlpha = { subtle: '0.09', medium: '0.16', strong: '0.28' }[intensity];
      const spotAlphaLight = { subtle: '0.04', medium: '0.08', strong: '0.14' }[intensity];
      return (
        <button
          className="btn-spotlight"
          type="button"
          onPointerMove={handleSpotlightMove}
          onClick={() => onToast('Spotlight acionado!')}
          style={
            {
              '--r': radius ?? '12px',
              '--spot-size': spotSize,
              '--spot-alpha': spotAlpha,
              '--spot-alpha-light': spotAlphaLight,
            } as React.CSSProperties
          }
        >
          Luz Seguidora
        </button>
      );
    }

    case 'bevel':
      return (
        <button
          className="btn-bevel"
          type="button"
          onClick={() => onToast('Ação confirmada!')}
          style={
            {
              '--r': radius ?? '11px',
              '--bevel-top': { subtle: '0.08', medium: '0.16', strong: '0.30' }[intensity],
              '--bevel-depth': { subtle: '2px', medium: '3px', strong: '4px' }[intensity],
            } as React.CSSProperties
          }
        >
          Confirmar ação
        </button>
      );

    case 'liquid':
      return (
        <button
          className="btn-liquid"
          type="button"
          onClick={() => onToast('Explorando coleção...')}
          style={
            {
              '--r': radius ?? '999px',
              '--liq-spd': speed ?? '0.45s',
            } as React.CSSProperties
          }
        >
          <span>Explorar coleção</span>
        </button>
      );

    case 'kinetic':
      return (
        <button
          className="btn-kinetic"
          type="button"
          onClick={() => onToast('Projeto iniciado!')}
          style={
            {
              '--r': radius ?? '999px',
              '--kin-spd': speed ?? '0.35s',
            } as React.CSSProperties
          }
        >
          <span className="kinetic-track">
            <span>Iniciar projeto</span>
            <span>Iniciar projeto</span>
          </span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 17 17 7" />
            <path d="M7 7h10v10" />
          </svg>
        </button>
      );

    case 'glass':
      return (
        <button
          className="btn-glass"
          type="button"
          onClick={() => onToast('Botão Vidro Acetinado')}
          style={
            {
              '--r': radius ?? '14px',
              '--glass-blur': { subtle: '6px', medium: '10px', strong: '16px' }[intensity],
              '--glass-rim': { subtle: '0.12', medium: '0.24', strong: '0.42' }[intensity],
            } as React.CSSProperties
          }
        >
          Vidro Acetinado
        </button>
      );

    case 'magnetic':
      return (
        <button
          className="btn-magnetic"
          type="button"
          onPointerMove={handleMagneticMove}
          onPointerLeave={resetMagnetic}
          onClick={() => onToast('Botão magnético clicado!')}
          style={
            {
              '--r': radius ?? '999px',
              transform: `translate3d(${magStyle.x}px, ${magStyle.y}px, 0)`,
            } as React.CSSProperties
          }
        >
          <span style={{ transform: `translate3d(${magStyle.x * 0.4}px, ${magStyle.y * 0.4}px, 0)` }}>
            Atração Magnética
          </span>
        </button>
      );

    case 'sheen':
      return (
        <button
          className="btn-sheen"
          type="button"
          onClick={() => onToast('Reflexo Deslizante')}
          style={
            {
              '--r': radius ?? '999px',
              '--sheen-alpha': { subtle: '0.18', medium: '0.34', strong: '0.56' }[intensity],
              '--sheen-spd': speed ?? '3.8s',
            } as React.CSSProperties
          }
        >
          Reflexo Deslizante
        </button>
      );

    case 'apple-liquid':
      return (
        <button
          className="btn-apple-liquid"
          type="button"
          onClick={() => onToast('Liquid Glass ativado!')}
          style={
            {
              '--r': radius ?? '999px',
              '--lg-rim': { subtle: '0.45', medium: '0.72', strong: '0.95' }[intensity],
              '--lg-body': { subtle: '0.10', medium: '0.16', strong: '0.24' }[intensity],
              '--lg-spring': speed ?? '0.45s',
            } as React.CSSProperties
          }
        >
          <span>Liquid Glass</span>
        </button>
      );

    case 'engraved-btn':
      return (
        <button
          className="btn-engraved"
          type="button"
          onClick={() => onToast('Borda Dupla Gravada')}
          style={{ '--r': radius ?? '12px' } as React.CSSProperties}
        >
          Borda Gravada
        </button>
      );

    case 'pulse-btn':
      return (
        <button
          className="btn-pulse-live"
          type="button"
          onClick={() => onToast('Agendamento ao vivo aberto!')}
          style={{ '--r': radius ?? '999px' } as React.CSSProperties}
        >
          <span className="pulse-beacon" />
          <span>Agendar demonstração</span>
        </button>
      );

    case 'split-action-btn':
      return (
        <div
          className={`split-btn-group ${splitOpen ? 'open' : ''}`}
          style={{ '--r': radius ?? '12px' } as React.CSSProperties}
        >
          <button
            type="button"
            className="split-main-act"
            onClick={() => onToast('Publicação iniciada!')}
          >
            Publicar agora
          </button>
          <button
            type="button"
            className="split-drop-act"
            aria-label="Mais opções"
            aria-expanded={splitOpen}
            onClick={() => setSplitOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          {splitOpen && (
            <div className="split-popover" role="menu">
              <button
                type="button"
                onClick={() => {
                  setSplitOpen(false);
                  onToast('Salvo como rascunho');
                }}
              >
                Salvar rascunho
              </button>
              <button
                type="button"
                onClick={() => {
                  setSplitOpen(false);
                  onToast('Agendamento aberto');
                }}
              >
                Agendar envio
              </button>
            </div>
          )}
        </div>
      );

    // ========================================================================
    // 12 NOVOS BOTÕES MINIMALISTAS & INTERATIVOS
    // ========================================================================
    case 'hold-confirm':
      return <HoldConfirmButton radius={radius} speed={speed} onToast={onToast} />;

    case 'morph-pill':
      return <MorphPillButton radius={radius} onToast={onToast} />;

    case 'dot-matrix': {
      const dotRadius = { subtle: '46px', medium: '68px', strong: '96px' }[intensity];
      return (
        <button
          type="button"
          className={`btn-dot-matrix ${dotLit ? 'is-lit' : ''}`}
          onPointerMove={(e) => {
            updatePointerVars(e.currentTarget, e.clientX, e.clientY);
            if (!dotLit) setDotLit(true);
          }}
          onPointerDown={(e) => {
            updatePointerVars(e.currentTarget, e.clientX, e.clientY);
            setDotLit(true);
          }}
          onPointerLeave={() => setDotLit(false)}
          onClick={() => {
            onToast('Matriz LED revelada!');
            if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
            pulseTimerRef.current = window.setTimeout(() => setDotLit(false), 900);
          }}
          style={
            {
              '--r': radius ?? '12px',
              '--dot-r': dotRadius,
            } as React.CSSProperties
          }
        >
          <span>Painel Micro-LED</span>
        </button>
      );
    }

    case 'expanding-pill':
      return (
        <button
          type="button"
          className={`btn-expanding-pill ${drawerOpen ? 'is-expanded' : ''}`}
          onClick={(e) => {
            if ((e.nativeEvent as PointerEvent).pointerType === 'touch') {
              setDrawerOpen(true);
              if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
              pulseTimerRef.current = window.setTimeout(() => setDrawerOpen(false), 950);
            }
            onToast('Abrindo recursos...');
          }}
          style={{ '--r': radius ?? '999px' } as React.CSSProperties}
        >
          <span className="ep-label">Explorar recursos</span>
          <span className="ep-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </span>
        </button>
      );

    case 'dual-beam':
      return (
        <button
          type="button"
          className="btn-dual-beam"
          onClick={() => onToast('Reflexo Duplo Cruzado acionado!')}
          style={
            {
              '--r': radius ?? '999px',
              '--db-spd': speed ?? '3.4s',
              '--db-peak': { subtle: '0.45', medium: '0.82', strong: '1' }[intensity],
            } as React.CSSProperties
          }
        >
          <span>Sincronizar fluxo</span>
        </button>
      );

    case 'iris-fill':
      return (
        <button
          type="button"
          className={`btn-iris-fill ${irisActive ? 'is-filled' : ''}`}
          onPointerEnter={handleIrisCoord}
          onPointerDown={(e) => {
            handleIrisCoord(e);
            if (e.pointerType === 'touch') {
              setIrisActive(true);
              if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
              pulseTimerRef.current = window.setTimeout(() => setIrisActive(false), 900);
            }
          }}
          onClick={() => onToast('Íris de contraste expandida!')}
          style={{ '--r': radius ?? '999px' } as React.CSSProperties}
        >
          <span className="iris-circle" aria-hidden="true" />
          <span className="iris-label">Ativar contraste</span>
        </button>
      );

    case 'hardware-switch':
      return (
        <button
          type="button"
          className={`btn-hardware-switch ${hwActive ? 'is-on' : ''}`}
          aria-pressed={hwActive}
          onClick={() => {
            const next = !hwActive;
            setHwActive(next);
            onToast(next ? 'Modo Estúdio ligado' : 'Modo Estúdio em standby');
          }}
          style={{ '--r': radius ?? '10px' } as React.CSSProperties}
        >
          <span className="hw-track" aria-hidden="true">
            <span className="hw-knob">
              <span className="hw-grip" />
            </span>
          </span>
          <span className="hw-label">{hwActive ? 'ESTÚDIO ON' : 'STANDBY'}</span>
          <span className="hw-led" aria-hidden="true" />
        </button>
      );

    case 'live-keycap':
      return <LiveKeycapButton radius={radius} onToast={onToast} />;

    case 'prismatic-glass':
      return (
        <button
          type="button"
          className="btn-prismatic-glass"
          onPointerMove={handlePrismMove}
          onPointerDown={handlePrismMove}
          onClick={() => onToast('Refração prismática ativa!')}
          style={
            {
              '--r': radius ?? '999px',
              '--prism-alpha': { subtle: '0.28', medium: '0.52', strong: '0.82' }[intensity],
            } as React.CSSProperties
          }
        >
          <span className="prism-edge" aria-hidden="true" />
          <span className="prism-label">Refração Prismática</span>
        </button>
      );

    case 'levitation-shadow':
      return (
        <div
          className="levitation-wrap"
          style={
            {
              '--r': radius ?? '999px',
              '--lev-lift': { subtle: '-4px', medium: '-7px', strong: '-10px' }[intensity],
              '--lev-drop': { subtle: '6px', medium: '10px', strong: '14px' }[intensity],
            } as React.CSSProperties
          }
        >
          <span className="levitation-shadow-layer" aria-hidden="true" />
          <button
            type="button"
            className="btn-levitation"
            onClick={() => onToast('Ação elevada executada!')}
          >
            Elevar experiência
          </button>
        </div>
      );

    case 'micro-sparkle':
      return (
        <button
          type="button"
          className="btn-micro-sparkle"
          onClick={() => onToast('Campo de micro-partículas ativado!')}
          style={
            {
              '--r': radius ?? '999px',
              '--spark-op': { subtle: '0.45', medium: '0.78', strong: '1' }[intensity],
            } as React.CSSProperties
          }
        >
          <span className="sparkle-field" aria-hidden="true">
            <span className="sparkle-mote m1" />
            <span className="sparkle-mote m2" />
            <span className="sparkle-mote m3" />
            <span className="sparkle-mote m4" />
            <span className="sparkle-mote m5" />
          </span>
          <span className="sparkle-label">Explorar atmosfera</span>
        </button>
      );

    case 'contextual-split-pill':
      return <ContextualSplitPillButton radius={radius} onToast={onToast} />;

    case 'hold-unlock-vip':
      return (
        <HoldUnlockVipButton
          radius={radius}
          intensity={intensity}
          speed={speed}
          onToast={onToast}
        />
      );

    case 'spotlight-edge-btn': {
      const peak = { subtle: '0.55', medium: '0.9', strong: '1' }[intensity];
      const surf = { subtle: '0.05', medium: '0.09', strong: '0.15' }[intensity];
      return (
        <button
          type="button"
          className="btn-spotlight-edge"
          onPointerMove={handleSpotlightEdgeMove}
          onPointerDown={handleSpotlightEdgeMove}
          onClick={() => onToast('Lanterna Especular acionada!')}
          style={
            {
              '--r': radius ?? '12px',
              '--se-peak': peak,
              '--se-surf': surf,
            } as React.CSSProperties
          }
        >
          <span>Explorar arquitetura</span>
        </button>
      );
    }

    case 'tactile-key-btn':
      return <TactileKeyButton radius={radius} intensity={intensity} onToast={onToast} />;

    case 'kinetic-dual-roll':
      return (
        <button
          type="button"
          className={`btn-kinetic-roll ${kineticRollTouch ? 'is-rolled' : ''}`}
          onClick={(e) => {
            if ((e.nativeEvent as PointerEvent).pointerType === 'touch') {
              setKineticRollTouch((prev) => !prev);
            }
            onToast('Acesso VIP selecionado!');
          }}
          style={
            {
              '--r': radius ?? '999px',
              '--kr-spd': speed ?? '3.6s',
              '--kr-peak': { subtle: '0.45', medium: '0.85', strong: '1' }[intensity],
            } as React.CSSProperties
          }
        >
          <span className="roll-viewport">
            <span className="roll-primary">Garantir acesso</span>
            <span className="roll-secondary" aria-hidden="true">
              Liberar agora →
            </span>
          </span>
        </button>
      );

    case 'slide-action-track':
      return <SlideActionTrackButton radius={radius} intensity={intensity} onToast={onToast} />;

    case 'reticle-btn':
      return (
        <button
          type="button"
          className="btn-reticle"
          onClick={() => onToast('Tokens inspecionados!')}
          style={
            {
              '--r': radius ?? '6px',
              '--ret-alpha': { subtle: '0.45', medium: '0.78', strong: '1' }[intensity],
            } as React.CSSProperties
          }
        >
          <span className="reticle-corners" aria-hidden="true" />
          <span>Inspecionar Tokens</span>
        </button>
      );

    default:
      return null;
  }
};

const HoldUnlockVipButton: React.FC<{
  radius?: string;
  intensity: 'subtle' | 'medium' | 'strong';
  speed?: string;
  onToast: (msg: string) => void;
}> = ({ radius, intensity, speed, onToast }) => {
  const stepPerFrame = speed === '0.7s' ? 3.2 : speed === '1.7s' ? 1.3 : 2.2;
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const rafRef = useRef<number | null>(null);
  const progressRef = useRef(0);
  const holdingRef = useRef(false);
  const unlockedRef = useRef(false);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const runLoop = useCallback(() => {
    const tick = () => {
      if (unlockedRef.current) return;
      const next = holdingRef.current
        ? Math.min(100, progressRef.current + stepPerFrame)
        : Math.max(0, progressRef.current - 4);
      progressRef.current = next;
      setProgress(next);

      if (next >= 100) {
        unlockedRef.current = true;
        holdingRef.current = false;
        setHolding(false);
        setUnlocked(true);
        onToast('Acesso VIP Liberado!');
        return;
      }
      if (next > 0 || holdingRef.current) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
  }, [onToast, stepPerFrame]);

  const startHold = () => {
    if (unlockedRef.current) {
      unlockedRef.current = false;
      progressRef.current = 0;
      setUnlocked(false);
      setProgress(0);
      return;
    }
    holdingRef.current = true;
    setHolding(true);
    runLoop();
  };

  const stopHold = () => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    setHolding(false);
    runLoop();
  };

  const ringAlpha = { subtle: '0.55', medium: '0.95', strong: '1' }[intensity];

  return (
    <button
      type="button"
      className={`btn-hold-vip ${holding ? 'is-holding' : ''} ${unlocked ? 'is-unlocked' : ''}`}
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') stopHold();
      }}
      style={
        {
          '--r': radius ?? '999px',
          '--hold-progress': `${progress.toFixed(1)}%`,
          '--hv-alpha': ringAlpha,
        } as React.CSSProperties
      }
      title={unlocked ? 'Clique para testar novamente' : 'Pressione e segure'}
    >
      <span className="hold-vip-led" aria-hidden="true" />
      <span className="hold-vip-label">
        {unlocked
          ? '✓ Acesso VIP Liberado'
          : holding
          ? `Liberando · ${Math.round(progress)}%`
          : 'Segure para liberar VIP'}
      </span>
    </button>
  );
};

const TactileKeyButton: React.FC<{
  radius?: string;
  intensity: 'subtle' | 'medium' | 'strong';
  onToast: (msg: string) => void;
}> = ({ radius, intensity, onToast }) => {
  const [isOn, setIsOn] = useState(false);
  const depth = { subtle: '3px', medium: '5px', strong: '7px' }[intensity];

  return (
    <button
      type="button"
      className={`btn-tactile-key ${isOn ? 'is-on' : ''}`}
      aria-pressed={isOn}
      onClick={() => {
        const next = !isOn;
        setIsOn(next);
        onToast(next ? 'Modo Pro ativado!' : 'Modo Pro em espera');
      }}
      style={
        {
          '--r': radius ?? '12px',
          '--tk-depth': depth,
        } as React.CSSProperties
      }
    >
      <span className="key-indicator" aria-hidden="true" />
      <span>{isOn ? 'Modo Pro Ativo' : 'Ativar Modo Pro'}</span>
    </button>
  );
};

const SlideActionTrackButton: React.FC<{
  radius?: string;
  intensity: 'subtle' | 'medium' | 'strong';
  onToast: (msg: string) => void;
}> = ({ radius, intensity, onToast }) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const puckRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [offsetX, setOffsetX] = useState(0);
  const [maxSlide, setMaxSlide] = useState(268);
  const [done, setDone] = useState(false);
  const startXRef = useRef(0);
  const currentXRef = useRef(0);
  const draggingRef = useRef(false);

  const computeMax = useCallback(() => {
    const track = trackRef.current;
    const puck = puckRef.current;
    if (!track || !puck) return 268;
    const max = Math.max(40, track.clientWidth - puck.offsetWidth - 10);
    setMaxSlide(max);
    return max;
  }, []);

  useEffect(() => {
    computeMax();
    window.addEventListener('resize', computeMax);
    return () => window.removeEventListener('resize', computeMax);
  }, [computeMax]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (done) {
      setDone(false);
      setOffsetX(0);
      currentXRef.current = 0;
      return;
    }
    computeMax();
    draggingRef.current = true;
    setDragging(true);
    startXRef.current = e.clientX - currentXRef.current;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || done) return;
    const max = computeMax();
    const next = Math.max(0, Math.min(max, e.clientX - startXRef.current));
    currentXRef.current = next;
    setOffsetX(next);
  };

  const finishDrag = () => {
    if (!draggingRef.current || done) return;
    draggingRef.current = false;
    setDragging(false);
    const max = computeMax();
    if (currentXRef.current >= max * 0.88) {
      currentXRef.current = max;
      setOffsetX(max);
      setDone(true);
      onToast('Bônus ativado com sucesso!');
    } else {
      currentXRef.current = 0;
      setOffsetX(0);
    }
  };

  const pct = maxSlide > 0 ? Math.round((offsetX / maxSlide) * 100) : 0;
  const labelOpacity = done ? 1 : Math.max(0, 1 - offsetX / Math.max(1, maxSlide));
  const trackBorderAlpha = { subtle: '0.09', medium: '0.14', strong: '0.26' }[intensity];

  return (
    <div
      ref={trackRef}
      className={`slide-action-track ${dragging ? 'is-dragging' : ''} ${done ? 'is-done' : ''}`}
      style={
        {
          '--r': radius ?? '999px',
          '--sa-border-a': trackBorderAlpha,
        } as React.CSSProperties
      }
      onClick={() => {
        if (done) {
          setDone(false);
          setOffsetX(0);
          currentXRef.current = 0;
        }
      }}
      title={done ? 'Clique para testar novamente' : undefined}
    >
      <span className="slide-track-label" style={{ opacity: labelOpacity }}>
        {done ? 'Bônus ativado!' : 'Deslize para ativar bônus'}
      </span>
      <div
        ref={puckRef}
        className="slide-puck"
        role="slider"
        aria-label="Deslize para ativar bônus"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'Enter') {
            e.preventDefault();
            const max = computeMax();
            currentXRef.current = max;
            setOffsetX(max);
            setDone(true);
            onToast('Bônus ativado com sucesso!');
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            setDone(false);
            currentXRef.current = 0;
            setOffsetX(0);
          }
        }}
        style={{ transform: `translateX(${offsetX.toFixed(1)}px)` }}
      >
        {done ? '✓' : '→'}
      </div>
    </div>
  );
};
