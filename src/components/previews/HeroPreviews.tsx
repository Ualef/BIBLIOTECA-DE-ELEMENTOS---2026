import React, { useState, useRef } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';
import { WhatsAppLogoSvg } from './WhatsAppPreviews';

interface HeroPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
}

const VSL_CHAPTERS = [
  {
    id: '01',
    label: '01 Estrutura',
    time: '00:42',
    title: 'Arquitetura Modular Sem Dependências',
    note: 'Grid responsivo fluido com tokens de cor, tipografia e raio centralizados.',
  },
  {
    id: '02',
    label: '02 Conversão',
    time: '01:58',
    title: 'Hierarquia Visual Guiada para o Clique',
    note: 'Contraste calibrado entre headline, prova social e CTA principal acima da dobra.',
  },
  {
    id: '03',
    label: '03 Exportação',
    time: '03:12',
    title: 'HTML + CSS + JS Pronto para Produção',
    note: 'Código limpo e isolado, compatível com qualquer landing page ou framework.',
  },
];

const SAAS_TABS: Record<
  'overview' | 'funnel' | 'api',
  {
    kpis: { label: string; value: string; delta: string }[];
    bars: number[];
    status: string;
  }
> = {
  overview: {
    kpis: [
      { label: 'Receita MRR', value: 'R$ 84.200', delta: '+18,4%' },
      { label: 'Conversão', value: '4,82%', delta: '+0,9%' },
      { label: 'Ticket Médio', value: 'R$ 347', delta: '+6,2%' },
    ],
    bars: [38, 52, 47, 68, 61, 84, 92],
    status: 'Sincronizado em tempo real · 14ms',
  },
  funnel: {
    kpis: [
      { label: 'Visitantes', value: '24.910', delta: '+12,1%' },
      { label: 'Checkouts', value: '1.840', delta: '+21,5%' },
      { label: 'Aprovação', value: '94,6%', delta: '+1,8%' },
    ],
    bars: [94, 78, 66, 54, 48, 41, 36],
    status: 'Etapa crítica otimizada · +21% checkout',
  },
  api: {
    kpis: [
      { label: 'Uptime 30d', value: '99,99%', delta: 'SLA OK' },
      { label: 'Latência P95', value: '19 ms', delta: '-4 ms' },
      { label: 'Webhooks', value: '18.420', delta: '100% OK' },
    ],
    bars: [62, 64, 59, 63, 61, 65, 60],
    status: 'Cluster São Paulo · sa-east-1 saudável',
  },
};

const SPLIT_MODES: Record<
  'revenue' | 'conversion' | 'speed',
  { metric: string; label: string; delta: string; bars: number[] }
> = {
  revenue: {
    metric: 'R$ 128.450',
    label: 'Faturamento mensal projetado',
    delta: '+24,6% este mês',
    bars: [42, 55, 49, 72, 68, 86, 95],
  },
  conversion: {
    metric: '5,40%',
    label: 'Taxa de conversão na página',
    delta: '+1,3 pts vs. anterior',
    bars: [35, 44, 52, 58, 64, 79, 88],
  },
  speed: {
    metric: '0,4 s',
    label: 'First Contentful Paint',
    delta: 'Score 99/100',
    bars: [92, 95, 94, 97, 98, 99, 99],
  },
};

const WA_INTENTS = [
  {
    id: 'quote',
    label: 'Orçamento',
    message: 'Olá! Gostaria de solicitar um orçamento personalizado para minha página.',
    eta: 'Resposta média em 2 min',
  },
  {
    id: 'tech',
    label: 'Dúvida Técnica',
    message: 'Olá! Tenho uma dúvida sobre integração e customização dos blocos.',
    eta: 'Especialista técnico online',
  },
  {
    id: 'pro',
    label: 'Plano Pro',
    message: 'Olá! Quero conhecer as condições e bônus do Plano Pro.',
    eta: 'Condição ativa hoje',
  },
];

export const HeroPreview: React.FC<HeroPreviewProps> = ({
  templateKey,
  config,
  theme,
  onToast,
}) => {
  const [splitTab, setSplitTab] = useState<'revenue' | 'conversion' | 'speed'>('revenue');
  const [saasTab, setSaasTab] = useState<'overview' | 'funnel' | 'api'>('overview');
  const [vslPlaying, setVslPlaying] = useState(false);
  const [vslChapterIdx, setVslChapterIdx] = useState(0);
  const [leadEmail, setLeadEmail] = useState('');
  const [leadStatus, setLeadStatus] = useState<'idle' | 'error' | 'success'>('idle');
  const [waIntentIdx, setWaIntentIdx] = useState(0);
  const [magOffset, setMagOffset] = useState({ x: 0, y: 0 });
  const magRef = useRef<HTMLButtonElement | null>(null);

  const radius = config.radius ?? '999px';
  const speed = config.speed ?? '3.6s';
  const intensity = config.intensity ?? 'medium';
  const heroVars = {
    '--hero2-radius': radius,
    '--hero2-spd': speed,
    '--hero2-peak':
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
        : 'rgba(255, 255, 255, 0.85)',
  } as React.CSSProperties;

  switch (templateKey) {
    case 'hero-centered-specular':
      return (
        <section className="hero2-shell hero2-centered" style={heroVars}>
          <div className="hero2-eyebrow-pill">
            <span className="hero2-live-dot" aria-hidden="true" />
            <span>Nova Arquitetura v4.2 · Pronto para Produção</span>
          </div>
          <h1 className="hero2-title">Interfaces de alta precisão em minutos.</h1>
          <p className="hero2-sub">
            Construa páginas rápidas e memoráveis com superfícies foscas de alto contraste,
            tipografia calibrada e código limpo pronto para copiar.
          </p>
          <div className="hero2-actions">
            <button
              type="button"
              className="hero2-cta-primary is-specular"
              onClick={() => onToast('Ação principal acionada no Hero Centralizado.')}
            >
              <span>Começar Agora</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
            <button
              type="button"
              className="hero2-cta-ghost"
              onClick={() => onToast('Prévia técnica aberta.')}
            >
              Explorar Componentes
            </button>
          </div>
          <div className="hero2-proof-strip">
            <div className="hero2-avatar-stack" aria-hidden="true">
              <span>RC</span>
              <span>AL</span>
              <span>MP</span>
              <span>GF</span>
            </div>
            <span className="hero2-proof-text">
              <strong>+1.840 equipes</strong> usam em páginas de produção · 4.9/5
            </span>
          </div>
        </section>
      );

    case 'hero-split-product-ui': {
      const current = SPLIT_MODES[splitTab];
      return (
        <section className="hero2-shell hero2-split" style={heroVars}>
          <div className="hero2-split-copy">
            <span className="hero2-tag">SISTEMA UNIFICADO</span>
            <h1 className="hero2-title hero2-title-left">
              Controle cada etapa do seu funil em um painel único.
            </h1>
            <p className="hero2-sub hero2-sub-left">
              Acompanhe receita, taxas de conversão e velocidade da página sem alternar entre
              planilhas ou dezenas de ferramentas.
            </p>
            <div className="hero2-actions hero2-actions-left">
              <button
                type="button"
                className="hero2-cta-primary is-specular"
                onClick={() => onToast('Teste gratuito iniciado.')}
              >
                <span>Testar 14 Dias Grátis</span>
              </button>
              <button
                type="button"
                className="hero2-cta-ghost"
                onClick={() => onToast('Demonstração guiada aberta.')}
              >
                Ver Demonstração
              </button>
            </div>
          </div>

          <div className="hero2-ui-mockup">
            <div className="hero2-ui-top">
              <span className="hero2-ui-title">Telemetria ao Vivo</span>
              <div className="hero2-ui-tabs" role="tablist" aria-label="Métricas do painel">
                {(
                  [
                    { id: 'revenue', label: 'Receita' },
                    { id: 'conversion', label: 'Conversão' },
                    { id: 'speed', label: 'Velocidade' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={splitTab === tab.id}
                    className={`hero2-ui-tab ${splitTab === tab.id ? 'is-active' : ''}`}
                    onClick={() => setSplitTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="hero2-ui-kpi-row">
              <div>
                <div className="hero2-ui-kpi-val tabular-nums">{current.metric}</div>
                <div className="hero2-ui-kpi-lbl">{current.label}</div>
              </div>
              <span className="hero2-ui-delta tabular-nums">{current.delta}</span>
            </div>
            <div className="hero2-ui-bars" aria-hidden="true">
              {current.bars.map((height, idx) => (
                <div key={idx} className="hero2-ui-bar-col">
                  <span style={{ height: `${height}%` }} />
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'hero-liquid-glass-stage':
      return (
        <section className="hero2-shell hero2-glass-card" style={heroVars}>
          <div className="hero2-glass-top">
            <span className="hero2-glass-chip">
              <span className="hero2-live-dot" aria-hidden="true" />
              Liquid Glass Architecture
            </span>
            <span className="hero2-glass-stat tabular-nums">99,98% Uptime</span>
          </div>
          <h1 className="hero2-title">Profundidade translúcida com legibilidade absoluta.</h1>
          <p className="hero2-sub">
            Camadas inspiradas no ecossistema Apple com refração calibrada, borda especular
            superior/inferior e contraste impecável em qualquer fundo.
          </p>
          <div className="hero2-actions">
            <button
              type="button"
              className="hero2-cta-primary is-glass"
              onClick={() => onToast('Ação Liquid Glass selecionada.')}
            >
              <span>Desbloquear Acesso</span>
            </button>
            <button
              type="button"
              className="hero2-cta-glass-sec"
              onClick={() => onToast('Especificação técnica exibida.')}
            >
              Ver Especificação
            </button>
          </div>
        </section>
      );

    case 'hero-video-vsl-card': {
      const activeChapter = VSL_CHAPTERS[vslChapterIdx];
      return (
        <section className="hero2-shell hero2-vsl" style={heroVars}>
          <div className="hero2-vsl-header">
            <span className="hero2-tag">DEMONSTRAÇÃO EM 3 MINUTOS</span>
            <h1 className="hero2-title">Veja como estruturar sua página em tempo real.</h1>
          </div>

          <div className="hero2-vsl-player">
            <div className="hero2-vsl-screen">
              <div className="hero2-vsl-top-meta">
                <span className="hero2-vsl-badge">CAPÍTULO {activeChapter.id}</span>
                <span className="hero2-vsl-time tabular-nums">
                  {vslPlaying ? 'REPRODUZINDO · ' : 'PAUSADO · '}
                  {activeChapter.time} / 03:40
                </span>
              </div>

              <div className="hero2-vsl-center">
                <button
                  type="button"
                  className={`hero2-vsl-play ${vslPlaying ? 'is-playing' : ''}`}
                  aria-label={vslPlaying ? 'Pausar vídeo' : 'Reproduzir vídeo'}
                  onClick={() => {
                    setVslPlaying((p) => !p);
                    onToast(vslPlaying ? 'VSL pausado.' : `Reproduzindo capítulo ${activeChapter.id}.`);
                  }}
                >
                  {vslPlaying ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <rect x="6" y="4" width="4" height="16" rx="1" />
                      <rect x="14" y="4" width="4" height="16" rx="1" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <polygon points="6 4 20 12 6 20 6 4" />
                    </svg>
                  )}
                </button>
                <div className="hero2-vsl-caption">
                  <strong>{activeChapter.title}</strong>
                  <span>{activeChapter.note}</span>
                </div>
              </div>

              <div className="hero2-vsl-scrubber" aria-hidden="true">
                <div
                  className={`hero2-vsl-fill ${vslPlaying ? 'is-animating' : ''}`}
                  style={{ width: `${(vslChapterIdx + 1) * 30}%` }}
                />
              </div>
            </div>

            <div className="hero2-vsl-chapters">
              {VSL_CHAPTERS.map((chap, idx) => (
                <button
                  key={chap.id}
                  type="button"
                  className={`hero2-vsl-chap-btn ${vslChapterIdx === idx ? 'is-active' : ''}`}
                  onClick={() => {
                    setVslChapterIdx(idx);
                    setVslPlaying(true);
                  }}
                >
                  <span>{chap.label}</span>
                  <span className="tabular-nums opacity-70">{chap.time}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="hero2-actions">
            <button
              type="button"
              className="hero2-cta-primary is-specular"
              onClick={() => onToast('Acesso imediato selecionado.')}
            >
              <span>Quero Aplicar Agora</span>
            </button>
          </div>
        </section>
      );
    }

    case 'hero-saas-dashboard-float': {
      const activeData = SAAS_TABS[saasTab];
      return (
        <section className="hero2-shell hero2-saas" style={heroVars}>
          <div className="hero2-saas-head">
            <h1 className="hero2-title">Infraestrutura visual para produtos SaaS modernos.</h1>
            <p className="hero2-sub">
              Alterne entre métricas de receita, funil e telemetria da API com latência zero.
            </p>
            <div className="hero2-actions">
              <button
                type="button"
                className="hero2-cta-primary is-specular"
                onClick={() => onToast('Conta SaaS iniciada.')}
              >
                <span>Criar Workspace</span>
              </button>
              <button
                type="button"
                className="hero2-cta-ghost"
                onClick={() => onToast('Documentação aberta.')}
              >
                Ler Documentação
              </button>
            </div>
          </div>

          <div className="hero2-browser-frame">
            <div className="hero2-browser-bar">
              <div className="hero2-browser-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div className="hero2-browser-tabs" role="tablist">
                {(
                  [
                    { id: 'overview', label: 'Visão Geral' },
                    { id: 'funnel', label: 'Funil' },
                    { id: 'api', label: 'API' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={saasTab === t.id}
                    className={`hero2-browser-tab ${saasTab === t.id ? 'is-active' : ''}`}
                    onClick={() => setSaasTab(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <span className="hero2-browser-status">{activeData.status}</span>
            </div>

            <div className="hero2-browser-body">
              <div className="hero2-browser-kpis">
                {activeData.kpis.map((kpi) => (
                  <div key={kpi.label} className="hero2-browser-kpi">
                    <span className="hero2-browser-kpi-lbl">{kpi.label}</span>
                    <strong className="hero2-browser-kpi-val tabular-nums">{kpi.value}</strong>
                    <span className="hero2-browser-kpi-delta tabular-nums">{kpi.delta}</span>
                  </div>
                ))}
              </div>
              <div className="hero2-browser-chart" aria-hidden="true">
                {activeData.bars.map((val, i) => (
                  <span key={i} style={{ height: `${val}%` }} />
                ))}
              </div>
            </div>
          </div>
        </section>
      );
    }

    case 'hero-editorial-asymmetric':
      return (
        <section className="hero2-shell hero2-editorial" style={heroVars}>
          <div className="hero2-ed-main">
            <span className="hero2-ed-index">01 // SISTEMA EDITORIAL</span>
            <h1 className="hero2-title hero2-title-left">
              Design que remove ruído e acelera decisões.
            </h1>
            <p className="hero2-sub hero2-sub-left">
              Grade assimétrica para marcas de tecnologia, estúdios e lançamentos premium com
              hierarquia nítida e botão magnético.
            </p>
            <div className="hero2-actions hero2-actions-left">
              <button
                ref={magRef}
                type="button"
                className="hero2-cta-primary is-magnetic"
                style={{
                  transform: `translate3d(${magOffset.x}px, ${magOffset.y}px, 0)`,
                }}
                onMouseMove={(e) => {
                  const el = magRef.current;
                  if (!el) return;
                  const rect = el.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
                  const y = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
                  setMagOffset({ x, y });
                }}
                onMouseLeave={() => setMagOffset({ x: 0, y: 0 })}
                onClick={() => onToast('Botão magnético acionado.')}
              >
                <span>Agendar Diagnóstico</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 17 17 7" />
                  <path d="M7 7h10v10" />
                </svg>
              </button>
            </div>
          </div>

          <div className="hero2-ed-rail">
            <div className="hero2-ed-stat">
              <strong className="tabular-nums">+38%</strong>
              <span>Conversão média acima da dobra</span>
            </div>
            <div className="hero2-ed-stat">
              <strong className="tabular-nums">60 fps</strong>
              <span>Animações em GPU sem travamentos</span>
            </div>
            <div className="hero2-ed-stat">
              <strong className="tabular-nums">0 deps</strong>
              <span>HTML, CSS e JS isolados</span>
            </div>
          </div>
        </section>
      );

    case 'hero-lead-capture-instant':
      return (
        <section className="hero2-shell hero2-centered" style={heroVars}>
          <span className="hero2-tag">ACESSO ANTECIPADO · LISTA VIP</span>
          <h1 className="hero2-title">Receba os novos blocos direto no seu e-mail.</h1>
          <p className="hero2-sub">
            Cadastre seu melhor endereço para liberar o pacote inicial e receber atualizações
            semanais sem ruído.
          </p>

          <form
            className={`hero2-lead-form ${leadStatus === 'error' ? 'is-error' : ''}`}
            onSubmit={(e) => {
              e.preventDefault();
              const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(leadEmail.trim());
              if (!valid) {
                setLeadStatus('error');
                onToast('Digite um e-mail válido.');
                return;
              }
              setLeadStatus('success');
              onToast('Cadastro confirmado com sucesso.');
            }}
            noValidate
          >
            <input
              type="email"
              value={leadEmail}
              onChange={(e) => {
                setLeadEmail(e.target.value);
                if (leadStatus !== 'idle') setLeadStatus('idle');
              }}
              placeholder="voce@empresa.com.br"
              aria-label="Seu melhor e-mail"
              className="hero2-lead-input"
            />
            <button type="submit" className="hero2-cta-primary is-specular">
              <span>Liberar Acesso</span>
            </button>
          </form>

          {leadStatus === 'error' && (
            <p className="hero2-lead-feedback is-error">
              Insira um endereço de e-mail válido (ex: nome@dominio.com).
            </p>
          )}
          {leadStatus === 'success' && (
            <div className="hero2-lead-feedback is-success">
              <span>✓ Acesso enviado para {leadEmail.trim()}</span>
              <button
                type="button"
                className="hero2-lead-reset"
                onClick={() => {
                  setLeadEmail('');
                  setLeadStatus('idle');
                }}
              >
                Outro e-mail
              </button>
            </div>
          )}
          {leadStatus === 'idle' && (
            <p className="hero2-lead-note">Sem spam · Cancelamento instantâneo em 1 clique</p>
          )}
        </section>
      );

    case 'hero-whatsapp-concierge': {
      const intent = WA_INTENTS[waIntentIdx];
      const waHref = `https://wa.me/5511999999999?text=${encodeURIComponent(intent.message)}`;
      return (
        <section className="hero2-shell hero2-split" style={heroVars}>
          <div className="hero2-split-copy">
            <span className="hero2-tag">ATENDIMENTO DIRETO</span>
            <h1 className="hero2-title hero2-title-left">
              Tire suas dúvidas e feche seu projeto no WhatsApp.
            </h1>
            <p className="hero2-sub hero2-sub-left">
              Escolha o assunto abaixo para já iniciar a conversa com o contexto preenchido e
              atendimento prioritário.
            </p>
            <div className="hero2-wa-chips" role="group" aria-label="Selecionar assunto">
              {WA_INTENTS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className={`hero2-wa-chip ${waIntentIdx === idx ? 'is-active' : ''}`}
                  onClick={() => setWaIntentIdx(idx)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="hero2-wa-card">
            <div className="hero2-wa-card-head">
              <span className="hero2-live-dot" aria-hidden="true" />
              <span>{intent.eta}</span>
            </div>
            <div className="hero2-wa-bubble">
              <span className="hero2-wa-bubble-label">Mensagem pré-definida:</span>
              <p>“{intent.message}”</p>
            </div>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="wa-specular-pill hero2-wa-specular-btn"
              style={{
                borderRadius: radius,
                ['--wa-speed' as string]: speed,
              }}
              onClick={(e) => {
                e.preventDefault();
                onToast(`WhatsApp pronto (${intent.label}).`);
              }}
            >
              <WhatsAppLogoSvg size={18} />
              <span>Iniciar Conversa Agora</span>
              <svg className="wa-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </a>
          </div>
        </section>
      );
    }

    case 'hero-bento-showcase':
      return (
        <section className="hero2-bento-grid" style={heroVars}>
          <div className="hero2-bento-main">
            <span className="hero2-tag">BENTO ARCHITECTURE</span>
            <h1 className="hero2-title hero2-title-left">
              Sua vitrine principal com provas visuais lado a lado.
            </h1>
            <p className="hero2-sub hero2-sub-left">
              Combine headline objetiva, botão especular e blocos modulares de autoridade na
              primeira tela.
            </p>
            <div className="hero2-actions hero2-actions-left">
              <button
                type="button"
                className="hero2-cta-primary is-specular"
                onClick={() => onToast('Bento Hero acionado.')}
              >
                <span>Garantir Acesso</span>
              </button>
              <button
                type="button"
                className="hero2-cta-ghost"
                onClick={() => onToast('Detalhes técnicos exibidos.')}
              >
                Ver Recursos
              </button>
            </div>
          </div>

          <div className="hero2-bento-side">
            <div className="hero2-bento-tile">
              <div className="hero2-bento-tile-top">
                <span>Performance Web</span>
                <strong className="tabular-nums">99 / 100</strong>
              </div>
              <div className="hero2-bento-meter" aria-hidden="true">
                <span style={{ width: '99%' }} />
              </div>
              <p>Carregamento instantâneo em redes móveis 4G.</p>
            </div>

            <div className="hero2-bento-tile">
              <div className="hero2-bento-tile-top">
                <span>Checklist Incluso</span>
                <span>Pronto</span>
              </div>
              <ul className="hero2-bento-list">
                <li>✓ Tema Escuro & Claro nativo</li>
                <li>✓ Código HTML/CSS/JS isolado</li>
                <li>✓ Responsivo desktop e mobile</li>
              </ul>
            </div>
          </div>
        </section>
      );

    case 'hero-founder-authority':
    default:
      return (
        <section className="hero2-shell hero2-authority" style={heroVars}>
          <div className="hero2-founder-pill">
            <span className="hero2-founder-avatar" aria-hidden="true">
              RC
            </span>
            <span>Por Rafael Costa · Arquiteto de Produto</span>
          </div>
          <h1 className="hero2-title">
            O mesmo sistema visual usado em mais de 40 lançamentos de alto tíquete.
          </h1>
          <p className="hero2-sub">
            Implemente páginas com estética de produto Apple, carregamento leve e foco total em
            clareza e conversão.
          </p>
          <div className="hero2-actions">
            <button
              type="button"
              className="hero2-cta-primary is-specular"
              onClick={() => onToast('Inscrição iniciada com garantia de 7 dias.')}
            >
              <span>Entrar com Garantia Total</span>
            </button>
            <span className="hero2-guarantee-inline">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              Garantia Risco Zero · 7 dias
            </span>
          </div>
          <div className="hero2-auth-stats">
            <div>
              <strong className="tabular-nums">+12.400</strong>
              <span>Projetos publicados</span>
            </div>
            <div>
              <strong className="tabular-nums">4.9 / 5</strong>
              <span>Avaliação verificada</span>
            </div>
            <div>
              <strong className="tabular-nums">7 dias</strong>
              <span>Reembolso em 1 clique</span>
            </div>
          </div>
        </section>
      );
  }
};
