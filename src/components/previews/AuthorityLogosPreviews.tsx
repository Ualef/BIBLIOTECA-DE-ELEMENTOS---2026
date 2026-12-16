import React, { useEffect, useState } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';

interface AuthorityLogosPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
}

const PARTNER_LOGOS = [
  {
    name: 'VORTEX',
    tag: 'SaaS Cloud',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <path d="M12 3l8 16H4L12 3z" />
      </svg>
    ),
  },
  {
    name: 'NEXUS PAY',
    tag: 'Fintech',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <rect x="4" y="4" width="7" height="7" rx="1.5" />
        <rect x="13" y="13" width="7" height="7" rx="1.5" />
        <path d="M13 7h7M4 17h7" />
      </svg>
    ),
  },
  {
    name: 'KINETIC',
    tag: 'Logística',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <circle cx="12" cy="12" r="8" />
        <path d="M12 8v8M8 12h8" />
      </svg>
    ),
  },
  {
    name: 'AURA LAB',
    tag: 'Healthtech',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />
      </svg>
    ),
  },
  {
    name: 'ORBITAL',
    tag: 'AI Infra',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-25 12 12)" />
        <circle cx="12" cy="12" r="2.2" fill="currentColor" />
      </svg>
    ),
  },
];

const IMPACT_COUNTERS = [
  { target: 14800, prefix: '+', suffix: '', label: 'Páginas publicadas' },
  { target: 99.98, decimals: 2, prefix: '', suffix: '%', label: 'Disponibilidade SLA' },
  { target: 42, prefix: '+', suffix: '%', label: 'Ganho em conversão' },
  { target: 4.9, decimals: 1, prefix: '', suffix: '/5', label: 'Nota verificada' },
];

const CERTS = [
  { id: 'lgpd', title: 'LGPD Compliant', detail: 'Dados criptografados com conformidade integral à Lei Geral de Proteção de Dados.' },
  { id: 'ssl', title: 'SSL 256-Bit', detail: 'Camada TLS 1.3 dedicada ponta a ponta em todas as transações.' },
  { id: 'iso', title: 'ISO / IEC 27001', detail: 'Infraestrutura auditada trimestralmente com redundância multi-zona.' },
  { id: 'sla', title: 'SLA 99,99%', detail: 'Monitoramento contínuo 24/7 com failover automático.' },
];

const BEFORE_AFTER_MODES = {
  landing: {
    label: 'Landing Page',
    rows: [
      { metric: 'Tempo de carga (4G)', before: '4,2s', after: '0,6s', delta: '-85%' },
      { metric: 'Taxa de conversão', before: '1,4%', after: '4,6%', delta: '+3,2x' },
      { metric: 'Rejeição inicial', before: '64%', after: '29%', delta: '-35 pts' },
    ],
  },
  checkout: {
    label: 'Checkout',
    rows: [
      { metric: 'Conclusão do pedido', before: '41%', after: '78%', delta: '+37 pts' },
      { metric: 'Tempo até pagar', before: '2m 15s', after: '38s', delta: '-72%' },
      { metric: 'Ticket médio', before: 'R$ 197', after: 'R$ 312', delta: '+58%' },
    ],
  },
  whatsapp: {
    label: 'Funil WhatsApp',
    rows: [
      { metric: 'Leads qualificados', before: '22%', after: '74%', delta: '+3,3x' },
      { metric: 'Tempo de resposta', before: '18 min', after: '45s', delta: '-95%' },
      { metric: 'Fechamento em 24h', before: '9%', after: '31%', delta: '+244%' },
    ],
  },
} as const;

const MILESTONES = [
  { year: '2023', stat: '3.200+', title: 'Lançamento da Arquitetura Base', note: 'Primeiros 3.200 projetos migrando para componentes modulares em HTML puro.' },
  { year: '2024', stat: '+38%', title: 'Padrão Especular 1.5px', note: 'Adoção massiva em funis de alta conversão com ganho médio de 38% em cliques.' },
  { year: '2025', stat: 'R$ 29M', title: 'Ecossistema Liquid Glass & Quizzes', note: 'Mais de R$ 29 milhões transacionados diretamente pelos fluxos pré-venda.' },
  { year: '2026', stat: '14.800+', title: 'Referência Nacional em Velocidade', note: 'Presente em SaaS, infoprodutos e marcas digitais de 14 países.' },
];

export const AuthorityLogosPreview: React.FC<AuthorityLogosPreviewProps> = ({
  templateKey,
  config,
  theme,
  onToast,
}) => {
  const radius = config.radius ?? '16px';
  const speed = config.speed ?? '3.8s';
  const intensity = config.intensity ?? 'medium';

  const [marqueePaused, setMarqueePaused] = useState(false);
  const [counterProgress, setCounterProgress] = useState(1);
  const [counterTrigger, setCounterTrigger] = useState(0);
  const [activeCertIdx, setActiveCertIdx] = useState(0);
  const [baTab, setBaTab] = useState<'landing' | 'checkout' | 'whatsapp'>('landing');
  const [milestoneIdx, setMilestoneIdx] = useState(3);

  useEffect(() => {
    if (templateKey !== 'auth-impact-counters') return;
    let frameId = 0;
    const start = performance.now();
    const duration = 950;
    setCounterProgress(0);
    const tick = (now: number) => {
      const raw = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - raw, 3);
      setCounterProgress(eased);
      if (raw < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [templateKey, counterTrigger]);

  const peakColor =
    intensity === 'strong'
      ? theme === 'light'
        ? 'rgba(15, 17, 21, 0.96)'
        : 'rgba(255, 255, 255, 0.98)'
      : intensity === 'subtle'
      ? theme === 'light'
        ? 'rgba(15, 17, 21, 0.42)'
        : 'rgba(255, 255, 255, 0.48)'
      : theme === 'light'
      ? 'rgba(15, 17, 21, 0.78)'
      : 'rgba(255, 255, 255, 0.85)';

  const authVars = {
    '--auth-radius': radius,
    '--auth-spd': speed,
    '--auth-peak': peakColor,
  } as React.CSSProperties;

  switch (templateKey) {
    // 1. Faixa Estática de Logotipos com Grade 1px
    case 'auth-logo-grid-static':
      return (
        <section className="auth-box" style={authVars}>
          <div className="auth-top-label">EMPRESAS & TIMES QUE CONFIAM EM NOSSA ARQUITETURA</div>
          <div className="auth-logo-grid">
            {PARTNER_LOGOS.map((logo) => (
              <div key={logo.name} className="auth-logo-cell" title={`${logo.name} · ${logo.tag}`}>
                <span className="auth-logo-mark">{logo.icon}</span>
                <span className="auth-logo-name">{logo.name}</span>
              </div>
            ))}
          </div>
        </section>
      );

    // 2. Carrossel Infinito de Parceiros com Máscara Lateral
    case 'auth-logo-marquee-smooth':
      return (
        <section className="auth-box" style={authVars}>
          <div className="auth-head-row">
            <span className="auth-top-label">PARCEIROS EM PRODUÇÃO DIÁRIA</span>
            <button
              type="button"
              className="auth-mini-btn"
              onClick={() => setMarqueePaused((p) => !p)}
            >
              {marqueePaused ? 'Retomar' : 'Pausar'}
            </button>
          </div>
          <div className={`auth-marquee-mask ${marqueePaused ? 'is-paused' : ''}`}>
            <div className="auth-marquee-track">
              {[...PARTNER_LOGOS, ...PARTNER_LOGOS].map((logo, idx) => (
                <div key={`${logo.name}-${idx}`} className="auth-marquee-item">
                  {logo.icon}
                  <span>{logo.name}</span>
                  <small>{logo.tag}</small>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    // 3. Grade de Métricas de Impacto com Contadores Animados
    case 'auth-impact-counters':
      return (
        <section className="auth-box" style={authVars}>
          <div className="auth-head-row">
            <span className="auth-top-label">MÉTRICAS VERIFICADAS DE IMPACTO</span>
            <button
              type="button"
              className="auth-mini-btn"
              onClick={() => {
                setCounterTrigger((c) => c + 1);
                onToast('Contadores reiniciados.');
              }}
            >
              ↻ Animar novamente
            </button>
          </div>
          <div className="auth-kpi-grid">
            {IMPACT_COUNTERS.map((kpi) => {
              const current = kpi.target * counterProgress;
              const formatted = kpi.decimals
                ? current.toFixed(kpi.decimals).replace('.', ',')
                : Math.round(current).toLocaleString('pt-BR');
              return (
                <div key={kpi.label} className="auth-kpi-card">
                  <strong className="auth-kpi-val tabular-nums">
                    {kpi.prefix}
                    {formatted}
                    {kpi.suffix}
                  </strong>
                  <span className="auth-kpi-lbl">{kpi.label}</span>
                </div>
              );
            })}
          </div>
        </section>
      );

    // 4. Selos de Imprensa & Premiações em Liquid Glass
    case 'auth-press-glass-badges':
      return (
        <section className="auth-glass-wrap" style={authVars}>
          <div className="auth-press-header">DESTAQUE NA IMPRENSA & ANÁLISES INDEPENDENTES</div>
          <div className="auth-press-grid">
            {[
              { pub: 'TechReview', quote: '“Referência em velocidade e clareza acima da dobra.”' },
              { pub: 'ProductWeekly', quote: '“Acabamento comparável aos melhores SaaS globais.”' },
              { pub: 'SaaSIndex', quote: '“Líder em ganho real de conversão B2B.”' },
            ].map((item) => (
              <div key={item.pub} className="auth-press-glass-card">
                <span className="auth-press-pub">{item.pub}</span>
                <p className="auth-press-quote">{item.quote}</p>
              </div>
            ))}
          </div>
        </section>
      );

    // 5. Barra de Certificações & Segurança com Reflexo 1.5px
    case 'auth-certifications-specular': {
      const curr = CERTS[activeCertIdx];
      return (
        <section className="auth-box auth-specular-box" style={authVars}>
          <div className="auth-head-row">
            <span className="auth-top-label">CONFORMIDADE & SEGURANÇA AUDITADA</span>
            <span className="auth-verified-tag">✓ Verificado 2026</span>
          </div>
          <div className="auth-cert-row">
            {CERTS.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                className={`auth-cert-pill ${activeCertIdx === idx ? 'is-active' : ''}`}
                onClick={() => setActiveCertIdx(idx)}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                <span>{c.title}</span>
              </button>
            ))}
          </div>
          <p className="auth-cert-detail">{curr.detail}</p>
        </section>
      );
    }

    // 6. Bloco "Antes vs Depois" em Números com Deltas Destacados
    case 'auth-before-after-numbers': {
      const current = BEFORE_AFTER_MODES[baTab];
      return (
        <section className="auth-box" style={authVars}>
          <div className="auth-head-row">
            <span className="auth-top-label">COMPARATIVO ANTES VS. DEPOIS EM NÚMEROS</span>
            <div className="auth-seg-tabs" role="tablist">
              {(Object.keys(BEFORE_AFTER_MODES) as Array<'landing' | 'checkout' | 'whatsapp'>).map(
                (key) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={baTab === key}
                    className={`auth-seg-tab ${baTab === key ? 'is-active' : ''}`}
                    onClick={() => setBaTab(key)}
                  >
                    {BEFORE_AFTER_MODES[key].label}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="auth-ba-list">
            {current.rows.map((row) => (
              <div key={row.metric} className="auth-ba-row">
                <span className="auth-ba-metric">{row.metric}</span>
                <div className="auth-ba-nums">
                  <span className="auth-ba-before tabular-nums">{row.before}</span>
                  <span className="auth-ba-arrow" aria-hidden="true">→</span>
                  <strong className="auth-ba-after tabular-nums">{row.after}</strong>
                  <span className="auth-ba-delta tabular-nums">{row.delta}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    // 7. Mosaico Bento de Autoridade (Número Gigante + Provas Laterais)
    case 'auth-bento-kpi-mosaic':
      return (
        <section className="auth-bento-grid" style={authVars}>
          <div className="auth-bento-hero">
            <span className="auth-top-label">VOLUME PROCESSADO</span>
            <strong className="auth-bento-big tabular-nums">R$ 48M+</strong>
            <p className="auth-bento-sub">
              Movimentados pelos projetos publicados com nossa estrutura visual e fluxos de conversão.
            </p>
          </div>
          <div className="auth-bento-side">
            <div className="auth-bento-mini">
              <strong className="tabular-nums">14 países</strong>
              <span>Equipes usando diariamente</span>
            </div>
            <div className="auth-bento-mini">
              <strong className="tabular-nums">11 dias</strong>
              <span>Payback médio após implementação</span>
            </div>
            <div className="auth-bento-mini">
              <strong className="tabular-nums">94,2%</strong>
              <span>Taxa anual de retenção ativa</span>
            </div>
          </div>
        </section>
      );

    // 8. Linha de Marcos & Reconhecimento Anual
    case 'auth-split-authority-timeline':
    default: {
      const m = MILESTONES[milestoneIdx];
      return (
        <section className="auth-box" style={authVars}>
          <div className="auth-head-row">
            <span className="auth-top-label">EVOLUÇÃO & MARCOS DE AUTORIDADE</span>
            <div className="auth-year-pills">
              {MILESTONES.map((item, idx) => (
                <button
                  key={item.year}
                  type="button"
                  className={`auth-year-pill tabular-nums ${milestoneIdx === idx ? 'is-active' : ''}`}
                  onClick={() => setMilestoneIdx(idx)}
                >
                  {item.year}
                </button>
              ))}
            </div>
          </div>
          <div className="auth-milestone-card">
            <div className="auth-milestone-stat tabular-nums">{m.stat}</div>
            <div className="auth-milestone-info">
              <strong>{m.title}</strong>
              <p>{m.note}</p>
            </div>
          </div>
        </section>
      );
    }
  }
};
