import React, { useEffect, useRef, useState } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';

interface FooterPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
}

const BrandMark: React.FC = () => (
  <span className="ft-brand-mark" aria-hidden="true">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="13" width="8" height="8" rx="2" />
      <path d="M13 7h6M7 13v6" strokeLinecap="round" />
    </svg>
  </span>
);

const ACCORDION_GROUPS = [
  {
    id: 'produto',
    title: 'Produto',
    links: ['Visão Geral', 'Componentes', 'Integrações', 'Changelog'],
  },
  {
    id: 'recursos',
    title: 'Recursos',
    links: ['Documentação', 'Guias de UI', 'Tokens CSS', 'Suporte'],
  },
  {
    id: 'empresa',
    title: 'Empresa',
    links: ['Sobre', 'Carreiras', 'Privacidade', 'Termos de Uso'],
  },
];

const SOCIAL_DOCK_ITEMS = [
  {
    id: 'x',
    label: 'X / Twitter',
    path: 'M4 4l11.733 16h4.267l-11.733 -16z M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772',
  },
  {
    id: 'ig',
    label: 'Instagram',
    path: 'M4 8a4 4 0 0 1 4 -4h8a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-8a4 4 0 0 1 -4 -4z M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0 M16.5 7.5v.01',
  },
  {
    id: 'gh',
    label: 'GitHub',
    path: 'M9 19c-4.3 1.4 -4.3 -2.5 -6 -3m12 5v-3.5c0 -1 .1 -1.4 -.5 -2c2.8 -.3 5.5 -1.4 5.5 -6a4.6 4.6 0 0 0 -1.3 -3.2a4.2 4.2 0 0 0 -.1 -3.2s-1.1 -.3 -3.5 1.3a12.3 12.3 0 0 0 -6.2 0c-2.4 -1.6 -3.5 -1.3 -3.5 -1.3a4.2 4.2 0 0 0 -.1 3.2a4.6 4.6 0 0 0 -1.3 3.2c0 4.6 2.7 5.7 5.5 6c-.6 .6 -.6 1.2 -.5 2v3.5',
  },
  {
    id: 'in',
    label: 'LinkedIn',
    path: 'M4 4m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z M8 11l0 5 M8 8l0 .01 M12 16l0 -5 M16 16v-3a2 2 0 0 0 -4 0',
  },
  {
    id: 'yt',
    label: 'YouTube',
    path: 'M2 8a4 4 0 0 1 4 -4h12a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-12a4 4 0 0 1 -4 -4v-8z M10 9l5 3l-5 3z',
  },
];

export const FooterPreview: React.FC<FooterPreviewProps> = ({
  templateKey,
  config,
  theme,
  onToast,
}) => {
  const intensity = config.intensity ?? 'medium';
  const speed = config.speed ?? '4.4s';
  const isLight = theme === 'light';
  const peakColor = isLight
    ? { subtle: 'rgba(0,0,0,0.28)', medium: 'rgba(0,0,0,0.52)', strong: 'rgba(0,0,0,0.86)' }[intensity]
    : { subtle: 'rgba(255,255,255,0.38)', medium: 'rgba(255,255,255,0.78)', strong: 'rgba(255,255,255,1)' }[intensity];

  // 1. Floating Island back-to-top state
  const islandScrollRef = useRef<HTMLDivElement | null>(null);
  const [islandAtTop, setIslandAtTop] = useState(false);

  // 4. Bento Grid email copy state
  const [emailCopied, setEmailCopied] = useState(false);

  // 6. Newsletter Liquid Glass state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'error' | 'success'>('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  // 7. Live operational clock & timezone
  const [tzMode, setTzMode] = useState<'BRT' | 'UTC'>('BRT');
  const [clockText, setClockText] = useState(() =>
    new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZone: 'America/Sao_Paulo',
    }).format(new Date())
  );

  // 8. Responsive Accordion state + Mobile/Desktop viewport simulator
  const [simViewport, setSimViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    produto: true,
    recursos: false,
    empresa: false,
  });

  // 9. Social Dock active tooltip
  const [activeSocial, setActiveSocial] = useState<string | null>(null);

  // 10. Sticky Reveal scrollable stage
  const stickyContainerRef = useRef<HTMLDivElement | null>(null);
  const [stickyProgress, setStickyProgress] = useState(0);

  useEffect(() => {
    if (templateKey !== 'footer-live-status') return;
    const formatNow = () =>
      new Intl.DateTimeFormat('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZone: tzMode === 'BRT' ? 'America/Sao_Paulo' : 'UTC',
      }).format(new Date());
    setClockText(formatNow());
    const id = window.setInterval(() => {
      setClockText(formatNow());
    }, 1000);
    return () => window.clearInterval(id);
  }, [templateKey, tzMode]);

  const handleLinkClick = (e: React.MouseEvent, label: string) => {
    e.preventDefault();
    onToast(`Seção "${label}" selecionada.`);
  };

  const handleBentoMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (((e.clientX - rect.left) / rect.width) * 100).toFixed(1);
    const y = (((e.clientY - rect.top) / rect.height) * 100).toFixed(1);
    card.style.setProperty('--mx', `${x}%`);
    card.style.setProperty('--my', `${y}%`);
  };

  switch (templateKey) {
    // 1. Footer Cápsula Flutuante (Floating Island)
    case 'footer-floating-island': {
      const handleScrollTop = () => {
        if (islandScrollRef.current) {
          islandScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setIslandAtTop(true);
        onToast('Rolagem retornada ao topo!');
        window.setTimeout(() => setIslandAtTop(false), 1800);
      };

      return (
        <div
          ref={islandScrollRef}
          className="ft-island-wrap"
          style={{ ['--ft-peak' as string]: peakColor, ['--ft-spd' as string]: speed }}
        >
          <footer className="ft-island">
            <div className="ft-island-brand">
              <BrandMark />
              <span>Kinetica</span>
              <span className="ft-sep" aria-hidden="true">·</span>
              <span className="ft-muted">© 2026</span>
            </div>

            <nav className="ft-island-nav" aria-label="Links do rodapé">
              {['Produto', 'Recursos', 'Planos', 'Contato'].map((label) => (
                <a key={label} href={`#${label.toLowerCase()}`} onClick={(e) => handleLinkClick(e, label)}>
                  {label}
                </a>
              ))}
            </nav>

            <button
              type="button"
              onClick={handleScrollTop}
              className={`ft-top-btn ${islandAtTop ? 'is-done' : ''}`}
              aria-label="Voltar ao topo da página"
            >
              <span>{islandAtTop ? 'Topo ✓' : 'Voltar ao topo'}</span>
              {!islandAtTop && (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M12 19V5M5 12l7-7 7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          </footer>
        </div>
      );
    }

    // 2. Footer Tipografia Gigante (Brand Watermark)
    case 'footer-brand-watermark':
      return (
        <footer className="ft-watermark">
          <div className="ft-wm-top">
            <div className="ft-wm-meta">
              <div className="ft-brand-row">
                <BrandMark />
                <span className="ft-brand-name">Kinetica Studio</span>
              </div>
              <p className="ft-wm-note">Arquitetura visual minimalista para produtos digitais de alta conversão.</p>
            </div>
            <div className="ft-wm-links-wrap">
              <nav className="ft-wm-links" aria-label="Navegação do rodapé">
                {['Plataforma', 'Estúdio', 'Documentação', 'Privacidade', 'Termos'].map((label) => (
                  <a key={label} href={`#${label.toLowerCase()}`} onClick={(e) => handleLinkClick(e, label)}>
                    {label}
                  </a>
                ))}
              </nav>
              <span className="ft-muted ft-wm-copy">© 2026 Kinetica. Todos os direitos reservados.</span>
            </div>
          </div>
          <div className="ft-wm-wordmark" aria-hidden="true">
            KINETICA
          </div>
        </footer>
      );

    // 3. Footer Split com Pré-CTA de Conversão
    case 'footer-split-cta':
      return (
        <footer
          className="ft-split"
          style={{ ['--ft-peak' as string]: peakColor, ['--ft-spd' as string]: speed }}
        >
          <div className="ft-split-cta-band">
            <div className="ft-split-copy">
              <h3>Pronto para elevar a conversão do seu projeto?</h3>
              <p>Implante blocos modulares em minutos com contraste calibrado e código limpo.</p>
            </div>
            <button
              type="button"
              className="ft-specular-cta"
              onClick={() => onToast('Pré-CTA acionado — iniciando onboarding!')}
            >
              <span>Começar agora</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <div className="ft-split-body">
            <div className="ft-split-info">
              <div className="ft-brand-row">
                <BrandMark />
                <span className="ft-brand-name">Kinetica</span>
              </div>
              <p className="ft-split-addr">
                Av. Paulista, 1420 · São Paulo, SP
                <br />
                CNPJ 42.190.812/0001-08
              </p>
            </div>

            <div className="ft-split-cols">
              <div>
                <h4>Produto</h4>
                <a href="#recursos" onClick={(e) => handleLinkClick(e, 'Recursos')}>Recursos</a>
                <a href="#planos" onClick={(e) => handleLinkClick(e, 'Planos')}>Planos</a>
                <a href="#changelog" onClick={(e) => handleLinkClick(e, 'Changelog')}>Changelog</a>
              </div>
              <div>
                <h4>Legal</h4>
                <a href="#privacidade" onClick={(e) => handleLinkClick(e, 'Privacidade')}>Privacidade</a>
                <a href="#termos" onClick={(e) => handleLinkClick(e, 'Termos')}>Termos</a>
                <a href="#seguranca" onClick={(e) => handleLinkClick(e, 'Segurança')}>Segurança</a>
              </div>
            </div>

            <div className="ft-split-social">
              {SOCIAL_DOCK_ITEMS.slice(0, 3).map((soc) => (
                <button
                  key={soc.id}
                  type="button"
                  aria-label={soc.label}
                  onClick={() => onToast(`Abrindo ${soc.label}`)}
                  className="ft-social-icon-btn"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d={soc.path} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </footer>
      );

    // 4. Footer Bento Grid Modular
    case 'footer-bento-grid': {
      const handleCopyEmail = async () => {
        try {
          await navigator.clipboard.writeText('contato@kinetica.studio');
        } catch {
          // ignore clipboard errors in restricted frames
        }
        setEmailCopied(true);
        onToast('E-mail contato@kinetica.studio copiado!');
        window.setTimeout(() => setEmailCopied(false), 1800);
      };

      return (
        <footer className="ft-bento">
          <div className="ft-bento-card ft-bento-lead" onPointerMove={handleBentoMove}>
            <div className="ft-bento-glow" aria-hidden="true" />
            <div className="ft-brand-row">
              <BrandMark />
              <span className="ft-brand-name">Kinetica Systems</span>
            </div>
            <p>Componentes modulares foscas com foco em clareza tipográfica e desempenho em tempo real.</p>
            <button type="button" onClick={handleCopyEmail} className="ft-bento-copy">
              <span>{emailCopied ? '✓ Copiado' : 'contato@kinetica.studio'}</span>
            </button>
          </div>

          <div className="ft-bento-card" onPointerMove={handleBentoMove}>
            <div className="ft-bento-glow" aria-hidden="true" />
            <h4>Navegação</h4>
            <div className="ft-bento-links">
              {['Biblioteca', 'Predefinições', 'Preços', 'Suporte'].map((label) => (
                <a key={label} href={`#${label.toLowerCase()}`} onClick={(e) => handleLinkClick(e, label)}>
                  {label}
                </a>
              ))}
            </div>
          </div>

          <div className="ft-bento-card" onPointerMove={handleBentoMove}>
            <div className="ft-bento-glow" aria-hidden="true" />
            <h4>Disponibilidade</h4>
            <p className="ft-bento-hours">Seg a Sex · 09h às 18h BRT</p>
            <span className="ft-muted">Resposta média em 2h úteis</span>
          </div>

          <div className="ft-bento-card ft-bento-legal" onPointerMove={handleBentoMove}>
            <div className="ft-bento-glow" aria-hidden="true" />
            <span>© 2026 Kinetica Studio · São Paulo</span>
            <div className="ft-bento-legal-links">
              <a href="#privacidade" onClick={(e) => handleLinkClick(e, 'Privacidade')}>Privacidade</a>
              <span aria-hidden="true">·</span>
              <a href="#termos" onClick={(e) => handleLinkClick(e, 'Termos')}>Termos de Uso</a>
            </div>
          </div>
        </footer>
      );
    }

    // 5. Footer 1 Linha (Minimal Conversion Bar)
    case 'footer-minimal-bar':
      return (
        <footer className="ft-minimal">
          <div className="ft-minimal-left">
            <BrandMark />
            <span className="ft-brand-name">Kinetica</span>
            <span className="ft-sep" aria-hidden="true">·</span>
            <span className="ft-muted">Checkout protegido</span>
          </div>

          <nav className="ft-minimal-links" aria-label="Links legais">
            {['Privacidade', 'Termos', 'Reembolso', 'Suporte'].map((label) => (
              <a key={label} href={`#${label.toLowerCase()}`} onClick={(e) => handleLinkClick(e, label)}>
                {label}
              </a>
            ))}
          </nav>

          <span className="ft-muted ft-minimal-copy">© 2026 Todos os direitos reservados</span>
        </footer>
      );

    // 6. Footer com Newsletter Liquid Glass
    case 'footer-newsletter-glass': {
      const handleSubscribe = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = newsletterEmail.trim();
        const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
        if (!valid) {
          setNewsletterStatus('error');
          setNewsletterMsg('Informe um e-mail válido (ex.: nome@empresa.com).');
          return;
        }
        setNewsletterStatus('success');
        setNewsletterMsg(`Inscrição confirmada para ${trimmed}`);
        onToast('Newsletter inscrita com sucesso!');
      };

      return (
        <footer
          className="ft-newsletter"
          style={{ ['--ft-peak' as string]: peakColor }}
        >
          <div className="ft-nl-left">
            <div className="ft-brand-row">
              <BrandMark />
              <span className="ft-brand-name">Kinetica</span>
            </div>
            <p className="ft-nl-desc">
              Atualizações quinzenais sobre design de interface, padrões de conversão e componentes prontos.
            </p>
            <div className="ft-nl-cols">
              <div>
                <h4>Explorar</h4>
                <a href="#componentes" onClick={(e) => handleLinkClick(e, 'Componentes')}>Componentes</a>
                <a href="#precos" onClick={(e) => handleLinkClick(e, 'Preços')}>Preços</a>
                <a href="#casos" onClick={(e) => handleLinkClick(e, 'Casos de Uso')}>Casos de Uso</a>
              </div>
              <div>
                <h4>Empresa</h4>
                <a href="#sobre" onClick={(e) => handleLinkClick(e, 'Sobre')}>Sobre</a>
                <a href="#privacidade" onClick={(e) => handleLinkClick(e, 'Privacidade')}>Privacidade</a>
                <a href="#contato" onClick={(e) => handleLinkClick(e, 'Contato')}>Contato</a>
              </div>
            </div>
          </div>

          <div className="ft-nl-glass-card">
            <span className="ft-nl-kicker">Edição quinzenal</span>
            <h4>Receba novos layouts antes do lançamento</h4>
            {newsletterStatus === 'success' ? (
              <div className="ft-nl-confirmed">
                <div className="ft-nl-check">✓</div>
                <div>
                  <strong>Inscrito com sucesso</strong>
                  <p>{newsletterMsg}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNewsletterStatus('idle');
                    setNewsletterEmail('');
                    setNewsletterMsg('');
                  }}
                  className="ft-nl-reset"
                >
                  Outro e-mail
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="ft-nl-form">
                <div className="ft-nl-input-row">
                  <input
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => {
                      setNewsletterEmail(e.target.value);
                      if (newsletterStatus === 'error') {
                        setNewsletterStatus('idle');
                        setNewsletterMsg('');
                      }
                    }}
                    placeholder="voce@suaempresa.com"
                    aria-label="Seu endereço de e-mail"
                  />
                  <button type="submit">Inscrever</button>
                </div>
                {newsletterStatus === 'error' && (
                  <p className="ft-nl-err" role="alert">{newsletterMsg}</p>
                )}
                <span className="ft-muted">Sem spam. Cancele com 1 clique quando quiser.</span>
              </form>
            )}
          </div>
        </footer>
      );
    }

    // 7. Footer com Status Operacional & Horário
    case 'footer-live-status':
      return (
        <footer className="ft-status-footer">
          <div className="ft-status-top">
            <div className="ft-status-left">
              <div className="ft-brand-row">
                <BrandMark />
                <span className="ft-brand-name">Kinetica Cloud</span>
              </div>
              <div className="ft-status-pill" aria-live="polite">
                <span className="ft-emerald-dot" aria-hidden="true" />
                <span>Todos os sistemas operacionais</span>
              </div>
            </div>

            <div className="ft-clock-box">
              <span className="ft-clock-digits tabular-nums">{clockText}</span>
              <div className="ft-tz-switch" role="group" aria-label="Selecionar fuso horário">
                <button
                  type="button"
                  onClick={() => setTzMode('BRT')}
                  className={tzMode === 'BRT' ? 'is-active' : ''}
                >
                  BRT
                </button>
                <button
                  type="button"
                  onClick={() => setTzMode('UTC')}
                  className={tzMode === 'UTC' ? 'is-active' : ''}
                >
                  UTC
                </button>
              </div>
            </div>
          </div>

          <div className="ft-status-bottom">
            <nav className="ft-status-nav" aria-label="Navegação secundária">
              {['API Status', 'Documentação', 'SLA 99.98%', 'Privacidade', 'Termos'].map((label) => (
                <a key={label} href={`#${label.toLowerCase()}`} onClick={(e) => handleLinkClick(e, label)}>
                  {label}
                </a>
              ))}
            </nav>
            <span className="ft-muted">© 2026 Kinetica · Latência média 18ms</span>
          </div>
        </footer>
      );

    // 8. Footer Responsivo com Acordeão Mobile
    case 'footer-mobile-accordion': {
      const toggleGroup = (id: string) => {
        setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
      };

      return (
        <div className="w-full flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[var(--text-secondary)]">
              Simulação responsiva do layout:
            </span>
            <div className="inline-flex bg-[var(--surface-2)] border border-[var(--border-subtle)] p-0.5 rounded-lg">
              <button
                type="button"
                onClick={() => setSimViewport('desktop')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                  simViewport === 'desktop'
                    ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setSimViewport('mobile')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                  simViewport === 'mobile'
                    ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Mobile (Acordeão)
              </button>
            </div>
          </div>

          <footer className={`ft-accordion ${simViewport === 'mobile' ? 'is-mobile-sim' : ''}`}>
            <div className="ft-acc-brand">
              <div className="ft-brand-row">
                <BrandMark />
                <span className="ft-brand-name">Kinetica</span>
              </div>
              <p className="ft-muted">Estrutura adaptável que preserva leitura clara em qualquer tela.</p>
            </div>

            <div className="ft-acc-groups">
              {ACCORDION_GROUPS.map((group) => {
                const isOpen = Boolean(openGroups[group.id]);
                return (
                  <div key={group.id} className={`ft-acc-col ${isOpen ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      className="ft-acc-trigger"
                      aria-expanded={isOpen}
                      onClick={() => toggleGroup(group.id)}
                    >
                      <span>{group.title}</span>
                      <span className="ft-acc-plus" aria-hidden="true">{isOpen ? '−' : '+'}</span>
                    </button>
                    <h4 className="ft-acc-desktop-title">{group.title}</h4>
                    <div className="ft-acc-list">
                      {group.links.map((label) => (
                        <a key={label} href={`#${label.toLowerCase()}`} onClick={(e) => handleLinkClick(e, label)}>
                          {label}
                        </a>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </footer>
        </div>
      );
    }

    // 9. Footer com Dock Social Interativo
    case 'footer-social-dock':
      return (
        <footer className="ft-dock-footer">
          <div className="ft-dock-header">
            <div className="ft-brand-row">
              <BrandMark />
              <span className="ft-brand-name">Kinetica</span>
            </div>
            <nav className="ft-dock-nav" aria-label="Navegação do rodapé">
              {['Início', 'Projetos', 'Contato', 'Privacidade'].map((label) => (
                <a key={label} href={`#${label.toLowerCase()}`} onClick={(e) => handleLinkClick(e, label)}>
                  {label}
                </a>
              ))}
            </nav>
          </div>

          <div
            className="ft-social-dock"
            role="navigation"
            aria-label="Redes sociais"
            onMouseLeave={() => setActiveSocial(null)}
          >
            {SOCIAL_DOCK_ITEMS.map((soc) => {
              const isActive = activeSocial === soc.id;
              return (
                <button
                  key={soc.id}
                  type="button"
                  aria-label={soc.label}
                  className={`ft-dock-item ${isActive ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveSocial(soc.id)}
                  onFocus={() => setActiveSocial(soc.id)}
                  onBlur={() => setActiveSocial(null)}
                  onClick={() => {
                    setActiveSocial(soc.id);
                    onToast(`${soc.label} selecionado.`);
                  }}
                >
                  <span className="ft-dock-tooltip" role="tooltip">
                    {soc.label}
                  </span>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d={soc.path} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              );
            })}
          </div>

          <span className="ft-muted">© 2026 Kinetica Studio · Feito com precisão tátil</span>
        </footer>
      );

    // 10. Footer Cortina Revelada (Sticky Reveal)
    case 'footer-sticky-reveal': {
      const handleScrollViewport = (e: React.UIEvent<HTMLDivElement>) => {
        const el = e.currentTarget;
        const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
        setStickyProgress(Math.min(1, el.scrollTop / maxScroll));
      };

      const toggleScrollDemo = () => {
        const el = stickyContainerRef.current;
        if (!el) return;
        const maxScroll = el.scrollHeight - el.clientHeight;
        const goingDown = el.scrollTop < maxScroll * 0.5;
        el.scrollTo({ top: goingDown ? maxScroll : 0, behavior: 'smooth' });
      };

      return (
        <div className="w-full flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[var(--text-secondary)]">
              Role o contêiner abaixo para revelar o rodapé fixo por baixo da página
            </span>
            <button
              type="button"
              onClick={toggleScrollDemo}
              className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              {stickyProgress > 0.5 ? 'Voltar ao topo ↑' : 'Rolar até o rodapé ↓'}
            </button>
          </div>

          <div
            ref={stickyContainerRef}
            onScroll={handleScrollViewport}
            className="ft-sticky-viewport"
            tabIndex={0}
            aria-label="Demonstração rolável de footer cortina revelada"
          >
            {/* Foreground page curtain */}
            <div className="ft-sticky-curtain">
              <div className="ft-curtain-block">
                <span className="ft-curtain-kicker">Seção Final da Página</span>
                <h4>Arquitetura pensada para converter até o último pixel</h4>
                <p>Deslize para baixo para ver a cortina de conteúdo subir e revelar o rodapé ancorado abaixo.</p>
              </div>
              <div className="ft-curtain-grid">
                <div className="ft-curtain-mini">
                  <strong>99.98%</strong>
                  <span>Disponibilidade</span>
                </div>
                <div className="ft-curtain-mini">
                  <strong>1.5px</strong>
                  <span>Reflexo especular</span>
                </div>
                <div className="ft-curtain-mini">
                  <strong>60fps</strong>
                  <span>Revelação em GPU</span>
                </div>
              </div>
            </div>

            {/* Revealed sticky footer underneath */}
            <footer
              className="ft-sticky-under"
              style={{
                opacity: 0.45 + stickyProgress * 0.55,
                transform: `scale(${0.96 + stickyProgress * 0.04})`,
              }}
            >
              <div className="ft-sticky-under-top">
                <div className="ft-brand-row">
                  <BrandMark />
                  <span className="ft-brand-name">Kinetica</span>
                </div>
                <nav className="ft-sticky-nav" aria-label="Links do rodapé revelado">
                  {['Produto', 'Estúdio', 'Privacidade', 'Contato'].map((label) => (
                    <a key={label} href={`#${label.toLowerCase()}`} onClick={(e) => handleLinkClick(e, label)}>
                      {label}
                    </a>
                  ))}
                </nav>
              </div>
              <div className="ft-sticky-under-bottom">
                <span>© 2026 Kinetica Studio · São Paulo</span>
                <button
                  type="button"
                  onClick={() => {
                    stickyContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    onToast('Retornando ao topo da página.');
                  }}
                  className="ft-sticky-up-btn"
                >
                  Subir ↑
                </button>
              </div>
            </footer>
          </div>
        </div>
      );
    }

    default:
      return null;
  }
};
