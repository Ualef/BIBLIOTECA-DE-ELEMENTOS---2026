import React, { useEffect, useState } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';
import { copyToClipboard } from '../../utils/codeGenerator';

interface WhatsAppPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
  isLive?: boolean;
  onDismissLive?: () => void;
}

const WA_PHONE_DISPLAY = '+55 (11) 99999-8888';
const WA_PHONE_RAW = '5511999998888';

export const WhatsAppLogoSvg: React.FC<{ size?: number; className?: string; color?: string }> = ({
  size = 18,
  className = '',
  color = 'currentColor',
}) => (
  <span className={`wa-icon-gleam ${className}`.trim()} aria-hidden="true">
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        fill={color}
        d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.79 14.07c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.14.11-1.84-.11-.42-.14-.97-.32-1.66-.62-2.92-1.26-4.83-4.21-4.98-4.4-.15-.2-1.19-1.58-1.19-3.02 0-1.44.75-2.15 1.02-2.44.27-.29.59-.36.79-.36.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.83 2.02.9 2.17.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.36 1.46.3.15.47.12.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.73.81 2.02.96.3.15.5.22.57.34.07.12.07.7-.17 1.38Z"
      />
    </svg>
  </span>
);

const TOPICS = [
  {
    id: 'orcamento',
    label: 'Orçamento',
    msg: 'Olá! Gostaria de solicitar um orçamento personalizado para meu projeto.',
  },
  {
    id: 'duvidas',
    label: 'Dúvidas',
    msg: 'Olá! Tenho algumas dúvidas sobre os planos e implementação.',
  },
  {
    id: 'suporte',
    label: 'Suporte',
    msg: 'Olá! Preciso de suporte técnico com minha conta ativa.',
  },
];

const FUNNEL_NEEDS = ['Escala', 'Checkout', 'Design'];
const FUNNEL_PROFILES = ['Iniciante', 'Crescimento', 'Enterprise'];

const OFFER_PILLARS = [
  { title: 'Resposta ~2 min', sub: 'Atendimento humano' },
  { title: 'Bônus incluso', sub: 'Diagnóstico gratuito' },
  { title: 'Sem compromisso', sub: 'Plano sob medida' },
];

const PROJECT_TYPES = [
  { id: 'lp', label: 'Landing Page', msg: 'Olá! Quero orçamento para Landing Page de alta conversão com bônus.' },
  { id: 'ecom', label: 'E-commerce', msg: 'Olá! Quero escalar meu E-commerce pelo WhatsApp e garantir o bônus.' },
  { id: 'funil', label: 'Funil VIP', msg: 'Olá! Tenho interesse em Funil High-Ticket com diagnóstico incluso.' },
  { id: 'saas', label: 'SaaS / App', msg: 'Olá! Quero estruturar a aquisição do meu SaaS / App.' },
];

const WEEKLY_SLOTS = [
  { day: 'Seg', status: 'Lotado', open: false },
  { day: 'Ter', status: '1 vaga', open: true },
  { day: 'Qua', status: '2 vagas', open: true },
  { day: 'Qui', status: 'Lotado', open: false },
  { day: 'Sex', status: '1 vaga', open: true },
];

function formatCountdown(totalSec: number): string {
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

export const WhatsAppPreview: React.FC<WhatsAppPreviewProps> = ({
  templateKey,
  config,
  onToast,
  isLive = false,
  onDismissLive,
}) => {
  const radius = config.radius ?? '999px';
  const speed = config.speed ?? '3.6s';
  const intensity = config.intensity ?? 'medium';

  // 3. Concierge Widget state
  const [widgetOpen, setWidgetOpen] = useState(isLive);

  // 4. Topic Router state
  const [topicIdx, setTopicIdx] = useState(0);

  // 5. Quick Chat Bar state
  const [chatInput, setChatInput] = useState('Olá, quero saber mais sobre o plano Pro.');
  const [lastSentUrl, setLastSentUrl] = useState<string | null>(null);

  // 7. Diagnostic 2-Step Funnel state
  const [needIdx, setNeedIdx] = useState(1);
  const [profileIdx, setProfileIdx] = useState(1);

  // 10. Dual Copy Phone state
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Offer cards live scarcity countdown (14m 52s default)
  const isOfferCard = templateKey.startsWith('wa-offer-');
  const [offerSeconds, setOfferSeconds] = useState(892);

  // Elemento 2: Magnetic button pointer offset
  const [magOffset, setMagOffset] = useState({ x: 0, y: 0 });
  const magFactor = { subtle: 0.16, medium: 0.26, strong: 0.38 }[intensity];

  // Elemento 4: Project qualifier selection
  const [projectIdx, setProjectIdx] = useState(0);

  // Elemento 6: Weekly slot selection
  const [selectedDay, setSelectedDay] = useState('Ter');

  // Elemento 7: Schedule action state
  const [scheduleConfirmed, setScheduleConfirmed] = useState(false);

  // Variação Benefit Unlock selection
  const [benefitIdx, setBenefitIdx] = useState(0);

  useEffect(() => {
    if (!isOfferCard) return;
    const timer = window.setInterval(() => {
      setOfferSeconds((prev) => (prev > 1 ? prev - 1 : 892));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOfferCard]);

  useEffect(() => {
    if (!copiedPhone) return;
    const t = window.setTimeout(() => setCopiedPhone(false), 1800);
    return () => window.clearTimeout(t);
  }, [copiedPhone]);

  const buildWaUrl = (message: string) =>
    `https://wa.me/${WA_PHONE_RAW}?text=${encodeURIComponent(message)}`;

  const triggerWaSimulation = (message: string) => {
    const url = buildWaUrl(message);
    onToast(`WhatsApp pronto: "${message.slice(0, 48)}${message.length > 48 ? '...' : ''}"`);
    return url;
  };

  const handleMagneticMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * magFactor;
    const y = (e.clientY - rect.top - rect.height / 2) * magFactor;
    setMagOffset({ x, y });
  };

  const resetMagnetic = () => setMagOffset({ x: 0, y: 0 });

  switch (templateKey) {
    // 1. Pílula Fosca com Reflexo Esmeralda (Specular WhatsApp Pill)
    case 'wa-specular-pill':
      return (
        <button
          type="button"
          onClick={() => triggerWaSimulation('Olá! Vim pelo site e quero falar no WhatsApp.')}
          className="wa-specular-pill"
          style={{
            borderRadius: radius,
            ['--wa-speed' as string]: speed,
          }}
        >
          <WhatsAppLogoSvg size={18} />
          <span>Falar no WhatsApp</span>
          <svg className="wa-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </button>
      );

    // 2. Cápsula Liquid Glass com Tempo de Resposta
    case 'wa-liquid-response': {
      const blurMap = { subtle: '10px', medium: '16px', strong: '24px' }[intensity];
      return (
        <button
          type="button"
          onClick={() => triggerWaSimulation('Olá! Preciso de atendimento rápido.')}
          className="wa-liquid-capsule"
          style={{ backdropFilter: `blur(${blurMap}) saturate(180%)` }}
        >
          <span className="wa-liquid-left">
            <span className="wa-liquid-icon-badge" aria-hidden="true">
              <WhatsAppLogoSvg size={16} color="#ffffff" />
            </span>
            <span className="wa-liquid-texts">
              <strong>Atendimento WhatsApp</strong>
              <span className="wa-online-row">
                <span className="wa-online-dot" aria-hidden="true" />
                <span>Online agora</span>
              </span>
            </span>
          </span>
          <span className="wa-eta-tag tabular-nums">~2 min</span>
        </button>
      );
    }

    // 3. Widget Flutuante Expansível (Concierge Bubble)
    case 'wa-concierge-widget': {
      const quickOptions = [
        'Ver planos disponíveis',
        'Falar com vendas agora',
        'Tirar dúvida técnica',
      ];
      return (
        <div className={`wa-widget-wrap ${isLive ? 'is-live' : ''}`}>
          {widgetOpen && (
            <div className="wa-concierge-panel" role="dialog" aria-label="Atendimento rápido WhatsApp">
              <div className="wa-concierge-head">
                <div className="wa-concierge-agent">
                  <div className="wa-agent-avatar" aria-hidden="true">
                    <span>CA</span>
                    <i className="wa-online-dot" />
                  </div>
                  <div>
                    <strong>Camila · Especialista</strong>
                    <span>Responde em ~2 min</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (isLive && onDismissLive) onDismissLive();
                    else setWidgetOpen(false);
                  }}
                  aria-label="Fechar janela de atendimento"
                  className="wa-concierge-close"
                >
                  ✕
                </button>
              </div>

              <p className="wa-concierge-msg">
                Olá! Escolha um assunto abaixo para iniciar direto no WhatsApp:
              </p>

              <div className="wa-concierge-opts">
                {quickOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => triggerWaSimulation(`Olá Camila! Gostaria de: ${opt}.`)}
                    className="wa-concierge-opt-btn"
                  >
                    <WhatsAppLogoSvg size={14} color="#25D366" />
                    <span>{opt}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setWidgetOpen((o) => !o)}
            aria-expanded={widgetOpen}
            aria-label={widgetOpen ? 'Recolher widget do WhatsApp' : 'Abrir widget do WhatsApp'}
            className="wa-fab-trigger"
            style={{ ['--wa-speed' as string]: speed }}
          >
            <WhatsAppLogoSvg size={22} />
            <span className="wa-fab-dot" aria-hidden="true" />
          </button>
        </div>
      );
    }

    // 4. CTA com Pré-Qualificação por Assunto (Topic Router)
    case 'wa-topic-router': {
      const activeTopic = TOPICS[topicIdx];
      return (
        <div className="wa-card-shell">
          <div className="wa-topic-pills" role="tablist" aria-label="Assunto do atendimento">
            {TOPICS.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={topicIdx === idx}
                onClick={() => setTopicIdx(idx)}
                className={`wa-topic-pill ${topicIdx === idx ? 'is-active' : ''}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="wa-preview-msg">
            <span className="wa-preview-label">Mensagem pré-preenchida:</span>
            <p>“{activeTopic.msg}”</p>
          </div>

          <button
            type="button"
            onClick={() => triggerWaSimulation(activeTopic.msg)}
            className="wa-action-btn"
          >
            <WhatsAppLogoSvg size={17} />
            <span>Iniciar sobre {activeTopic.label}</span>
          </button>
        </div>
      );
    }

    // 5. Input de Mensagem Direta (Quick Chat Bar)
    case 'wa-quick-chat-bar': {
      const trimmed = chatInput.trim() || 'Olá, gostaria de mais informações.';
      const previewUrl = buildWaUrl(trimmed);
      return (
        <form
          className="wa-chatbar-wrap"
          onSubmit={(e) => {
            e.preventDefault();
            setLastSentUrl(previewUrl);
            triggerWaSimulation(trimmed);
          }}
        >
          <div className="wa-chatbar-input-row">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => {
                setChatInput(e.target.value);
                setLastSentUrl(null);
              }}
              placeholder="Escreva sua dúvida para o WhatsApp..."
              aria-label="Mensagem direta para o WhatsApp"
              className="wa-chatbar-input"
            />
            <button
              type="submit"
              aria-label="Enviar mensagem no WhatsApp"
              className="wa-chatbar-send"
            >
              <WhatsAppLogoSvg size={17} />
              <span>Enviar</span>
            </button>
          </div>
          <div className="wa-chatbar-url" title={previewUrl}>
            <span>{lastSentUrl ? 'Link gerado:' : 'Prévia URL:'}</span>
            <code className="truncate">{previewUrl}</code>
          </div>
        </form>
      );
    }

    // 6. Faixa Horizontal de Atendimento Direto (Split VIP Banner)
    case 'wa-vip-banner':
      return (
        <div className="wa-vip-banner">
          <div className="wa-vip-left">
            <div className="wa-avatar-stack" aria-hidden="true">
              <span className="wa-stack-chip">CA</span>
              <span className="wa-stack-chip">RM</span>
              <span className="wa-stack-chip">MC</span>
            </div>
            <div className="wa-vip-copy">
              <strong>Fale direto com nossa equipe</strong>
              <span>Consultores reais online sem robôs</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => triggerWaSimulation('Olá equipe! Quero conversar diretamente pelo atendimento VIP.')}
            className="wa-vip-cta"
          >
            <WhatsAppLogoSvg size={16} />
            <span>Chamar agora</span>
          </button>
        </div>
      );

    // 7. Card de Diagnóstico Rápido (2-Step WhatsApp Funnel)
    case 'wa-diagnostic-funnel': {
      const selectedNeed = FUNNEL_NEEDS[needIdx];
      const selectedProfile = FUNNEL_PROFILES[profileIdx];
      const compiledMsg = `Olá! Preciso de apoio em ${selectedNeed} (Estágio: ${selectedProfile}).`;
      return (
        <div className="wa-card-shell wa-funnel-specular" style={{ ['--wa-speed' as string]: speed }}>
          <div className="wa-funnel-group">
            <span className="wa-funnel-label">1. Foco principal</span>
            <div className="wa-funnel-chips">
              {FUNNEL_NEEDS.map((item, idx) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setNeedIdx(idx)}
                  className={`wa-funnel-chip ${needIdx === idx ? 'is-active' : ''}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="wa-funnel-group">
            <span className="wa-funnel-label">2. Perfil do negócio</span>
            <div className="wa-funnel-chips">
              {FUNNEL_PROFILES.map((item, idx) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setProfileIdx(idx)}
                  className={`wa-funnel-chip ${profileIdx === idx ? 'is-active' : ''}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => triggerWaSimulation(compiledMsg)}
            className="wa-action-btn"
          >
            <WhatsAppLogoSvg size={17} />
            <span>Enviar diagnóstico no WhatsApp</span>
          </button>
        </div>
      );
    }

    // 8. Botão Split com Horário e Status (Transparent Split CTA)
    case 'wa-split-status':
      return (
        <div className="wa-split-pill">
          <button
            type="button"
            onClick={() => triggerWaSimulation('Olá! Gostaria de falar com um atendente.')}
            className="wa-split-main"
          >
            <WhatsAppLogoSvg size={17} />
            <span>Abrir WhatsApp</span>
          </button>
          <span className="wa-split-divider" aria-hidden="true" />
          <div className="wa-split-status">
            <span className="wa-online-dot" aria-hidden="true" />
            <span className="tabular-nums">Seg–Sex · 09h–18h</span>
          </div>
        </div>
      );

    // 9. Barra Fixa Inferior Mobile (Thumb-Zone Sticky Bar)
    case 'wa-sticky-mobile-bar':
      return (
        <div className={`wa-sticky-bar ${isLive ? 'is-live' : ''}`}>
          <div className="wa-sticky-info">
            <span className="wa-online-row">
              <span className="wa-online-dot" aria-hidden="true" />
              <strong>Dúvidas sobre o pedido?</strong>
            </span>
            <span>Resposta média em 2 min</span>
          </div>

          <div className="inline-flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => triggerWaSimulation('Olá! Preciso de ajuda rápida pelo celular.')}
              className="wa-sticky-cta"
            >
              <WhatsAppLogoSvg size={16} />
              <span>Chamar</span>
            </button>
            {isLive && onDismissLive && (
              <button
                type="button"
                onClick={onDismissLive}
                aria-label="Fechar barra fixa"
                className="wa-concierge-close"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      );

    // 10. CTA Duplo: Abrir WhatsApp ou Copiar Número
    case 'wa-dual-copy':
      return (
        <div className="wa-dual-wrap">
          <button
            type="button"
            onClick={() => triggerWaSimulation('Olá! Iniciando conversa direta pelo WhatsApp.')}
            className="wa-dual-primary"
          >
            <WhatsAppLogoSvg size={17} />
            <span>Conversar no WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              const ok = await copyToClipboard(WA_PHONE_DISPLAY);
              if (ok) {
                setCopiedPhone(true);
                onToast(`Número ${WA_PHONE_DISPLAY} copiado!`);
              }
            }}
            aria-label={copiedPhone ? 'Número copiado' : 'Copiar número do WhatsApp'}
            title={`Copiar ${WA_PHONE_DISPLAY}`}
            className={`wa-dual-copy-btn ${copiedPhone ? 'is-copied' : ''}`}
          >
            {copiedPhone ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#25D366" strokeWidth="2.4">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            )}
            <span className="tabular-nums">{copiedPhone ? 'Copiado' : '(11) 99999-8888'}</span>
          </button>
        </div>
      );

    // 11 (Elemento 1). Card de Fechamento Fosco com Botão 1 (.wa-specular-pill exato)
    case 'wa-offer-matte-pill':
      return (
        <div className="wa-offer-card is-matte" style={{ ['--wa-speed' as string]: speed }}>
          <div className="wa-offer-status-pill">
            <span className="wa-online-dot" aria-hidden="true" />
            <span>Atendimento imediato online</span>
          </div>

          <h4 className="wa-offer-headline">
            Estruture sua oferta hoje{' '}
            <span className="wa-offer-headline-muted">com acompanhamento direto.</span>
          </h4>

          <p className="wa-offer-desc">
            Chame nossa equipe agora e garanta <strong>bônus de diagnóstico + checklist de conversão</strong> sem custo adicional.
          </p>

          <div className="wa-offer-pillars">
            {OFFER_PILLARS.map((pillar) => (
              <div key={pillar.title} className="wa-offer-pillar">
                <strong>{pillar.title}</strong>
                <span>{pillar.sub}</span>
              </div>
            ))}
          </div>

          <div className="wa-offer-cta-center">
            <a
              className="wa-specular-pill"
              href="https://wa.me/5511999998888?text=Ol%C3%A1%21%20Quero%20falar%20no%20WhatsApp."
              target="_blank"
              rel="noopener"
              style={{ borderRadius: radius, ['--wa-speed' as string]: speed }}
              onClick={(e) => {
                e.preventDefault();
                triggerWaSimulation('Olá! Quero falar no WhatsApp.');
              }}
            >
              <WhatsAppLogoSvg size={18} />
              <span>Falar no WhatsApp</span>
            </a>
          </div>

          <div className="wa-offer-timer-row">
            <span>Bônus válido pelos próximos</span>
            <strong className="wa-offer-timer tabular-nums">{formatCountdown(offerSeconds)}</strong>
          </div>

          <p className="wa-offer-avail">3 vagas disponíveis hoje · Resposta média em 2 min</p>
        </div>
      );

    // 12 (Elemento 2). Card Liquid Glass com Botão 2 (.btn-magnetic exato)
    case 'wa-offer-liquid-magnetic':
      return (
        <div className="wa-offer-card is-liquid-glass">
          <div className="wa-offer-status-pill">
            <span className="wa-online-dot" aria-hidden="true" />
            <span>Consultor VIP disponível</span>
          </div>

          <h4 className="wa-offer-headline">
            Atendimento exclusivo{' '}
            <span className="wa-offer-headline-muted">com condição especial ativa.</span>
          </h4>

          <p className="wa-offer-desc">
            Inicie a conversa agora e receba <strong>auditoria personalizada + bônus de implementação</strong> em até 48h.
          </p>

          <div className="wa-offer-pillars">
            {OFFER_PILLARS.map((pillar) => (
              <div key={pillar.title} className="wa-offer-pillar">
                <strong>{pillar.title}</strong>
                <span>{pillar.sub}</span>
              </div>
            ))}
          </div>

          <div className="wa-offer-cta-center">
            <button
              className="btn-magnetic wa-magnetic-offer-btn"
              type="button"
              onPointerMove={handleMagneticMove}
              onPointerLeave={resetMagnetic}
              onClick={() => triggerWaSimulation('Olá! Quero aproveitar a condição especial no WhatsApp.')}
              style={{
                ['--r' as string]: radius,
                transform: `translate3d(${magOffset.x}px, ${magOffset.y}px, 0)`,
              }}
            >
              <span
                style={{
                  transform: `translate3d(${magOffset.x * 0.4}px, ${magOffset.y * 0.4}px, 0)`,
                }}
              >
                <WhatsAppLogoSvg size={18} color="currentColor" />
                <span>Falar no WhatsApp Agora</span>
              </span>
            </button>
          </div>

          <div className="wa-offer-timer-row">
            <span>Condição encerra em</span>
            <strong className="wa-offer-timer tabular-nums">{formatCountdown(offerSeconds)}</strong>
          </div>

          <p className="wa-offer-avail">Atendimento direto sem robôs · Seg–Sex 09h às 19h</p>
        </div>
      );

    // 13 (Elemento 3). Seção Split Oferta + Bônus
    case 'wa-offer-split-bonus':
      return (
        <div className="wa-offer-split-grid">
          <div className="wa-offer-split-left">
            <div className="wa-offer-status-pill">
              <span className="wa-online-dot" aria-hidden="true" />
              <span>Lote promocional aberto</span>
            </div>

            <h4 className="wa-offer-headline">
              Oferta completa{' '}
              <span className="wa-offer-headline-muted">+ pacote bônus imediato.</span>
            </h4>

            <p className="wa-offer-desc">
              Ao confirmar pelo WhatsApp hoje você desbloqueia entregáveis extras sem pagar nada além.
            </p>

            <div className="wa-offer-bonus-list">
              <div className="wa-offer-bonus-item">
                <span className="wa-bonus-dot" aria-hidden="true">✓</span>
                <span>Auditoria técnica de funil &amp; velocidade</span>
              </div>
              <div className="wa-offer-bonus-item">
                <span className="wa-bonus-dot" aria-hidden="true">✓</span>
                <span>Kit de scripts prontos para fechamento</span>
              </div>
            </div>
          </div>

          <div className="wa-offer-split-right" style={{ ['--wa-speed' as string]: speed }}>
            <div className="wa-offer-timer-box">
              <span>Expira em</span>
              <strong className="wa-offer-timer tabular-nums">{formatCountdown(offerSeconds)}</strong>
            </div>

            <div className="wa-offer-pillars is-compact">
              {OFFER_PILLARS.map((pillar) => (
                <div key={pillar.title} className="wa-offer-pillar">
                  <strong>{pillar.title}</strong>
                  <span>{pillar.sub}</span>
                </div>
              ))}
            </div>

            <a
              className="wa-specular-pill wa-full-pill"
              href="https://wa.me/5511999998888?text=Ol%C3%A1%21%20Quero%20garantir%20a%20oferta%20com%20b%C3%B4nus."
              target="_blank"
              rel="noopener"
              onClick={(e) => {
                e.preventDefault();
                triggerWaSimulation('Olá! Quero garantir a oferta com bônus.');
              }}
            >
              <WhatsAppLogoSvg size={18} />
              <span>Resgatar Oferta no WhatsApp</span>
            </a>

            <p className="wa-offer-avail">Últimos 4 bônus desta semana</p>
          </div>
        </div>
      );

    // 14 (Elemento 4). Card com Seletor de Projeto (Pré-Qualificação)
    case 'wa-offer-project-qualifier': {
      const selectedProj = PROJECT_TYPES[projectIdx];
      return (
        <div className="wa-offer-card is-matte" style={{ ['--wa-speed' as string]: speed }}>
          <div className="wa-offer-status-pill">
            <span className="wa-online-dot" aria-hidden="true" />
            <span>Pré-qualificação instantânea</span>
          </div>

          <h4 className="wa-offer-headline">
            Escolha seu foco{' '}
            <span className="wa-offer-headline-muted">para falar com o especialista certo.</span>
          </h4>

          <p className="wa-offer-desc">
            Selecione abaixo e o WhatsApp abrirá com seu contexto + <strong>diagnóstico bônus</strong> já preenchidos.
          </p>

          <div className="wa-offer-pillars">
            {OFFER_PILLARS.map((pillar) => (
              <div key={pillar.title} className="wa-offer-pillar">
                <strong>{pillar.title}</strong>
                <span>{pillar.sub}</span>
              </div>
            ))}
          </div>

          <div className="wa-project-pills" role="group" aria-label="Tipo de projeto">
            {PROJECT_TYPES.map((proj, idx) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => setProjectIdx(idx)}
                className={`wa-project-pill ${projectIdx === idx ? 'is-active' : ''}`}
              >
                {proj.label}
              </button>
            ))}
          </div>

          <div className="wa-offer-cta-center">
            <a
              className="wa-specular-pill"
              href={buildWaUrl(selectedProj.msg)}
              target="_blank"
              rel="noopener"
              onClick={(e) => {
                e.preventDefault();
                triggerWaSimulation(selectedProj.msg);
              }}
            >
              <WhatsAppLogoSvg size={18} />
              <span>Iniciar · {selectedProj.label}</span>
            </a>
          </div>

          <div className="wa-offer-timer-row">
            <span>Prioridade na fila válida por</span>
            <strong className="wa-offer-timer tabular-nums">{formatCountdown(offerSeconds)}</strong>
          </div>

          <p className="wa-offer-avail">Mensagem pronta: &ldquo;{selectedProj.msg}&rdquo;</p>
        </div>
      );
    }

    // 15 (Elemento 5). Banner Horizontal de Última Chamada
    case 'wa-offer-last-call':
      return (
        <div className="wa-offer-lastcall" style={{ ['--wa-speed' as string]: speed }}>
          <div className="wa-lastcall-top">
            <div className="wa-offer-status-pill">
              <span className="wa-online-dot" aria-hidden="true" />
              <span>Última chamada da página</span>
            </div>
            <div className="wa-offer-timer-inline">
              <span>Encerra em</span>
              <strong className="wa-offer-timer tabular-nums">{formatCountdown(offerSeconds)}</strong>
            </div>
          </div>

          <div className="wa-lastcall-body">
            <div className="wa-lastcall-copy">
              <h4 className="wa-offer-headline">
                Ainda com dúvida?{' '}
                <span className="wa-offer-headline-muted">Resolva em 2 minutos no WhatsApp.</span>
              </h4>
              <p className="wa-offer-desc">
                Converse sem compromisso e assegure o <strong>bônus de implantação prioritária</strong>.
              </p>
            </div>

            <a
              className="wa-specular-pill shrink-0"
              href="https://wa.me/5511999998888?text=Ol%C3%A1%21%20Tenho%20uma%20d%C3%BAvida%20antes%20de%20fechar."
              target="_blank"
              rel="noopener"
              onClick={(e) => {
                e.preventDefault();
                triggerWaSimulation('Olá! Tenho uma dúvida antes de fechar.');
              }}
            >
              <WhatsAppLogoSvg size={18} />
              <span>Tirar Dúvida Agora</span>
            </a>
          </div>

          <div className="wa-lastcall-foot">
            <div className="wa-offer-pillars is-inline">
              {OFFER_PILLARS.map((pillar) => (
                <span key={pillar.title} className="wa-inline-pillar">
                  ✓ {pillar.title}
                </span>
              ))}
            </div>
            <span className="wa-offer-avail">Disponível agora · Atendimento humano</span>
          </div>
        </div>
      );

    // 16 (Elemento 6). Card de Disponibilidade Semanal (Vagas na Agenda)
    case 'wa-offer-weekly-slots':
      return (
        <div className="wa-offer-card is-matte" style={{ ['--wa-speed' as string]: speed }}>
          <div className="wa-offer-status-pill">
            <span className="wa-online-dot" aria-hidden="true" />
            <span>Agenda da semana · 4 vagas abertas</span>
          </div>

          <h4 className="wa-offer-headline">
            Reserve sua janela{' '}
            <span className="wa-offer-headline-muted">para onboarding imediato.</span>
          </h4>

          <p className="wa-offer-desc">
            Toque em um dia com vaga verde para garantir seu horário + <strong>bônus de configuração guiada</strong>.
          </p>

          <div className="wa-weekly-grid" role="group" aria-label="Vagas da semana">
            {WEEKLY_SLOTS.map((slot) => {
              const isSelected = selectedDay === slot.day;
              return (
                <button
                  key={slot.day}
                  type="button"
                  disabled={!slot.open}
                  onClick={() => setSelectedDay(slot.day)}
                  className={`wa-slot-btn ${slot.open ? 'is-open' : 'is-full'} ${isSelected ? 'is-selected' : ''}`}
                >
                  <span className="wa-slot-day">{slot.day}</span>
                  <span className="wa-slot-state">
                    {slot.open && <span className="wa-online-dot" aria-hidden="true" />}
                    <span>{slot.status}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="wa-offer-pillars">
            {OFFER_PILLARS.map((pillar) => (
              <div key={pillar.title} className="wa-offer-pillar">
                <strong>{pillar.title}</strong>
                <span>{pillar.sub}</span>
              </div>
            ))}
          </div>

          <div className="wa-offer-cta-center">
            <a
              className="wa-specular-pill"
              href={buildWaUrl(`Olá! Quero reservar a vaga de ${selectedDay} pelo WhatsApp.`)}
              target="_blank"
              rel="noopener"
              onClick={(e) => {
                e.preventDefault();
                triggerWaSimulation(`Olá! Quero reservar a vaga de ${selectedDay} pelo WhatsApp.`);
              }}
            >
              <WhatsAppLogoSvg size={18} />
              <span>Reservar vaga · {selectedDay}</span>
            </a>
          </div>

          <div className="wa-offer-timer-row">
            <span>Bloqueio temporário da vaga</span>
            <strong className="wa-offer-timer tabular-nums">{formatCountdown(offerSeconds)}</strong>
          </div>

          <p className="wa-offer-avail">Confirmação instantânea direto no WhatsApp</p>
        </div>
      );

    // 17 (Elemento 7). Card Dual Action (WhatsApp ou Agenda)
    case 'wa-offer-dual-schedule':
      return (
        <div className="wa-offer-card is-matte" style={{ ['--wa-speed' as string]: speed }}>
          <div className="wa-offer-status-pill">
            <span className="wa-online-dot" aria-hidden="true" />
            <span>Atendimento imediato ou agendado</span>
          </div>

          <h4 className="wa-offer-headline">
            Escolha como prefere{' '}
            <span className="wa-offer-headline-muted">dar o próximo passo hoje.</span>
          </h4>

          <p className="wa-offer-desc">
            Fale agora pelo WhatsApp ou agende 15 min na agenda com <strong>plano de ação bônus incluso</strong>.
          </p>

          <div className="wa-offer-pillars">
            {OFFER_PILLARS.map((pillar) => (
              <div key={pillar.title} className="wa-offer-pillar">
                <strong>{pillar.title}</strong>
                <span>{pillar.sub}</span>
              </div>
            ))}
          </div>

          <div className="wa-dual-offer-actions">
            <a
              className="wa-specular-pill"
              href="https://wa.me/5511999998888?text=Ol%C3%A1%21%20Prefiro%20atendimento%20agora%20pelo%20WhatsApp."
              target="_blank"
              rel="noopener"
              onClick={(e) => {
                e.preventDefault();
                triggerWaSimulation('Olá! Prefiro atendimento agora pelo WhatsApp.');
              }}
            >
              <WhatsAppLogoSvg size={18} />
              <span>Falar Agora no WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => {
                setScheduleConfirmed((prev) => !prev);
                onToast('Agenda aberta: selecione um horário de 15 min.');
              }}
              className={`wa-secondary-schedule-btn ${scheduleConfirmed ? 'is-confirmed' : ''}`}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              <span>{scheduleConfirmed ? '✓ Horário pré-selecionado' : 'Agendar 15 min'}</span>
            </button>
          </div>

          <div className="wa-offer-timer-row">
            <span>Bônus de agenda válido por</span>
            <strong className="wa-offer-timer tabular-nums">{formatCountdown(offerSeconds)}</strong>
          </div>

          <p className="wa-offer-avail">Sem fila de espera · Cancelamento flexível</p>
        </div>
      );

    // 18 (Elemento 8). Barra Fixa Inferior Mobile (Thumb-Zone Offer)
    case 'wa-offer-sticky-offer':
      return (
        <div className={`wa-sticky-bar is-offer-bar ${isLive ? 'is-live' : ''}`}>
          <div className="wa-sticky-info">
            <span className="wa-online-row">
              <span className="wa-online-dot" aria-hidden="true" />
              <strong>Oferta c/ Bônus</strong>
              <span className="wa-sticky-timer tabular-nums">{formatCountdown(offerSeconds)}</span>
            </span>
            <span>3 vagas hoje · Resposta em ~2 min</span>
          </div>

          <div className="inline-flex items-center gap-1.5 shrink-0">
            <a
              href="https://wa.me/5511999998888?text=Ol%C3%A1%21%20Quero%20garantir%20a%20oferta%20pelo%20celular."
              target="_blank"
              rel="noopener"
              onClick={(e) => {
                e.preventDefault();
                triggerWaSimulation('Olá! Quero garantir a oferta pelo celular.');
              }}
              className="wa-sticky-cta"
            >
              <WhatsAppLogoSvg size={16} />
              <span>Garantir</span>
            </a>
            {isLive && onDismissLive && (
              <button
                type="button"
                onClick={onDismissLive}
                aria-label="Fechar barra fixa"
                className="wa-concierge-close"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      );

    // 19. Card Liquid Glass + Botão Duplo Feixe
    case 'wa-offer-glass-dual-beam':
      return (
        <div className="wa-offer-card is-liquid-glass">
          <div className="wa-offer-status-pill">
            <span className="wa-online-dot" aria-hidden="true" />
            <span>Linha prioritária aberta</span>
          </div>

          <h4 className="wa-offer-headline">
            Condição direta no WhatsApp{' '}
            <span className="wa-offer-headline-muted">com implementação assistida.</span>
          </h4>

          <p className="wa-offer-desc">
            Tire dúvidas técnicas na hora e receba <strong>auditoria gratuita da sua página atual</strong> antes de fechar.
          </p>

          <div className="wa-offer-pillars">
            {OFFER_PILLARS.map((pillar) => (
              <div key={pillar.title} className="wa-offer-pillar">
                <strong>{pillar.title}</strong>
                <span>{pillar.sub}</span>
              </div>
            ))}
          </div>

          <div className="wa-offer-cta-center">
            <button
              type="button"
              className="btn-dual-beam wa-glass-beam-btn"
              onClick={() => triggerWaSimulation('Olá! Quero falar na linha prioritária do WhatsApp.')}
              style={{ ['--r' as string]: radius }}
            >
              <span className="inline-flex items-center gap-2">
                <WhatsAppLogoSvg size={17} />
                <span>Iniciar atendimento prioritário</span>
              </span>
            </button>
          </div>

          <div className="wa-offer-timer-row">
            <span>Lote prioritário fecha em</span>
            <strong className="wa-offer-timer tabular-nums">{formatCountdown(offerSeconds)}</strong>
          </div>
          <p className="wa-offer-avail">SLA garantido abaixo de 3 min em horário comercial</p>
        </div>
      );

    // 20. Card Liquid Glass Concierge (Avatar Especialista + CTA Magnético)
    case 'wa-offer-glass-concierge':
      return (
        <div className="wa-offer-card is-liquid-glass">
          <div className="wa-glass-concierge-head">
            <div className="wa-glass-avatar">
              <span>RM</span>
              <i className="wa-online-dot" aria-hidden="true" />
            </div>
            <div className="wa-glass-agent-meta">
              <strong>Rafael Mendes · Especialista Sênior</strong>
              <span>Online agora para analisar seu caso</span>
            </div>
          </div>

          <h4 className="wa-offer-headline">
            Converse direto comigo{' '}
            <span className="wa-offer-headline-muted">e destrave o bônus VIP hoje.</span>
          </h4>

          <div className="wa-offer-pillars is-compact">
            {OFFER_PILLARS.map((pillar) => (
              <div key={pillar.title} className="wa-offer-pillar">
                <strong>{pillar.title}</strong>
                <span>{pillar.sub}</span>
              </div>
            ))}
          </div>

          <div className="wa-offer-cta-center">
            <button
              className="btn-magnetic wa-magnetic-offer-btn"
              type="button"
              onPointerMove={handleMagneticMove}
              onPointerLeave={resetMagnetic}
              onClick={() => triggerWaSimulation('Olá Rafael! Quero destravar o bônus VIP no WhatsApp.')}
              style={{
                ['--r' as string]: radius,
                transform: `translate3d(${magOffset.x}px, ${magOffset.y}px, 0)`,
              }}
            >
              <span
                style={{
                  transform: `translate3d(${magOffset.x * 0.4}px, ${magOffset.y * 0.4}px, 0)`,
                }}
              >
                <WhatsAppLogoSvg size={18} color="currentColor" />
                <span>Chamar Rafael no WhatsApp</span>
              </span>
            </button>
          </div>

          <div className="wa-offer-timer-row">
            <span>Agenda de hoje encerra em</span>
            <strong className="wa-offer-timer tabular-nums">{formatCountdown(offerSeconds)}</strong>
          </div>
        </div>
      );

    // 21. Card Liquid Glass Escolha seu Bônus + CTA Magnético
    case 'wa-offer-glass-benefit-unlock': {
      const perks = [
        { label: 'Auditoria 48h', msg: 'Olá! Quero falar no WhatsApp e resgatar a Auditoria em 48h.' },
        { label: 'Template VIP', msg: 'Olá! Quero falar no WhatsApp e resgatar o Template VIP incluso.' },
        { label: 'Setup Guiado', msg: 'Olá! Quero falar no WhatsApp e garantir o Setup Guiado grátis.' },
      ];
      const chosenPerk = perks[benefitIdx] ?? perks[0];

      return (
        <div className="wa-offer-card is-liquid-glass">
          <div className="wa-offer-status-pill">
            <span className="wa-online-dot" aria-hidden="true" />
            <span>Escolha seu bônus de entrada</span>
          </div>

          <h4 className="wa-offer-headline">
            Selecione o brinde{' '}
            <span className="wa-offer-headline-muted">para incluir na sua mensagem.</span>
          </h4>

          <div className="wa-project-pills" role="group" aria-label="Escolha o bônus">
            {perks.map((perk, idx) => (
              <button
                key={perk.label}
                type="button"
                className={`wa-project-pill ${benefitIdx === idx ? 'is-active' : ''}`}
                onClick={() => setBenefitIdx(idx)}
              >
                {perk.label}
              </button>
            ))}
          </div>

          <div className="wa-offer-cta-center">
            <button
              className="btn-magnetic wa-magnetic-offer-btn"
              type="button"
              onPointerMove={handleMagneticMove}
              onPointerLeave={resetMagnetic}
              onClick={() => triggerWaSimulation(chosenPerk.msg)}
              style={{
                ['--r' as string]: radius,
                transform: `translate3d(${magOffset.x}px, ${magOffset.y}px, 0)`,
              }}
            >
              <span
                style={{
                  transform: `translate3d(${magOffset.x * 0.4}px, ${magOffset.y * 0.4}px, 0)`,
                }}
              >
                <WhatsAppLogoSvg size={18} color="currentColor" />
                <span>Resgatar {chosenPerk.label}</span>
              </span>
            </button>
          </div>

          <p className="wa-offer-avail">Bônus pré-preenchido automaticamente na conversa</p>
        </div>
      );
    }

    // 22. Card Liquid Glass Flutuante Minimalista (Largura Total)
    case 'wa-offer-glass-minimal-float':
      return (
        <div className="wa-offer-card is-liquid-glass">
          <div className="wa-offer-status-pill">
            <span className="wa-online-dot" aria-hidden="true" />
            <span>Atendimento imediato</span>
          </div>

          <h4 className="wa-offer-headline">
            Pronto para tirar dúvidas{' '}
            <span className="wa-offer-headline-muted">e liberar sua condição especial?</span>
          </h4>

          <p className="wa-offer-desc">
            Sem formulários longos. Clique abaixo para falar direto com nossa equipe comercial em segundos.
          </p>

          <button
            className="btn-magnetic wa-magnetic-offer-btn wa-full-pill"
            type="button"
            onPointerMove={handleMagneticMove}
            onPointerLeave={resetMagnetic}
            onClick={() => triggerWaSimulation('Olá! Quero falar agora com a equipe comercial.')}
            style={{
              ['--r' as string]: radius,
              transform: `translate3d(${magOffset.x}px, ${magOffset.y}px, 0)`,
            }}
          >
            <span
              style={{
                transform: `translate3d(${magOffset.x * 0.4}px, ${magOffset.y * 0.4}px, 0)`,
              }}
            >
              <WhatsAppLogoSvg size={18} color="currentColor" />
              <span>Abrir WhatsApp em 1 Clique</span>
            </span>
          </button>

          <p className="wa-offer-avail">Resposta média em 2 min · 100% humano</p>
        </div>
      );

    default:
      return null;
  }
};

