import React, { useMemo, useState } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';
import { WhatsAppLogoSvg } from './WhatsAppPreviews';

interface QuizFunnelPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
}

const WA_PHONE_RAW = '5511999998888';

function buildWaLink(msg: string) {
  return `https://wa.me/${WA_PHONE_RAW}?text=${encodeURIComponent(msg)}`;
}

// ----------------------------------------------------------------------------
// 1. Diagnóstico Estratégico em 4 Etapas com Reflexo 1.5px
// ----------------------------------------------------------------------------
const SPECULAR_QUESTIONS = [
  {
    id: 'goal',
    title: 'Qual é o seu objetivo principal hoje?',
    hint: 'Escolha o foco número 1 dos próximos 90 dias.',
    options: [
      { code: 'A', label: 'Aumentar conversão da página', sub: 'Transformar mais tráfego em vendas', score: 25, plan: 'Conversão Pro' },
      { code: 'B', label: 'Lançar um novo produto', sub: 'Estrutura completa de lançamento', score: 22, plan: 'Launch Studio' },
      { code: 'C', label: 'Elevar valor percebido', sub: 'Design premium e ticket maior', score: 28, plan: 'Brand Authority' },
      { code: 'D', label: 'Automatizar pré-atendimento', sub: 'Leads qualificados no WhatsApp', score: 24, plan: 'Concierge VIP' },
    ],
  },
  {
    id: 'stage',
    title: 'Em que estágio está sua operação?',
    hint: 'Isso calibra o nível de complexidade recomendado.',
    options: [
      { code: 'A', label: 'Validando oferta inicial', sub: 'Primeiros clientes pagantes', score: 16, plan: 'Starter' },
      { code: 'B', label: 'Faturamento recorrente', sub: 'Buscando previsibilidade mensal', score: 24, plan: 'Pro' },
      { code: 'C', label: 'Escalando tráfego pago', sub: 'Acima de R$ 30k/mês em mídia', score: 29, plan: 'Scale' },
      { code: 'D', label: 'Operação consolidada', sub: 'Time dedicado e múltiplos funis', score: 32, plan: 'Enterprise' },
    ],
  },
  {
    id: 'bottleneck',
    title: 'Onde você sente maior perda hoje?',
    hint: 'Identifique o gargalo que trava o próximo salto.',
    options: [
      { code: 'A', label: 'Visitantes saem rápido', sub: 'Primeira dobra pouco convincente', score: 20, plan: 'Hero' },
      { code: 'B', label: 'Muitas dúvidas no inbox', sub: 'Falta de clareza na oferta e FAQ', score: 22, plan: 'Objeções' },
      { code: 'C', label: 'Abandono no checkout', sub: 'Baixa confiança na hora de pagar', score: 25, plan: 'Risco Zero' },
      { code: 'D', label: 'Visual genérico', sub: 'Igual aos concorrentes do nicho', score: 26, plan: 'Specular UI' },
    ],
  },
  {
    id: 'speed',
    title: 'Qual a urgência para colocar no ar?',
    hint: 'Definiremos a entrega mais enxuta para seu prazo.',
    options: [
      { code: 'A', label: 'Ainda esta semana', sub: 'Blocos prontos para copiar e colar', score: 24, plan: 'Imediato' },
      { code: 'B', label: 'Nos próximos 15 dias', sub: 'Customização de cores e copy', score: 22, plan: 'Rápido' },
      { code: 'C', label: 'Neste mês', sub: 'Implementação completa por etapas', score: 18, plan: 'Estruturado' },
      { code: 'D', label: 'Sem pressa, foco máximo', sub: 'Arquitetura sob medida total', score: 20, plan: 'Sob Medida' },
    ],
  },
];

// ----------------------------------------------------------------------------
// 2. Quiz Consultivo de Produto Ideal (Skincare / Curadoria)
// ----------------------------------------------------------------------------
const ROUTINE_STEPS = [
  {
    q: 'Qual característica melhor descreve seu perfil?',
    options: [
      { label: 'Equilibrada', tag: 'Uso diário leve', fit: 'Fórmula Balanceada' },
      { label: 'Mista / Oleosa', tag: 'Controle de brilho', fit: 'Gel Matte Ultrafino' },
      { label: 'Seca / Sensível', tag: 'Hidratação profunda', fit: 'Sérum Barreira Rica' },
      { label: 'Madura / Revitalização', tag: 'Firmeza e viço', fit: 'Complexo Peptídeos' },
    ],
  },
  {
    q: 'Qual é o seu principal incômodo atual?',
    options: [
      { label: 'Textura irregular', tag: 'Uniformização', fit: 'Ácido Suave' },
      { label: 'Falta de luminosidade', tag: 'Glow natural', fit: 'Vitamina C 15%' },
      { label: 'Linhas finas', tag: 'Elasticidade', fit: 'Retinol Encapsulado' },
      { label: 'Vermelhidão / Reatividade', tag: 'Ação calmante', fit: 'Niacinamida Pura' },
    ],
  },
  {
    q: 'Quanto tempo você dedica à rotina por dia?',
    options: [
      { label: '2 minutos (Essencial)', tag: '2 passos diretos', fit: 'Duo Express' },
      { label: '5 minutos (Completa)', tag: '3 passos equilibrados', fit: 'Trio Protocolo' },
      { label: '10 minutos (Ritual SPA)', tag: '4 passos intensivos', fit: 'Kit Completo 4x' },
    ],
  },
];

// ----------------------------------------------------------------------------
// 3. Calculadora B2B SaaS Tier & ROI
// ----------------------------------------------------------------------------
const SAAS_SIZING_STEPS = [
  {
    q: 'Quantas pessoas compõem sua equipe comercial/marketing?',
    options: [
      { label: '1 a 3 pessoas', seats: 3, hoursSaved: 18, tier: 'Growth Starter' },
      { label: '4 a 12 pessoas', seats: 10, hoursSaved: 42, tier: 'Scale Pro' },
      { label: '13 a 35 pessoas', seats: 25, hoursSaved: 95, tier: 'Business Ultra' },
      { label: '+35 pessoas', seats: 50, hoursSaved: 180, tier: 'Enterprise Custom' },
    ],
  },
  {
    q: 'Qual o volume mensal de leads ou sessões?',
    options: [
      { label: 'Até 5.000 / mês', mult: 1, labelShort: '5k/mês' },
      { label: '5.000 a 25.000 / mês', mult: 1.5, labelShort: '25k/mês' },
      { label: '25.000 a 100.000 / mês', mult: 2.2, labelShort: '100k/mês' },
      { label: 'Acima de 100.000 / mês', mult: 3, labelShort: '100k+/mês' },
    ],
  },
  {
    q: 'Quais integrações são indispensáveis?',
    options: [
      { label: 'WhatsApp + Webhook', mult: 1 },
      { label: 'CRM + Checkout Nativo', mult: 1.3 },
      { label: 'API REST + SSO Corporativo', mult: 1.7 },
    ],
  },
  {
    q: 'Nível de suporte esperado para o time?',
    options: [
      { label: 'Documentação & Chat Ágil', sla: 'Resposta < 2h' },
      { label: 'Canal Dedicado WhatsApp', sla: 'Resposta < 15 min' },
      { label: 'Engenheiro de Conta 24/7', sla: 'SLA 99,99% Garantido' },
    ],
  },
] as const;

// ----------------------------------------------------------------------------
// 4. Qualificador de Escopo & Orçamento (5 Perguntas)
// ----------------------------------------------------------------------------
const SCOPER_STEPS = [
  {
    q: 'O que vamos construir juntos?',
    opts: [
      { label: 'Landing Page Alta Conversão', base: 2800 },
      { label: 'Site Institucional + Blog', base: 4500 },
      { label: 'Funil Completo com Quiz + Checkout', base: 6200 },
      { label: 'Plataforma / Dashboard Web App', base: 9800 },
    ],
  },
  {
    q: 'Quantas seções ou telas principais?',
    opts: [
      { label: 'Enxuta (4 a 6 blocos)', add: 0 },
      { label: 'Completa (8 a 12 blocos)', add: 1200 },
      { label: 'Ecossistema Multi-páginas', add: 2600 },
    ],
  },
  {
    q: 'Qual recurso interativo deseja incluir?',
    opts: [
      { label: 'Micro-animações & Reflexos 1.5px', add: 400 },
      { label: 'Calculadora / Quiz Pré-Venda', add: 950 },
      { label: 'Integração CRM + WhatsApp API', add: 1400 },
    ],
  },
  {
    q: 'Prazo desejado para entrega?',
    opts: [
      { label: 'Expresso (7 dias)', mult: 1.25 },
      { label: 'Padrão (15 a 20 dias)', mult: 1.0 },
      { label: 'Flexível (30 dias)', mult: 0.92 },
    ],
  },
  {
    q: 'Material visual e copy já estão prontos?',
    opts: [
      { label: 'Sim, tudo pronto', add: 0 },
      { label: 'Preciso de refinamento de copy', add: 850 },
      { label: 'Criação completa do zero', add: 1900 },
    ],
  },
] as const;

// ----------------------------------------------------------------------------
// 5. Diagnóstico de Treino & Protocolo Personalizado (4 Perguntas)
// ----------------------------------------------------------------------------
const FITNESS_STEPS = [
  {
    q: 'Qual é o seu objetivo físico prioritário?',
    opts: [
      { label: 'Ganho de Massa Muscular', tag: 'Hipertrofia', kcal: '+300 kcal superávit' },
      { label: 'Definição & Queima de Gordura', tag: 'Cutting Limpo', kcal: '-400 kcal déficit' },
      { label: 'Recomposição Corporal', tag: 'Força & Estética', kcal: 'Manutenção proteica' },
      { label: 'Condicionamento & Energia', tag: 'Performance Híbrida', kcal: 'Carbo estratégico' },
    ],
  },
  {
    q: 'Quantos dias por semana consegue treinar?',
    opts: [
      { label: '3x na semana', split: 'Full Body 3D' },
      { label: '4x na semana', split: 'Upper / Lower A-B' },
      { label: '5x ou 6x na semana', split: 'Push / Pull / Legs' },
    ],
  },
  {
    q: 'Onde os treinos serão realizados?',
    opts: [
      { label: 'Academia Completa', equip: 'Máquinas + Pesos Livres' },
      { label: 'Condomínio / Halteres', equip: 'Halteres + Banco' },
      { label: 'Em Casa (Peso Corporal)', equip: 'Calistenia + Elásticos' },
    ],
  },
  {
    q: 'Qual seu nível atual de consistência?',
    opts: [
      { label: 'Iniciante (0 a 6 meses)', bonus: 'Guia de Execução em Vídeo' },
      { label: 'Intermediário (6m a 2 anos)', bonus: 'Planilha de Progressão de Carga' },
      { label: 'Avançado (+2 anos)', bonus: 'Periodização Ondulatória VIP' },
    ],
  },
] as const;

// ----------------------------------------------------------------------------
// 6. Quiz Concierge Liquid Glass (3 Etapas Estilo Apple)
// ----------------------------------------------------------------------------
const GLASS_STEPS = [
  {
    q: 'Qual experiência busca para sua marca?',
    opts: ['Minimalismo Arquitetônico', 'Estética Apple Liquid Glass', 'Alta Conversão Direta'],
  },
  {
    q: 'Canal principal de fechamento?',
    opts: ['Checkout Imediato (Cartão/Pix)', 'Consultoria no WhatsApp VIP', 'Ambos integrados'],
  },
  {
    q: 'Previsão para implementar?',
    opts: ['Hoje mesmo', 'Esta semana', 'Ainda este mês'],
  },
];

// ----------------------------------------------------------------------------
// 7. Raio-X de Conversão com Score ao Vivo (4 Perguntas)
// ----------------------------------------------------------------------------
const AUDIT_STEPS = [
  {
    q: 'Sua página carrega em menos de 1,5 segundo no 4G?',
    opts: [
      { label: 'Sim, carregamento instantâneo', pts: 25, fix: null },
      { label: 'Demora de 2 a 4 segundos', pts: 14, fix: 'Otimizar peso de scripts e mídia' },
      { label: 'Não sei / Fica pesada no celular', pts: 6, fix: 'Refatorar arquitetura acima da dobra' },
    ],
  },
  {
    q: 'A proposta de valor fica clara em 3 segundos sem rolar?',
    opts: [
      { label: 'Sim, headline + CTA + prova visual', pts: 25, fix: null },
      { label: 'Tem título, mas sem CTA visível', pts: 15, fix: 'Adicionar CTA especular acima da dobra' },
      { label: 'Texto longo antes da oferta', pts: 7, fix: 'Reestruturar Hero com clareza imediata' },
    ],
  },
  {
    q: 'O visitante vê garantia clara e provas reais antes do preço?',
    opts: [
      { label: 'Sim, depoimentos e garantia risco zero', pts: 25, fix: null },
      { label: 'Apenas um selo simples no rodapé', pts: 13, fix: 'Aplicar bloco Risco Zero próximo ao CTA' },
      { label: 'Não exibe provas nem garantia', pts: 5, fix: 'Inserir faixa de prova social verificada' },
    ],
  },
  {
    q: 'Existe recuperação para quem rola ou hesita em comprar?',
    opts: [
      { label: 'Sim, gatilho de rolagem + WhatsApp', pts: 25, fix: null },
      { label: 'Apenas um botão fixo discreto', pts: 15, fix: 'Ativar CTA de Scroll-Up com pré-seleção' },
      { label: 'Não, só um link no final da página', pts: 5, fix: 'Implementar barra inteligente de resgate' },
    ],
  },
];

// ----------------------------------------------------------------------------
// 8. Funil Split 2 Colunas com Resumo Vivo (4 Etapas)
// ----------------------------------------------------------------------------
const SPLIT_FUNNEL_STEPS = [
  {
    key: 'segmento',
    label: 'Segmento',
    q: 'Qual o modelo do seu negócio?',
    opts: ['Infoproduto / Mentoria', 'SaaS / Assinatura', 'E-commerce / Marca', 'Serviços / Agência'],
  },
  {
    key: 'meta',
    label: 'Meta Mensal',
    q: 'Qual meta de faturamento busca destravar?',
    opts: ['R$ 10k – R$ 30k / mês', 'R$ 30k – R$ 100k / mês', 'R$ 100k – R$ 300k / mês', 'Acima de R$ 300k / mês'],
  },
  {
    key: 'formato',
    label: 'Estrutura',
    q: 'Qual formato converte melhor seu público?',
    opts: ['Venda Direta (Checkout)', 'Qualificação → WhatsApp', 'Demonstração / VSL', 'Funil Híbrido'],
  },
  {
    key: 'prazo',
    label: 'Prazo',
    q: 'Quando quer colocar o novo funil no ar?',
    opts: ['Nas próximas 48 horas', 'Em até 7 dias', 'Dentro de 30 dias'],
  },
];

export const QuizFunnelPreview: React.FC<QuizFunnelPreviewProps> = ({
  templateKey,
  config,
  theme,
  onToast,
}) => {
  const radius = config.radius ?? '16px';
  const speed = config.speed ?? '3.6s';
  const intensity = config.intensity ?? 'medium';

  // States per template
  const [specStep, setSpecStep] = useState(0);
  const [specAnswers, setSpecAnswers] = useState<number[]>([]);

  const [routineStep, setRoutineStep] = useState(0);
  const [routineAnswers, setRoutineAnswers] = useState<number[]>([]);

  const [saasStep, setSaasStep] = useState(0);
  const [saasAnswers, setSaasAnswers] = useState<number[]>([]);

  const [scoperStep, setScoperStep] = useState(0);
  const [scoperAnswers, setScoperAnswers] = useState<number[]>([]);

  const [fitStep, setFitStep] = useState(0);
  const [fitAnswers, setFitAnswers] = useState<number[]>([]);

  const [glassStep, setGlassStep] = useState(0);
  const [glassAnswers, setGlassAnswers] = useState<string[]>([]);

  const [auditStep, setAuditStep] = useState(0);
  const [auditAnswers, setAuditAnswers] = useState<number[]>([]);

  const [splitStep, setSplitStep] = useState(0);
  const [splitAnswers, setSplitAnswers] = useState<string[]>([]);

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

  const qzVars = {
    '--qz-radius': radius,
    '--qz-spd': speed,
    '--qz-peak': peakColor,
  } as React.CSSProperties;

  // Derived calculations
  const specScore = useMemo(
    () =>
      specAnswers.reduce(
        (acc, optIdx, qIdx) => acc + (SPECULAR_QUESTIONS[qIdx]?.options[optIdx]?.score ?? 0),
        0
      ),
    [specAnswers]
  );

  const scoperEstimate = useMemo(() => {
    const a = scoperAnswers;
    const base = SCOPER_STEPS[0].opts[a[0] ?? 0]?.base ?? 2800;
    const pages = SCOPER_STEPS[1].opts[a[1] ?? 0]?.add ?? 0;
    const feat = SCOPER_STEPS[2].opts[a[2] ?? 0]?.add ?? 0;
    const mult = SCOPER_STEPS[3].opts[a[3] ?? 0]?.mult ?? 1;
    const copy = SCOPER_STEPS[4].opts[a[4] ?? 0]?.add ?? 0;
    return Math.round((base + pages + feat + copy) * mult);
  }, [scoperAnswers]);

  const auditSummary = useMemo(() => {
    let total = 0;
    const fixes: string[] = [];
    auditAnswers.forEach((optIdx, qIdx) => {
      const opt = AUDIT_STEPS[qIdx]?.opts[optIdx];
      if (opt) {
        total += opt.pts;
        if (opt.fix) fixes.push(opt.fix);
      }
    });
    return { total, fixes };
  }, [auditAnswers]);

  switch (templateKey) {
    // ------------------------------------------------------------------------
    // 1. Diagnóstico Estratégico em 4 Etapas com Reflexo 1.5px
    // ------------------------------------------------------------------------
    case 'quiz-specular-diagnostic': {
      const done = specStep >= SPECULAR_QUESTIONS.length;
      const pct = done ? 100 : Math.round(((specStep + 1) / SPECULAR_QUESTIONS.length) * 100);
      const currQ = SPECULAR_QUESTIONS[specStep];
      const recommendedTier =
        specScore >= 96 ? 'Scale Specular VIP' : specScore >= 82 ? 'Growth Pro' : 'Launch Essencial';
      const summaryLines = SPECULAR_QUESTIONS.map(
        (q, i) => `${i + 1}. ${q.options[specAnswers[i] ?? 0]?.label ?? ''}`
      ).join(' | ');
      const waMsg = `Olá! Finalizei o Diagnóstico Estratégico (${recommendedTier} · Score ${specScore}/115). Respostas: ${summaryLines}`;

      return (
        <section className="qz-card qz-specular-box" style={qzVars}>
          <div className="qz-head">
            <div className="qz-head-top">
              <span className="qz-eyebrow">
                <span className="qz-live-dot" aria-hidden="true" />
                DIAGNÓSTICO ESTRATÉGICO
              </span>
              <span className="qz-step-counter tabular-nums">
                {done ? 'Resultado calculado' : `Etapa ${specStep + 1} de ${SPECULAR_QUESTIONS.length}`}
              </span>
            </div>
            <div className="qz-progress-track" aria-hidden="true">
              <div className="qz-progress-fill is-specular" style={{ width: `${pct}%` }} />
            </div>
          </div>

          {!done ? (
            <div className="qz-body">
              <div className="qz-question-wrap">
                <h3 className="qz-question">{currQ.title}</h3>
                <p className="qz-hint">{currQ.hint}</p>
              </div>

              <div className="qz-grid-2">
                {currQ.options.map((opt, idx) => {
                  const active = specAnswers[specStep] === idx;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      className={`qz-opt-card ${active ? 'is-selected' : ''}`}
                      onClick={() => {
                        const next = [...specAnswers];
                        next[specStep] = idx;
                        setSpecAnswers(next);
                        setSpecStep(specStep + 1);
                      }}
                    >
                      <span className="qz-opt-code">{opt.code}</span>
                      <span className="qz-opt-texts">
                        <strong>{opt.label}</strong>
                        <small>{opt.sub}</small>
                      </span>
                      <span className="qz-opt-arrow" aria-hidden="true">→</span>
                    </button>
                  );
                })}
              </div>

              <div className="qz-foot">
                <button
                  type="button"
                  className="qz-back-btn"
                  disabled={specStep === 0}
                  onClick={() => setSpecStep((s) => Math.max(0, s - 1))}
                >
                  ← Voltar
                </button>
                <span className="qz-foot-note tabular-nums">{pct}% concluído</span>
              </div>
            </div>
          ) : (
            <div className="qz-result">
              <div className="qz-result-badge-row">
                <span className="qz-match-pill tabular-nums">Protocolo Ideal · {specScore} pts</span>
                <button
                  type="button"
                  className="qz-reset-link"
                  onClick={() => {
                    setSpecStep(0);
                    setSpecAnswers([]);
                  }}
                >
                  Refazer quiz
                </button>
              </div>
              <h3 className="qz-result-title">{recommendedTier}</h3>
              <p className="qz-result-desc">
                Arquitetura calibrada para{' '}
                <strong>{SPECULAR_QUESTIONS[0].options[specAnswers[0] ?? 0]?.label.toLowerCase()}</strong>{' '}
                com foco imediato em{' '}
                <strong>{SPECULAR_QUESTIONS[2].options[specAnswers[2] ?? 0]?.plan}</strong>.
              </p>

              <div className="qz-tag-cloud">
                {SPECULAR_QUESTIONS.map((q, i) => (
                  <span key={q.id} className="qz-summary-chip">
                    {q.options[specAnswers[i] ?? 0]?.label}
                  </span>
                ))}
              </div>

              <div className="qz-result-actions">
                <a
                  href={buildWaLink(waMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wa-specular-pill"
                  style={{ borderRadius: '999px', ['--wa-speed' as string]: speed }}
                  onClick={(e) => {
                    e.preventDefault();
                    onToast(`Diagnóstico pronto no WhatsApp (${recommendedTier}).`);
                  }}
                >
                  <WhatsAppLogoSvg size={18} />
                  <span>Receber Plano no WhatsApp</span>
                  <svg className="wa-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </a>
                <button
                  type="button"
                  className="qz-checkout-btn"
                  onClick={() => onToast(`Checkout aberto: ${recommendedTier}.`)}
                >
                  Ir para Checkout →
                </button>
              </div>
            </div>
          )}
        </section>
      );
    }

    // ------------------------------------------------------------------------
    // 2. Quiz Consultivo de Produto Ideal (Skincare / Curadoria)
    // ------------------------------------------------------------------------
    case 'quiz-skin-routine-finder': {
      const done = routineStep >= ROUTINE_STEPS.length;
      const curr = ROUTINE_STEPS[routineStep];
      const baseOpt = ROUTINE_STEPS[0].options[routineAnswers[0] ?? 0];
      const concernOpt = ROUTINE_STEPS[1].options[routineAnswers[1] ?? 0];
      const timeOpt = ROUTINE_STEPS[2].options[routineAnswers[2] ?? 0];
      const waMsg = `Olá! Meu diagnóstico apontou: ${baseOpt?.fit} + ${concernOpt?.fit} (${timeOpt?.fit}). Quero garantir meu kit!`;

      return (
        <section className="qz-card" style={qzVars}>
          <div className="qz-head">
            <div className="qz-segmented-bar" role="progressbar" aria-valuenow={routineStep + 1} aria-valuemax={ROUTINE_STEPS.length}>
              {ROUTINE_STEPS.map((_, idx) => (
                <span
                  key={idx}
                  className={`qz-seg-item ${done || idx < routineStep ? 'is-done' : idx === routineStep ? 'is-active' : ''}`}
                />
              ))}
            </div>
            <div className="qz-head-top">
              <span className="qz-eyebrow">CURADORIA PERSONALIZADA</span>
              <span className="qz-step-counter tabular-nums">
                {done ? 'Kit Selecionado' : `${routineStep + 1} / ${ROUTINE_STEPS.length}`}
              </span>
            </div>
          </div>

          {!done ? (
            <div className="qz-body">
              <h3 className="qz-question">{curr.q}</h3>
              <div className="qz-grid-2">
                {curr.options.map((opt, idx) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`qz-opt-card qz-opt-clean ${routineAnswers[routineStep] === idx ? 'is-selected' : ''}`}
                    onClick={() => {
                      const next = [...routineAnswers];
                      next[routineStep] = idx;
                      setRoutineAnswers(next);
                      setRoutineStep(routineStep + 1);
                    }}
                  >
                    <span className="qz-opt-texts">
                      <strong>{opt.label}</strong>
                      <small>{opt.tag}</small>
                    </span>
                    <span className="qz-radio-dot" aria-hidden="true" />
                  </button>
                ))}
              </div>
              {routineStep > 0 && (
                <div className="qz-foot">
                  <button
                    type="button"
                    className="qz-back-btn"
                    onClick={() => setRoutineStep((s) => s - 1)}
                  >
                    ← Pergunta anterior
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="qz-result">
              <div className="qz-result-badge-row">
                <span className="qz-match-pill tabular-nums">97% Compatibilidade</span>
                <button
                  type="button"
                  className="qz-reset-link"
                  onClick={() => {
                    setRoutineStep(0);
                    setRoutineAnswers([]);
                  }}
                >
                  Refazer teste
                </button>
              </div>
              <h3 className="qz-result-title">{timeOpt?.fit} Sob Medida</h3>
              <div className="qz-kit-list">
                <div className="qz-kit-item">
                  <span>01 · Base</span>
                  <strong>{baseOpt?.fit}</strong>
                </div>
                <div className="qz-kit-item">
                  <span>02 · Ativo Alvo</span>
                  <strong>{concernOpt?.fit}</strong>
                </div>
                <div className="qz-kit-item">
                  <span>03 · Rotina</span>
                  <strong>{timeOpt?.label}</strong>
                </div>
              </div>
              <div className="qz-result-actions">
                <button
                  type="button"
                  className="qz-primary-solid"
                  onClick={() => onToast(`Kit "${timeOpt?.fit}" adicionado ao checkout (R$ 189).`)}
                >
                  Comprar Kit · R$ 189 →
                </button>
                <a
                  href={buildWaLink(waMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wa-specular-pill"
                  style={{ borderRadius: '999px', ['--wa-speed' as string]: speed }}
                  onClick={(e) => {
                    e.preventDefault();
                    onToast('Receita do kit enviada para o WhatsApp.');
                  }}
                >
                  <WhatsAppLogoSvg size={18} />
                  <span>Tirar Dúvida / Pedir no Whats</span>
                </a>
              </div>
            </div>
          )}
        </section>
      );
    }

    // ------------------------------------------------------------------------
    // 3. Calculadora B2B SaaS Tier & ROI
    // ------------------------------------------------------------------------
    case 'quiz-saas-tier-calculator': {
      const done = saasStep >= SAAS_SIZING_STEPS.length;
      const curr = SAAS_SIZING_STEPS[saasStep];
      const teamOpt = SAAS_SIZING_STEPS[0].options[saasAnswers[0] ?? 1];
      const volOpt = SAAS_SIZING_STEPS[1].options[saasAnswers[1] ?? 1];
      const slaOpt = SAAS_SIZING_STEPS[3].options[saasAnswers[3] ?? 1];
      const hoursSaved = Math.round((teamOpt?.hoursSaved ?? 42) * (volOpt?.mult ?? 1.5));
      const waMsg = `Olá! Nossa calculadora SaaS indicou o plano ${teamOpt?.tier} (${teamOpt?.label}, ${volOpt?.label}). Economia estimada: ${hoursSaved}h/mês.`;

      return (
        <section className="qz-card qz-precision-box" style={qzVars}>
          <div className="qz-head">
            <div className="qz-head-top">
              <span className="qz-eyebrow">DIMENSIONAMENTO SAAS</span>
              <span className="qz-step-counter tabular-nums">
                {done ? 'ROI Calculado' : `${saasStep + 1} / ${SAAS_SIZING_STEPS.length}`}
              </span>
            </div>
            <div className="qz-progress-track">
              <div
                className="qz-progress-fill"
                style={{ width: `${done ? 100 : ((saasStep + 1) / SAAS_SIZING_STEPS.length) * 100}%` }}
              />
            </div>
          </div>

          {!done ? (
            <div className="qz-body">
              <h3 className="qz-question">{curr.q}</h3>
              <div className="qz-list-stack">
                {curr.options.map((opt, idx) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`qz-row-opt ${saasAnswers[saasStep] === idx ? 'is-selected' : ''}`}
                    onClick={() => {
                      const next = [...saasAnswers];
                      next[saasStep] = idx;
                      setSaasAnswers(next);
                      setSaasStep(saasStep + 1);
                    }}
                  >
                    <span>{opt.label}</span>
                    <span className="qz-row-check">Selecionar →</span>
                  </button>
                ))}
              </div>
              {saasStep > 0 && (
                <div className="qz-foot">
                  <button
                    type="button"
                    className="qz-back-btn"
                    onClick={() => setSaasStep((s) => s - 1)}
                  >
                    ← Voltar
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="qz-result">
              <div className="qz-result-badge-row">
                <span className="qz-match-pill">{slaOpt?.sla}</span>
                <button
                  type="button"
                  className="qz-reset-link"
                  onClick={() => {
                    setSaasStep(0);
                    setSaasAnswers([]);
                  }}
                >
                  Recalcular
                </button>
              </div>
              <div className="qz-saas-hero">
                <div>
                  <span className="qz-saas-lbl">Arquitetura Recomendada</span>
                  <h3 className="qz-result-title">{teamOpt?.tier}</h3>
                </div>
                <div className="qz-roi-box">
                  <strong className="tabular-nums">+{hoursSaved}h/mês</strong>
                  <span>economizadas</span>
                </div>
              </div>
              <div className="qz-result-actions">
                <button
                  type="button"
                  className="qz-primary-solid"
                  onClick={() => onToast(`Teste de 14 dias iniciado no plano ${teamOpt?.tier}.`)}
                >
                  Ativar {teamOpt?.tier} no Checkout
                </button>
                <a
                  href={buildWaLink(waMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wa-specular-pill"
                  style={{ borderRadius: '999px', ['--wa-speed' as string]: speed }}
                  onClick={(e) => {
                    e.preventDefault();
                    onToast('Briefing B2B enviado para especialista no WhatsApp.');
                  }}
                >
                  <WhatsAppLogoSvg size={18} />
                  <span>Falar com Engenheiro</span>
                </a>
              </div>
            </div>
          )}
        </section>
      );
    }

    // ------------------------------------------------------------------------
    // 4. Qualificador de Escopo & Orçamento (5 Perguntas)
    // ------------------------------------------------------------------------
    case 'quiz-agency-project-scoper': {
      const done = scoperStep >= SCOPER_STEPS.length;
      const curr = SCOPER_STEPS[scoperStep];
      const formattedPrice = scoperEstimate.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        maximumFractionDigits: 0,
      });
      const briefText = SCOPER_STEPS.map(
        (st, i) => `• ${st.opts[scoperAnswers[i] ?? 0]?.label ?? ''}`
      ).join(' ');
      const waMsg = `Olá! Preenchi o simulador de escopo (${formattedPrice} estimado). Detalhes: ${briefText}`;

      return (
        <section className="qz-card" style={qzVars}>
          <div className="qz-head">
            <div className="qz-head-top">
              <span className="qz-eyebrow">SIMULADOR DE ESCOPO (5 ETAPAS)</span>
              <span className="qz-step-counter tabular-nums">
                {done ? 'Orçamento Estimado' : `${scoperStep + 1} / 5`}
              </span>
            </div>
            <div className="qz-step-dots" aria-hidden="true">
              {SCOPER_STEPS.map((_, i) => (
                <span
                  key={i}
                  className={`qz-dot-pill ${done || i < scoperStep ? 'is-done' : i === scoperStep ? 'is-active' : ''}`}
                />
              ))}
            </div>
          </div>

          {!done ? (
            <div className="qz-body">
              <h3 className="qz-question">{curr.q}</h3>
              <div className="qz-grid-2">
                {curr.opts.map((opt, idx) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`qz-opt-card ${scoperAnswers[scoperStep] === idx ? 'is-selected' : ''}`}
                    onClick={() => {
                      const next = [...scoperAnswers];
                      next[scoperStep] = idx;
                      setScoperAnswers(next);
                      setScoperStep(scoperStep + 1);
                    }}
                  >
                    <span className="qz-opt-code tabular-nums">0{idx + 1}</span>
                    <span className="qz-opt-texts">
                      <strong>{opt.label}</strong>
                    </span>
                  </button>
                ))}
              </div>
              {scoperStep > 0 && (
                <div className="qz-foot">
                  <button
                    type="button"
                    className="qz-back-btn"
                    onClick={() => setScoperStep((s) => s - 1)}
                  >
                    ← Etapa anterior
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="qz-result">
              <div className="qz-result-badge-row">
                <span className="qz-match-pill">Briefing Compilado</span>
                <button
                  type="button"
                  className="qz-reset-link"
                  onClick={() => {
                    setScoperStep(0);
                    setScoperAnswers([]);
                  }}
                >
                  Ajustar respostas
                </button>
              </div>
              <div className="qz-price-hero">
                <span>Investimento estimado</span>
                <strong className="tabular-nums">{formattedPrice}</strong>
                <small>Sinal de 40% + entrega validada em etapas</small>
              </div>
              <div className="qz-tag-cloud">
                {SCOPER_STEPS.map((st, i) => (
                  <span key={i} className="qz-summary-chip">
                    {st.opts[scoperAnswers[i] ?? 0]?.label}
                  </span>
                ))}
              </div>
              <div className="qz-result-actions">
                <a
                  href={buildWaLink(waMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wa-specular-pill"
                  style={{ borderRadius: '999px', ['--wa-speed' as string]: speed }}
                  onClick={(e) => {
                    e.preventDefault();
                    onToast(`Briefing completo (${formattedPrice}) pronto no WhatsApp.`);
                  }}
                >
                  <WhatsAppLogoSvg size={18} />
                  <span>Enviar Briefing no WhatsApp</span>
                  <svg className="wa-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </a>
                <button
                  type="button"
                  className="qz-checkout-btn"
                  onClick={() => onToast('Reserva de vaga de produção iniciada.')}
                >
                  Reservar Data →
                </button>
              </div>
            </div>
          )}
        </section>
      );
    }

    // ------------------------------------------------------------------------
    // 5. Diagnóstico de Treino & Protocolo Personalizado
    // ------------------------------------------------------------------------
    case 'quiz-fitness-macro-protocol': {
      const done = fitStep >= FITNESS_STEPS.length;
      const curr = FITNESS_STEPS[fitStep];
      const gOpt = FITNESS_STEPS[0].opts[fitAnswers[0] ?? 0];
      const fOpt = FITNESS_STEPS[1].opts[fitAnswers[1] ?? 1];
      const eOpt = FITNESS_STEPS[2].opts[fitAnswers[2] ?? 0];
      const lOpt = FITNESS_STEPS[3].opts[fitAnswers[3] ?? 1];
      const waMsg = `Olá! Meu protocolo deu: ${gOpt?.tag} · ${fOpt?.split} (${eOpt?.equip}). Quero liberar com o bônus ${lOpt?.bonus}!`;

      return (
        <section className="qz-card" style={qzVars}>
          <div className="qz-head">
            <div className="qz-head-top">
              <span className="qz-eyebrow">PROTOCOLO PERSONALIZADO</span>
              <span className="qz-step-counter tabular-nums">
                {done ? 'Ficha Pronta' : `Passo ${fitStep + 1} / 4`}
              </span>
            </div>
            <div className="qz-progress-track">
              <div
                className="qz-progress-fill"
                style={{ width: `${done ? 100 : ((fitStep + 1) / FITNESS_STEPS.length) * 100}%` }}
              />
            </div>
          </div>

          {!done ? (
            <div className="qz-body">
              <h3 className="qz-question">{curr.q}</h3>
              <div className="qz-list-stack">
                {curr.opts.map((opt, idx) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`qz-row-opt ${fitAnswers[fitStep] === idx ? 'is-selected' : ''}`}
                    onClick={() => {
                      const next = [...fitAnswers];
                      next[fitStep] = idx;
                      setFitAnswers(next);
                      setFitStep(fitStep + 1);
                    }}
                  >
                    <span>{opt.label}</span>
                    <span className="qz-row-check">→</span>
                  </button>
                ))}
              </div>
              {fitStep > 0 && (
                <div className="qz-foot">
                  <button type="button" className="qz-back-btn" onClick={() => setFitStep((s) => s - 1)}>
                    ← Voltar
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="qz-result">
              <div className="qz-result-badge-row">
                <span className="qz-match-pill">Bônus: {lOpt?.bonus}</span>
                <button
                  type="button"
                  className="qz-reset-link"
                  onClick={() => {
                    setFitStep(0);
                    setFitAnswers([]);
                  }}
                >
                  Reiniciar
                </button>
              </div>
              <h3 className="qz-result-title">{gOpt?.tag} · {fOpt?.split}</h3>
              <div className="qz-kit-list">
                <div className="qz-kit-item">
                  <span>Meta Calórica</span>
                  <strong>{gOpt?.kcal}</strong>
                </div>
                <div className="qz-kit-item">
                  <span>Estrutura</span>
                  <strong>{eOpt?.equip}</strong>
                </div>
              </div>
              <div className="qz-result-actions">
                <button
                  type="button"
                  className="qz-primary-solid"
                  onClick={() => onToast(`Protocolo ${gOpt?.tag} liberado no checkout.`)}
                >
                  Liberar Protocolo Agora →
                </button>
                <a
                  href={buildWaLink(waMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wa-specular-pill"
                  style={{ borderRadius: '999px', ['--wa-speed' as string]: speed }}
                  onClick={(e) => {
                    e.preventDefault();
                    onToast('Protocolo enviado para avaliação no WhatsApp.');
                  }}
                >
                  <WhatsAppLogoSvg size={18} />
                  <span>Enviar no WhatsApp</span>
                </a>
              </div>
            </div>
          )}
        </section>
      );
    }

    // ------------------------------------------------------------------------
    // 6. Quiz Concierge Liquid Glass (3 Etapas Apple Style)
    // ------------------------------------------------------------------------
    case 'quiz-liquid-glass-concierge': {
      const done = glassStep >= GLASS_STEPS.length;
      const curr = GLASS_STEPS[glassStep];
      const waMsg = `Olá! Respondi o Concierge Liquid Glass: ${glassAnswers.join(' · ')}. Quero avançar agora!`;

      return (
        <section className="qz-glass-card" style={qzVars}>
          <div className="qz-head">
            <div className="qz-head-top">
              <span className="qz-glass-pill-badge">
                <span className="qz-live-dot" aria-hidden="true" />
                Concierge Express · {done ? 'Concluído' : `${glassStep + 1}/3`}
              </span>
              {done && (
                <button
                  type="button"
                  className="qz-reset-link"
                  onClick={() => {
                    setGlassStep(0);
                    setGlassAnswers([]);
                  }}
                >
                  Refazer
                </button>
              )}
            </div>
            <div className="qz-progress-track qz-glass-track">
              <div
                className="qz-progress-fill"
                style={{ width: `${done ? 100 : ((glassStep + 1) / GLASS_STEPS.length) * 100}%` }}
              />
            </div>
          </div>

          {!done ? (
            <div className="qz-body">
              <h3 className="qz-question">{curr.q}</h3>
              <div className="qz-list-stack">
                {curr.opts.map((label) => (
                  <button
                    key={label}
                    type="button"
                    className={`qz-glass-opt ${glassAnswers[glassStep] === label ? 'is-selected' : ''}`}
                    onClick={() => {
                      const next = [...glassAnswers];
                      next[glassStep] = label;
                      setGlassAnswers(next);
                      setGlassStep(glassStep + 1);
                    }}
                  >
                    <span>{label}</span>
                    <span>→</span>
                  </button>
                ))}
              </div>
              {glassStep > 0 && (
                <div className="qz-foot">
                  <button type="button" className="qz-back-btn" onClick={() => setGlassStep((s) => s - 1)}>
                    ← Voltar
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="qz-result">
              <h3 className="qz-result-title">Pacote Curado para Você</h3>
              <p className="qz-result-desc">
                Seleção configurada com foco em <strong>{glassAnswers[0]}</strong> e fluxo direto para{' '}
                <strong>{glassAnswers[1]}</strong>.
              </p>
              <div className="qz-result-actions">
                <a
                  href={buildWaLink(waMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wa-specular-pill"
                  style={{ borderRadius: '999px', ['--wa-speed' as string]: speed }}
                  onClick={(e) => {
                    e.preventDefault();
                    onToast('Preferências enviadas para o WhatsApp VIP.');
                  }}
                >
                  <WhatsAppLogoSvg size={18} />
                  <span>Finalizar no WhatsApp</span>
                </a>
                <button
                  type="button"
                  className="qz-glass-sec-btn"
                  onClick={() => onToast('Oferta Liquid Glass aberta no checkout.')}
                >
                  Ir ao Checkout →
                </button>
              </div>
            </div>
          )}
        </section>
      );
    }

    // ------------------------------------------------------------------------
    // 7. Raio-X de Conversão com Score ao Vivo (4 Perguntas)
    // ------------------------------------------------------------------------
    case 'quiz-objection-audit-score': {
      const done = auditStep >= AUDIT_STEPS.length;
      const curr = AUDIT_STEPS[auditStep];
      const liveScore = auditSummary.total;
      const gradeLabel =
        liveScore >= 85
          ? 'Operação Otimizada'
          : liveScore >= 55
          ? 'Potencial Oculto Detectado'
          : 'Alta Perda de Conversão';
      const fixesText =
        auditSummary.fixes.length > 0
          ? auditSummary.fixes.slice(0, 2).join(' + ')
          : 'Ajustes finos de micro-interação';
      const waMsg = `Olá! Fiz o Raio-X de Conversão: meu score deu ${liveScore}/100 (${gradeLabel}). Prioridades detectadas: ${fixesText}.`;

      return (
        <section className="qz-card" style={qzVars}>
          <div className="qz-head">
            <div className="qz-head-top">
              <span className="qz-eyebrow">RAIO-X DE CONVERSÃO</span>
              <span className="qz-score-badge tabular-nums">
                Score atual: {liveScore} / 100
              </span>
            </div>
            <div className="qz-progress-track">
              <div
                className="qz-progress-fill"
                style={{ width: `${done ? 100 : ((auditStep + 1) / AUDIT_STEPS.length) * 100}%` }}
              />
            </div>
          </div>

          {!done ? (
            <div className="qz-body">
              <h3 className="qz-question">{curr.q}</h3>
              <div className="qz-list-stack">
                {curr.opts.map((opt, idx) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`qz-row-opt ${auditAnswers[auditStep] === idx ? 'is-selected' : ''}`}
                    onClick={() => {
                      const next = [...auditAnswers];
                      next[auditStep] = idx;
                      setAuditAnswers(next);
                      setAuditStep(auditStep + 1);
                    }}
                  >
                    <span>{opt.label}</span>
                    <span className="qz-row-check tabular-nums">+{opt.pts} pts →</span>
                  </button>
                ))}
              </div>
              {auditStep > 0 && (
                <div className="qz-foot">
                  <button type="button" className="qz-back-btn" onClick={() => setAuditStep((s) => s - 1)}>
                    ← Pergunta anterior
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="qz-result">
              <div className="qz-audit-banner">
                <div className="qz-audit-score-num tabular-nums">{liveScore}</div>
                <div className="qz-audit-meta">
                  <strong>{gradeLabel}</strong>
                  <span>
                    {auditSummary.fixes.length === 0
                      ? 'Sua página já segue boas práticas sólidas de velocidade e clareza.'
                      : `${auditSummary.fixes.length} oportunidades imediatas de ganho encontradas.`}
                  </span>
                </div>
                <button
                  type="button"
                  className="qz-reset-link"
                  onClick={() => {
                    setAuditStep(0);
                    setAuditAnswers([]);
                  }}
                >
                  Refazer
                </button>
              </div>

              {auditSummary.fixes.length > 0 && (
                <ul className="qz-audit-fixes">
                  {auditSummary.fixes.slice(0, 3).map((fix) => (
                    <li key={fix}>• Prioridade: {fix}</li>
                  ))}
                </ul>
              )}

              <div className="qz-result-actions">
                <a
                  href={buildWaLink(waMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wa-specular-pill"
                  style={{ borderRadius: '999px', ['--wa-speed' as string]: speed }}
                  onClick={(e) => {
                    e.preventDefault();
                    onToast(`Raio-X (${liveScore}/100) enviado ao WhatsApp.`);
                  }}
                >
                  <WhatsAppLogoSvg size={18} />
                  <span>Corrigir Gargalos no WhatsApp</span>
                </a>
                <button
                  type="button"
                  className="qz-checkout-btn"
                  onClick={() => onToast('Plano de otimização aberto.')}
                >
                  Ver Plano Ideal →
                </button>
              </div>
            </div>
          )}
        </section>
      );
    }

    // ------------------------------------------------------------------------
    // 8. Funil Split 2 Colunas com Resumo Vivo (4 Etapas)
    // ------------------------------------------------------------------------
    case 'quiz-split-live-summary':
    default: {
      const done = splitStep >= SPLIT_FUNNEL_STEPS.length;
      const curr = SPLIT_FUNNEL_STEPS[splitStep];
      const waMsg = `Olá! Completei meu diagnóstico rápido: ${SPLIT_FUNNEL_STEPS.map(
        (s, i) => `${s.label}: ${splitAnswers[i] ?? '-'}`
      ).join(' | ')}.`;

      return (
        <section className="qz-split-shell" style={qzVars}>
          <div className="qz-split-main">
            <div className="qz-head">
              <div className="qz-head-top">
                <span className="qz-eyebrow">FUNIL GUIADO</span>
                <span className="qz-step-counter tabular-nums">
                  {done ? 'Pronto' : `${splitStep + 1} / ${SPLIT_FUNNEL_STEPS.length}`}
                </span>
              </div>
              <div className="qz-progress-track">
                <div
                  className="qz-progress-fill"
                  style={{
                    width: `${done ? 100 : ((splitStep + 1) / SPLIT_FUNNEL_STEPS.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            {!done ? (
              <div className="qz-body">
                <h3 className="qz-question">{curr.q}</h3>
                <div className="qz-list-stack">
                  {curr.opts.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`qz-row-opt ${splitAnswers[splitStep] === opt ? 'is-selected' : ''}`}
                      onClick={() => {
                        const next = [...splitAnswers];
                        next[splitStep] = opt;
                        setSplitAnswers(next);
                        setSplitStep(splitStep + 1);
                      }}
                    >
                      <span>{opt}</span>
                      <span className="qz-row-check">→</span>
                    </button>
                  ))}
                </div>
                {splitStep > 0 && (
                  <div className="qz-foot">
                    <button
                      type="button"
                      className="qz-back-btn"
                      onClick={() => setSplitStep((s) => s - 1)}
                    >
                      ← Anterior
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="qz-result">
                <div className="qz-result-badge-row">
                  <span className="qz-match-pill">Recomendação Gerada</span>
                  <button
                    type="button"
                    className="qz-reset-link"
                    onClick={() => {
                      setSplitStep(0);
                      setSplitAnswers([]);
                    }}
                  >
                    Reiniciar
                  </button>
                </div>
                <h3 className="qz-result-title">Funil Sob Medida Pronto</h3>
                <p className="qz-result-desc">
                  Configurado para <strong>{splitAnswers[0]}</strong> com foco em{' '}
                  <strong>{splitAnswers[2]}</strong>.
                </p>
                <div className="qz-result-actions">
                  <a
                    href={buildWaLink(waMsg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="wa-specular-pill"
                    style={{ borderRadius: '999px', ['--wa-speed' as string]: speed }}
                    onClick={(e) => {
                      e.preventDefault();
                      onToast('Resumo ao vivo enviado ao WhatsApp!');
                    }}
                  >
                    <WhatsAppLogoSvg size={18} />
                    <span>Enviar Resumo no WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    className="qz-checkout-btn"
                    onClick={() => onToast('Checkout direto iniciado.')}
                  >
                    Ir ao Checkout →
                  </button>
                </div>
              </div>
            )}
          </div>

          <aside className="qz-split-aside" aria-label="Resumo ao vivo das respostas">
            <div className="qz-aside-head">
              <span className="qz-live-dot" aria-hidden="true" />
              <span>Seu Diagnóstico ao Vivo</span>
            </div>
            <div className="qz-aside-rows">
              {SPLIT_FUNNEL_STEPS.map((st, idx) => {
                const answered = splitAnswers[idx];
                const isCurrent = !done && splitStep === idx;
                return (
                  <div
                    key={st.key}
                    className={`qz-aside-row ${answered ? 'is-filled' : ''} ${isCurrent ? 'is-current' : ''}`}
                  >
                    <span>{st.label}</span>
                    <strong>{answered ?? (isCurrent ? 'Selecionando...' : 'Aguardando')}</strong>
                  </div>
                );
              })}
            </div>
          </aside>
        </section>
      );
    }
  }
};
