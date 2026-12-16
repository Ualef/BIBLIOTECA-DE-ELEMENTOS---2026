import React, { useEffect, useRef, useState } from 'react';
import { ComponentConfig, ComponentItem, ThemeMode } from '../types/catalog';

interface NavbarSimulatorModalProps {
  item: ComponentItem | null;
  config: ComponentConfig;
  theme: ThemeMode;
  onSetTheme: (theme: ThemeMode) => void;
  onClose: () => void;
  onCopy: () => void;
  onToast: (msg: string) => void;
}

export const NavbarSimulatorModal: React.FC<NavbarSimulatorModalProps> = ({
  item,
  config,
  theme,
  onSetTheme,
  onClose,
  onCopy,
  onToast,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [slidingIdx, setSlidingIdx] = useState(0);
  const [pillPos, setPillPos] = useState({ left: 2, width: 62 });
  const slidingRef = useRef<HTMLDivElement | null>(null);
  const [splitOpen, setSplitOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [dockIdx, setDockIdx] = useState(2);
  const [hybridView, setHybridView] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    if (!item) return;
    setScrollTop(0);
    setScrollProgress(0);
    setSplitOpen(false);
    setMegaOpen(false);
    setHybridView('desktop');
    if (viewportRef.current) viewportRef.current.scrollTop = 0;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  useEffect(() => {
    if (item?.templateKey !== 'sliding-navbar' || !slidingRef.current) return;
    const btns = slidingRef.current.querySelectorAll<HTMLButtonElement>('.sliding-link');
    const active = btns[slidingIdx];
    if (active) {
      setPillPos({ left: active.offsetLeft, width: active.offsetWidth });
    }
  }, [slidingIdx, item]);

  if (!item) return null;

  const isScrolled = scrollTop > 40;
  const isDock = item.templateKey === 'dock-navbar';
  const isHybridNav = item.templateKey.startsWith('nav-hybrid-');
  const isFlushTop =
    item.templateKey === 'editorial-navbar' ||
    item.templateKey === 'nav-hybrid-editorial-dock';

  const intensity = config.intensity ?? 'medium';
  const speed = config.speed ?? '4.8s';
  const isLight = theme === 'light';
  const peakColor = isLight
    ? { subtle: 'rgba(0,0,0,0.30)', medium: 'rgba(0,0,0,0.55)', strong: 'rgba(0,0,0,0.88)' }[intensity]
    : { subtle: 'rgba(255,255,255,0.45)', medium: 'rgba(255,255,255,0.85)', strong: 'rgba(255,255,255,1)' }[intensity];

  const handleViewportScroll = () => {
    const el = viewportRef.current;
    if (!el) return;
    const st = el.scrollTop;
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
    setScrollTop(st);
    setScrollProgress(Math.min(100, Math.round((st / maxScroll) * 100)));
    if (item?.templateKey.startsWith('nav-hybrid-')) {
      const ratio = st / maxScroll;
      setDockIdx(ratio < 0.25 ? 0 : ratio < 0.6 ? 1 : ratio < 0.88 ? 2 : 3);
    }
  };

  const scrollToSection = (id: string) => {
    const el = viewportRef.current?.querySelector(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const renderSimulatedNavbar = () => {
    switch (item.templateKey) {
      case 'reflexo-navbar':
        return (
          <header
            className={`navbar-reflexo ${isScrolled ? 'is-scrolled' : ''}`}
            style={{ '--nav-peak': peakColor, '--nav-spd': speed } as React.CSSProperties}
          >
            <a
              href="#sim-topo"
              className="nav-brand"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('#sim-topo');
              }}
            >
              <span className="nav-dot" />
              <span>SuaMarca</span>
            </a>
            <nav className="nav-links hidden sm:flex">
              <a href="#sim-recursos" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-recursos'); }}>Recursos</a>
              <a href="#sim-projetos" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-projetos'); }}>Projetos</a>
              <a href="#sim-sobre" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-sobre'); }}>Sobre</a>
            </nav>
            <button className="nav-cta" type="button" onClick={() => onToast('CTA da Prévia clicado!')}>
              Começar
            </button>
          </header>
        );

      case 'liquid-navbar':
        return (
          <header
            className={`navbar-liquid ${isScrolled ? 'is-scrolled' : ''}`}
            style={
              {
                '--nlg-rim': { subtle: '0.40', medium: '0.65', strong: '0.92' }[intensity],
                '--nlg-body': { subtle: '0.08', medium: '0.14', strong: '0.22' }[intensity],
              } as React.CSSProperties
            }
          >
            <a
              href="#sim-topo"
              className="nav-brand"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('#sim-topo');
              }}
            >
              <span className="nav-dot" />
              <span>SuaMarca</span>
            </a>
            <nav className="nav-links hidden sm:flex">
              <a href="#sim-recursos" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-recursos'); }}>Design</a>
              <a href="#sim-projetos" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-projetos'); }}>Sistema</a>
              <a href="#sim-sobre" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-sobre'); }}>Contato</a>
            </nav>
            <button className="nav-cta" type="button" onClick={() => onToast('Explorar clicado!')}>
              Explorar
            </button>
          </header>
        );

      case 'sliding-navbar':
        return (
          <header className="navbar-sliding">
            <a href="#sim-topo" className="nav-brand" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-topo'); }}>
              <span className="nav-dot" />
              <span>Studio</span>
            </a>
            <nav className="sliding-links" ref={slidingRef}>
              <span
                className="nav-slider-pill"
                style={{ transform: `translateX(${pillPos.left}px)`, width: `${pillPos.width}px` }}
              />
              {[
                { label: 'Início', target: '#sim-topo' },
                { label: 'Recursos', target: '#sim-recursos' },
                { label: 'Projetos', target: '#sim-projetos' },
              ].map((nav, idx) => (
                <button
                  key={nav.label}
                  type="button"
                  className={`sliding-link ${slidingIdx === idx ? 'active' : ''}`}
                  onClick={() => {
                    setSlidingIdx(idx);
                    scrollToSection(nav.target);
                  }}
                >
                  {nav.label}
                </button>
              ))}
            </nav>
            <button className="nav-cta" type="button" onClick={() => scrollToSection('#sim-sobre')}>
              Contato
            </button>
          </header>
        );

      case 'editorial-navbar':
        return (
          <header className="navbar-editorial">
            <a href="#sim-topo" className="nav-brand" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-topo'); }}>
              <span>Revista.01</span>
            </a>
            <span className="editorial-meta hidden sm:inline-flex tabular-nums">
              Guia de Arquitetura Minimalista · {scrollProgress}% lido
            </span>
            <button
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              type="button"
              onClick={() => onToast('Assinatura aberta!')}
            >
              Assinar
            </button>
            <div className="nav-progress-track">
              <div className="nav-progress-fill" style={{ width: `${scrollProgress}%` }} />
            </div>
          </header>
        );

      case 'split-navbar':
        return (
          <div className={`navbar-split-wrap ${splitOpen ? 'open' : ''}`}>
            <div className="navbar-split-bar">
              <a href="#sim-topo" className="nav-brand" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-topo'); }}>
                <span className="badge-dot" />
                <span>Estúdio.br</span>
              </a>
              <div className="split-right">
                <button className="nav-cta" type="button" onClick={() => onToast('Agendamento aberto!')}>
                  Agendar
                </button>
                <button
                  className="menu-toggle-btn"
                  type="button"
                  aria-label="Abrir menu"
                  onClick={() => setSplitOpen((v) => !v)}
                >
                  <span />
                  <span />
                </button>
              </div>
            </div>
            <div className="split-drawer">
              <div className="split-drawer-inner">
                <div className="split-drawer-links">
                  <a href="#sim-topo" onClick={(e) => { e.preventDefault(); setSplitOpen(false); scrollToSection('#sim-topo'); }}>01. Início</a>
                  <a href="#sim-recursos" onClick={(e) => { e.preventDefault(); setSplitOpen(false); scrollToSection('#sim-recursos'); }}>02. Recursos</a>
                  <a href="#sim-projetos" onClick={(e) => { e.preventDefault(); setSplitOpen(false); scrollToSection('#sim-projetos'); }}>03. Projetos</a>
                  <a href="#sim-sobre" onClick={(e) => { e.preventDefault(); setSplitOpen(false); scrollToSection('#sim-sobre'); }}>04. Contato</a>
                </div>
              </div>
            </div>
          </div>
        );

      case 'megamenu-navbar':
        return (
          <div className={`navbar-mega-wrap ${megaOpen ? 'open' : ''}`}>
            <header className="navbar-mega">
              <a href="#sim-topo" className="nav-brand" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-topo'); }}>
                <span className="nav-dot" />
                <span>Plataforma</span>
              </a>
              <button type="button" className="mega-trigger" onClick={() => setMegaOpen((v) => !v)}>
                <span>Produtos</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              <button className="nav-cta" type="button" onClick={() => onToast('Entrar')}>
                Entrar
              </button>
            </header>
            <div className="mega-popover">
              <a href="#sim-recursos" className="mega-item" onClick={(e) => { e.preventDefault(); setMegaOpen(false); scrollToSection('#sim-recursos'); }}>
                <strong>Analytics em Tempo Real</strong>
                <span>Métricas e funis sem latência</span>
              </a>
              <a href="#sim-projetos" className="mega-item" onClick={(e) => { e.preventDefault(); setMegaOpen(false); scrollToSection('#sim-projetos'); }}>
                <strong>Fluxos Automatizados</strong>
                <span>Gatilhos e webhooks visuais</span>
              </a>
            </div>
          </div>
        );

      case 'search-navbar':
        return (
          <header className="navbar-search-bar">
            <a href="#sim-topo" className="nav-brand" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-topo'); }}>
              <span className="nav-dot" />
              <span>Docs.ui</span>
            </a>
            <div className="nav-inline-search">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input type="text" placeholder="Pesquisar..." aria-label="Pesquisar" />
            </div>
            <button className="nav-cta" type="button" onClick={() => scrollToSection('#sim-recursos')}>
              Guia
            </button>
          </header>
        );

      case 'nav-hybrid-reflexo-dock':
      case 'nav-hybrid-cta-center-dock':
        return (
          <header
            className={`navbar-reflexo ${isScrolled ? 'is-scrolled' : ''}`}
            style={{ '--nav-peak': peakColor, '--nav-spd': speed } as React.CSSProperties}
          >
            <a href="#sim-topo" className="nav-brand" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-topo'); }}>
              <span className="nav-dot" />
              <span>SuaMarca</span>
            </a>
            <nav className="nav-links hidden sm:flex">
              <a href="#sim-recursos" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-recursos'); }}>Componentes</a>
              <a href="#sim-projetos" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-projetos'); }}>Oferta</a>
              <a href="#sim-sobre" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-sobre'); }}>Provas</a>
            </nav>
            <button className="nav-cta" type="button" onClick={() => onToast('Começar clicado!')}>
              Começar
            </button>
          </header>
        );

      case 'nav-hybrid-liquid-dock':
        return (
          <header
            className={`navbar-liquid ${isScrolled ? 'is-scrolled' : ''}`}
            style={
              {
                '--nlg-rim': { subtle: '0.40', medium: '0.65', strong: '0.92' }[intensity],
                '--nlg-body': { subtle: '0.08', medium: '0.14', strong: '0.22' }[intensity],
              } as React.CSSProperties
            }
          >
            <a href="#sim-topo" className="nav-brand" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-topo'); }}>
              <span className="nav-dot" />
              <span>SuaMarca</span>
            </a>
            <nav className="nav-links hidden sm:flex">
              <a href="#sim-recursos" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-recursos'); }}>Componentes</a>
              <a href="#sim-projetos" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-projetos'); }}>Oferta</a>
              <a href="#sim-sobre" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-sobre'); }}>Provas</a>
            </nav>
            <button className="nav-cta" type="button" onClick={() => onToast('Começar clicado!')}>
              Começar
            </button>
          </header>
        );

      case 'nav-hybrid-editorial-dock':
        return (
          <header className="navbar-editorial">
            <a href="#sim-topo" className="nav-brand" onClick={(e) => { e.preventDefault(); scrollToSection('#sim-topo'); }}>
              <span>SUAMARCA</span>
            </a>
            <span className="editorial-meta hidden sm:inline-flex tabular-nums">
              Navegação Híbrida · {scrollProgress}% lido
            </span>
            <button className="nav-cta" type="button" onClick={() => onToast('Começar clicado!')}>
              Começar
            </button>
            <div className="nav-progress-track">
              <div className="nav-progress-fill" style={{ width: `${scrollProgress}%` }} />
            </div>
          </header>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sim-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[1120px] h-[90vh] bg-[var(--page-bg)] border border-[var(--border-strong)] rounded-[20px] shadow-2xl flex flex-col overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[var(--surface-1)] border-b border-[var(--border-subtle)] shrink-0">
          <div className="flex items-center gap-3">
            <div className="hidden sm:inline-flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)]" />
            </div>
            <div className="hidden md:inline-flex items-center px-3.5 py-1 rounded-full bg-[var(--page-bg)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
              https://seu-site.com.br
            </div>
            <span id="sim-modal-title" className="text-xs font-medium text-[var(--text-primary)]">
              {item.title}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {isHybridNav && (
              <div className="inline-flex bg-[var(--surface-2)] border border-[var(--border-subtle)] p-0.5 rounded-full">
                <button
                  type="button"
                  onClick={() => setHybridView('desktop')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-full cursor-pointer transition-colors ${
                    hybridView === 'desktop'
                      ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Computador
                </button>
                <button
                  type="button"
                  onClick={() => setHybridView('mobile')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-full cursor-pointer transition-colors ${
                    hybridView === 'mobile'
                      ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Celular Dock
                </button>
              </div>
            )}

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] tabular-nums">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: isScrolled ? '#f59e0b' : '#22c55e' }}
              />
              <span>{isScrolled ? 'Compacta' : 'Expandida'}</span>
            </div>

            <div className="inline-flex bg-[var(--surface-2)] border border-[var(--border-subtle)] p-0.5 rounded-full">
              {(['dark', 'light'] as ThemeMode[]).map((tMode) => (
                <button
                  key={tMode}
                  type="button"
                  onClick={() => onSetTheme(tMode)}
                  className={`px-3 py-1 text-xs font-medium rounded-full cursor-pointer transition-colors ${
                    theme === tMode
                      ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tMode === 'dark' ? 'Escuro' : 'Claro'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onCopy}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] cursor-pointer"
            >
              Copiar código
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>

        <div
          ref={viewportRef}
          onScroll={handleViewportScroll}
          className={`relative flex-1 overflow-y-auto scroll-smooth bg-[var(--page-bg)] flex flex-col ${
            isHybridNav && hybridView === 'mobile' ? 'max-w-[390px] w-full mx-auto border-x border-[var(--border-subtle)]' : ''
          }`}
        >
          {!isDock && (!isHybridNav || hybridView === 'desktop') && (
            <div
              className={`sticky z-30 w-full ${
                isFlushTop ? 'top-0 p-0' : 'top-4 px-4 sm:px-5'
              }`}
            >
              {renderSimulatedNavbar()}
            </div>
          )}

          <div className="w-full max-w-[960px] mx-auto px-5 py-12 sm:py-14 flex flex-col gap-16">
            <section id="sim-topo" className="text-center flex flex-col items-center gap-4 pt-6">
              <span className="text-xs font-medium text-[var(--text-muted)]">
                Simulação Interativa · Role a página para testar
              </span>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight max-w-2xl text-balance">
                Construa interfaces modernas com precisão silenciosa.
              </h1>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-xl leading-relaxed">
                Esta página demonstra o comportamento real da barra de navegação durante a rolagem, alternância de tema e cliques nas âncoras.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => scrollToSection('#sim-recursos')}
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] cursor-pointer"
                >
                  Explorar recursos ↓
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('#sim-sobre')}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Ir para o final
                </button>
              </div>
            </section>

            <section id="sim-recursos" className="flex flex-col gap-5 scroll-mt-24">
              <div>
                <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                  01 · Arquitetura
                </span>
                <h2 className="text-xl font-semibold mt-1">Componentes pensados para clareza visual</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    icon: '✦',
                    title: 'Reflexo Especular',
                    desc: 'Iluminação sutil que percorre apenas a borda sem poluir a leitura do conteúdo principal da página.',
                  },
                  {
                    icon: '◈',
                    title: 'Contração Fluida',
                    desc: 'Ao rolar além do topo, a barra libera espaço vertical assumindo um formato compacto em pílula.',
                  },
                  {
                    icon: '❖',
                    title: 'Zero Dependências',
                    desc: 'HTML, CSS e JavaScript puro prontos para colar em qualquer landing page, SaaS ou portfólio.',
                  },
                ].map((c) => (
                  <div
                    key={c.title}
                    className="p-5 rounded-[18px] bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col gap-2.5"
                  >
                    <div className="bento-icon">{c.icon}</div>
                    <h3 className="text-sm font-semibold">{c.title}</h3>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{c.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="sim-projetos" className="flex flex-col gap-5 scroll-mt-24">
              <div>
                <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                  02 · Projetos & Métricas
                </span>
                <h2 className="text-xl font-semibold mt-1">Performance e consistência visual</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-[18px] bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col gap-2">
                  <span className="text-xs text-[var(--text-muted)]">Tempo de resposta</span>
                  <strong className="text-2xl tracking-tight tabular-nums">60 FPS</strong>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Animações aceleradas por GPU com propriedades customizadas e transições suaves.
                  </p>
                </div>
                <div className="p-5 rounded-[18px] bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col gap-2">
                  <span className="text-xs text-[var(--text-muted)]">Compatibilidade</span>
                  <strong className="text-2xl tracking-tight">Escuro & Claro</strong>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Tokens calibrados para manter contraste perfeito tanto em interfaces escuras quanto claras.
                  </p>
                </div>
              </div>
            </section>

            <section id="sim-sobre" className="scroll-mt-24 pb-10">
              <div className="p-7 rounded-[22px] bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold mb-1">
                    Gostou do comportamento desta navbar?
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Copie o código completo ou volte ao topo para testar novamente.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollToSection('#sim-topo')}
                    className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Voltar ao topo ↑
                  </button>
                  <button
                    type="button"
                    onClick={onCopy}
                    className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] cursor-pointer"
                  >
                    Copiar este componente
                  </button>
                </div>
              </div>
            </section>
          </div>

          {(isDock || (isHybridNav && hybridView === 'mobile')) && (
            <div className="sticky bottom-5 z-30 flex justify-center px-4 pointer-events-none nav-hybrid-preview">
              <div className="pointer-events-auto">
                {isHybridNav ? (
                  <div className="mobile-dock-wrapper">
                    <nav
                      className={`dock-navbar ${
                        item.templateKey === 'nav-hybrid-liquid-dock' ? 'is-liquid' : ''
                      } ${
                        item.templateKey === 'nav-hybrid-editorial-dock' ? 'is-editorial' : ''
                      } ${
                        item.templateKey === 'nav-hybrid-cta-center-dock' ? 'has-center-cta' : ''
                      }`}
                      aria-label="Dock Mobile Simulado"
                    >
                      {[
                        { label: 'Início', target: '#sim-topo' },
                        { label: 'Bento', target: '#sim-recursos' },
                        { label: 'Oferta', target: '#sim-projetos' },
                        { label: 'Provas', target: '#sim-sobre' },
                      ].map((d, idx) => (
                        <React.Fragment key={d.label}>
                          {idx === 2 && item.templateKey === 'nav-hybrid-cta-center-dock' && (
                            <button
                              type="button"
                              className="dock-center-cta"
                              onClick={() => onToast('CTA central clicado!')}
                            >
                              Começar
                            </button>
                          )}
                          <a
                            href={d.target}
                            className={`dock-item ${dockIdx === idx ? 'active' : ''}`}
                            onClick={(e) => {
                              e.preventDefault();
                              setDockIdx(idx);
                              scrollToSection(d.target);
                            }}
                          >
                            {d.label}
                          </a>
                        </React.Fragment>
                      ))}
                      {item.templateKey !== 'nav-hybrid-cta-center-dock' && (
                        <>
                          <span className="dock-divider" aria-hidden="true" />
                          <a
                            href="#sim-sobre"
                            className="dock-item"
                            onClick={(e) => {
                              e.preventDefault();
                              onCopy();
                            }}
                          >
                            Código
                          </a>
                        </>
                      )}
                    </nav>
                  </div>
                ) : (
                  <nav
                    className="navbar-dock is-specular"
                    aria-label="Dock Mobile Simulado"
                    style={
                      {
                        '--nav-peak': peakColor,
                        '--nav-spd': config.speed ?? '3.6s',
                      } as React.CSSProperties
                    }
                  >
                    {[
                      {
                        label: 'Início',
                        target: '#sim-topo',
                        icon: (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V9.5Z" />
                          </svg>
                        ),
                      },
                      {
                        label: 'Recursos',
                        target: '#sim-recursos',
                        icon: (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="12 2 2 7 12 12 22 7 12 2" />
                            <polyline points="2 17 12 22 22 17" />
                            <polyline points="2 12 12 17 22 12" />
                          </svg>
                        ),
                      },
                      {
                        label: 'Oferta',
                        target: '#sim-projetos',
                        icon: (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="3" width="7" height="7" rx="1.5" />
                            <rect x="14" y="3" width="7" height="7" rx="1.5" />
                            <rect x="14" y="14" width="7" height="7" rx="1.5" />
                            <rect x="3" y="14" width="7" height="7" rx="1.5" />
                          </svg>
                        ),
                      },
                      {
                        label: 'Sobre',
                        target: '#sim-sobre',
                        icon: (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 16v-4" />
                            <path d="M12 8h.01" />
                          </svg>
                        ),
                      },
                    ].map((d, idx) => (
                      <button
                        key={d.label}
                        type="button"
                        aria-label={d.label}
                        className={`dock-item ${dockIdx === idx ? 'active' : ''}`}
                        onClick={() => {
                          setDockIdx(idx);
                          scrollToSection(d.target);
                        }}
                      >
                        <span className="dock-tooltip">{d.label}</span>
                        {d.icon}
                      </button>
                    ))}
                    <span className="dock-divider" aria-hidden="true" />
                    <button
                      type="button"
                      aria-label="Código"
                      className={`dock-item ${dockIdx === 4 ? 'active' : ''}`}
                      onClick={() => {
                        setDockIdx(4);
                        onCopy();
                      }}
                    >
                      <span className="dock-tooltip">Código</span>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="16 18 22 12 16 6" />
                        <polyline points="8 6 2 12 8 18" />
                      </svg>
                    </button>
                  </nav>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
