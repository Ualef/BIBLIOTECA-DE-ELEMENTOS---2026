import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';

interface IllustrationPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
}

interface Stage3DProps {
  children: React.ReactNode;
  maxTilt?: number;
  className?: string;
  speed?: string;
  onClick?: () => void;
  ariaLabel?: string;
}

const Stage3D: React.FC<Stage3DProps> = ({
  children,
  maxTilt = 14,
  className = '',
  speed = '4s',
  onClick,
  ariaLabel,
}) => {
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const [interacting, setInteracting] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35 });

  const updatePointer = useCallback(
    (clientX: number, clientY: number) => {
      const el = sceneRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((clientY - rect.top) / rect.height) * 2 - 1;
      const clampedX = Math.max(-1, Math.min(1, nx));
      const clampedY = Math.max(-1, Math.min(1, ny));
      setTilt({
        rx: Number((-clampedY * maxTilt).toFixed(2)),
        ry: Number((clampedX * maxTilt).toFixed(2)),
        gx: Number((((clampedX + 1) / 2) * 100).toFixed(1)),
        gy: Number((((clampedY + 1) / 2) * 100).toFixed(1)),
      });
    },
    [maxTilt]
  );

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    setInteracting(true);
    updatePointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interacting) setInteracting(true);
    updatePointer(e.clientX, e.clientY);
  };

  const handlePointerLeave = () => {
    setInteracting(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35 });
  };

  return (
    <div
      ref={sceneRef}
      className={`il-canvas il-3d-scene ${interacting ? 'is-interacting' : ''} ${className}`}
      style={{
        ['--il-speed' as string]: speed,
        ['--gx' as string]: `${tilt.gx}%`,
        ['--gy' as string]: `${tilt.gy}%`,
      }}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={ariaLabel}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <div className={`il-3d-float ${interacting ? 'is-paused' : ''}`}>
        <div
          className="il-3d-tilt"
          style={{
            transform: interacting
              ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(12px) scale3d(1.03, 1.03, 1.03)`
              : 'rotateX(0deg) rotateY(0deg) translateZ(0px) scale3d(1, 1, 1)',
            transition: interacting
              ? 'transform 0.14s cubic-bezier(0.16, 1, 0.3, 1)'
              : 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {children}
        </div>
      </div>
      <div className="il-3d-shadow" aria-hidden="true" />
    </div>
  );
};

export const IllustrationPreview: React.FC<IllustrationPreviewProps> = ({
  templateKey,
  config,
  onToast,
}) => {
  const speed = config.speed ?? '4s';

  // 1. Smartphone Pro Titânio 3D
  const [phoneLinkIdx, setPhoneLinkIdx] = useState(0);
  const [phoneAuto, setPhoneAuto] = useState(true);

  // 2. MacBook Studio 3D
  const [macTab, setMacTab] = useState<'overview' | 'growth'>('overview');

  // 3. Cartão Black Titânio 3D
  const [cardFlipped, setCardFlipped] = useState(false);

  // 4. Voucher VIP Liquid Glass 3D
  const [voucherCopied, setVoucherCopied] = useState(false);

  // 6. Pipeline de Automação
  const [pipeNodeIdx, setPipeNodeIdx] = useState(0);

  // 7. Pagamento & Aprovação Rápida
  const [payCycleKey, setPayCycleKey] = useState(0);

  // 8. Prompt-to-UI (IA em Ação)
  const [promptRunKey, setPromptRunKey] = useState(0);

  // 9. Pilha Dinâmica de Alertas
  const [stackOffset, setStackOffset] = useState(0);

  // 10. Seletor Esquematizado de Planos
  const [planColIdx, setPlanColIdx] = useState(1);

  // 12. Timeline de Edição & Camadas
  const [timelineActiveIdx, setTimelineActiveIdx] = useState(1);
  const [timelinePaused, setTimelinePaused] = useState(false);

  // Auto-cycle for Smartphone Links
  useEffect(() => {
    if (templateKey !== 'ilus-smartphone-links' || !phoneAuto) return;
    const t = window.setInterval(() => {
      setPhoneLinkIdx((i) => (i + 1) % 3);
    }, 2000);
    return () => window.clearInterval(t);
  }, [templateKey, phoneAuto]);

  // Auto-cycle for Pipeline active node highlight synced with beam
  useEffect(() => {
    if (templateKey !== 'ilus-automation-pipeline') return;
    const t = window.setInterval(() => {
      setPipeNodeIdx((i) => (i + 1) % 3);
    }, 1300);
    return () => window.clearInterval(t);
  }, [templateKey]);

  // Auto-cycle for Alert Stack
  useEffect(() => {
    if (templateKey !== 'ilus-alert-stack') return;
    const t = window.setInterval(() => {
      setStackOffset((i) => (i + 1) % 3);
    }, 2400);
    return () => window.clearInterval(t);
  }, [templateKey]);

  // Auto-cycle for Timeline cursor focal block
  useEffect(() => {
    if (templateKey !== 'ilus-timeline-layers' || timelinePaused) return;
    const t = window.setInterval(() => {
      setTimelineActiveIdx((i) => (i + 1) % 3);
    }, 1400);
    return () => window.clearInterval(t);
  }, [templateKey, timelinePaused]);

  switch (templateKey) {
    // 1. Smartphone Pro Titânio 3D (Celular Flutuante + Hover 3D)
    case 'ilus-smartphone-links':
      return (
        <Stage3D maxTilt={16} speed={speed} className="il-canvas-device is-phone">
          <div className="il-phone-3d">
            <span className="il-phone-btn-l1" aria-hidden="true" />
            <span className="il-phone-btn-l2" aria-hidden="true" />
            <span className="il-phone-btn-r" aria-hidden="true" />
            <div className="il-phone-screen">
              <div className="il-3d-glare" aria-hidden="true" />
              <div className="il-phone-island" aria-hidden="true">
                <span className="il-island-lens" />
              </div>
              <div className="il-phone-orb" aria-hidden="true">
                <span className="il-orb-ring" />
              </div>
              <div className="il-skel-lines" aria-hidden="true">
                <span className="il-line w-20" />
                <span className="il-line w-14 muted" />
              </div>
              <div className="il-phone-links">
                {[0, 1, 2].map((idx) => {
                  const active = phoneLinkIdx === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      aria-pressed={active}
                      aria-label={`Selecionar bloco ${idx + 1} no smartphone`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPhoneAuto(false);
                        setPhoneLinkIdx(idx);
                      }}
                      className={`il-phone-link-block ${active ? 'is-active' : ''}`}
                    >
                      <span className="il-block-dot" />
                      <span className="il-block-bar" />
                    </button>
                  );
                })}
              </div>
              <span className="il-phone-homebar" aria-hidden="true" />
            </div>
          </div>
        </Stage3D>
      );

    // 2. MacBook Studio 3D (Notebook Flutuante + Hover 3D)
    case 'ilus-macbook-3d': {
      const overviewBars = [42, 68, 54, 86, 72, 95];
      const growthBars = [58, 74, 82, 68, 91, 98];
      const activeBars = macTab === 'overview' ? overviewBars : growthBars;
      return (
        <Stage3D maxTilt={13} speed={speed} className="il-canvas-device is-mac">
          <div className="il-macbook-wrap">
            <div className="il-mb-lid">
              <div className="il-mb-bezel">
                <div className="il-mb-notch" aria-hidden="true">
                  <span className="il-mb-cam" />
                </div>
                <div className="il-mb-screen">
                  <div className="il-3d-glare" aria-hidden="true" />
                  <div className="il-mb-topbar">
                    <div className="il-win-dots" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </div>
                    <div className="il-mb-tabs" role="tablist" aria-label="Abas do workspace no MacBook">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={macTab === 'overview'}
                        className={`il-mb-tab ${macTab === 'overview' ? 'is-active' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setMacTab('overview');
                        }}
                      >
                        Painel
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={macTab === 'growth'}
                        className={`il-mb-tab ${macTab === 'growth' ? 'is-active' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setMacTab('growth');
                        }}
                      >
                        Escala
                      </button>
                    </div>
                  </div>
                  <div className="il-mb-workspace">
                    <div className="il-mb-sidebar" aria-hidden="true">
                      <span className="il-line w-8" />
                      <span className="il-line w-10 muted" />
                      <span className="il-line w-7 muted" />
                      <span className="il-line w-10 muted" />
                      <span className="il-line w-8 muted" />
                    </div>
                    <div className="il-mb-main">
                      <div className="il-mb-kpis" aria-hidden="true">
                        <div className="il-mb-kpi">
                          <span className="il-line w-8 muted" />
                          <span className="il-line w-12" />
                        </div>
                        <div className="il-mb-kpi is-em">
                          <span className="il-line w-8 muted" />
                          <span className="il-line w-11" />
                        </div>
                      </div>
                      <div className="il-mb-bars" aria-hidden="true">
                        {activeBars.map((h, i) => (
                          <span
                            key={i}
                            className={`il-mb-bar ${i === 5 ? 'is-focal' : ''}`}
                            style={{ height: `${h}%` }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="il-mb-hinge" aria-hidden="true" />
            <div className="il-mb-deck" aria-hidden="true">
              <div className="il-mb-keys">
                <span />
                <span />
                <span />
                <span />
              </div>
              <div className="il-mb-trackpad" />
              <div className="il-mb-lip" />
            </div>
          </div>
        </Stage3D>
      );
    }

    // 3. Cartão Black Titânio 3D (Flutuante + Hover 3D + Flip 180°)
    case 'ilus-credit-card-3d':
      return (
        <Stage3D
          maxTilt={18}
          speed={speed}
          className="il-canvas-tall"
          onClick={() => {
            setCardFlipped((f) => !f);
            onToast(cardFlipped ? 'Frente do cartão Titânio.' : 'Verso com código de segurança.');
          }}
          ariaLabel="Cartão Black Titânio 3D — clique para girar"
        >
          <div className={`il-cc-flipper ${cardFlipped ? 'is-flipped' : ''}`}>
            <div className="il-cc-face il-cc-front">
              <div className="il-3d-glare" aria-hidden="true" />
              <div className="il-cc-top">
                <div className="il-cc-brand" aria-hidden="true">
                  <span className="c1" />
                  <span className="c2" />
                </div>
                <svg
                  className="il-cc-nfc"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M8.5 16.5a6 6 0 0 1 0-9" />
                  <path d="M12 18.5a9.5 9.5 0 0 1 0-13" />
                  <path d="M15.5 20.5a13 13 0 0 1 0-17" />
                </svg>
              </div>

              <div className="il-cc-mid">
                <div className="il-cc-emv" aria-hidden="true">
                  <svg width="28" height="20" viewBox="0 0 28 20" fill="none">
                    <rect x="0.5" y="0.5" width="27" height="19" rx="3.5" stroke="rgba(0,0,0,0.28)" />
                    <path d="M9 1v18M19 1v18M1 7h8M19 7h8M1 13h8M19 13h8" stroke="rgba(0,0,0,0.26)" strokeWidth="1" />
                  </svg>
                </div>
                <span className="il-cc-tier">BLACK TITANIUM</span>
              </div>

              <div className="il-cc-bottom">
                <div className="il-cc-number tabular-nums">••••  ••••  ••••  4829</div>
                <div className="il-cc-meta">
                  <span className="il-line w-16 muted" />
                  <span className="il-cc-exp tabular-nums">09/29</span>
                </div>
              </div>
            </div>

            <div className="il-cc-face il-cc-back">
              <div className="il-3d-glare" aria-hidden="true" />
              <div className="il-cc-magstripe" aria-hidden="true" />
              <div className="il-cc-sig-row">
                <div className="il-cc-sig" aria-hidden="true">
                  <span className="il-line w-16 muted" />
                </div>
                <div className="il-cc-cvv tabular-nums">CVV 842</div>
              </div>
              <div className="il-cc-back-foot">
                <span className="il-cc-status">
                  <i /> Ativo
                </span>
                <span className="il-line w-12 muted" />
              </div>
            </div>
          </div>
        </Stage3D>
      );

    // 4. Voucher VIP Ouro 3D (Flutuante + Hover 3D + Reflexo Dourado + Copiar Código)
    case 'ilus-voucher-3d':
      return (
        <Stage3D
          maxTilt={17}
          speed={speed}
          className="il-canvas-tall"
          onClick={() => {
            navigator.clipboard?.writeText('STUDIO30').catch(() => {});
            setVoucherCopied(true);
            onToast('Código STUDIO30 copiado.');
            window.setTimeout(() => setVoucherCopied(false), 1800);
          }}
          ariaLabel="Voucher Exclusivo Ouro 3D — clique para copiar o código STUDIO30"
        >
          <div className="il-voucher-card">
            <div className="il-gold-sheen" aria-hidden="true" />
            <div className="il-3d-glare" aria-hidden="true" />
            <div className="il-voucher-engraved-frame" aria-hidden="true" />
            <span className="il-voucher-notch top" aria-hidden="true" />
            <span className="il-voucher-notch bottom" aria-hidden="true" />

            <div className="il-voucher-main">
              <span className="il-voucher-kicker">VOUCHER EXCLUSIVO</span>
              <div className="il-voucher-value tabular-nums">30% OFF</div>
              <div className="il-voucher-code-row">
                <span className="il-voucher-code tabular-nums">
                  {voucherCopied ? '✓ COPIADO' : 'STUDIO30'}
                </span>
                <span className="il-voucher-hint">
                  {voucherCopied ? 'Pronto' : 'Toque p/ copiar'}
                </span>
              </div>
            </div>

            <div className="il-voucher-perf" aria-hidden="true" />

            <div className="il-voucher-stub" aria-hidden="true">
              <span className="il-voucher-seal">VIP</span>
              <div className="il-voucher-barcode">
                <i style={{ height: '100%' }} />
                <i style={{ height: '72%' }} />
                <i style={{ height: '90%' }} />
                <i style={{ height: '58%' }} />
                <i style={{ height: '100%' }} />
                <i style={{ height: '76%' }} />
              </div>
            </div>
          </div>
        </Stage3D>
      );

    // 5. Dashboard de Métricas 3D
    case 'ilus-metrics-dashboard': {
      const bars = [38, 62, 48, 82, 66, 94];
      return (
        <Stage3D maxTilt={12} speed={speed}>
          <div className="il-window-frame">
            <div className="il-3d-glare" aria-hidden="true" />
            <div className="il-window-head">
              <div className="il-win-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <span className="il-line w-14 muted" />
            </div>

            <div className="il-dash-body">
              <div className="il-bars-row" aria-hidden="true">
                {bars.map((h, i) => (
                  <span
                    key={i}
                    className={`il-bar-col ${i === 5 ? 'is-focal' : ''}`}
                    style={{
                      height: `${h}%`,
                      animationDelay: `${i * 0.18}s`,
                    }}
                  />
                ))}
              </div>

              <svg className="il-spline-svg" viewBox="0 0 220 56" fill="none" aria-hidden="true">
                <path
                  d="M8 46 C 48 44, 68 24, 108 28 C 142 32, 168 12, 212 10"
                  stroke="currentColor"
                  strokeOpacity="0.2"
                  strokeWidth="1.5"
                />
                <path
                  className="il-spline-glow"
                  d="M8 46 C 48 44, 68 24, 108 28 C 142 32, 168 12, 212 10"
                  stroke="url(#ilMonoLine)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <circle className="il-spline-dot" r="4" fill="#ffffff" stroke="rgba(16,185,129,0.9)" strokeWidth="1.5">
                  <animateMotion
                    dur="3.2s"
                    repeatCount="indefinite"
                    path="M8 46 C 48 44, 68 24, 108 28 C 142 32, 168 12, 212 10"
                  />
                </circle>
                <defs>
                  <linearGradient id="ilMonoLine" x1="0" y1="0" x2="220" y2="0" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="rgba(161,161,170,0.45)" />
                    <stop offset="65%" stopColor="#e4e4e7" />
                    <stop offset="100%" stopColor="#25D366" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </Stage3D>
      );
    }

    // 6. Pipeline de Automação (Nós Conectados)
    case 'ilus-automation-pipeline':
      return (
        <Stage3D maxTilt={10} speed={speed}>
          <div className="il-pipe-stage">
            <div className="il-pipe-track" aria-hidden="true">
              <span className="il-pipe-beam" />
            </div>

            {[
              { id: 'n1', label: 'Gatilho' },
              { id: 'n2', label: 'Regra' },
              { id: 'n3', label: 'Envio' },
            ].map((node, idx) => {
              const active = pipeNodeIdx === idx;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPipeNodeIdx(idx);
                    onToast(`Módulo "${node.label}" ativo na sequência.`);
                  }}
                  aria-label={`Inspecionar módulo ${node.label}`}
                  className={`il-pipe-node ${active ? 'is-active' : ''}`}
                >
                  <span className="il-node-chip" />
                  <span className="il-line w-10" />
                  <span className="il-line w-7 muted" />
                </button>
              );
            })}
          </div>
        </Stage3D>
      );

    // 7. Pagamento & Aprovação Rápida
    case 'ilus-fast-payment':
      return (
        <Stage3D
          maxTilt={13}
          speed={speed}
          onClick={() => {
            setPayCycleKey((k) => k + 1);
            onToast('Simulando nova aprovação instantânea.');
          }}
          ariaLabel="Reproduzir animação de pagamento rápido"
        >
          <div className="il-pay-stage">
            <div key={payCycleKey} className="il-pay-anim-group">
              <div className="il-pay-card">
                <span className="il-pay-chip" />
                <span className="il-line w-12" />
              </div>
              <div className="il-pay-reader">
                <div className="il-pay-ring">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#25D366" strokeWidth="2.4">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </div>
                <span className="il-line w-12 muted" />
              </div>
            </div>
          </div>
        </Stage3D>
      );

    // 8. Prompt-to-UI (IA em Ação)
    case 'ilus-prompt-to-ui':
      return (
        <Stage3D maxTilt={11} speed={speed}>
          <div className="il-prompt-stage">
            <div key={promptRunKey} className="il-gen-blocks">
              <div className="il-gen-card b1">
                <span className="il-line w-14" />
                <span className="il-line w-20 muted" />
              </div>
              <div className="il-gen-row">
                <div className="il-gen-card b2">
                  <span className="il-node-chip" />
                  <span className="il-line w-10 muted" />
                </div>
                <div className="il-gen-card b3">
                  <span className="il-node-chip focal" />
                  <span className="il-line w-10" />
                </div>
              </div>
            </div>

            <div className="il-prompt-pulse" aria-hidden="true" />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPromptRunKey((k) => k + 1);
              }}
              className="il-prompt-bar"
              aria-label="Gerar blocos de interface novamente"
            >
              <span className="il-typing-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="il-line w-24 muted" />
              <span className="il-prompt-send">↑</span>
            </button>
          </div>
        </Stage3D>
      );

    // 9. Pilha Dinâmica de Alertas
    case 'ilus-alert-stack': {
      const items = [0, 1, 2];
      return (
        <Stage3D
          maxTilt={13}
          speed={speed}
          onClick={() => setStackOffset((s) => (s + 1) % 3)}
          ariaLabel="Avançar pilha de alertas"
        >
          <div className="il-stack-stage">
            {items.map((id) => {
              const pos = (id - stackOffset + 3) % 3;
              return (
                <div key={id} className={`il-stack-card pos-${pos}`}>
                  <span className={`il-stack-badge ${pos === 0 ? 'is-focal' : ''}`} />
                  <div className="il-stack-lines">
                    <span className="il-line w-20" />
                    <span className="il-line w-12 muted" />
                  </div>
                </div>
              );
            })}
          </div>
        </Stage3D>
      );
    }

    // 10. Seletor Esquematizado de Planos
    case 'ilus-plan-selector':
      return (
        <Stage3D maxTilt={11} speed={speed}>
          <div className="il-plans-grid" role="tablist" aria-label="Seletor esquematizado de planos">
            {[0, 1, 2].map((idx) => {
              const active = planColIdx === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Selecionar coluna de plano ${idx + 1}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setPlanColIdx(idx);
                  }}
                  className={`il-plan-col ${active ? 'is-active' : ''}`}
                >
                  <span className={`il-plan-head ${active ? 'is-focal' : ''}`} />
                  <span className="il-line w-10" />
                  <span className="il-line w-8 muted" />
                  <span className="il-line w-10 muted" />
                  <span className={`il-plan-cta ${active ? 'is-focal' : ''}`} />
                </button>
              );
            })}
          </div>
        </Stage3D>
      );

    // 11. Ecossistema Multi-Tela (Web + App)
    case 'ilus-multi-screen':
      return (
        <Stage3D maxTilt={13} speed={speed}>
          <div className="il-eco-stage">
            <div className="il-eco-desktop" aria-hidden="true">
              <div className="il-win-dots">
                <i />
                <i />
                <i />
              </div>
              <div className="il-eco-desk-grid">
                <span className="il-desk-block tall" />
                <div className="il-desk-col">
                  <span className="il-desk-block" />
                  <span className="il-desk-block muted" />
                </div>
              </div>
            </div>

            <div className="il-eco-stream" aria-hidden="true">
              <span className="il-particle p1" />
              <span className="il-particle p2" />
              <span className="il-particle p3" />
            </div>

            <div className="il-eco-mobile" aria-hidden="true">
              <span className="il-phone-notch small" />
              <span className="il-mob-hero" />
              <span className="il-line w-10 muted" />
              <span className="il-line w-8 muted" />
            </div>
          </div>
        </Stage3D>
      );

    // 12. Timeline de Edição & Camadas
    case 'ilus-timeline-layers':
      return (
        <Stage3D
          maxTilt={11}
          speed={speed}
          onClick={() => setTimelinePaused((p) => !p)}
          ariaLabel={timelinePaused ? 'Retomar cursor da timeline' : 'Pausar cursor da timeline'}
        >
          <div className="il-timeline-stage">
            <div className={`il-playhead ${timelinePaused ? 'is-paused' : ''}`} aria-hidden="true" />
            {[
              { w: '58%', left: '8%', focal: false },
              { w: '46%', left: '28%', focal: true },
              { w: '52%', left: '18%', focal: false },
            ].map((track, idx) => (
              <div key={idx} className="il-tl-track">
                <span
                  className={`il-tl-clip ${
                    timelineActiveIdx === idx ? 'is-active' : ''
                  } ${track.focal ? 'is-grad' : ''}`}
                  style={{ width: track.w, marginLeft: track.left }}
                />
              </div>
            ))}
          </div>
        </Stage3D>
      );

    // 13. Órbita de Conexões & Alcance
    case 'ilus-orbit-reach':
      return (
        <Stage3D maxTilt={15} speed={speed}>
          <div className="il-orbit-stage">
            <div className="il-orbit-ring r1" aria-hidden="true">
              <span className="il-orbit-node n1" />
              <span className="il-orbit-node n2" />
            </div>
            <div className="il-orbit-ring r2" aria-hidden="true">
              <span className="il-orbit-node n3" />
            </div>
            <div className="il-orbit-core">
              <span className="il-core-pulse" aria-hidden="true" />
              <span className="il-core-gem" aria-hidden="true" />
            </div>
          </div>
        </Stage3D>
      );

    default:
      return null;
  }
};
