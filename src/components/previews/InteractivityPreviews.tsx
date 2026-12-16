import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';

interface InteractivityPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
  isLive?: boolean;
  onDismissLive?: () => void;
}

const TIMELINE_ITEMS = [
  {
    num: '01',
    title: 'Diagnóstico e Mapeamento',
    desc: 'Identificamos gargalos de carregamento e pontos de abandono no fluxo atual.',
    metric: '15 min · Auditoria inicial',
  },
  {
    num: '02',
    title: 'Montagem Arquitetônica',
    desc: 'Blocos modulares opacos com hierarquia tipográfica, bordas 1px e zero peso extra.',
    metric: '2h · Estrutura pronta',
  },
  {
    num: '03',
    title: 'Instrumentação & WhatsApp',
    desc: 'Conectamos calculadoras, modais contextuais e handoff direto com payload pré-preenchido.',
    metric: '100% rastreável',
  },
  {
    num: '04',
    title: 'Publicação em Produção',
    desc: 'Código HTML/CSS/JS isolado, responsivo para touch e validado com 98+ de performance.',
    metric: 'Deploy imediato',
  },
] as const;

const SEGMENTED_TABS = [
  {
    id: 'arch',
    label: 'Arquitetura',
    title: 'Superfícies sólidas sem ruído visual',
    desc: 'Blocos opacos de alto contraste com divisórias precisas de 1px que guiam a leitura sem distrações.',
    metrics: [
      { k: 'Contraste AA/AAA', v: '14.2:1' },
      { k: 'Dependências', v: '0 libs' },
    ],
  },
  {
    id: 'perf',
    label: 'Performance',
    title: 'Zero blur pesado em GPU mobile',
    desc: 'Ao eliminar camadas de desfoque em tempo real, o scroll e as transições rodam travados em 60/120fps.',
    metrics: [
      { k: 'Tempo de frame', v: '1.8 ms' },
      { k: 'Peso total', v: '4.1 KB' },
    ],
  },
  {
    id: 'conv',
    label: 'Conversão',
    title: 'Decisão direta e mensurável',
    desc: 'Interações táteis e números tabulares aumentam a clareza da oferta e aceleram o clique para contato.',
    metrics: [
      { k: 'Ganho em clique', v: '+34%' },
      { k: 'Fricção mobile', v: 'Mínima' },
    ],
  },
] as const;

const INSPECTOR_FEATURES = [
  {
    id: 'checkout',
    code: '01',
    name: 'Motor de Checkout',
    tag: 'CORE ENGINE',
    latency: '18 ms',
    uptime: '99.98%',
    bars: [88, 94, 92, 98],
    summary: 'Validação local instantânea antes de abrir o WhatsApp ou gateway.',
  },
  {
    id: 'tracking',
    code: '02',
    name: 'Rastreamento Contexto',
    tag: 'ATTRIBUTION',
    latency: '12 ms',
    uptime: '100%',
    bars: [76, 85, 96, 99],
    summary: 'Captura a origem exata do botão clicado no payload da mensagem.',
  },
  {
    id: 'cache',
    code: '03',
    name: 'Cache Arquitetural',
    tag: 'EDGE STATIC',
    latency: '06 ms',
    uptime: '99.99%',
    bars: [95, 97, 98, 100],
    summary: 'CSS e JS embutidos sem chamadas externas bloqueantes no carregamento.',
  },
  {
    id: 'handoff',
    code: '04',
    name: 'WhatsApp Handoff',
    tag: 'CONVERSION',
    latency: '04 ms',
    uptime: 'Direct',
    bars: [82, 89, 93, 97],
    summary: 'Transfere objetivo, nome e cenário calculado em 1 clique limpo.',
  },
] as const;

const MODAL_PILLS = ['Landing Page', 'Sistema Completo', 'Consultoria Express'] as const;

function useAnimatedNumber(target: number, duration = 260): number {
  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    const startVal = currentRef.current;
    if (startVal === target) return;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const next = Math.round(startVal + (target - startVal) * eased);
      currentRef.current = next;
      setDisplay(next);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentRef.current = target;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return display;
}

export const InteractivityPreview: React.FC<InteractivityPreviewProps> = ({
  templateKey,
  config,
  onToast,
  isLive = false,
  onDismissLive,
}) => {
  const radius = config.radius ?? '12px';
  const intensity = config.intensity ?? 'medium';

  // 1. Timeline Vertical Scroll
  const timelineScrollRef = useRef<HTMLDivElement | null>(null);
  const [timelineProgress, setTimelineProgress] = useState(25);
  const [activeTimelineIdx, setActiveTimelineIdx] = useState(0);

  const handleTimelineScroll = () => {
    const el = timelineScrollRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const pct = Math.min(100, Math.max(0, (el.scrollTop / max) * 100));
    setTimelineProgress(Math.max(12, Math.round(pct)));
    const idx = Math.min(
      TIMELINE_ITEMS.length - 1,
      Math.floor((pct / 100) * TIMELINE_ITEMS.length * 0.99)
    );
    setActiveTimelineIdx(idx);
  };

  const jumpToTimelineStep = (idx: number) => {
    const el = timelineScrollRef.current;
    setActiveTimelineIdx(idx);
    const targetPct = Math.round(((idx + 1) / TIMELINE_ITEMS.length) * 100);
    setTimelineProgress(targetPct);
    if (el) {
      const max = Math.max(0, el.scrollHeight - el.clientHeight);
      const top = idx === 0 ? 0 : (idx / (TIMELINE_ITEMS.length - 1)) * max;
      el.scrollTo({ top, behavior: 'smooth' });
    }
  };

  // 2. ROI Calculator
  const [projectsCount, setProjectsCount] = useState(6);
  const [hoursPerProject, setHoursPerProject] = useState(14);
  const hourlyRate = 115;
  const savedHoursMonth = Math.round(projectsCount * hoursPerProject * 0.65);
  const monthlySavings = savedHoursMonth * hourlyRate;
  const annualSavings = monthlySavings * 12;
  const animMonthly = useAnimatedNumber(monthlySavings);
  const animAnnual = useAnimatedNumber(annualSavings);
  const animHours = useAnimatedNumber(savedHoursMonth);

  // 3. Command Sheet Modal
  const [sheetOpen, setSheetOpen] = useState(isLive && templateKey === 'ic-command-sheet');
  const [sheetContext, setSheetContext] = useState({
    title: 'Iniciar implementação agora',
    baseMsg: 'Olá! Vim pelo botão Começar e quero estruturar meu projeto.',
    source: 'Navbar · Começar',
  });
  const [selectedObjective, setSelectedObjective] = useState<string>('Landing Page');
  const [leadName, setLeadName] = useState('');

  useEffect(() => {
    if (isLive && templateKey === 'ic-command-sheet') {
      setSheetOpen(true);
    }
  }, [isLive, templateKey]);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSheetOpen(false);
        if (isLive && onDismissLive) onDismissLive();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheetOpen, isLive, onDismissLive]);

  const openCommandSheet = (title: string, baseMsg: string, source: string) => {
    setSheetContext({ title, baseMsg, source });
    setSheetOpen(true);
  };

  // 4. Anodized Black Card 3D
  const card3dRef = useRef<HTMLDivElement | null>(null);
  const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0, fx: 50, fy: 40 });
  const [cardFlipped, setCardFlipped] = useState(false);
  const maxTilt = intensity === 'strong' ? 16 : intensity === 'subtle' ? 7 : 12;

  const handleCardMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = card3dRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setCardTilt({
      rx: Number((-(ny - 0.5) * maxTilt * 2).toFixed(2)),
      ry: Number(((nx - 0.5) * maxTilt * 2).toFixed(2)),
      fx: Math.round(nx * 100),
      fy: Math.round(ny * 100),
    });
  };
  const resetCardTilt = () => setCardTilt({ rx: 0, ry: 0, fx: 50, fy: 40 });

  // 5. Segmented Control Tabs
  const [activeTabIdx, setActiveTabIdx] = useState(0);

  // 6. Proof Toast
  const [toastRunKey, setToastRunKey] = useState(1);
  const [toastVisible, setToastVisible] = useState(true);
  const toastTimerRef = useRef<number | null>(null);

  const triggerProofToast = useCallback(() => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToastVisible(true);
    setToastRunKey((k) => k + 1);
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 4500);
  }, []);

  useEffect(() => {
    if (templateKey !== 'ic-proof-toast') return;
    triggerProofToast();
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [templateKey, triggerProofToast]);

  // 7. Hardware State Switch
  const [isAfterState, setIsAfterState] = useState(true);

  // 8. Split Inspector
  const [inspectorIdx, setInspectorIdx] = useState(0);

  // 9. Dynamic Scroll Pill
  const [scrollPillPct, setScrollPillPct] = useState(isLive ? 25 : 22);
  const pillViewportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isLive || templateKey !== 'ic-dynamic-scroll-pill') return;
    const onWinScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100)));
      setScrollPillPct(pct);
    };
    window.addEventListener('scroll', onWinScroll, { passive: true });
    return () => window.removeEventListener('scroll', onWinScroll);
  }, [isLive, templateKey]);

  const handlePillViewportScroll = () => {
    const el = pillViewportRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const pct = Math.min(100, Math.max(0, Math.round((el.scrollTop / max) * 100)));
    setScrollPillPct(pct);
  };

  const pillPhase =
    scrollPillPct < 35
      ? {
          eyebrow: 'FASE 01 · VISÃO GERAL',
          label: 'Introdução · 3 min de leitura',
          cta: 'Ir para comparação',
          isFinal: false,
        }
      : scrollPillPct < 75
      ? {
          eyebrow: 'FASE 02 · ARQUITETURA',
          label: 'Comparativo de performance',
          cta: 'Ver condições',
          isFinal: false,
        }
      : {
          eyebrow: 'FASE 03 · DECISÃO',
          label: 'Pronto para implementar',
          cta: 'Falar no WhatsApp →',
          isFinal: true,
        };

  // 10. Quick Action Bar
  const [copiedContact, setCopiedContact] = useState(false);

  const handleCopyContact = async () => {
    try {
      await navigator.clipboard.writeText('contato@arquitetura.dev');
    } catch {
      // ignore clipboard fallback
    }
    setCopiedContact(true);
    onToast('Contato copiado: contato@arquitetura.dev');
    window.setTimeout(() => setCopiedContact(false), 1600);
  };

  switch (templateKey) {
    // 1. Timeline Vertical "Como Funciona"
    case 'ic-timeline-scroll':
      return (
        <div className="ic-wrap" style={{ ['--ic-r' as string]: radius }}>
          <div className="ic-tl-shell">
            <div className="ic-tl-header">
              <div>
                <span className="ic-kicker">FLUXO EM 4 ETAPAS</span>
                <h4 className="ic-title">Como Funciona na Prática</h4>
              </div>
              <div className="ic-tl-steps-nav" aria-label="Pular para etapa">
                {TIMELINE_ITEMS.map((step, i) => (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => jumpToTimelineStep(i)}
                    className={`ic-tl-jump ${activeTimelineIdx === i ? 'is-active' : ''}`}
                  >
                    {step.num}
                  </button>
                ))}
              </div>
            </div>

            <div
              ref={timelineScrollRef}
              onScroll={handleTimelineScroll}
              className={`ic-tl-viewport ${isLive ? 'is-tall' : ''}`}
            >
              <div className="ic-tl-body">
                <div className="ic-tl-rail" aria-hidden="true">
                  <div
                    className="ic-tl-rail-fill"
                    style={{ height: `${timelineProgress}%` }}
                  />
                </div>

                <div className="ic-tl-list">
                  {TIMELINE_ITEMS.map((step, i) => {
                    const isActive = i === activeTimelineIdx;
                    const isPassed = i <= activeTimelineIdx;
                    return (
                      <div
                        key={step.num}
                        onClick={() => jumpToTimelineStep(i)}
                        className={`ic-tl-item ${isActive ? 'is-active' : ''} ${
                          isPassed ? 'is-passed' : ''
                        }`}
                      >
                        <span className="ic-tl-marker" aria-hidden="true">
                          {step.num}
                        </span>
                        <div className="ic-tl-card">
                          <div className="ic-tl-card-top">
                            <strong>{step.title}</strong>
                            <span>{step.metric}</span>
                          </div>
                          <p>{step.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="ic-tl-footer">
              <span>Role dentro da timeline ou toque nos números</span>
              <span className="ic-mono-num">{timelineProgress}%</span>
            </div>
          </div>
        </div>
      );

    // 2. Calculadora de Economia / ROI em Tempo Real
    case 'ic-roi-calculator': {
      const waText = encodeURIComponent(
        `Olá! Calculei no painel: ${projectsCount} projetos/mês (${hoursPerProject}h cada) = economia estimada de R$ ${monthlySavings.toLocaleString(
          'pt-BR'
        )}/mês (R$ ${annualSavings.toLocaleString('pt-BR')}/ano). Quero implementar.`
      );
      return (
        <div className="ic-wrap" style={{ ['--ic-r' as string]: radius }}>
          <section className="ic-roi-panel" aria-label="Calculadora de ROI">
            <div className="ic-roi-head">
              <span className="ic-kicker">INSTRUMENTO DE PRECISÃO · ROI</span>
              <span className="ic-roi-badge">{animHours}h livres/mês</span>
            </div>

            <div className="ic-roi-controls">
              <div className="ic-slider-group">
                <div className="ic-slider-label">
                  <span>Projetos por mês</span>
                  <strong className="ic-mono-num">{projectsCount} un</strong>
                </div>
                <input
                  type="range"
                  min={1}
                  max={25}
                  step={1}
                  value={projectsCount}
                  onChange={(e) => setProjectsCount(Number(e.target.value))}
                  aria-label="Projetos por mês"
                  className="ic-tick-slider"
                />
                <div className="ic-ticks" aria-hidden="true">
                  <span>1</span>
                  <span>7</span>
                  <span>13</span>
                  <span>19</span>
                  <span>25</span>
                </div>
              </div>

              <div className="ic-slider-group">
                <div className="ic-slider-label">
                  <span>Horas manuais / projeto</span>
                  <strong className="ic-mono-num">{hoursPerProject}h</strong>
                </div>
                <input
                  type="range"
                  min={4}
                  max={40}
                  step={2}
                  value={hoursPerProject}
                  onChange={(e) => setHoursPerProject(Number(e.target.value))}
                  aria-label="Horas manuais por projeto"
                  className="ic-tick-slider"
                />
                <div className="ic-ticks" aria-hidden="true">
                  <span>4h</span>
                  <span>14h</span>
                  <span>24h</span>
                  <span>32h</span>
                  <span>40h</span>
                </div>
              </div>
            </div>

            <div className="ic-roi-readout">
              <div className="ic-roi-metric">
                <span>ECONOMIA MENSAL</span>
                <strong className="ic-mono-num">
                  R$ {animMonthly.toLocaleString('pt-BR')}
                </strong>
              </div>
              <div className="ic-roi-divider" aria-hidden="true" />
              <div className="ic-roi-metric">
                <span>PROJEÇÃO ANUAL</span>
                <strong className="ic-mono-num">
                  R$ {animAnnual.toLocaleString('pt-BR')}
                </strong>
              </div>
            </div>

            <a
              href={`https://wa.me/5511999998888?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                e.preventDefault();
                onToast(`Cenário enviado ao WhatsApp: R$ ${monthlySavings.toLocaleString('pt-BR')}/mês`);
              }}
              className="ic-solid-cta"
            >
              <span>Enviar cenário calculado no WhatsApp</span>
              <span aria-hidden="true">→</span>
            </a>
          </section>
        </div>
      );
    }

    // 3. Modal de Captura & WhatsApp (Command Sheet Sólido)
    case 'ic-command-sheet': {
      const finalMsg = `${sheetContext.baseMsg} Objetivo: ${selectedObjective}.${
        leadName.trim() ? ` Nome: ${leadName.trim()}.` : ''
      }`;
      const waHref = `https://wa.me/5511999998888?text=${encodeURIComponent(finalMsg)}`;

      const sheetContent = (
        <div
          className="ic-sheet-dialog"
          role="dialog"
          aria-modal="true"
          aria-label={sheetContext.title}
        >
          <div className="ic-sheet-top">
            <div>
              <span className="ic-kicker">{sheetContext.source}</span>
              <h4 className="ic-title">{sheetContext.title}</h4>
            </div>
            <button
              type="button"
              onClick={() => {
                setSheetOpen(false);
                if (isLive && onDismissLive) onDismissLive();
              }}
              aria-label="Fechar modal"
              className="ic-sheet-close"
            >
              ESC
            </button>
          </div>

          <div className="ic-sheet-section">
            <span className="ic-sheet-label">Qual o seu objetivo imediato?</span>
            <div className="ic-pill-row">
              {MODAL_PILLS.map((pill) => (
                <button
                  key={pill}
                  type="button"
                  onClick={() => setSelectedObjective(pill)}
                  className={`ic-obj-pill ${selectedObjective === pill ? 'is-active' : ''}`}
                >
                  {pill}
                </button>
              ))}
            </div>
          </div>

          <div className="ic-sheet-section">
            <label className="ic-sheet-label" htmlFor="ic-sheet-name">
              Seu nome ou empresa (opcional)
            </label>
            <input
              id="ic-sheet-name"
              type="text"
              value={leadName}
              onChange={(e) => setLeadName(e.target.value)}
              placeholder="Ex.: Studio Norte"
              className="ic-sheet-input"
            />
          </div>

          <div className="ic-sheet-preview">
            <span>Prévia da mensagem:</span>
            <p>“{finalMsg}”</p>
          </div>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.preventDefault();
              onToast(`WhatsApp aberto (${selectedObjective})`);
            }}
            className="ic-solid-cta"
          >
            <span>Continuar no WhatsApp</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      );

      if (isLive) {
        return <div className="ic-live-sheet-wrap">{sheetContent}</div>;
      }

      return (
        <div className="ic-wrap" style={{ ['--ic-r' as string]: radius }}>
          <div className="ic-sheet-launcher-card">
            <div className="ic-sheet-launcher-head">
              <span className="ic-kicker">GATILHOS CONTEXTUAIS (data-open-modal)</span>
              <p className="ic-desc">
                Clique em qualquer botão abaixo para abrir o Command Sheet sólido adaptado ao contexto:
              </p>
              <div className="ic-launcher-btns">
                <button
                  type="button"
                  data-open-modal="start"
                  onClick={() =>
                    openCommandSheet(
                      'Iniciar implementação imediata',
                      'Olá! Vim pelo botão Começar na barra superior.',
                      'Navbar · Começar'
                    )
                  }
                  className="ic-trigger-btn"
                >
                  Começar (Navbar)
                </button>
                <button
                  type="button"
                  data-open-modal="unify"
                  onClick={() =>
                    openCommandSheet(
                      'Unificar estrutura e reduzir custos',
                      'Olá! Vim pelo Comparativo e quero unificar minha operação.',
                      'Comparador · Unificar agora'
                    )
                  }
                  className="ic-trigger-btn is-secondary"
                >
                  Unificar agora (Comparador)
                </button>
              </div>
            </div>

            {sheetOpen ? (
              <div className="ic-inline-sheet-overlay">{sheetContent}</div>
            ) : (
              <div className="ic-sheet-placeholder">
                <span>Command Sheet pronto · pressione um gatilho acima ou clique em Simular</span>
              </div>
            )}
          </div>
        </div>
      );
    }

    // 4. Cartão VIP 3D ("Anodized Black Card")
    case 'ic-black-card-3d':
      return (
        <div className="ic-wrap ic-card3d-stage">
          <div
            ref={card3dRef}
            className="ic-black-perspective"
            onPointerMove={handleCardMove}
            onPointerDown={handleCardMove}
            onPointerLeave={resetCardTilt}
            onPointerCancel={resetCardTilt}
          >
            <button
              type="button"
              onClick={() => {
                const next = !cardFlipped;
                setCardFlipped(next);
                onToast(next ? 'Verso revelado: Código VIP-0482-BR' : 'Frente do Passe VIP');
              }}
              aria-pressed={cardFlipped}
              aria-label="Cartão VIP 3D Anodizado. Clique para girar 180 graus"
              className={`ic-anodized-card ${cardFlipped ? 'is-flipped' : ''}`}
              style={{
                transform: `rotateX(${cardTilt.rx}deg) rotateY(${
                  cardFlipped ? 180 + cardTilt.ry : cardTilt.ry
                }deg)`,
                ['--fx' as string]: `${cardTilt.fx}%`,
                ['--fy' as string]: `${cardTilt.fy}%`,
              }}
            >
              <span className="ic-card-face is-front">
                <span className="ic-anodized-top">
                  <span className="ic-metal-chip" aria-hidden="true">
                    <span />
                  </span>
                  <span className="ic-metal-deboss">MEMBRO FUNDADOR · 0482</span>
                </span>

                <span className="ic-anodized-center">
                  <strong className="ic-metal-foil-text">ANODIZED ACCESS</strong>
                  <span className="ic-anodized-sub">Passe Físico-Digital · Prioridade Vitalícia</span>
                </span>

                <span className="ic-anodized-foot">
                  <span className="ic-metal-deboss">CLIQUE PARA GIRAR 180°</span>
                  <span className="ic-metal-serial">2026 / BR</span>
                </span>
              </span>

              <span className="ic-card-face is-back">
                <span className="ic-mag-strip" aria-hidden="true" />
                <span className="ic-back-body">
                  <span className="ic-back-code">
                    <small>CHAVE DE ACESSO</small>
                    <strong className="ic-metal-foil-text">VIP-0482-BR</strong>
                  </span>
                  <ul className="ic-back-perks">
                    <li>• Atendimento direto sem fila</li>
                    <li>• Atualizações de componentes inclusas</li>
                    <li>• Licença comercial multi-domínio</li>
                  </ul>
                </span>
              </span>
            </button>
          </div>
          <span className="ic-card-hint">
            Passe o cursor para inclinar · clique no cartão para girar 180°
          </span>
        </div>
      );

    // 5. Abas Interativas com Cápsula Deslizante (Segmented Control)
    case 'ic-segmented-tabs': {
      const currentTab = SEGMENTED_TABS[activeTabIdx];
      return (
        <div className="ic-wrap" style={{ ['--ic-r' as string]: radius }}>
          <div className="ic-seg-card">
            <div className="ic-seg-track" role="tablist" aria-label="Especificações do sistema">
              <div
                className="ic-seg-indicator"
                style={{
                  transform: `translateX(${activeTabIdx * 100}%)`,
                }}
                aria-hidden="true"
              />
              {SEGMENTED_TABS.map((tab, idx) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTabIdx === idx}
                  onClick={() => setActiveTabIdx(idx)}
                  className={`ic-seg-btn ${activeTabIdx === idx ? 'is-active' : ''}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="ic-seg-panel" key={currentTab.id}>
              <h4 className="ic-title">{currentTab.title}</h4>
              <p className="ic-desc">{currentTab.desc}</p>
              <div className="ic-seg-metrics">
                {currentTab.metrics.map((m) => (
                  <div key={m.k} className="ic-seg-metric-box">
                    <span>{m.k}</span>
                    <strong className="ic-mono-num">{m.v}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // 6. Notificação Toast Discreta de Prova Social
    case 'ic-proof-toast': {
      const toastEl = (
        <div
          key={toastRunKey}
          className={`ic-proof-toast ${toastVisible ? 'is-visible' : 'is-hidden'}`}
          role="status"
          aria-live="polite"
        >
          <div className="ic-toast-main">
            <span className="ic-toast-badge" aria-hidden="true">
              ✓
            </span>
            <div className="ic-toast-copy">
              <div className="ic-toast-top">
                <strong>Marina Costa · São Paulo</strong>
                <span>há 2 min</span>
              </div>
              <p>Ativou o Plano Completo e gerou o pacote final</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setToastVisible(false);
                if (isLive && onDismissLive) onDismissLive();
              }}
              aria-label="Fechar notificação"
              className="ic-toast-close"
            >
              ×
            </button>
          </div>
          <div className="ic-toast-progress" aria-hidden="true">
            <span key={toastRunKey} className="ic-toast-progress-fill" />
          </div>
        </div>
      );

      if (isLive) {
        return toastEl;
      }

      return (
        <div className="ic-wrap ic-toast-stage" style={{ ['--ic-r' as string]: radius }}>
          {toastEl}
          <button
            type="button"
            onClick={triggerProofToast}
            className="ic-trigger-btn is-secondary"
          >
            Simular Toast
          </button>
        </div>
      );
    }

    // 7. Interruptor de Cenário "Antes vs. Depois" (Hardware State Switch)
    case 'ic-hardware-switch':
      return (
        <div className="ic-wrap" style={{ ['--ic-r' as string]: radius }}>
          <section className="ic-hw-card" aria-label="Interruptor Antes e Depois">
            <div className="ic-hw-header">
              <span className="ic-kicker">CHAVE MECÂNICA DE CENÁRIO</span>
              <button
                type="button"
                role="switch"
                aria-checked={isAfterState}
                onClick={() => setIsAfterState((v) => !v)}
                className={`ic-hw-switch ${isAfterState ? 'is-on' : ''}`}
              >
                <span className={!isAfterState ? 'is-selected' : ''}>Cenário Comum</span>
                <span className="ic-hw-rail" aria-hidden="true">
                  <span className="ic-hw-thumb" />
                </span>
                <span className={isAfterState ? 'is-selected' : ''}>Nossa Estrutura</span>
              </button>
            </div>

            <div className="ic-hw-grid">
              <div className="ic-hw-cell">
                <span>CUSTO MENSAL</span>
                <strong className="ic-mono-num">
                  {isAfterState ? 'R$ 890' : 'R$ 4.200'}
                </strong>
                <small>{isAfterState ? '78% de economia direta' : '5 ferramentas fragmentadas'}</small>
              </div>
              <div className="ic-hw-cell">
                <span>PRAZO DE ENTREGA</span>
                <strong className="ic-mono-num">
                  {isAfterState ? '2 horas' : '21 dias'}
                </strong>
                <small>{isAfterState ? 'Montagem modular imediata' : 'Retrabalho manual de código'}</small>
              </div>
              <div className="ic-hw-cell">
                <span>STATUS OPERACIONAL</span>
                <strong className={`ic-hw-status ${isAfterState ? 'is-ok' : 'is-warn'}`}>
                  <span className="ic-hw-led" aria-hidden="true" />
                  {isAfterState ? 'Estável · 98/100' : 'Oscilante · 61/100'}
                </strong>
                <small>{isAfterState ? 'Sem dependências pesadas' : 'Gargalos no mobile touch'}</small>
              </div>
            </div>
          </section>
        </div>
      );

    // 8. Inspetor de Recursos em Tela Dividida (Interactive Split Inspector)
    case 'ic-split-inspector': {
      const feat = INSPECTOR_FEATURES[inspectorIdx];
      return (
        <div className="ic-wrap" style={{ ['--ic-r' as string]: radius }}>
          <section className="ic-inspector-shell" aria-label="Inspetor de Recursos">
            <div className="ic-inspector-nav" role="tablist">
              <div
                className="ic-inspector-indicator"
                style={{ transform: `translateY(${inspectorIdx * 100}%)` }}
                aria-hidden="true"
              />
              {INSPECTOR_FEATURES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={inspectorIdx === idx}
                  onClick={() => setInspectorIdx(idx)}
                  className={`ic-inspector-row ${inspectorIdx === idx ? 'is-active' : ''}`}
                >
                  <span className="ic-mono-num">{item.code}</span>
                  <span>{item.name}</span>
                </button>
              ))}
            </div>

            <div className="ic-inspector-pane" key={feat.id}>
              <div className="ic-pane-head">
                <span className="ic-kicker">{feat.tag}</span>
                <span className="ic-pane-code">MOD-{feat.code}</span>
              </div>
              <h4 className="ic-title">{feat.name}</h4>
              <p className="ic-desc">{feat.summary}</p>

              <div className="ic-pane-bars" aria-hidden="true">
                {feat.bars.map((val, bi) => (
                  <div key={bi} className="ic-bar-col">
                    <div className="ic-bar-fill" style={{ height: `${val}%` }} />
                  </div>
                ))}
              </div>

              <div className="ic-pane-stats">
                <div>
                  <span>LATÊNCIA</span>
                  <strong className="ic-mono-num">{feat.latency}</strong>
                </div>
                <div>
                  <span>CONFIABILIDADE</span>
                  <strong className="ic-mono-num">{feat.uptime}</strong>
                </div>
              </div>
            </div>
          </section>
        </div>
      );
    }

    // 9. Barra Contextual de Leitura & Conversão (Dynamic Scroll Pill)
    case 'ic-dynamic-scroll-pill': {
      const r = 13;
      const circ = 2 * Math.PI * r;
      const offset = circ - (scrollPillPct / 100) * circ;

      const pillBar = (
        <div className="ic-scroll-pill">
          <div className="ic-pill-ring-wrap">
            <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
              <circle
                cx="17"
                cy="17"
                r={r}
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="2.5"
              />
              <circle
                cx="17"
                cy="17"
                r={r}
                fill="none"
                stroke="var(--text-primary)"
                strokeWidth="2.5"
                strokeDasharray={circ}
                strokeDashoffset={offset}
                strokeLinecap="round"
                transform="rotate(-90 17 17)"
              />
            </svg>
            <span className="ic-mono-num">{scrollPillPct}%</span>
          </div>

          <div className="ic-pill-text">
            <span>{pillPhase.eyebrow}</span>
            <strong>{pillPhase.label}</strong>
          </div>

          <button
            type="button"
            onClick={() => {
              if (pillPhase.isFinal) {
                onToast('Direcionando para WhatsApp com contexto de leitura 100%!');
              } else {
                const next = scrollPillPct < 35 ? 55 : 92;
                setScrollPillPct(next);
                if (pillViewportRef.current) {
                  const max =
                    pillViewportRef.current.scrollHeight - pillViewportRef.current.clientHeight;
                  pillViewportRef.current.scrollTo({
                    top: (next / 100) * max,
                    behavior: 'smooth',
                  });
                }
              }
            }}
            className={`ic-pill-cta ${pillPhase.isFinal ? 'is-final' : ''}`}
          >
            {pillPhase.cta}
          </button>
        </div>
      );

      if (isLive) {
        return (
          <div className="ic-live-pill-stack">
            <div className="ic-live-pill-scrubber">
              <span>Progresso simulado</span>
              <input
                type="range"
                min={0}
                max={100}
                value={scrollPillPct}
                onChange={(e) => setScrollPillPct(Number(e.target.value))}
                aria-label="Simular progresso de leitura"
              />
              <strong className="ic-mono-num">{scrollPillPct}%</strong>
            </div>
            {pillBar}
          </div>
        );
      }

      return (
        <div className="ic-wrap" style={{ ['--ic-r' as string]: radius }}>
          <div className="ic-pill-demo-box">
            <div
              ref={pillViewportRef}
              onScroll={handlePillViewportScroll}
              className="ic-pill-mini-scroll"
            >
              <div className="ic-pill-mini-article">
                <p>
                  <strong>01. Visão Geral:</strong> Role este painel ou clique no CTA da cápsula para acompanhar a mudança de contexto em tempo real.
                </p>
                <p>
                  <strong>02. Arquitetura:</strong> Entre 35% e 74% de leitura, a barra muda para o estágio técnico de comparação.
                </p>
                <p>
                  <strong>03. Fechamento:</strong> Ao atingir 75%+, a cápsula consolida a intenção e libera o CTA direto para WhatsApp.
                </p>
              </div>
            </div>
            {pillBar}
          </div>
        </div>
      );
    }

    // 10. Dock Flutuante de Ação Rápida (Quick Action Bar)
    case 'ic-quick-dock':
      return (
        <div className="ic-wrap" style={{ ['--ic-r' as string]: radius }}>
          <nav className="ic-quick-dock" aria-label="Dock de ação rápida">
            <button
              type="button"
              onClick={() => onToast('Abrindo atendimento rápido no WhatsApp')}
              className="ic-dock-action is-primary"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
              </svg>
              <span>WhatsApp</span>
              <kbd>W</kbd>
            </button>

            <span className="ic-dock-sep" aria-hidden="true" />

            <button
              type="button"
              onClick={handleCopyContact}
              className="ic-dock-action"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              <span>{copiedContact ? 'Copiado!' : 'Copiar'}</span>
              <kbd>C</kbd>
            </button>

            <button
              type="button"
              onClick={() => onToast('Navegando para seção de Planos')}
              className="ic-dock-action"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M3 10h18" />
              </svg>
              <span>Planos</span>
              <kbd>P</kbd>
            </button>

            <span className="ic-dock-sep" aria-hidden="true" />

            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                onToast('Voltando ao topo da página');
              }}
              aria-label="Voltar ao topo"
              className="ic-dock-action"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m18 15-6-6-6 6" />
              </svg>
              <span>Topo</span>
              <kbd>↑</kbd>
            </button>
          </nav>
        </div>
      );

    default:
      return null;
  }
};
