import React, { useEffect, useRef, useState } from 'react';
import { ComponentConfig, ThemeMode } from '../../types/catalog';

interface NavigationPreviewProps {
  templateKey: string;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
}

const SLIDING_ITEMS = ['Início', 'Trabalho', 'Arquivo'];

export const NavigationPreview: React.FC<NavigationPreviewProps> = ({
  templateKey,
  config,
  theme,
  onToast,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [segTab, setSegTab] = useState(0);
  const [slidingIdx, setSlidingIdx] = useState(0);
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number }>({ left: 2, width: 62 });
  const slidingNavRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(38);
  const [dockIdx, setDockIdx] = useState(2);
  const [splitOpen, setSplitOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [hybridMode, setHybridMode] = useState<'desktop' | 'mobile'>('desktop');
  const [hybridActive, setHybridActive] = useState<string>('topo');

  const intensity = config.intensity ?? 'medium';
  const speed = config.speed ?? '4.8s';
  const isLight = theme === 'light';
  const peakColor = isLight
    ? { subtle: 'rgba(0, 0, 0, 0.30)', medium: 'rgba(0, 0, 0, 0.55)', strong: 'rgba(0, 0, 0, 0.88)' }[intensity]
    : { subtle: 'rgba(255, 255, 255, 0.45)', medium: 'rgba(255, 255, 255, 0.85)', strong: 'rgba(255, 255, 255, 1)' }[intensity];

  useEffect(() => {
    if (templateKey !== 'sliding-navbar' || !slidingNavRef.current) return;
    const buttons = slidingNavRef.current.querySelectorAll<HTMLButtonElement>('.sliding-link');
    const activeBtn = buttons[slidingIdx];
    if (activeBtn) {
      setPillStyle({ left: activeBtn.offsetLeft, width: activeBtn.offsetWidth });
    }
  }, [slidingIdx, templateKey]);

  switch (templateKey) {
    case 'reflexo-navbar':
      return (
        <div className="w-full flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
              <span
                className="w-2 h-2 rounded-full transition-colors"
                style={{ backgroundColor: isScrolled ? 'var(--custom-glint-hex, #f59e0b)' : 'var(--custom-glint-hex, #22c55e)' }}
              />
              <span>Estado: {isScrolled ? 'Compacta (Pílula)' : 'Expandida'}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsScrolled((s) => !s)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              Simular Scroll
            </button>
          </div>
          <div className="comp-stage" style={{ minHeight: 108 }}>
            <header
              className={`navbar-reflexo ${isScrolled ? 'is-scrolled' : ''}`}
              style={
                {
                  '--nav-peak': peakColor,
                  '--nav-spd': speed,
                } as React.CSSProperties
              }
            >
              <a href="#nav1" onClick={(e) => e.preventDefault()} className="nav-brand">
                <span className="nav-dot" />
                <span>SuaMarca</span>
              </a>
              <nav className="nav-links hidden sm:flex">
                <a href="#recursos" onClick={(e) => e.preventDefault()}>Recursos</a>
                <a href="#projetos" onClick={(e) => e.preventDefault()}>Projetos</a>
                <a href="#sobre" onClick={(e) => e.preventDefault()}>Sobre</a>
              </nav>
              <button className="nav-cta" type="button" onClick={() => onToast('Começar clicado!')}>
                Começar
              </button>
            </header>
          </div>
        </div>
      );

    case 'liquid-navbar':
      return (
        <div className="w-full flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
              <span
                className="w-2 h-2 rounded-full transition-colors"
                style={{ backgroundColor: isScrolled ? 'var(--custom-glint-hex, #f59e0b)' : 'var(--custom-glint-hex, #22c55e)' }}
              />
              <span>Estado: {isScrolled ? 'Compacta (Pílula)' : 'Expandida'}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsScrolled((s) => !s)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              Simular Scroll
            </button>
          </div>
          <div className="comp-stage glass-pattern" style={{ minHeight: 108 }}>
            <header
              className={`navbar-liquid ${isScrolled ? 'is-scrolled' : ''}`}
              style={
                {
                  '--nlg-rim': { subtle: '0.40', medium: '0.65', strong: '0.92' }[intensity],
                  '--nlg-body': { subtle: '0.08', medium: '0.14', strong: '0.22' }[intensity],
                } as React.CSSProperties
              }
            >
              <a href="#nav2" onClick={(e) => e.preventDefault()} className="nav-brand">
                <span className="nav-dot" />
                <span>SuaMarca</span>
              </a>
              <nav className="nav-links hidden sm:flex">
                <a href="#design" onClick={(e) => e.preventDefault()}>Design</a>
                <a href="#sistema" onClick={(e) => e.preventDefault()}>Sistema</a>
                <a href="#contato" onClick={(e) => e.preventDefault()}>Contato</a>
              </nav>
              <button className="nav-cta" type="button" onClick={() => onToast('Explorar clicado!')}>
                Explorar
              </button>
            </header>
          </div>
        </div>
      );

    case 'segmented-tabs':
      return (
        <div className="segmented-demo" role="tablist">
          {['Visão Geral', 'Integrações', 'Configurações'].map((label, idx) => (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={segTab === idx}
              className={`seg-tab ${segTab === idx ? 'active' : ''}`}
              onClick={() => setSegTab(idx)}
            >
              {label}
            </button>
          ))}
        </div>
      );

    case 'sliding-navbar':
      return (
        <header className="navbar-sliding">
          <a href="#sliding" onClick={(e) => e.preventDefault()} className="nav-brand">
            <span className="nav-dot" />
            <span>Studio</span>
          </a>
          <nav className="sliding-links" ref={slidingNavRef}>
            <span
              className="nav-slider-pill"
              style={{
                transform: `translateX(${pillStyle.left}px)`,
                width: `${pillStyle.width}px`,
              }}
            />
            {SLIDING_ITEMS.map((label, idx) => (
              <button
                key={label}
                type="button"
                className={`sliding-link ${slidingIdx === idx ? 'active' : ''}`}
                onClick={() => setSlidingIdx(idx)}
                onMouseEnter={() => setSlidingIdx(idx)}
              >
                {label}
              </button>
            ))}
          </nav>
          <button className="nav-cta hidden sm:inline-flex" type="button" onClick={() => onToast('Contato aberto!')}>
            Contato
          </button>
        </header>
      );

    case 'editorial-navbar':
      return (
        <div className="w-full flex flex-col items-center gap-3.5">
          <header className="navbar-editorial">
            <a href="#editorial" onClick={(e) => e.preventDefault()} className="nav-brand">
              <span>Revista.01</span>
            </a>
            <span className="editorial-meta hidden sm:inline-flex">
              Guia de Arquitetura Minimalista • 4 min
            </span>
            <button
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              type="button"
              onClick={() => onToast('Assinatura editorial selecionada!')}
            >
              Assinar
            </button>
            <div className="nav-progress-track">
              <div className="nav-progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </header>
          <div className="w-full max-w-[280px] flex items-center gap-3">
            <span className="text-[11px] font-medium text-[var(--text-muted)] whitespace-nowrap tabular-nums">
              Progresso ({progress}%)
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="specular-range"
              style={{
                background: `linear-gradient(90deg, var(--text-primary) ${progress}%, var(--surface-2) ${progress}%)`,
              }}
              aria-label="Simular progresso de leitura"
            />
          </div>
        </div>
      );

    case 'dock-navbar':
      return (
        <nav
          className="navbar-dock is-specular"
          aria-label="Navegação principal mobile"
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
              icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V9.5Z" />
                </svg>
              ),
            },
            {
              label: 'Recursos',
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
              icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4" />
                  <path d="M12 8h.01" />
                </svg>
              ),
            },
          ].map((item, idx) => (
            <button
              key={item.label}
              type="button"
              aria-label={item.label}
              className={`dock-item ${dockIdx === idx ? 'active' : ''}`}
              onClick={() => {
                setDockIdx(idx);
                onToast(`Seção ${item.label} selecionada`);
              }}
            >
              <span className="dock-tooltip">{item.label}</span>
              {item.icon}
            </button>
          ))}
          <span className="dock-divider" aria-hidden="true" />
          <button
            type="button"
            aria-label="Código"
            className={`dock-item ${dockIdx === 4 ? 'active' : ''}`}
            onClick={() => {
              setDockIdx(4);
              onToast('Atalho Código do Dock acionado');
            }}
          >
            <span className="dock-tooltip">Código</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
          </button>
        </nav>
      );

    case 'split-navbar':
      return (
        <div className={`navbar-split-wrap ${splitOpen ? 'open' : ''}`}>
          <div className="navbar-split-bar">
            <a href="#split" onClick={(e) => e.preventDefault()} className="nav-brand">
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
                aria-expanded={splitOpen}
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
                {['01. Serviços', '02. Estudos de Caso', '03. Sobre', '04. Contato'].map((item) => (
                  <a
                    key={item}
                    href="#item"
                    onClick={(e) => {
                      e.preventDefault();
                      onToast(`Seção ${item}`);
                    }}
                  >
                    {item}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      );

    case 'megamenu-navbar':
      return (
        <div className={`navbar-mega-wrap ${megaOpen ? 'open' : ''}`}>
          <header className="navbar-mega">
            <a href="#mega" onClick={(e) => e.preventDefault()} className="nav-brand">
              <span className="nav-dot" />
              <span>Plataforma</span>
            </a>
            <button
              type="button"
              className="mega-trigger"
              aria-expanded={megaOpen}
              onClick={() => setMegaOpen((v) => !v)}
            >
              <span>Produtos</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            <button className="nav-cta" type="button" onClick={() => onToast('Login aberto')}>
              Entrar
            </button>
          </header>
          <div className="mega-popover">
            <a
              href="#analytics"
              className="mega-item"
              onClick={(e) => {
                e.preventDefault();
                setMegaOpen(false);
                onToast('Abrindo Analytics em Tempo Real');
              }}
            >
              <strong>Analytics em Tempo Real</strong>
              <span>Métricas e funis sem latência</span>
            </a>
            <a
              href="#automacao"
              className="mega-item"
              onClick={(e) => {
                e.preventDefault();
                setMegaOpen(false);
                onToast('Abrindo Fluxos Automatizados');
              }}
            >
              <strong>Fluxos Automatizados</strong>
              <span>Gatilhos e webhooks visuais</span>
            </a>
          </div>
        </div>
      );

    case 'search-navbar':
      return (
        <header className="navbar-search-bar">
          <a href="#busca-nav" onClick={(e) => e.preventDefault()} className="nav-brand">
            <span className="nav-dot" />
            <span>Docs.ui</span>
          </a>
          <div className="nav-inline-search">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input type="text" placeholder="Pesquisar..." aria-label="Pesquisar na barra" />
          </div>
          <button className="nav-cta hidden sm:inline-flex" type="button" onClick={() => onToast('Abrindo Guia')}>
            Guia
          </button>
        </header>
      );

    case 'nav-hybrid-reflexo-dock':
    case 'nav-hybrid-liquid-dock':
    case 'nav-hybrid-editorial-dock':
    case 'nav-hybrid-cta-center-dock': {
      const isLiquidH = templateKey === 'nav-hybrid-liquid-dock';
      const isEditorialH = templateKey === 'nav-hybrid-editorial-dock';
      const isCenterCtaH = templateKey === 'nav-hybrid-cta-center-dock';
      const dockSections = [
        { id: 'topo', label: 'Início' },
        { id: 'bento', label: 'Bento' },
        { id: 'oferta', label: 'Oferta' },
        { id: 'depoimentos', label: 'Provas' },
      ];

      return (
        <div className="w-full flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex bg-[var(--surface-2)] border border-[var(--border-subtle)] p-0.5 rounded-lg">
              <button
                type="button"
                onClick={() => setHybridMode('desktop')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                  hybridMode === 'desktop'
                    ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Computador (Sticky)
              </button>
              <button
                type="button"
                onClick={() => setHybridMode('mobile')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                  hybridMode === 'mobile'
                    ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Celular (Dock Inferior)
              </button>
            </div>

            {hybridMode === 'desktop' && (
              <button
                type="button"
                onClick={() => setIsScrolled((s) => !s)}
                className="px-3 py-1 text-[11px] font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
              >
                {isScrolled ? 'Expandir barra' : 'Simular Scroll'}
              </button>
            )}
          </div>

          <div
            className={`comp-stage nav-hybrid-preview ${isLiquidH ? 'glass-pattern' : ''}`}
            style={{ minHeight: hybridMode === 'mobile' ? 140 : 110 }}
          >
            {hybridMode === 'desktop' ? (
              isLiquidH ? (
                <header
                  className={`navbar-liquid ${isScrolled ? 'is-scrolled' : ''}`}
                  style={
                    {
                      '--nlg-rim': { subtle: '0.40', medium: '0.65', strong: '0.92' }[intensity],
                      '--nlg-body': { subtle: '0.08', medium: '0.14', strong: '0.22' }[intensity],
                    } as React.CSSProperties
                  }
                >
                  <a href="#topo" onClick={(e) => e.preventDefault()} className="nav-brand">
                    <span className="nav-dot" />
                    <span>SuaMarca</span>
                  </a>
                  <nav className="nav-links hidden sm:flex">
                    <a href="#bento" onClick={(e) => e.preventDefault()}>Componentes</a>
                    <a href="#oferta" onClick={(e) => e.preventDefault()}>Oferta</a>
                    <a href="#depoimentos" onClick={(e) => e.preventDefault()}>Provas</a>
                  </nav>
                  <button className="nav-cta" type="button" onClick={() => onToast('Começar clicado!')}>
                    Começar
                  </button>
                </header>
              ) : isEditorialH ? (
                <header className="navbar-editorial w-full max-w-[660px]">
                  <div className="editorial-inner">
                    <a href="#topo" onClick={(e) => e.preventDefault()} className="nav-brand">
                      <span>SUAMARCA</span>
                    </a>
                    <nav className="editorial-links hidden sm:flex">
                      {['Componentes', 'Oferta', 'Provas'].map((lbl) => (
                        <a key={lbl} href={`#${lbl.toLowerCase()}`} onClick={(e) => e.preventDefault()}>
                          {lbl}
                        </a>
                      ))}
                    </nav>
                    <button className="nav-cta" type="button" onClick={() => onToast('Acesso aberto!')}>
                      Começar
                    </button>
                  </div>
                  <div className="nav-progress-track">
                    <div className="nav-progress-fill" style={{ width: isScrolled ? '72%' : '18%' }} />
                  </div>
                </header>
              ) : (
                <header
                  className={`navbar-reflexo ${isScrolled ? 'is-scrolled' : ''}`}
                  style={{ '--nav-peak': peakColor, '--nav-spd': speed } as React.CSSProperties}
                >
                  <a href="#topo" onClick={(e) => e.preventDefault()} className="nav-brand">
                    <span className="nav-dot" />
                    <span>SuaMarca</span>
                  </a>
                  <nav className="nav-links hidden sm:flex">
                    <a href="#bento" onClick={(e) => e.preventDefault()}>Componentes</a>
                    <a href="#oferta" onClick={(e) => e.preventDefault()}>Oferta</a>
                    <a href="#depoimentos" onClick={(e) => e.preventDefault()}>Provas</a>
                  </nav>
                  <button className="nav-cta" type="button" onClick={() => onToast('Começar clicado!')}>
                    Começar
                  </button>
                </header>
              )
            ) : (
              <div className="nh-mobile-frame">
                <span className="nh-mobile-hint">
                  Scrollspy ativo · Seção: <strong>#{hybridActive}</strong>
                </span>
                <div className="mobile-dock-wrapper">
                  <nav
                    className={`dock-navbar ${isLiquidH ? 'is-liquid' : ''} ${
                      isEditorialH ? 'is-editorial' : ''
                    } ${isCenterCtaH ? 'has-center-cta' : ''}`}
                    aria-label="Dock Mobile"
                  >
                    {dockSections.slice(0, 2).map((sec) => (
                      <a
                        key={sec.id}
                        href={`#${sec.id}`}
                        className={`dock-item ${hybridActive === sec.id ? 'active' : ''}`}
                        onClick={(e) => {
                          e.preventDefault();
                          setHybridActive(sec.id);
                          onToast(`Dock navegou para #${sec.id}`);
                        }}
                      >
                        {sec.label}
                      </a>
                    ))}

                    {isCenterCtaH && (
                      <button
                        type="button"
                        className="dock-center-cta"
                        onClick={() => onToast('CTA central do Dock acionado!')}
                      >
                        Começar
                      </button>
                    )}

                    {dockSections.slice(2).map((sec) => (
                      <a
                        key={sec.id}
                        href={`#${sec.id}`}
                        className={`dock-item ${hybridActive === sec.id ? 'active' : ''}`}
                        onClick={(e) => {
                          e.preventDefault();
                          setHybridActive(sec.id);
                          onToast(`Dock navegou para #${sec.id}`);
                        }}
                      >
                        {sec.label}
                      </a>
                    ))}

                    {!isCenterCtaH && (
                      <>
                        <span className="dock-divider" aria-hidden="true" />
                        <a
                          href="#codigo"
                          className={`dock-item ${hybridActive === 'codigo' ? 'active' : ''}`}
                          onClick={(e) => {
                            e.preventDefault();
                            setHybridActive('codigo');
                            onToast('Dock navegou para #codigo');
                          }}
                        >
                          Código
                        </a>
                      </>
                    )}
                  </nav>
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    default:
      return null;
  }
};
