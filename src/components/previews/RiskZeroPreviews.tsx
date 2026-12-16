import React, { useEffect, useRef, useState } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';

interface RiskZeroPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
}

const ThinCheckIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const ThinShieldIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 2.5 4.5 5.5v6.2c0 5.1 3.2 8.9 7.5 10.3 4.3-1.4 7.5-5.2 7.5-10.3V5.5L12 2.5Z" />
    <path d="m9 12.2 2 2 4-4.2" />
  </svg>
);

const ThinLockIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="4" y="11" width="16" height="10" rx="2.5" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

const ThinBoltIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M13 2 4.5 13.5H12l-1 8.5 8.5-11.5H12L13 2Z" />
  </svg>
);

const EMBLEM_PERIODS = {
  '7': {
    days: '07',
    tag: 'GARANTIA INCONDICIONAL',
    headline: '7 dias para testar sem risco',
    desc: 'Explore cada recurso com tranquilidade. Se não fizer sentido para você, devolvemos 100% em 1 clique.',
  },
  '15': {
    days: '15',
    tag: 'PROTEÇÃO ESTENDIDA',
    headline: '15 dias de validação completa',
    desc: 'Duas semanas inteiras para aplicar no seu projeto. Reembolso integral direto na sua conta sem perguntas.',
  },
  '30': {
    days: '30',
    tag: 'COMPROMISSO MÁXIMO',
    headline: '30 dias de risco zero garantido',
    desc: 'Um mês completo para comprovar resultados reais na prática. Caso não supere suas expectativas, estorno total.',
  },
} as const;

const TIMELINE_STEPS = [
  {
    day: 'Dia 01',
    title: 'Acesso completo',
    summary: 'Liberação imediata de toda a plataforma, módulos e bônus após a confirmação.',
    meta: 'Cobertura ativa a partir do primeiro segundo',
  },
  {
    day: 'Dia 06',
    title: 'Lembrete antes do prazo',
    summary: 'Você recebe uma notificação transparente 24h antes do encerramento da garantia.',
    meta: 'Transparência ativa — nenhuma renovação surpresa',
  },
  {
    day: 'Dia 07',
    title: 'Reembolso em 1 clique',
    summary: 'Se decidir não continuar, basta acionar o botão no painel para estorno automático de 100%.',
    meta: 'Sem ligações, formulários ou retenção',
  },
] as const;

const FINE_PRINT_TERMS = [
  {
    title: 'Solicitação instantânea pelo painel',
    detail: 'Um clique dentro da sua área de membro encerra a assinatura e inicia o estorno.',
  },
  {
    title: 'Devolução de 100% no mesmo meio',
    detail: 'Pix compensado em minutos ou estorno integral lançado direto na fatura do cartão.',
  },
  {
    title: 'Zero perguntas ou justificativas',
    detail: 'Você não precisa enviar e-mails, gravar vídeos nem conversar com atendentes.',
  },
] as const;

export const RiskZeroPreview: React.FC<RiskZeroPreviewProps> = ({
  templateKey,
  config,
  onToast,
}) => {
  const radius = config.radius ?? '18px';
  const speed = config.speed ?? '4s';
  const intensity = config.intensity ?? 'medium';

  // 1. Specular Emblem state
  const [selectedDays, setSelectedDays] = useState<'7' | '15' | '30'>('7');

  // 3. Timeline state
  const [activeStep, setActiveStep] = useState<number>(0);

  // 4. Liquid Wallet 3D Tilt state
  const walletRef = useRef<HTMLDivElement | null>(null);
  const [walletTilt, setWalletTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35 });

  // 5. Refund Simulator state
  const [simState, setSimState] = useState<'idle' | 'processing' | 'done'>('idle');
  const simTimerRef = useRef<number | null>(null);

  // 7. Dual Protection focus state
  const [activeLayer, setActiveLayer] = useState<0 | 1>(1);

  // 9. Zero Fine Print accordion state
  const [termsOpen, setTermsOpen] = useState(false);

  // 10. Inline Glass Pill popover state
  const [pillOpen, setPillOpen] = useState(false);
  const pillRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (simTimerRef.current) window.clearTimeout(simTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!pillOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (pillRef.current && !pillRef.current.contains(e.target as Node)) {
        setPillOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [pillOpen]);

  const maxTilt = intensity === 'strong' ? 14 : intensity === 'subtle' ? 6 : 10;

  const handleWalletMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = walletRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setWalletTilt({
      rx: Number((-(ny - 0.5) * maxTilt * 2).toFixed(2)),
      ry: Number(((nx - 0.5) * maxTilt * 2).toFixed(2)),
      gx: Math.round(nx * 100),
      gy: Math.round(ny * 100),
    });
  };

  const resetWalletTilt = () => setWalletTilt({ rx: 0, ry: 0, gx: 50, gy: 35 });

  const startRefundSim = () => {
    if (simState === 'processing') return;
    if (simTimerRef.current) window.clearTimeout(simTimerRef.current);
    setSimState('processing');
    simTimerRef.current = window.setTimeout(() => {
      setSimState('done');
      onToast('Simulação concluída: estorno aprovado em 1 clique.');
    }, 950);
  };

  const resetRefundSim = () => {
    if (simTimerRef.current) window.clearTimeout(simTimerRef.current);
    setSimState('idle');
  };

  switch (templateKey) {
    // 1. Emblema Especular de Garantia (7 / 15 / 30 Dias)
    case 'rz-specular-emblem': {
      const period = EMBLEM_PERIODS[selectedDays];
      return (
        <div
          className="rz-wrap"
          style={{
            ['--rz-r' as string]: radius,
            ['--rz-spd' as string]: speed,
          }}
        >
          <div className="rz-emblem-card">
            <div className="rz-period-switch" role="tablist" aria-label="Prazo de garantia">
              {(['7', '15', '30'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  role="tab"
                  aria-selected={selectedDays === opt}
                  onClick={() => setSelectedDays(opt)}
                  className={`rz-period-btn ${selectedDays === opt ? 'is-active' : ''}`}
                >
                  {opt} dias
                </button>
              ))}
            </div>

            <div className="rz-medallion" aria-hidden="true">
              <span className="rz-medallion-num">{period.days}</span>
              <span className="rz-medallion-unit">DIAS</span>
            </div>

            <span className="rz-eyebrow">{period.tag}</span>
            <h4 className="rz-heading">{period.headline}</h4>
            <p className="rz-copy">{period.desc}</p>
          </div>
        </div>
      );
    }

    // 2. Card Split Horizontal Risco Zero
    case 'rz-split-horizontal':
      return (
        <div
          className="rz-wrap"
          style={{
            ['--rz-r' as string]: radius,
            ['--rz-spd' as string]: speed,
          }}
        >
          <article className="rz-split-card" aria-label="Garantia Risco Zero">
            <div className="rz-split-left">
              <span className="rz-pill-tag">Proteção Total</span>
              <div className="rz-split-metric">
                <span className="rz-split-num">07</span>
                <span className="rz-split-label">DIAS DE TESTE LIVRE</span>
              </div>
              <span className="rz-split-sub">Cobertura integral 100%</span>
            </div>

            <div className="rz-split-divider" aria-hidden="true" />

            <div className="rz-split-right">
              <h4 className="rz-heading">Compromisso de devolução integral</h4>
              <p className="rz-copy">
                Se dentro de 7 dias você sentir que o sistema não elevou seu padrão de entrega, reembolsamos cada centavo sem burocracia.
              </p>
              <div className="rz-verified-sign">
                <span className="rz-verified-badge">
                  <ThinCheckIcon size={12} />
                  <span>Selo Verificado</span>
                </span>
                <span className="rz-signature-line">Protocolo #RZ-100 · Garantia Direta</span>
              </div>
            </div>
          </article>
        </div>
      );

    // 3. Régua de Transparência Interativa (Timeline 3 Marcos)
    case 'rz-timeline-milestones': {
      const current = TIMELINE_STEPS[activeStep];
      const progressPct = activeStep === 0 ? '8%' : activeStep === 1 ? '50%' : '100%';
      return (
        <div
          className="rz-wrap"
          style={{
            ['--rz-r' as string]: radius,
            ['--rz-progress' as string]: progressPct,
          }}
        >
          <div className="rz-timeline-card">
            <div className="rz-timeline-head">
              <span className="rz-eyebrow">TRANSPARÊNCIA PASSO A PASSO</span>
              <span className="rz-step-counter">
                Marco 0{activeStep + 1} / 0{TIMELINE_STEPS.length}
              </span>
            </div>

            <div className="rz-timeline-track" role="tablist" aria-label="Marcos da garantia">
              <div className="rz-timeline-rail" aria-hidden="true">
                <div className="rz-timeline-rail-fill" />
              </div>

              {TIMELINE_STEPS.map((step, idx) => {
                const isActive = activeStep === idx;
                const isDone = idx <= activeStep;
                return (
                  <button
                    key={step.day}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveStep(idx)}
                    className={`rz-milestone-btn ${isActive ? 'is-active' : ''} ${
                      isDone ? 'is-reached' : ''
                    }`}
                  >
                    <span className="rz-milestone-node" aria-hidden="true" />
                    <span className="rz-milestone-day">{step.day}</span>
                    <span className="rz-milestone-name">{step.title}</span>
                  </button>
                );
              })}
            </div>

            <div className="rz-timeline-detail" key={current.day}>
              <div className="rz-detail-top">
                <strong>
                  {current.day} · {current.title}
                </strong>
                <span>{current.meta}</span>
              </div>
              <p>{current.summary}</p>
            </div>
          </div>
        </div>
      );
    }

    // 4. Passe de Garantia Liquid Glass (Wallet Card)
    case 'rz-liquid-wallet':
      return (
        <div
          className="rz-wrap rz-wallet-stage"
          style={{ ['--rz-spd' as string]: speed }}
        >
          <div
            ref={walletRef}
            className="rz-wallet-perspective"
            onPointerMove={handleWalletMove}
            onPointerDown={handleWalletMove}
            onPointerLeave={resetWalletTilt}
            onPointerCancel={resetWalletTilt}
          >
            <article
              className="rz-wallet-card"
              aria-label="Passe de Garantia Liquid Glass"
              style={{
                transform: `rotateX(${walletTilt.rx}deg) rotateY(${walletTilt.ry}deg)`,
                ['--wx' as string]: `${walletTilt.gx}%`,
                ['--wy' as string]: `${walletTilt.gy}%`,
              }}
            >
              <div className="rz-wallet-top">
                <span className="rz-wallet-brand">
                  <ThinShieldIcon size={15} />
                  <span>PASS RISCO ZERO</span>
                </span>
                <span className="rz-wallet-status">
                  <span className="rz-status-dot" aria-hidden="true" />
                  COBERTURA ATIVA
                </span>
              </div>

              <div className="rz-wallet-center">
                <div className="rz-wallet-days">07 DIAS</div>
                <p>Proteção incondicional Apple-style de reembolso imediato sem fricção.</p>
              </div>

              <div className="rz-wallet-foot">
                <div>
                  <span className="rz-wf-label">MODALIDADE</span>
                  <strong className="rz-wf-val">100% Reembolsável</strong>
                </div>
                <div className="rz-wf-right">
                  <span className="rz-wf-label">ESTORNO</span>
                  <strong className="rz-wf-val">1 Clique · Instantâneo</strong>
                </div>
              </div>
            </article>
          </div>
        </div>
      );

    // 5. Simulador Interativo de Reembolso em 1 Clique
    case 'rz-refund-simulator':
      return (
        <div className="rz-wrap" style={{ ['--rz-r' as string]: radius }}>
          <div className="rz-sim-card">
            <div className="rz-sim-head">
              <div>
                <span className="rz-eyebrow">SIMULAÇÃO AO VIVO</span>
                <h4 className="rz-heading">Reembolso direto em 1 clique</h4>
              </div>
              <span className={`rz-sim-pill is-${simState}`}>
                {simState === 'idle'
                  ? 'Pronto para testar'
                  : simState === 'processing'
                  ? 'Processando...'
                  : '✓ Estornado'}
              </span>
            </div>

            <div className="rz-sim-steps">
              <div className={`rz-sim-step ${simState !== 'idle' ? 'is-done' : ''}`}>
                <span className="rz-sim-dot" />
                <span>Pedido localizado sem formulário</span>
              </div>
              <div className={`rz-sim-step ${simState === 'done' ? 'is-done' : ''}`}>
                <span className="rz-sim-dot" />
                <span>Cancelamento e estorno automático de 100%</span>
              </div>
              <div className={`rz-sim-step ${simState === 'done' ? 'is-done' : ''}`}>
                <span className="rz-sim-dot" />
                <span>Comprovante enviado ao seu e-mail</span>
              </div>
            </div>

            <div className="rz-sim-actions">
              {simState !== 'done' ? (
                <button
                  type="button"
                  onClick={startRefundSim}
                  disabled={simState === 'processing'}
                  className="rz-sim-primary"
                >
                  {simState === 'processing'
                    ? 'Validando solicitação...'
                    : 'Testar fluxo de reembolso'}
                </button>
              ) : (
                <>
                  <div className="rz-sim-receipt">
                    <ThinCheckIcon size={14} />
                    <span>R$ 100% devolvido em 0.9s · Sem atendentes</span>
                  </div>
                  <button
                    type="button"
                    onClick={resetRefundSim}
                    className="rz-sim-reset"
                  >
                    Reiniciar
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      );

    // 6. Card Garantia Condicional de Resultado
    case 'rz-conditional-result':
      return (
        <div
          className="rz-wrap"
          style={{
            ['--rz-r' as string]: radius,
            ['--rz-spd' as string]: speed,
          }}
        >
          <article className="rz-cond-card" aria-label="Garantia Condicional de Resultado">
            <div className="rz-cond-head">
              <div>
                <span className="rz-eyebrow">ALTO VALOR · PERFORMANCE</span>
                <h4 className="rz-heading">Garantia Dupla: Teste + Resultado</h4>
              </div>
              <span className="rz-cond-badge">7D + 60D</span>
            </div>

            <p className="rz-copy">
              Você conta com 7 dias de teste incondicional e mais 60 dias de cobertura baseada em execução objetiva.
            </p>

            <ul className="rz-cond-list">
              <li>
                <span className="rz-check-circle" aria-hidden="true">
                  <ThinCheckIcon size={12} />
                </span>
                <div>
                  <strong>07 dias incondicionais</strong>
                  <span>Cancelamento imediato sem justificativa pelo painel.</span>
                </div>
              </li>
              <li>
                <span className="rz-check-circle" aria-hidden="true">
                  <ThinCheckIcon size={12} />
                </span>
                <div>
                  <strong>60 dias orientados a meta</strong>
                  <span>Aplicou os 4 módulos e não obteve retorno? Devolvemos 100%.</span>
                </div>
              </li>
              <li>
                <span className="rz-check-circle" aria-hidden="true">
                  <ThinCheckIcon size={12} />
                </span>
                <div>
                  <strong>Acompanhamento de ajuste</strong>
                  <span>Revisão técnica 1:1 antes do encerramento do ciclo.</span>
                </div>
              </li>
            </ul>
          </article>
        </div>
      );

    // 7. Card Dupla Proteção (2 Camadas)
    case 'rz-dual-protection':
      return (
        <div
          className="rz-wrap"
          style={{
            ['--rz-r' as string]: radius,
            ['--rz-spd' as string]: speed,
          }}
        >
          <div className="rz-dual-grid">
            <button
              type="button"
              onMouseEnter={() => setActiveLayer(0)}
              onFocus={() => setActiveLayer(0)}
              onClick={() => setActiveLayer(0)}
              aria-pressed={activeLayer === 0}
              className={`rz-dual-card ${activeLayer === 0 ? 'is-focused' : ''}`}
            >
              <div className="rz-dual-top">
                <span className="rz-eyebrow">CAMADA 01</span>
                <span className="rz-dual-days">7 dias</span>
              </div>
              <h4 className="rz-heading">Garantia Incondicional</h4>
              <p className="rz-copy">
                Avalie layout, código e experiência livremente. Se não combinar com o seu padrão, devolução total.
              </p>
              <span className="rz-dual-foot">Sem critérios · 1 clique</span>
            </button>

            <button
              type="button"
              onMouseEnter={() => setActiveLayer(1)}
              onFocus={() => setActiveLayer(1)}
              onClick={() => setActiveLayer(1)}
              aria-pressed={activeLayer === 1}
              className={`rz-dual-card ${activeLayer === 1 ? 'is-focused' : ''}`}
            >
              <div className="rz-dual-top">
                <span className="rz-eyebrow">CAMADA 02</span>
                <span className="rz-dual-days">30 dias</span>
              </div>
              <h4 className="rz-heading">Garantia de Implementação</h4>
              <p className="rz-copy">
                Publique sua primeira página com nosso suporte. Sem ganho de velocidade ou clareza, estorno integral.
              </p>
              <span className="rz-dual-foot">Foco em execução real</span>
            </button>
          </div>
        </div>
      );

    // 8. Faixa Horizontal de Confiança (Checkout Trust Bar)
    case 'rz-checkout-trust-bar':
      return (
        <div className="rz-wrap" style={{ ['--rz-r' as string]: radius }}>
          <div className="rz-trust-bar" role="list" aria-label="Pilares de confiança">
            <div className="rz-trust-item" role="listitem">
              <span className="rz-trust-icon" aria-hidden="true">
                <ThinShieldIcon size={15} />
              </span>
              <div className="rz-trust-meta">
                <strong>Garantia Integral</strong>
                <span>7 dias sem perguntas</span>
              </div>
            </div>

            <div className="rz-trust-sep" aria-hidden="true" />

            <div className="rz-trust-item" role="listitem">
              <span className="rz-trust-icon" aria-hidden="true">
                <ThinLockIcon size={15} />
              </span>
              <div className="rz-trust-meta">
                <strong>Dados Protegidos</strong>
                <span>Criptografia SSL 256-bit</span>
              </div>
            </div>

            <div className="rz-trust-sep" aria-hidden="true" />

            <div className="rz-trust-item" role="listitem">
              <span className="rz-trust-icon" aria-hidden="true">
                <ThinBoltIcon size={15} />
              </span>
              <div className="rz-trust-meta">
                <strong>Acesso Imediato</strong>
                <span>Liberação automática</span>
              </div>
            </div>
          </div>
        </div>
      );

    // 9. Card "Zero Letras Miúdas" (Acordeão Transparente)
    case 'rz-zero-fine-print':
      return (
        <div
          className="rz-wrap"
          style={{
            ['--rz-r' as string]: radius,
            ['--rz-spd' as string]: speed,
          }}
        >
          <article className="rz-fine-card">
            <div className="rz-fine-top">
              <span className="rz-pill-tag">Zero Letras Miúdas</span>
              <span className="rz-fine-code">100% Transparente</span>
            </div>

            <h4 className="rz-heading">
              Você decide com clareza total — sem cláusulas escondidas
            </h4>
            <p className="rz-copy">
              Todas as regras de cancelamento e reembolso cabem em três frases diretas, visíveis antes mesmo da compra.
            </p>

            <button
              type="button"
              aria-expanded={termsOpen}
              onClick={() => setTermsOpen((v) => !v)}
              className={`rz-fine-toggle ${termsOpen ? 'is-open' : ''}`}
            >
              <span>{termsOpen ? 'Ocultar condições completas' : 'Ler condições completas'}</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            <div className={`rz-fine-collapse ${termsOpen ? 'is-open' : ''}`}>
              <div className="rz-fine-collapse-inner">
                <ul className="rz-fine-list">
                  {FINE_PRINT_TERMS.map((term, i) => (
                    <li key={term.title}>
                      <span className="rz-fine-num">0{i + 1}</span>
                      <div>
                        <strong>{term.title}</strong>
                        <span>{term.detail}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        </div>
      );

    // 10. Pílula Compacta de Garantia (Inline Glass Pill)
    case 'rz-inline-glass-pill':
      return (
        <div className="rz-wrap rz-pill-stage" style={{ ['--rz-spd' as string]: speed }}>
          <div
            ref={pillRef}
            className={`rz-inline-pill-anchor ${pillOpen ? 'is-open' : ''}`}
            onMouseEnter={() => setPillOpen(true)}
            onMouseLeave={() => setPillOpen(false)}
          >
            <button
              type="button"
              aria-expanded={pillOpen}
              onClick={() => setPillOpen((v) => !v)}
              className="rz-inline-glass-pill"
            >
              <span className="rz-inline-shield" aria-hidden="true">
                <ThinShieldIcon size={14} />
              </span>
              <span className="rz-inline-label">7 Dias · Risco Zero</span>
              <span className="rz-inline-info" aria-hidden="true">?</span>
            </button>

            <div className="rz-inline-popover" role="tooltip">
              <strong>Reembolso Integral em 1 Clique</strong>
              <p>
                Teste livremente por 7 dias. Se não ficar satisfeito, devolvemos 100% do valor sem perguntas.
              </p>
            </div>
          </div>
          <span className="rz-pill-hint">Passe o cursor ou toque na pílula para ver o popover</span>
        </div>
      );

    default:
      return null;
  }
};
