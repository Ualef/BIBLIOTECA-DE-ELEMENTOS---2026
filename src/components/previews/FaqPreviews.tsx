import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ComponentConfig } from '../../types/catalog';

interface FaqPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  onToast: (msg: string) => void;
}

const REFLEXO_FAQS = [
  {
    q: 'Posso usar os componentes em projetos comerciais?',
    a: 'Sim. A licença cobre projetos ilimitados para sua empresa ou clientes finais, sem royalties recorrentes.',
  },
  {
    q: 'Os estilos já suportam Escuro e Claro?',
    a: 'Todos os tokens e bordas especulares se adaptam automaticamente via variáveis CSS e atributo data-theme.',
  },
  {
    q: 'Preciso instalar bibliotecas externas pesadas?',
    a: 'Não. Cada snippet é autocontido em HTML, CSS puro e JavaScript vanilla leve, pronto para copiar e colar.',
  },
];

const LIQUID_FAQS = [
  {
    q: 'Como funciona o acabamento Liquid Glass no navegador?',
    a: 'Combinamos backdrop-filter com saturação calibrada, reflexo superior de 1.5px e transição elástica estilo Apple.',
  },
  {
    q: 'Tem impacto de performance no celular?',
    a: 'Não. As transições animam apenas transform, opacity e camadas isoladas para manter 60fps suaves no mobile.',
  },
  {
    q: 'Posso personalizar bordas e desfoque antes de copiar?',
    a: 'Sim. Ajuste a intensidade do vidro no card e o código gerado já sai atualizado com seus parâmetros.',
  },
];

type FaqCategory = 'Todas' | 'Geral' | 'Pagamento' | 'Acesso' | 'Garantia';

const FILTER_FAQS: { cat: Exclude<FaqCategory, 'Todas'>; q: string; a: string }[] = [
  {
    cat: 'Geral',
    q: 'Serve para React, Next.js e HTML puro?',
    a: 'Sim. Os blocos usam padrões web nativos e funcionam em qualquer stack moderna sem acoplamento.',
  },
  {
    cat: 'Pagamento',
    q: 'Quais formas de pagamento são aceitas?',
    a: 'Aceitamos Pix à vista com desconto automático e cartão de crédito em até 12x sem juros.',
  },
  {
    cat: 'Acesso',
    q: 'Quando recebo acesso à biblioteca completa?',
    a: 'A liberação é imediata após a confirmação do pedido, com atualizações contínuas inclusas.',
  },
  {
    cat: 'Garantia',
    q: 'E se eu não me adaptar nos primeiros dias?',
    a: 'Você tem 7 dias de garantia incondicional com reembolso total em um clique direto no painel.',
  },
];

const SPLIT_FAQS = [
  {
    tag: 'Licença & Uso',
    q: 'Quantos domínios posso publicar?',
    a: 'Publicações ilimitadas. Use os componentes em landing pages, SaaS, dashboards e lojas sem limites de domínio ou tráfego.',
    meta: 'Uso comercial liberado',
  },
  {
    tag: 'Código & Stack',
    q: 'O código vem limpo e acessível?',
    a: 'Sim. Todos os controles incluem estados de foco visíveis (focus-visible), atributos ARIA, suporte a teclado e toque no celular.',
    meta: 'HTML + CSS + JS nativo',
  },
  {
    tag: 'Suporte & Updates',
    q: 'Novos componentes entram sem custo extra?',
    a: 'Sim. Todas as expansões mensais da biblioteca e melhorias de performance ficam disponíveis automaticamente na sua conta.',
    meta: 'Atualizações contínuas',
  },
];

const BENTO_OBJECTIONS = [
  {
    kicker: 'Prazo',
    title: 'Acesso em segundos',
    desc: 'Receba tudo imediatamente após confirmar o pedido, sem esperar aprovação manual.',
    span: 'wide' as const,
  },
  {
    kicker: 'Suporte',
    title: 'Resposta em até 2h',
    desc: 'Canal direto com o time técnico para dúvidas de implementação.',
    span: 'normal' as const,
  },
  {
    kicker: 'Reembolso',
    title: '7 dias sem risco',
    desc: 'Devolução integral sem burocracia caso não faça sentido para o seu projeto.',
    span: 'normal' as const,
  },
  {
    kicker: 'Atualizações',
    title: 'Novos blocos toda semana',
    desc: 'Expansões contínuas de botões, preços, FAQs e animações leves inclusas no plano.',
    span: 'wide' as const,
  },
];

const ReflexoFaqAccordion: React.FC<{ config: ComponentConfig }> = ({ config }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const intensity = config.intensity ?? 'medium';
  const speed = config.speed ?? '4.2s';
  const peakAlpha = { subtle: '0.45', medium: '0.85', strong: '1' }[intensity];

  return (
    <div
      className="faq-reflexo-list"
      style={
        {
          '--faq-spd': speed,
          '--faq-peak-alpha': peakAlpha,
        } as React.CSSProperties
      }
    >
      {REFLEXO_FAQS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q} className={`faq-reflexo-item ${isOpen ? 'is-open' : ''}`}>
            <button
              type="button"
              className="faq-trigger"
              aria-expanded={isOpen}
              onClick={() => setOpenIdx(isOpen ? null : idx)}
            >
              <span>{item.q}</span>
              <span className="faq-plus-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
            </button>
            <div className="faq-answer-collapse">
              <div className="faq-answer-inner">
                <p>{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const LiquidGlassFaq: React.FC<{ config: ComponentConfig }> = ({ config }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const intensity = config.intensity ?? 'medium';
  const blur = { subtle: '10px', medium: '18px', strong: '24px' }[intensity];

  return (
    <div
      className="faq-liquid-list"
      style={{ '--faq-blur': blur } as React.CSSProperties}
    >
      {LIQUID_FAQS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q} className={`faq-liquid-item ${isOpen ? 'is-open' : ''}`}>
            <button
              type="button"
              className="faq-trigger"
              aria-expanded={isOpen}
              onClick={() => setOpenIdx(isOpen ? null : idx)}
            >
              <span>{item.q}</span>
              <span className="faq-plus-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
            </button>
            <div className="faq-answer-collapse">
              <div className="faq-answer-inner">
                <p>{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

function highlightMatch(text: string, query: string): React.ReactNode {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="faq-hl">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  );
}

const SearchFilterFaq: React.FC = () => {
  const categories: FaqCategory[] = ['Todas', 'Geral', 'Pagamento', 'Acesso', 'Garantia'];
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState<FaqCategory>('Todas');
  const [openQuestion, setOpenQuestion] = useState<string | null>(FILTER_FAQS[0].q);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FILTER_FAQS.filter((item) => {
      const catOk = activeCat === 'Todas' || item.cat === activeCat;
      const textOk =
        !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [query, activeCat]);

  return (
    <div className="faq-search-card">
      <div className="faq-search-bar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar dúvida (ex.: Pix, React, 7 dias)..."
          aria-label="Filtrar perguntas frequentes"
        />
        {query && (
          <button
            type="button"
            className="faq-clear-btn"
            onClick={() => setQuery('')}
            aria-label="Limpar busca"
          >
            ×
          </button>
        )}
      </div>

      <div className="faq-filter-tabs" role="tablist" aria-label="Categorias do FAQ">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={activeCat === cat}
            className={`faq-filter-tab ${activeCat === cat ? 'active' : ''}`}
            onClick={() => setActiveCat(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="faq-filtered-list">
        {filtered.length > 0 ? (
          filtered.map((item) => {
            const isOpen = openQuestion === item.q;
            return (
              <div key={item.q} className={`faq-filtered-item ${isOpen ? 'is-open' : ''}`}>
                <button
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenQuestion(isOpen ? null : item.q)}
                >
                  <span className="min-w-0">
                    {highlightMatch(item.q, query)}
                  </span>
                  <span className="faq-cat-meta">{item.cat}</span>
                </button>
                <div className="faq-answer-collapse">
                  <div className="faq-answer-inner">
                    <p>{highlightMatch(item.a, query)}</p>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="faq-empty-state">
            <span>Nenhuma dúvida encontrada para “{query.trim()}”.</span>
            <button
              type="button"
              className="faq-reset-btn"
              onClick={() => {
                setQuery('');
                setActiveCat('Todas');
              }}
            >
              Mostrar todas
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const SplitEditorialFaq: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = SPLIT_FAQS[activeIdx];

  return (
    <div className="faq-split-grid">
      <div className="faq-split-index" role="tablist" aria-label="Perguntas principais">
        {SPLIT_FAQS.map((item, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={item.q}
              type="button"
              role="tab"
              aria-selected={active}
              className={`faq-split-tab ${active ? 'active' : ''}`}
              onClick={() => setActiveIdx(idx)}
            >
              <span className="faq-split-kicker">{item.tag}</span>
              <span className="faq-split-q">{item.q}</span>
            </button>
          );
        })}
      </div>

      <div key={activeIdx} className="faq-split-panel" role="tabpanel">
        <span className="faq-split-panel-tag">{current.tag}</span>
        <h4>{current.q}</h4>
        <p>{current.a}</p>
        <div className="faq-split-meta">{current.meta}</div>
      </div>
    </div>
  );
};

const BentoObjectionsFaq: React.FC<{ config: ComponentConfig; onToast: (msg: string) => void }> = ({
  config,
  onToast,
}) => {
  const intensity = config.intensity ?? 'medium';
  const alpha = { subtle: '0.07', medium: '0.13', strong: '0.22' }[intensity];
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleSpot = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    const cx = e.clientX;
    const cy = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--fx', `${cx - r.left}px`);
      el.style.setProperty('--fy', `${cy - r.top}px`);
    });
  }, []);

  return (
    <div
      className="faq-bento-grid"
      style={{ '--faq-spot-a': alpha } as React.CSSProperties}
    >
      {BENTO_OBJECTIONS.map((card) => (
        <button
          key={card.kicker}
          type="button"
          className={`faq-bento-card ${card.span === 'wide' ? 'is-wide' : ''}`}
          onPointerMove={handleSpot}
          onPointerDown={handleSpot}
          onClick={() => onToast(`${card.kicker}: ${card.title}`)}
        >
          <span className="faq-bento-kicker">{card.kicker}</span>
          <strong>{card.title}</strong>
          <p>{card.desc}</p>
        </button>
      ))}
    </div>
  );
};

export const FaqPreview: React.FC<FaqPreviewProps> = ({ templateKey, config, onToast }) => {
  const intensity = config.intensity ?? 'medium';
  const speed = config.speed ?? '3.8s';

  switch (templateKey) {
    case 'faq-reflexo-accordion':
      return <ReflexoFaqAccordion config={config} />;

    case 'faq-liquid-glass':
      return <LiquidGlassFaq config={config} />;

    case 'faq-search-filter':
      return <SearchFilterFaq />;

    case 'faq-split-editorial':
      return <SplitEditorialFaq />;

    case 'faq-bento-objections':
      return <BentoObjectionsFaq config={config} onToast={onToast} />;

    case 'faq-support-banner':
      return (
        <div
          className="faq-support-banner"
          style={
            {
              '--faq-cta-spd': speed,
              '--faq-cta-alpha': { subtle: '0.45', medium: '0.85', strong: '1' }[intensity],
            } as React.CSSProperties
          }
        >
          <div className="faq-support-left">
            <div className="faq-avatar-stack" aria-hidden="true">
              <span>MC</span>
              <span>LR</span>
              <span>TP</span>
            </div>
            <div className="min-w-0">
              <strong className="block text-[13.5px] font-semibold text-[var(--text-primary)] truncate">
                Ainda tem dúvidas?
              </strong>
              <span className="faq-online-row">
                <span className="faq-online-beacon" aria-hidden="true" />
                <span>Atendimento online agora</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            className="faq-support-cta"
            onClick={() => onToast('Conectando com especialista online!')}
          >
            <span>Falar com especialista</span>
          </button>
        </div>
      );

    default:
      return null;
  }
};
