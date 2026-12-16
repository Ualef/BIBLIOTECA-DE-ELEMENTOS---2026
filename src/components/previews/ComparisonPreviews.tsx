import React, { useCallback, useRef, useState } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';

interface ComparisonPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
}

const XIcon: React.FC<{ size?: number }> = ({ size = 12 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

const CheckIcon: React.FC<{ size?: number }> = ({ size = 12 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const ASYMMETRIC_COMMON = [
  'Estruturas genéricas com código pesado e lento',
  'Dependência de dezenas de plugins desconexos',
  'Falta de contraste e quebras no mobile touch',
  'Suporte lento apenas por fila de tickets',
];

const ASYMMETRIC_OFFICIAL = [
  {
    title: 'Arquitetura em GPU 60fps',
    desc: 'Animações isoladas em transform e opacity sem travamentos.',
  },
  {
    title: 'Acabamento Liquid Glass Dual-Theme',
    desc: 'Adaptação automática entre Escuro Fosco e Claro Cerâmica.',
  },
  {
    title: 'Responsividade Touch-First',
    desc: 'Alvos táteis calibrados e áreas seguras nativas para iOS e Android.',
  },
  {
    title: 'Código Limpo Copiável',
    desc: 'HTML, CSS e JS independentes prontos para produção imediata.',
  },
];

const VS_ROWS = [
  {
    label: 'Velocidade de Entrega',
    left: 'Semanas montando estilos e corrigindo regressões visuais',
    right: 'Implementação imediata em blocos modulares validados',
  },
  {
    label: 'Consistência Visual',
    left: 'Bordas irregulares e mistura de estilos sem hierarquia',
    right: 'Sistema unificado com feixe de 1.5px e contraste AA',
  },
  {
    label: 'Conversão Mobile',
    left: 'Botões comprimidos e tabelas que vazam na horizontal',
    right: 'Fluxo fluido adaptado ao alcance natural do polegar',
  },
  {
    label: 'Manutenção',
    left: 'Dependência rígida de bibliotecas terceiras pesadas',
    right: 'Padrão nativo leve sem dependências externas obrigatórias',
  },
];

const COST_TIERS = {
  solo: {
    label: 'Solo',
    legacyItems: [
      { name: 'Ferramentas avulsas e add-ons', cost: 'R$ 940/mês' },
      { name: 'Retrabalho semanal em ajustes', cost: '12h / sem' },
      { name: 'Perda estimada por abandono mobile', cost: 'R$ 1.250/mês' },
    ],
    legacyTotal: 'R$ 2.190/mês',
    legacyTime: '12h/sem gastas',
    officialCost: 'R$ 390/mês',
    officialTime: '45 min/sem',
    savingPct: '82% de economia',
  },
  equipe: {
    label: 'Equipe',
    legacyItems: [
      { name: 'Assinaturas fragmentadas (5 licenças)', cost: 'R$ 2.650/mês' },
      { name: 'Horas de design e QA manual', cost: '18h / sem' },
      { name: 'Queda de conversão em campanhas', cost: 'R$ 2.200/mês' },
    ],
    legacyTotal: 'R$ 4.850/mês',
    legacyTime: '18h/sem gastas',
    officialCost: 'R$ 890/mês',
    officialTime: '1h30/sem',
    savingPct: '81% de economia',
  },
  escala: {
    label: 'Escala',
    legacyItems: [
      { name: 'Stack múltiplo e integrações pagas', cost: 'R$ 5.900/mês' },
      { name: 'Manutenção dedicada de front-end', cost: '32h / sem' },
      { name: 'Custo de oportunidade em lançamentos', cost: 'R$ 4.400/mês' },
    ],
    legacyTotal: 'R$ 10.300/mês',
    legacyTime: '32h/sem gastas',
    officialCost: 'R$ 1.790/mês',
    officialTime: '2h/sem',
    savingPct: '83% de economia',
  },
} as const;

const MATRIX_ROWS = [
  { criterion: 'Tempo de setup', common: '14 a 21 dias', official: 'Menos de 1 hora' },
  { criterion: 'Performance (LCP)', common: 'Oscilante (62/100)', official: '98/100 nativo' },
  { criterion: 'Suporte Escuro & Claro', common: 'Manual parcial', official: 'Automático em 100%' },
  { criterion: 'Borda Especular 1.5px', common: 'Não incluso', official: 'Incluso em GPU' },
  { criterion: 'Responsividade Touch', common: 'Quebra em 375px', official: 'Fluida 320px–1440px' },
];

const DIY_MODES = {
  geral: {
    diyTitle: 'Fazer Sozinho',
    diyBadge: 'Tentativa & Erro',
    diyPoints: [
      { title: 'Curva de aprendizado longa', detail: 'Dezenas de horas ajustando CSS e estados mobile.' },
      { title: 'Inconsistência entre seções', detail: 'Cada bloco parece feito por uma pessoa diferente.' },
      { title: 'Atraso no lançamento', detail: 'Semana após semana sem colocar a oferta no ar.' },
    ],
    proTitle: 'Com Especialista',
    proBadge: 'Validado',
    proPoints: [
      { title: 'Arquitetura pronta para escalar', detail: 'Componentes testados em produção e toque mobile.' },
      { title: 'Estética de alto padrão', detail: 'Superfícies foscas, Liquid Glass e feixe de 1.5px.' },
      { title: 'Go-live em dias, não meses', detail: 'Foco total em tráfego, oferta e conversão real.' },
    ],
  },
  tempo: {
    diyTitle: 'Fazer Sozinho',
    diyBadge: '~90 dias',
    diyPoints: [
      { title: '42h em layout e prototipagem', detail: 'Refazendo espaçamentos e breakpoints do zero.' },
      { title: '19h depurando safari/iOS', detail: 'Corrigindo blurs e overflows em telas pequenas.' },
      { title: '25h escrevendo interações JS', detail: 'Sliders, acordeões e validações sem acessibilidade.' },
    ],
    proTitle: 'Com Especialista',
    proBadge: '~7 dias',
    proPoints: [
      { title: 'Dia 1–2: Estrutura e Marca', detail: 'Tokens Dark/Light calibrados para seu negócio.' },
      { title: 'Dia 3–5: Blocos de Conversão', detail: 'Comparativos, ofertas e provas sociais integradas.' },
      { title: 'Dia 6–7: QA e Publicação', detail: 'Auditoria completa de performance e lançamento.' },
    ],
  },
  risco: {
    diyTitle: 'Fazer Sozinho',
    diyBadge: 'Risco Alto',
    diyPoints: [
      { title: 'Queda de conversão silenciosa', detail: 'Baixo contraste afasta compradores no mobile.' },
      { title: 'Código frágil em atualizações', detail: 'Efeitos pesados derrubam o FPS em celulares médios.' },
      { title: 'Sem garantia de resultado', detail: 'Todo o custo de oportunidade fica na sua conta.' },
    ],
    proTitle: 'Com Especialista',
    proBadge: 'Risco Mitigado',
    proPoints: [
      { title: 'Contraste WCAG AA auditado', detail: 'Legibilidade impecável em qualquer ambiente de luz.' },
      { title: 'Animações só em GPU', detail: 'Zero reflow ou travamento durante o scroll.' },
      { title: 'Acompanhamento de métricas', detail: 'Ajustes orientados por cliques e taxa de resposta.' },
    ],
  },
} as const;

const JOURNEY_STEPS = [
  {
    step: 'Semana 1',
    common: 'Configuração travada em dezenas de ajustes manuais e layout genérico.',
    official: 'Identidade aplicada, blocos montados e primeira página publicada.',
    delta: '+3x mais rápido',
  },
  {
    step: 'Mês 1',
    common: 'Taxa de rejeição elevada no celular por carregamento pesado e baixo contraste.',
    official: 'Experiência fluida a 60fps elevando retenção e cliques no CTA.',
    delta: '+42% retenção',
  },
  {
    step: 'Mês 3',
    common: 'Retrabalho constante a cada nova campanha ou variação de oferta.',
    official: 'Biblioteca modular replicável em minutos para novos funis.',
    delta: '-75% esforço',
  },
  {
    step: 'Mês 6',
    common: 'Interface datada exigindo reconstrução completa do zero.',
    official: 'Sistema evoluindo continuamente com estética atemporal e escalável.',
    delta: 'Escala contínua',
  },
];

export const ComparisonPreview: React.FC<ComparisonPreviewProps> = ({
  templateKey,
  config,
  theme,
  onToast,
}) => {
  const intensity = config.intensity ?? 'medium';
  const speed = config.speed ?? '4.2s';
  const isLight = theme === 'light';
  const peakColor = isLight
    ? { subtle: 'rgba(0,0,0,0.28)', medium: 'rgba(0,0,0,0.52)', strong: 'rgba(0,0,0,0.86)' }[intensity]
    : { subtle: 'rgba(255,255,255,0.38)', medium: 'rgba(255,255,255,0.78)', strong: 'rgba(255,255,255,1)' }[intensity];

  // 3. Mobile Switcher state
  const [switcherSimMode, setSwitcherSimMode] = useState<'auto' | 'mobile'>('mobile');
  const [switcherTab, setSwitcherTab] = useState<'common' | 'official'>('official');

  // 4. Cost X-Ray tier
  const [costTier, setCostTier] = useState<'solo' | 'equipe' | 'escala'>('equipe');

  // 6. DIY vs Pro focus lens
  const [diyMode, setDiyMode] = useState<'geral' | 'tempo' | 'risco'>('geral');

  // 7. Curtain drag-to-compare state
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const [curtainPos, setCurtainPos] = useState(50);
  const [isDraggingCurtain, setIsDraggingCurtain] = useState(false);

  const updateCurtainFromClientX = useCallback((clientX: number) => {
    const el = curtainRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setCurtainPos(Math.max(8, Math.min(92, Math.round(pct))));
  }, []);

  // 8. Bento mini-card radial spotlight tracking
  const handleBentoMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  // 9. Parallel Journey active stage
  const [activeJourneyIdx, setActiveJourneyIdx] = useState(1);

  const styleVars = {
    '--cmp-peak': peakColor,
    '--cmp-spd': speed,
  } as React.CSSProperties;

  switch (templateKey) {
    case 'cmp-asymmetric-official':
      return (
        <div className="cmp-wrap cmp-asym-grid" style={styleVars}>
          <div className="cmp-card cmp-card-neutral">
            <div className="cmp-card-head">
              <span className="cmp-kicker">Abordagem tradicional</span>
              <h4 className="cmp-title">Mercado Comum</h4>
            </div>
            <ul className="cmp-list">
              {ASYMMETRIC_COMMON.map((text) => (
                <li key={text} className="cmp-list-item">
                  <span className="cmp-badge-x" aria-hidden="true">
                    <XIcon size={11} />
                  </span>
                  <span className="cmp-item-text">{text}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="cmp-card cmp-card-official">
            <span className="cmp-official-tag">PADRÃO OFICIAL</span>
            <div className="cmp-card-head">
              <span className="cmp-kicker cmp-kicker-accent">Experiência calibrada</span>
              <h4 className="cmp-title">Arquitetura Oficial</h4>
            </div>
            <ul className="cmp-list">
              {ASYMMETRIC_OFFICIAL.map((entry) => (
                <li key={entry.title} className="cmp-list-item">
                  <span className="cmp-badge-check is-glow" aria-hidden="true">
                    <CheckIcon size={11} />
                  </span>
                  <div className="cmp-item-copy">
                    <strong className="cmp-item-strong">{entry.title}</strong>
                    <span className="cmp-item-sub">{entry.desc}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      );

    case 'cmp-vs-capsule':
      return (
        <div className="cmp-wrap cmp-vs-shell" style={styleVars}>
          <div className="cmp-vs-head-grid">
            <div className="cmp-vs-col-label is-left">Modelo Convencional</div>
            <div className="cmp-vs-spacer" aria-hidden="true" />
            <div className="cmp-vs-col-label is-right">Padrão Oficial</div>
          </div>

          <div className="cmp-vs-body">
            <div className="cmp-vs-axis" aria-hidden="true">
              <span className="cmp-vs-line" />
              <span className="cmp-vs-emblem">VS</span>
            </div>

            {VS_ROWS.map((row) => (
              <div key={row.label} className="cmp-vs-row">
                <div className="cmp-vs-cell is-left">
                  <span className="cmp-badge-x" aria-hidden="true">
                    <XIcon size={10} />
                  </span>
                  <div>
                    <span className="cmp-vs-row-kicker">{row.label}</span>
                    <p className="cmp-vs-row-text">{row.left}</p>
                  </div>
                </div>

                <div className="cmp-vs-cell is-right">
                  <span className="cmp-badge-check is-glow" aria-hidden="true">
                    <CheckIcon size={10} />
                  </span>
                  <div>
                    <span className="cmp-vs-row-kicker is-strong">{row.label}</span>
                    <p className="cmp-vs-row-text is-strong">{row.right}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'cmp-mobile-switcher': {
      const showPillSwitcher = switcherSimMode === 'mobile';
      return (
        <div className="cmp-wrap cmp-switcher-wrap" style={styleVars}>
          <div className="cmp-toolbar">
            <span className="cmp-toolbar-hint">
              {showPillSwitcher ? 'Modo Mobile (Alternador ativo)' : 'Modo Desktop (Lado a lado)'}
            </span>
            <div className="cmp-seg-ctrl" role="group" aria-label="Simular viewport">
              <button
                type="button"
                onClick={() => setSwitcherSimMode('mobile')}
                className={`cmp-seg-btn ${switcherSimMode === 'mobile' ? 'is-active' : ''}`}
              >
                Mobile
              </button>
              <button
                type="button"
                onClick={() => setSwitcherSimMode('auto')}
                className={`cmp-seg-btn ${switcherSimMode === 'auto' ? 'is-active' : ''}`}
              >
                Desktop
              </button>
            </div>
          </div>

          <div className={`cmp-switcher-box ${showPillSwitcher ? 'is-mobile-sim' : 'is-desktop-sim'}`}>
            <div className="cmp-pill-switch" role="tablist" aria-label="Alternar comparação">
              <span
                className="cmp-pill-indicator"
                style={{ transform: switcherTab === 'official' ? 'translate3d(100%, 0, 0)' : 'translate3d(0, 0, 0)' }}
                aria-hidden="true"
              />
              <button
                type="button"
                role="tab"
                aria-selected={switcherTab === 'common'}
                onClick={() => setSwitcherTab('common')}
                className={`cmp-pill-tab ${switcherTab === 'common' ? 'is-active' : ''}`}
              >
                Mercado Comum
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={switcherTab === 'official'}
                onClick={() => setSwitcherTab('official')}
                className={`cmp-pill-tab ${switcherTab === 'official' ? 'is-active' : ''}`}
              >
                Nossa Metodologia
              </button>
            </div>

            <div className="cmp-switcher-panels">
              <div
                className={`cmp-card cmp-card-neutral cmp-switch-panel ${
                  showPillSwitcher && switcherTab !== 'common' ? 'is-hidden-mobile' : ''
                }`}
              >
                <h4 className="cmp-title">Mercado Comum</h4>
                <ul className="cmp-list">
                  {ASYMMETRIC_COMMON.slice(0, 3).map((item) => (
                    <li key={item} className="cmp-list-item">
                      <span className="cmp-badge-x" aria-hidden="true">
                        <XIcon size={10} />
                      </span>
                      <span className="cmp-item-text">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className={`cmp-card cmp-card-official cmp-switch-panel ${
                  showPillSwitcher && switcherTab !== 'official' ? 'is-hidden-mobile' : ''
                }`}
              >
                <span className="cmp-official-tag">METODOLOGIA</span>
                <h4 className="cmp-title">Nossa Metodologia</h4>
                <ul className="cmp-list">
                  {ASYMMETRIC_OFFICIAL.slice(0, 3).map((entry) => (
                    <li key={entry.title} className="cmp-list-item">
                      <span className="cmp-badge-check is-glow" aria-hidden="true">
                        <CheckIcon size={10} />
                      </span>
                      <div className="cmp-item-copy">
                        <strong className="cmp-item-strong">{entry.title}</strong>
                        <span className="cmp-item-sub">{entry.desc}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      );
    }

    case 'cmp-cost-xray': {
      const data = COST_TIERS[costTier];
      return (
        <div className="cmp-wrap cmp-xray-wrap" style={styleVars}>
          <div className="cmp-toolbar">
            <span className="cmp-toolbar-hint">Simular porte da operação</span>
            <div className="cmp-seg-ctrl" role="group" aria-label="Porte da operação">
              {(['solo', 'equipe', 'escala'] as const).map((tierKey) => (
                <button
                  key={tierKey}
                  type="button"
                  onClick={() => setCostTier(tierKey)}
                  className={`cmp-seg-btn ${costTier === tierKey ? 'is-active' : ''}`}
                >
                  {COST_TIERS[tierKey].label}
                </button>
              ))}
            </div>
          </div>

          <div className="cmp-asym-grid">
            <div className="cmp-card cmp-card-neutral">
              <div className="cmp-xray-header">
                <div>
                  <span className="cmp-kicker">Antes · Gasto pulverizado</span>
                  <h4 className="cmp-title">Abordagem Tradicional</h4>
                </div>
                <span className="cmp-xray-pill is-muted tabular-nums">{data.legacyTime}</span>
              </div>

              <div className="cmp-xray-rows">
                {data.legacyItems.map((row) => (
                  <div key={row.name} className="cmp-xray-row">
                    <span className="cmp-xray-name">{row.name}</span>
                    <span className="cmp-xray-val tabular-nums">{row.cost}</span>
                  </div>
                ))}
              </div>

              <div className="cmp-xray-total is-muted">
                <span>Custo total mensal</span>
                <strong className="tabular-nums">{data.legacyTotal}</strong>
              </div>
            </div>

            <div className="cmp-card cmp-card-official">
              <div className="cmp-xray-header">
                <div>
                  <span className="cmp-kicker cmp-kicker-accent">Depois · Retorno unificado</span>
                  <h4 className="cmp-title">Solução Oficial</h4>
                </div>
                <span className="cmp-xray-pill is-accent tabular-nums">{data.savingPct}</span>
              </div>

              <div className="cmp-xray-rows">
                <div className="cmp-xray-row">
                  <span className="cmp-xray-name">Plataforma + Biblioteca completa</span>
                  <span className="cmp-xray-val is-strong tabular-nums">Incluso</span>
                </div>
                <div className="cmp-xray-row">
                  <span className="cmp-xray-name">Tempo semanal de operação</span>
                  <span className="cmp-xray-val is-strong tabular-nums">{data.officialTime}</span>
                </div>
                <div className="cmp-xray-row">
                  <span className="cmp-xray-name">Performance &amp; Conversão mobile</span>
                  <span className="cmp-xray-val is-strong tabular-nums">Otimizado</span>
                </div>
              </div>

              <div className="cmp-xray-total is-strong">
                <span>Investimento único</span>
                <strong className="tabular-nums">{data.officialCost}</strong>
              </div>
            </div>
          </div>
        </div>
      );
    }

    case 'cmp-three-col-matrix':
      return (
        <div className="cmp-wrap cmp-matrix-scroll" style={styleVars}>
          <div className="cmp-matrix-grid">
            <div className="cmp-matrix-head-cell">Critério</div>
            <div className="cmp-matrix-head-cell is-center">Concorrência</div>
            <div className="cmp-matrix-float-col">
              <div className="cmp-matrix-float-head">
                <span className="cmp-kicker cmp-kicker-accent">Recomendado</span>
                <strong>Padrão Oficial</strong>
              </div>
            </div>

            {MATRIX_ROWS.map((row, idx) => (
              <React.Fragment key={row.criterion}>
                <div className={`cmp-matrix-cell is-label ${idx === MATRIX_ROWS.length - 1 ? 'is-last' : ''}`}>
                  {row.criterion}
                </div>
                <div className={`cmp-matrix-cell is-common ${idx === MATRIX_ROWS.length - 1 ? 'is-last' : ''}`}>
                  <span className="cmp-badge-x" aria-hidden="true">
                    <XIcon size={10} />
                  </span>
                  <span className="tabular-nums">{row.common}</span>
                </div>
                <div
                  className={`cmp-matrix-cell is-official ${idx === MATRIX_ROWS.length - 1 ? 'is-last' : ''}`}
                >
                  <span className="cmp-badge-check is-glow" aria-hidden="true">
                    <CheckIcon size={10} />
                  </span>
                  <strong className="tabular-nums">{row.official}</strong>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      );

    case 'cmp-diy-vs-pro': {
      const active = DIY_MODES[diyMode];
      return (
        <div className="cmp-wrap cmp-diy-wrap" style={styleVars}>
          <div className="cmp-toolbar">
            <span className="cmp-toolbar-hint">Analisar dimensão</span>
            <div className="cmp-seg-ctrl" role="group" aria-label="Dimensão comparativa">
              {(
                [
                  ['geral', 'Visão Geral'],
                  ['tempo', 'Tempo'],
                  ['risco', 'Risco'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDiyMode(key)}
                  className={`cmp-seg-btn ${diyMode === key ? 'is-active' : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="cmp-asym-grid">
            <div className="cmp-card cmp-card-neutral">
              <div className="cmp-xray-header">
                <h4 className="cmp-title">{active.diyTitle}</h4>
                <span className="cmp-xray-pill is-muted tabular-nums">{active.diyBadge}</span>
              </div>
              <ul className="cmp-list">
                {active.diyPoints.map((pt) => (
                  <li key={pt.title} className="cmp-list-item">
                    <span className="cmp-badge-x" aria-hidden="true">
                      <XIcon size={10} />
                    </span>
                    <div className="cmp-item-copy">
                      <strong className="cmp-item-strong is-muted">{pt.title}</strong>
                      <span className="cmp-item-sub">{pt.detail}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="cmp-card cmp-card-official">
              <div className="cmp-xray-header">
                <h4 className="cmp-title">{active.proTitle}</h4>
                <span className="cmp-xray-pill is-accent tabular-nums">{active.proBadge}</span>
              </div>
              <ul className="cmp-list">
                {active.proPoints.map((pt) => (
                  <li key={pt.title} className="cmp-list-item">
                    <span className="cmp-badge-check is-glow" aria-hidden="true">
                      <CheckIcon size={10} />
                    </span>
                    <div className="cmp-item-copy">
                      <strong className="cmp-item-strong">{pt.title}</strong>
                      <span className="cmp-item-sub">{pt.detail}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      );
    }

    case 'cmp-curtain-slider':
      return (
        <div className="cmp-wrap cmp-curtain-wrap" style={styleVars}>
          <div className="cmp-toolbar">
            <span className="cmp-toolbar-hint tabular-nums">
              Arraste o divisor ({100 - curtainPos}% Padrão Oficial)
            </span>
            <div className="cmp-seg-ctrl" role="group" aria-label="Atalhos da cortina">
              <button
                type="button"
                onClick={() => setCurtainPos(84)}
                className={`cmp-seg-btn ${curtainPos > 70 ? 'is-active' : ''}`}
              >
                Mercado
              </button>
              <button
                type="button"
                onClick={() => setCurtainPos(50)}
                className={`cmp-seg-btn ${curtainPos >= 35 && curtainPos <= 70 ? 'is-active' : ''}`}
              >
                50 / 50
              </button>
              <button
                type="button"
                onClick={() => setCurtainPos(16)}
                className={`cmp-seg-btn ${curtainPos < 35 ? 'is-active' : ''}`}
              >
                Oficial
              </button>
            </div>
          </div>

          <div
            ref={curtainRef}
            className={`cmp-curtain-stage ${isDraggingCurtain ? 'is-dragging' : ''}`}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setIsDraggingCurtain(true);
              updateCurtainFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!isDraggingCurtain) return;
              updateCurtainFromClientX(e.clientX);
            }}
            onPointerUp={(e) => {
              if (isDraggingCurtain) {
                setIsDraggingCurtain(false);
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              }
            }}
            onPointerCancel={() => setIsDraggingCurtain(false)}
          >
            {/* Underlay: Mercado Tradicional */}
            <div className="cmp-curtain-layer is-legacy">
              <div className="cmp-curtain-head">
                <span className="cmp-kicker">Antes · Mercado Tradicional</span>
                <h4 className="cmp-title">Estrutura Fragmentada</h4>
              </div>
              <ul className="cmp-list">
                <li className="cmp-list-item">
                  <span className="cmp-badge-x" aria-hidden="true">
                    <XIcon size={10} />
                  </span>
                  <span className="cmp-item-text">Carregamento lento com scripts redundantes</span>
                </li>
                <li className="cmp-list-item">
                  <span className="cmp-badge-x" aria-hidden="true">
                    <XIcon size={10} />
                  </span>
                  <span className="cmp-item-text">Visual genérico sem destaque especular</span>
                </li>
                <li className="cmp-list-item">
                  <span className="cmp-badge-x" aria-hidden="true">
                    <XIcon size={10} />
                  </span>
                  <span className="cmp-item-text">Quebra de alinhamento em smartphones</span>
                </li>
              </ul>
            </div>

            {/* Overlay: Padrão Oficial clipped by GPU clip-path */}
            <div
              className="cmp-curtain-layer is-official"
              style={{ clipPath: `inset(0 0 0 ${curtainPos}%)` }}
            >
              <div className="cmp-curtain-head">
                <span className="cmp-kicker cmp-kicker-accent">Depois · Padrão Oficial</span>
                <h4 className="cmp-title">Sistema Liquid Glass</h4>
              </div>
              <ul className="cmp-list">
                <li className="cmp-list-item">
                  <span className="cmp-badge-check is-glow" aria-hidden="true">
                    <CheckIcon size={10} />
                  </span>
                  <strong className="cmp-item-strong">Motor GPU leve com resposta abaixo de 16ms</strong>
                </li>
                <li className="cmp-list-item">
                  <span className="cmp-badge-check is-glow" aria-hidden="true">
                    <CheckIcon size={10} />
                  </span>
                  <strong className="cmp-item-strong">Borda de 1.5px com feixe luminoso contínuo</strong>
                </li>
                <li className="cmp-list-item">
                  <span className="cmp-badge-check is-glow" aria-hidden="true">
                    <CheckIcon size={10} />
                  </span>
                  <strong className="cmp-item-strong">Fluidez tátil calibrada para mobile touch</strong>
                </li>
              </ul>
            </div>

            {/* Draggable Specular Divider */}
            <div
              className="cmp-curtain-divider"
              style={{ left: `${curtainPos}%` }}
              role="slider"
              tabIndex={0}
              aria-label="Divisor comparativo"
              aria-valuemin={8}
              aria-valuemax={92}
              aria-valuenow={curtainPos}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') setCurtainPos((p) => Math.max(8, p - 6));
                if (e.key === 'ArrowRight') setCurtainPos((p) => Math.min(92, p + 6));
              }}
            >
              <span className="cmp-curtain-handle" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="m9 18-6-6 6-6" />
                  <path d="m15 6 6 6-6 6" />
                </svg>
              </span>
            </div>
          </div>
        </div>
      );

    case 'cmp-bento-advantages':
      return (
        <div className="cmp-wrap cmp-bento-grid" style={styleVars}>
          <div className="cmp-card cmp-card-official cmp-bento-main">
            <span className="cmp-official-tag">INCLUSO NO PADRÃO</span>
            <div className="cmp-card-head">
              <span className="cmp-kicker cmp-kicker-accent">Oferta Principal</span>
              <h4 className="cmp-title">Tudo o que você recebe</h4>
            </div>
            <ul className="cmp-list">
              {ASYMMETRIC_OFFICIAL.slice(0, 3).map((entry) => (
                <li key={entry.title} className="cmp-list-item">
                  <span className="cmp-badge-check is-glow" aria-hidden="true">
                    <CheckIcon size={11} />
                  </span>
                  <div className="cmp-item-copy">
                    <strong className="cmp-item-strong">{entry.title}</strong>
                    <span className="cmp-item-sub">{entry.desc}</span>
                  </div>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => onToast('Oferta principal selecionada.')}
              className="cmp-cta-btn"
            >
              <span>Ativar Padrão Oficial</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          </div>

          <div className="cmp-bento-side">
            {[
              { title: 'Sem taxas ocultas', desc: 'Valor transparente sem cobranças extras por acesso.' },
              { title: 'Sem contratos presos', desc: 'Controle total do código sem dependência mensal.' },
              { title: 'Sem setups lentos', desc: 'Copie e publique em minutos em qualquer stack.' },
            ].map((elim) => (
              <div
                key={elim.title}
                className="cmp-bento-mini"
                onMouseMove={handleBentoMove}
              >
                <div className="cmp-bento-mini-top">
                  <span className="cmp-badge-x" aria-hidden="true">
                    <XIcon size={10} />
                  </span>
                  <span className="cmp-bento-elim-label">Eliminado</span>
                </div>
                <strong className="cmp-item-strong">{elim.title}</strong>
                <span className="cmp-item-sub">{elim.desc}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'cmp-parallel-journey':
      return (
        <div className="cmp-wrap cmp-journey-wrap" style={styleVars}>
          <div className="cmp-journey-header">
            <span className="cmp-kicker">Toque ou clique em uma etapa para comparar</span>
            <span className="cmp-xray-pill is-accent tabular-nums">
              {JOURNEY_STEPS[activeJourneyIdx].delta}
            </span>
          </div>

          <div className="cmp-journey-list">
            {JOURNEY_STEPS.map((stage, idx) => {
              const isActive = activeJourneyIdx === idx;
              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => setActiveJourneyIdx(idx)}
                  className={`cmp-journey-row ${isActive ? 'is-active' : ''}`}
                >
                  <div className="cmp-journey-step tabular-nums">{stage.step}</div>
                  <div className="cmp-journey-cols">
                    <div className="cmp-journey-cell is-common">
                      <span className="cmp-badge-x" aria-hidden="true">
                        <XIcon size={10} />
                      </span>
                      <span>{stage.common}</span>
                    </div>
                    <div className="cmp-journey-cell is-official">
                      <span className="cmp-badge-check is-glow" aria-hidden="true">
                        <CheckIcon size={10} />
                      </span>
                      <strong>{stage.official}</strong>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      );

    case 'cmp-pre-checkout-compact':
      return (
        <div className="cmp-wrap cmp-compact-card" style={styleVars}>
          <div className="cmp-compact-cols">
            <div className="cmp-compact-col is-common">
              <span className="cmp-kicker">Continuar como está</span>
              <ul className="cmp-list">
                {[
                  'Páginas genéricas sem confiança visual',
                  'Perda de leads no carregamento mobile',
                  'Horas perdidas ajustando código manual',
                ].map((pt) => (
                  <li key={pt} className="cmp-list-item">
                    <span className="cmp-badge-x" aria-hidden="true">
                      <XIcon size={10} />
                    </span>
                    <span className="cmp-item-text">{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="cmp-compact-divider" aria-hidden="true" />

            <div className="cmp-compact-col is-official">
              <span className="cmp-kicker cmp-kicker-accent">Desbloquear agora</span>
              <ul className="cmp-list">
                {[
                  'Interface Liquid Glass com borda de 1.5px',
                  'Desempenho instantâneo em qualquer tela',
                  'Acesso imediato ao código limpo copiável',
                ].map((pt) => (
                  <li key={pt} className="cmp-list-item">
                    <span className="cmp-badge-check is-glow" aria-hidden="true">
                      <CheckIcon size={10} />
                    </span>
                    <strong className="cmp-item-strong">{pt}</strong>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="cmp-compact-foot">
            <span className="cmp-item-sub">Decisão imediata · Garantia total de 7 dias</span>
            <button
              type="button"
              onClick={() => onToast('Pré-checkout confirmado com sucesso.')}
              className="cmp-cta-btn"
            >
              <span>Garantir Padrão Oficial</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      );

    default:
      return null;
  }
};
