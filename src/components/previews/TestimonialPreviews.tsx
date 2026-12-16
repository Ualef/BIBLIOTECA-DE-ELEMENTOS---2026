import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';
import { TestimonialMediaPreview } from './TestimonialMediaPreviews';

interface TestimonialPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
}

const BENTO_QUOTES = [
  {
    quote: 'Padronizamos todo o nosso checkout e a taxa de aprovação subiu na primeira semana.',
    author: 'Camila Duarte',
    role: 'Head de Produto · PayFlux',
  },
  {
    quote: 'O tempo de prototipação caiu de dias para minutos mantendo consistência visual.',
    author: 'Henrique Maia',
    role: 'Design Lead · NuvemLab',
  },
  {
    quote: 'Zero dependências externas e contraste impecável tanto no tema claro quanto no escuro.',
    author: 'Beatriz Nunes',
    role: 'Staff Engineer · OrbitOS',
  },
];

const CLIENT_TABS = [
  {
    initials: 'MR',
    name: 'Marina Rocha',
    role: 'VP de Produto · Órbita Cloud',
    metric: '+62%',
    metricLabel: 'retenção em 90 dias',
    quote: 'Nossa equipe passou a entregar telas completas com acabamento editorial em metade do tempo.',
  },
  {
    initials: 'LT',
    name: 'Lucas Tavares',
    role: 'CTO · Kinetix AI',
    metric: '-48%',
    metricLabel: 'tempo de entrega UI',
    quote: 'A clareza dos tokens de tema e a fluidez das micro-interações elevaram o nível do nosso app.',
  },
  {
    initials: 'CM',
    name: 'Carla Mendes',
    role: 'Diretora Criativa · Vértice',
    metric: '3,4x',
    metricLabel: 'mais cliques no CTA',
    quote: 'Os cards e faixas de prova social aumentaram imediatamente a confiança na nossa página inicial.',
  },
  {
    initials: 'RS',
    name: 'Rafael Souza',
    role: 'Founder · Prisma Pay',
    metric: '99,9%',
    metricLabel: 'aprovação em auditoria',
    quote: 'Acessibilidade, foco visível e leveza no bundle sem sacrificar personalidade visual.',
  },
];

const DECK_CARDS = [
  {
    quote: 'Cada detalhe de borda e contraste parece desenhado sob medida para produtos SaaS modernos.',
    author: 'Sofia Almeida',
    role: 'Product Designer · Lume',
    tag: 'Design System',
  },
  {
    quote: 'Substituímos três bibliotecas pesadas por esses componentes enxutos e nosso LCP caiu 41%.',
    author: 'Diego Ferreira',
    role: 'Frontend Lead · Velo',
    tag: 'Performance',
  },
  {
    quote: 'O suporte nativo ao tema claro cerâmica e escuro fosco economizou semanas de refatoração.',
    author: 'Juliana Costa',
    role: 'Tech Lead · Atlas',
    tag: 'Temas',
  },
  {
    quote: 'Os blocos de preço e depoimento deram muito mais credibilidade ao nosso lançamento anual.',
    author: 'Thiago Ribeiro',
    role: 'Growth · NorthStar',
    tag: 'Conversão',
  },
];

const HERO_QUOTES = [
  {
    before: 'Transformamos nossa interface em um sistema ',
    serif: 'silencioso e preciso',
    after: ', multiplicando a confiança dos clientes enterprise.',
    highlight: 'multiplicando a confiança',
    author: 'Renata Vasconcelos',
    company: 'Diretora de Design · Forma Digital',
  },
  {
    before: 'Menos ruído visual trouxe ',
    serif: 'clareza imediata',
    after: ' para fluxos complexos de assinatura e onboarding.',
    highlight: 'clareza imediata',
    author: 'Gustavo Peixoto',
    company: 'CPO · Bússola Cloud',
  },
  {
    before: 'Cada interação responde com ',
    serif: 'naturalidade tátil',
    after: ', tanto no desktop quanto no toque do celular.',
    highlight: 'naturalidade tátil',
    author: 'Patrícia Lemos',
    company: 'Principal Engineer · Ápice',
  },
];

const RESULT_CASES = [
  {
    tab: 'Conversão',
    metric: '+148%',
    metricSub: 'de conversão',
    before: '2,1%',
    after: '5,2%',
    quote: 'Ao destacar provas sociais verificadas perto do checkout, reduzimos objeções e batemos recorde de assinaturas.',
    author: 'André Bastos',
    role: 'Head de Growth · Nexa',
    auditId: 'AUD-8421',
  },
  {
    tab: 'Velocidade',
    metric: '-54%',
    metricSub: 'tempo de setup',
    before: '14 dias',
    after: '6,4 dias',
    quote: 'Nosso time lançou o novo portal inteiro em menos de uma semana usando apenas os blocos base.',
    author: 'Fernanda Lira',
    role: 'Eng. Manager · Fluxo',
    auditId: 'AUD-9104',
  },
  {
    tab: 'Receita',
    metric: '+38%',
    metricSub: 'ticket médio',
    before: 'R$ 89',
    after: 'R$ 123',
    quote: 'A apresentação comparativa com selo de garantia migrou boa parte da base para o plano anual.',
    author: 'Bruno Monteiro',
    role: 'CEO · Pulse Metrics',
    auditId: 'AUD-7730',
  },
];

const MARQUEE_ROW_1 = [
  { name: 'Ana Paula', role: 'CMO · Solis', text: 'Visual impecável logo ao colar.' },
  { name: 'Pedro Ivo', role: 'Dev · Grid', text: 'Leve, responsivo e sem bloat.' },
  { name: 'Clara Luz', role: 'PM · Aura', text: 'Conversão subiu 34% no mês.' },
];

const MARQUEE_ROW_2 = [
  { name: 'Marcos V.', role: 'Founder · Koda', text: 'Liquid Glass real no navegador.' },
  { name: 'Larissa G.', role: 'UX · Ponto', text: 'Funciona liso no celular.' },
  { name: 'Eduardo S.', role: 'CTO · Base', text: 'Código limpo e fácil de ajustar.' },
];

const WAVE_HEIGHTS = [32, 54, 42, 78, 92, 60, 44, 86, 98, 66, 48, 74, 88, 52, 38, 82, 68, 46, 72, 56, 40, 30];
const VOICE_DURATION = 24;

export const TestimonialPreview: React.FC<TestimonialPreviewProps> = ({
  templateKey,
  config,
  theme,
  onToast,
}) => {
  const isLight = theme === 'light';
  const intensity = config.intensity ?? 'medium';
  const radius = config.radius;
  const speed = config.speed ?? '4.2s';

  // Per-template interactive states
  const [helpful, setHelpful] = useState(false);
  const [helpfulCount, setHelpfulCount] = useState(42);
  const [verifiedInfoOpen, setVerifiedInfoOpen] = useState(false);

  const [bentoIdx, setBentoIdx] = useState(0);
  const [bentoKpiIdx, setBentoKpiIdx] = useState(0);
  const [selectedStar, setSelectedStar] = useState(5);

  const [marqueePaused, setMarqueePaused] = useState(false);
  const [selectedMarqueeQuote, setSelectedMarqueeQuote] = useState<string | null>(null);

  const [clientTabIdx, setClientTabIdx] = useState(0);

  const spotCardRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const [spotLocked, setSpotLocked] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceSec, setVoiceSec] = useState(7);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.5>(1);

  const [deckIdx, setDeckIdx] = useState(0);
  const [heroIdx, setHeroIdx] = useState(0);
  const [resultIdx, setResultIdx] = useState(0);
  const [auditOpen, setAuditOpen] = useState(false);

  useEffect(() => {
    if (templateKey !== 'testi-voice-note' || !isPlaying) return;
    const stepMs = playbackRate === 1.5 ? 667 : 1000;
    const timer = window.setInterval(() => {
      setVoiceSec((prev) => {
        if (prev + 1 >= VOICE_DURATION) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [templateKey, isPlaying, playbackRate]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleSpotlightPointer = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = spotCardRef.current;
    if (!el) return;
    const cx = e.clientX;
    const cy = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--tx', `${cx - r.left}px`);
      el.style.setProperty('--ty', `${cy - r.top}px`);
    });
  }, []);

  const peakColor = isLight
    ? { subtle: 'rgba(0,0,0,0.28)', medium: 'rgba(0,0,0,0.55)', strong: 'rgba(0,0,0,0.88)' }[intensity]
    : { subtle: 'rgba(255,255,255,0.45)', medium: 'rgba(255,255,255,0.85)', strong: 'rgba(255,255,255,1)' }[intensity];

  const secColor = isLight
    ? { subtle: 'rgba(0,0,0,0.08)', medium: 'rgba(0,0,0,0.16)', strong: 'rgba(0,0,0,0.28)' }[intensity]
    : { subtle: 'rgba(255,255,255,0.10)', medium: 'rgba(255,255,255,0.22)', strong: 'rgba(255,255,255,0.40)' }[intensity];

  switch (templateKey) {
    // 1. Card de Depoimento com Reflexo na Borda
    case 'testi-reflexo':
      return (
        <div
          className="testi-reflexo-card"
          style={
            {
              '--testi-r': radius ?? '18px',
              '--testi-peak': peakColor,
              '--testi-sec': secColor,
              '--testi-spd': speed,
            } as React.CSSProperties
          }
        >
          <div className="flex items-start justify-between gap-2">
            <span className="testi-quote-mark" aria-hidden="true">
              “
            </span>
            <button
              type="button"
              onClick={() => {
                setHelpful((h) => {
                  const next = !h;
                  setHelpfulCount((c) => (next ? c + 1 : c - 1));
                  return next;
                });
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer tabular-nums ${
                helpful
                  ? 'bg-[var(--text-primary)] text-[var(--page-bg)] border-[var(--text-primary)]'
                  : 'bg-[var(--surface-2)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
              }`}
            >
              ♥ Útil · {helpfulCount}
            </button>
          </div>

          <p className="text-[13.5px] leading-relaxed font-medium text-[var(--text-primary)] m-0">
            “A consistência visual do nosso produto deu um salto imediato. Cada card e botão transmite cuidado real de engenharia.”
          </p>

          <div className="flex items-center gap-2.5 pt-2.5 border-t border-[var(--border-subtle)]">
            <span className="w-8 h-8 rounded-full bg-[var(--surface-2)] border border-[var(--border-strong)] flex items-center justify-center text-[11px] font-bold text-[var(--text-primary)] shrink-0">
              AL
            </span>
            <div className="min-w-0">
              <div className="text-[12.5px] font-semibold text-[var(--text-primary)] truncate">
                Amanda Lacerda
              </div>
              <div className="text-[11px] text-[var(--text-muted)] truncate">
                Head de Design · Lumina Tech
              </div>
            </div>
          </div>
        </div>
      );

    // 2. Card de Depoimento Liquid Glass (Estilo Apple)
    case 'testi-liquid': {
      const blur = { subtle: '10px', medium: '18px', strong: '24px' }[intensity];
      const bodyAlpha = { subtle: '0.07', medium: '0.13', strong: '0.21' }[intensity];
      return (
        <div
          role="button"
          tabIndex={0}
          onClick={() => {
            setVerifiedInfoOpen((v) => !v);
            onToast('Depoimento verificado por domínio corporativo.');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setVerifiedInfoOpen((v) => !v);
            }
          }}
          className="testi-liquid-card cursor-pointer text-left"
          style={
            {
              '--tl-r': radius ?? '22px',
              '--tl-blur': blur,
              '--tl-alpha': bodyAlpha,
            } as React.CSSProperties
          }
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#22c55e]/15 text-[#22c55e] border border-[#22c55e]/30">
              <span>✓</span>
              <span>Cliente verificado</span>
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">★★★★★</span>
          </div>

          <p className="text-[13px] leading-relaxed text-[var(--text-primary)] font-medium m-0">
            “A camada translúcida com borda especular encaixou perfeitamente no nosso painel iOS e Web sem perder legibilidade.”
          </p>

          {verifiedInfoOpen && (
            <div className="text-[11px] px-2.5 py-1.5 rounded-lg bg-[var(--surface-1)]/70 border border-[var(--border-subtle)] text-[var(--text-secondary)]">
              Identidade confirmada via domínio @atelier.co · Plano Enterprise
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 rounded-full bg-[var(--text-primary)] text-[var(--page-bg)] flex items-center justify-center text-[10px] font-bold shrink-0">
                VC
              </span>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  Vinícius Campos
                </div>
                <div className="text-[10.5px] text-[var(--text-secondary)] truncate">
                  Product Lead · Atelier
                </div>
              </div>
            </div>
            <span className="text-[10.5px] text-[var(--text-muted)] shrink-0">Toque para detalhes</span>
          </div>
        </div>
      );
    }

    // 3. Grade Bento de Prova Social
    case 'testi-bento-grid': {
      const activeQuote = BENTO_QUOTES[bentoIdx];
      const kpis = [
        { val: '+1.420', label: 'empresas ativas' },
        { val: '94', label: 'NPS auditado' },
        { val: '99,2%', label: 'satisfação' },
      ];
      const activeKpi = kpis[bentoKpiIdx];

      return (
        <div className="w-full grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          {/* Main Featured Quote */}
          <button
            type="button"
            onClick={() => setBentoIdx((i) => (i + 1) % BENTO_QUOTES.length)}
            className="sm:col-span-7 p-3.5 rounded-2xl bg-[var(--comp-bg)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Destaque · {bentoIdx + 1}/{BENTO_QUOTES.length}
              </span>
              <span className="text-[11px] text-[var(--text-secondary)]">Trocar relato ↻</span>
            </div>
            <p className="text-[13px] leading-relaxed font-medium text-[var(--text-primary)] m-0">
              “{activeQuote.quote}”
            </p>
            <div className="text-[11.5px] text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)] font-semibold">{activeQuote.author}</strong> ·{' '}
              {activeQuote.role}
            </div>
          </button>

          {/* Right Small Blocks */}
          <div className="sm:col-span-5 grid grid-cols-2 sm:grid-cols-1 gap-2.5">
            <div className="p-3 rounded-2xl bg-[var(--comp-bg)] border border-[var(--border-subtle)] flex flex-col justify-between gap-1.5">
              <div className="flex items-baseline justify-between gap-1">
                <strong className="text-xl font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
                  4.9<span className="text-xs font-normal text-[var(--text-muted)]">/5</span>
                </strong>
                <span className="text-[10.5px] text-[var(--text-muted)] tabular-nums">
                  ({selectedStar}★ filtro)
                </span>
              </div>
              <div className="flex items-center gap-0.5" role="group" aria-label="Filtrar avaliação">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setSelectedStar(star)}
                    className={`text-sm leading-none p-0.5 cursor-pointer transition-transform active:scale-90 ${
                      star <= selectedStar ? 'text-[#f59e0b]' : 'text-[var(--text-muted)] opacity-40'
                    }`}
                    aria-label={`${star} estrelas`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setBentoKpiIdx((i) => (i + 1) % kpis.length)}
              className="p-3 rounded-2xl bg-[var(--comp-bg)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-left flex flex-col justify-between gap-1 transition-colors cursor-pointer"
            >
              <strong className="text-xl font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
                {activeKpi.val}
              </strong>
              <span className="text-[11px] text-[var(--text-secondary)] flex items-center justify-between">
                <span>{activeKpi.label}</span>
                <span className="text-[var(--text-muted)]">↻</span>
              </span>
            </button>
          </div>
        </div>
      );
    }

    // 4. Marquee Duplo de Depoimentos (Rolagem Infinita)
    case 'testi-double-marquee':
      return (
        <div className="w-full flex flex-col gap-2.5 overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-[11px] text-[var(--text-muted)] truncate">
              {selectedMarqueeQuote ?? 'Passe o cursor ou toque em qualquer relato'}
            </span>
            <button
              type="button"
              onClick={() => setMarqueePaused((p) => !p)}
              className="shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {marqueePaused ? '▶ Retomar' : '❚❚ Pausar'}
            </button>
          </div>

          <div
            className={`testi-marquee-wrap ${marqueePaused ? 'is-paused' : ''}`}
            onTouchStart={() => setMarqueePaused(true)}
          >
            {/* Row 1 -> Left */}
            <div className="testi-marquee-track move-left">
              {[0, 1].map((dup) => (
                <div key={dup} className="testi-marquee-group" aria-hidden={dup === 1}>
                  {MARQUEE_ROW_1.map((item, idx) => (
                    <button
                      key={`${dup}-${idx}`}
                      type="button"
                      onClick={() => {
                        setMarqueePaused(true);
                        setSelectedMarqueeQuote(`${item.name}: "${item.text}"`);
                      }}
                      className="testi-mini-card cursor-pointer text-left"
                    >
                      <span className="text-[11.5px] text-[var(--text-primary)] font-medium">
                        “{item.text}”
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)]">
                        {item.name} · {item.role}
                      </span>
                    </button>
                  ))}
                </div>
              ))}
            </div>

            {/* Row 2 -> Right */}
            <div className="testi-marquee-track move-right">
              {[0, 1].map((dup) => (
                <div key={dup} className="testi-marquee-group" aria-hidden={dup === 1}>
                  {MARQUEE_ROW_2.map((item, idx) => (
                    <button
                      key={`${dup}-${idx}`}
                      type="button"
                      onClick={() => {
                        setMarqueePaused(true);
                        setSelectedMarqueeQuote(`${item.name}: "${item.text}"`);
                      }}
                      className="testi-mini-card cursor-pointer text-left"
                    >
                      <span className="text-[11.5px] text-[var(--text-primary)] font-medium">
                        “{item.text}”
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)]">
                        {item.name} · {item.role}
                      </span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    // 5. Seletor Interativo por Cliente (Abas / Avatares)
    case 'testi-avatar-selector': {
      const current = CLIENT_TABS[clientTabIdx];
      return (
        <div className="w-full p-3.5 rounded-2xl bg-[var(--comp-bg)] border border-[var(--border-subtle)] flex flex-col gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5" role="tablist">
            {CLIENT_TABS.map((client, idx) => {
              const active = clientTabIdx === idx;
              return (
                <button
                  key={client.initials}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setClientTabIdx(idx)}
                  className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-left transition-all cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[var(--surface-hover)] border-[var(--border-strong)] text-[var(--text-primary)]'
                      : 'bg-[var(--surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      active
                        ? 'bg-[var(--text-primary)] text-[var(--page-bg)]'
                        : 'bg-[var(--surface-1)] text-[var(--text-primary)]'
                    }`}
                  >
                    {client.initials}
                  </span>
                  <span className="text-[11.5px] font-medium whitespace-nowrap">
                    {client.name.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div className="flex flex-col gap-1.5 min-w-0">
              <p className="text-[13px] leading-relaxed text-[var(--text-primary)] font-medium m-0">
                “{current.quote}”
              </p>
              <span className="text-[11px] text-[var(--text-muted)]">
                <strong className="text-[var(--text-secondary)] font-semibold">{current.name}</strong> ·{' '}
                {current.role}
              </span>
            </div>

            <div className="shrink-0 px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] flex sm:flex-col items-baseline sm:items-end justify-between gap-1">
              <strong className="text-lg font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
                {current.metric}
              </strong>
              <span className="text-[10.5px] text-[var(--text-muted)] whitespace-nowrap">
                {current.metricLabel}
              </span>
            </div>
          </div>
        </div>
      );
    }

    // 6. Card de Depoimento com Spotlight
    case 'testi-spotlight':
      return (
        <div
          ref={spotCardRef}
          onPointerMove={handleSpotlightPointer}
          onPointerDown={handleSpotlightPointer}
          onClick={() => setSpotLocked((s) => !s)}
          className={`testi-spotlight-card cursor-pointer ${spotLocked ? 'is-lit' : ''}`}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setSpotLocked((s) => !s);
            }
          }}
        >
          <div className="flex items-center justify-between gap-2 relative z-[2]">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Spotlight Interativo
            </span>
            <span className="text-[11px] text-[var(--text-secondary)]">
              {spotLocked ? '✦ Luz fixa' : 'Mova ou toque'}
            </span>
          </div>

          <p className="text-[13px] leading-relaxed text-[var(--text-primary)] font-medium m-0 relative z-[2]">
            “A iluminação suave acompanhando o cursor cria sensação tátil sem distrair da leitura do depoimento.”
          </p>

          <div className="flex items-center gap-2.5 pt-1 relative z-[2]">
            <span className="w-7 h-7 rounded-full bg-[var(--surface-2)] border border-[var(--border-strong)] flex items-center justify-center text-[10px] font-bold">
              GF
            </span>
            <div className="text-[11.5px] text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Gabriel Farias</strong> · Staff UI, Verbo
            </div>
          </div>
        </div>
      );

    // 7. Depoimento em Áudio Minimalista (Voice Note)
    case 'testi-voice-note': {
      const progressPct = Math.round((voiceSec / VOICE_DURATION) * 100);
      const formatTime = (s: number) => `0:${String(s).padStart(2, '0')}`;

      return (
        <div className="w-full p-3.5 rounded-2xl bg-[var(--comp-bg)] border border-[var(--border-subtle)] flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 rounded-full bg-[var(--surface-2)] border border-[var(--border-strong)] flex items-center justify-center text-[10px] font-bold shrink-0">
                ML
              </span>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  Mariana Lopes · Áudio verificado
                </div>
                <div className="text-[10.5px] text-[var(--text-muted)] truncate">
                  Diretora de Operações · Vektor
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPlaybackRate((r) => (r === 1 ? 1.5 : 1))}
              className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer tabular-nums shrink-0"
            >
              {playbackRate}x
            </button>
          </div>

          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? 'Pausar áudio' : 'Reproduzir áudio'}
              className="w-8 h-8 rounded-full bg-[var(--text-primary)] text-[var(--page-bg)] flex items-center justify-center text-xs font-bold shrink-0 cursor-pointer active:scale-95 transition-transform"
            >
              {isPlaying ? '❚❚' : '▶'}
            </button>

            <div className="flex-1 flex items-center gap-[3px] h-7" role="group" aria-label="Ondas sonoras">
              {WAVE_HEIGHTS.map((h, idx) => {
                const barPct = ((idx + 1) / WAVE_HEIGHTS.length) * 100;
                const active = barPct <= progressPct + 4;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      const targetSec = Math.round((idx / WAVE_HEIGHTS.length) * VOICE_DURATION);
                      setVoiceSec(targetSec);
                    }}
                    aria-label={`Ir para ${Math.round((idx / WAVE_HEIGHTS.length) * VOICE_DURATION)} segundos`}
                    className={`flex-1 rounded-full transition-all cursor-pointer ${
                      isPlaying ? 'voice-bar-anim' : ''
                    }`}
                    style={{
                      height: `${h}%`,
                      minWidth: 3,
                      backgroundColor: active ? 'var(--text-primary)' : 'var(--border-strong)',
                      animationDelay: `${(idx % 6) * 0.09}s`,
                    }}
                  />
                );
              })}
            </div>

            <span className="text-[11px] font-medium text-[var(--text-secondary)] tabular-nums shrink-0">
              {formatTime(voiceSec)} / {formatTime(VOICE_DURATION)}
            </span>
          </div>

          <p className="text-[12px] leading-relaxed text-[var(--text-secondary)] m-0">
            Transcrição:{' '}
            <mark className="bg-[var(--surface-hover)] text-[var(--text-primary)] px-1.5 py-0.5 rounded font-medium">
              “Reduzimos nosso tempo de entrega pela metade já na primeira semana.”
            </mark>
          </p>
        </div>
      );
    }

    // 8. Pilha Interativa de Cards (Stacked Deck)
    case 'testi-stacked-deck': {
      const nextCard = () => setDeckIdx((i) => (i + 1) % DECK_CARDS.length);
      const prevCard = () => setDeckIdx((i) => (i - 1 + DECK_CARDS.length) % DECK_CARDS.length);

      return (
        <div className="w-full flex flex-col gap-3">
          <div className="testi-deck-stage">
            {DECK_CARDS.map((card, idx) => {
              const offset = (idx - deckIdx + DECK_CARDS.length) % DECK_CARDS.length;
              const isFront = offset === 0;
              return (
                <button
                  key={card.author}
                  type="button"
                  onClick={nextCard}
                  aria-hidden={!isFront}
                  tabIndex={isFront ? 0 : -1}
                  className="testi-deck-card text-left cursor-pointer"
                  style={{
                    zIndex: DECK_CARDS.length - offset,
                    opacity: offset > 2 ? 0 : 1 - offset * 0.16,
                    transform: `translate3d(0, ${offset * 9}px, 0) scale(${1 - offset * 0.045})`,
                    pointerEvents: isFront ? 'auto' : 'none',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                      {card.tag}
                    </span>
                    <span className="text-[10.5px] text-[var(--text-muted)]">Toque para avançar →</span>
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-[var(--text-primary)] font-medium m-0">
                    “{card.quote}”
                  </p>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">{card.author}</strong> · {card.role}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5">
              {DECK_CARDS.map((c, idx) => (
                <button
                  key={c.author}
                  type="button"
                  onClick={() => setDeckIdx(idx)}
                  aria-label={`Ver depoimento ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    deckIdx === idx ? 'w-5 bg-[var(--text-primary)]' : 'w-1.5 bg-[var(--border-strong)]'
                  }`}
                />
              ))}
            </div>
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={prevCard}
                aria-label="Anterior"
                className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                ←
              </button>
              <span className="text-[11px] text-[var(--text-muted)] tabular-nums px-1">
                {deckIdx + 1}/{DECK_CARDS.length}
              </span>
              <button
                type="button"
                onClick={nextCard}
                aria-label="Próximo"
                className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                →
              </button>
            </div>
          </div>
        </div>
      );
    }

    // 9. Citação Editorial em Tela Cheia (Hero Quote)
    case 'testi-hero-quote': {
      const q = HERO_QUOTES[heroIdx];
      const nextHero = () => setHeroIdx((i) => (i + 1) % HERO_QUOTES.length);
      const prevHero = () => setHeroIdx((i) => (i - 1 + HERO_QUOTES.length) % HERO_QUOTES.length);

      const splitIdx = q.after.indexOf(q.highlight);
      const afterPre = splitIdx >= 0 ? q.after.slice(0, splitIdx) : q.after;
      const afterPost = splitIdx >= 0 ? q.after.slice(splitIdx + q.highlight.length) : '';

      return (
        <div className="w-full p-4 sm:p-5 rounded-2xl bg-[var(--comp-bg)] border border-[var(--border-subtle)] flex flex-col gap-4 text-left">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-wider uppercase text-[var(--text-muted)] tabular-nums">
              Relato Editorial · 0{heroIdx + 1} / 0{HERO_QUOTES.length}
            </span>
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={prevHero}
                aria-label="Relato anterior"
                className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)] cursor-pointer"
              >
                ←
              </button>
              <button
                type="button"
                onClick={nextHero}
                aria-label="Próximo relato"
                className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)] cursor-pointer"
              >
                →
              </button>
            </div>
          </div>

          <blockquote className="m-0 text-[17px] sm:text-[19px] font-semibold tracking-tight leading-snug text-[var(--text-primary)]">
            “{q.before}
            <span className="font-serif italic font-normal text-[var(--text-secondary)] underline decoration-[var(--border-strong)] underline-offset-4">
              {q.serif}
            </span>
            {afterPre}
            {splitIdx >= 0 && (
              <span className="px-1.5 py-0.5 rounded bg-[var(--surface-hover)] text-[var(--text-primary)]">
                {q.highlight}
              </span>
            )}
            {afterPost}”
          </blockquote>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">{q.author}</strong> · {q.company}
            </div>
            <div className="flex items-center gap-1.5">
              {HERO_QUOTES.map((item, idx) => (
                <button
                  key={item.author}
                  type="button"
                  onClick={() => setHeroIdx(idx)}
                  aria-label={`Selecionar citação ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    heroIdx === idx ? 'w-5 bg-[var(--text-primary)]' : 'w-1.5 bg-[var(--border-strong)]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      );
    }

    // 10. Card de Depoimento com Métrica de Resultado
    case 'testi-result-metric': {
      const c = RESULT_CASES[resultIdx];
      return (
        <div className="w-full p-3.5 rounded-2xl bg-[var(--comp-bg)] border border-[var(--border-subtle)] flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="inline-flex bg-[var(--surface-2)] border border-[var(--border-subtle)] p-0.5 rounded-lg">
              {RESULT_CASES.map((rc, idx) => (
                <button
                  key={rc.tab}
                  type="button"
                  onClick={() => setResultIdx(idx)}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                    resultIdx === idx
                      ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {rc.tab}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setAuditOpen((o) => !o);
                onToast(`Selo ${c.auditId} verificado.`);
              }}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-[#22c55e]/12 text-[#22c55e] border border-[#22c55e]/30 cursor-pointer"
            >
              <span>✓</span>
              <span>Caso auditado</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] tabular-nums">
            <div className="flex items-baseline gap-1.5">
              <strong className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
                {c.metric}
              </strong>
              <span className="text-xs text-[var(--text-secondary)]">{c.metricSub}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <span>Antes: {c.before}</span>
              <span>→</span>
              <strong className="text-[var(--text-primary)] font-semibold">Depois: {c.after}</strong>
            </div>
          </div>

          <p className="text-[12.5px] leading-relaxed text-[var(--text-primary)] m-0">
            “{c.quote}”
          </p>

          {auditOpen && (
            <div className="text-[11px] text-[var(--text-secondary)] px-2.5 py-1.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border-subtle)] tabular-nums">
              Registro {c.auditId} · Telemetria verificada em produção por 90 dias.
            </div>
          )}

          <div className="text-[11px] text-[var(--text-muted)]">
            <strong className="text-[var(--text-secondary)] font-semibold">{c.author}</strong> · {c.role}
          </div>
        </div>
      );
    }

    default:
      return (
        <TestimonialMediaPreview
          templateKey={templateKey}
          config={config}
          theme={theme}
          onToast={onToast}
        />
      );
  }
};
