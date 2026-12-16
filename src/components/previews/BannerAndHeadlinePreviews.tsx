import React, { useCallback, useEffect, useRef, useState } from 'react';

interface BannerHeadlineProps {
  templateKey: string;
  onToast: (msg: string) => void;
}

export const BannerAndHeadlinePreview: React.FC<BannerHeadlineProps> = ({ templateKey, onToast }) => {
  const [faixaVisible, setFaixaVisible] = useState(true);
  const [cookieVisible, setCookieVisible] = useState(true);
  const [replayKey, setReplayKey] = useState(0);
  const spotRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const [heroMag, setHeroMag] = useState({ x: 0, y: 0 });

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleHeadlineSpot = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = spotRef.current;
    if (!el) return;
    const cx = e.clientX;
    const cy = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--hx', `${cx - r.left}px`);
      el.style.setProperty('--hy', `${cy - r.top}px`);
    });
  }, []);

  const handleHeroMagMove = useCallback((e: React.PointerEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHeroMag({
      x: Number(((e.clientX - rect.left - rect.width / 2) * 0.25).toFixed(2)),
      y: Number(((e.clientY - rect.top - rect.height / 2) * 0.25).toFixed(2)),
    });
  }, []);

  switch (templateKey) {
    // ========================================================================
    // BANNERS (9)
    // ========================================================================
    case 'banner-announcement-reflexo':
      return faixaVisible ? (
        <div className="faixa-reflexo">
          <div className="faixa-left">
            <span className="faixa-tag">Novidade</span>
            <span>Versão 2.4 disponível com 186 componentes prontos.</span>
          </div>
          <div className="faixa-right">
            <a
              href="#novidades"
              className="faixa-link"
              onClick={(e) => {
                e.preventDefault();
                onToast('Abrindo notas da versão 2.4...');
              }}
            >
              Ver novidades →
            </a>
            <button
              type="button"
              className="faixa-close"
              title="Fechar faixa"
              aria-label="Fechar faixa"
              onClick={() => setFaixaVisible(false)}
            >
              ×
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          onClick={() => setFaixaVisible(true)}
        >
          Reexibir faixa de anúncio
        </button>
      );

    case 'banner-liquid-glass':
      return (
        <div className="faixa-liquid">
          <div className="faixa-left">
            <span className="badge-dot" />
            <span>
              Assine o plano anual hoje e ganhe <strong>2 meses grátis</strong>.
            </span>
          </div>
          <div className="faixa-right">
            <button
              type="button"
              className="px-3 py-1 text-xs font-medium rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] cursor-pointer"
              onClick={() => onToast('Benefício anual ativado!')}
            >
              Resgatar
            </button>
          </div>
        </div>
      );

    case 'banner-marquee':
      return (
        <div className="faixa-marquee">
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <div key={dup} className="marquee-group" aria-hidden={dup === 1}>
                <span className="marquee-item">
                  <strong>Zero dependências</strong>
                </span>
                <span className="marquee-sep">✦</span>
                <span className="marquee-item">Acabamento fosco & especular</span>
                <span className="marquee-sep">✦</span>
                <span className="marquee-item">
                  <strong>Escuro & Claro</strong> nativos
                </span>
                <span className="marquee-sep">✦</span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'banner-floating-notice':
      return cookieVisible ? (
        <div className="faixa-flutuante">
          <p className="text-[12.5px] text-[var(--text-secondary)] m-0">
            Usamos cookies essenciais para melhorar sua experiência de navegação.
          </p>
          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              onClick={() => {
                setCookieVisible(false);
                onToast('Cookies opcionais recusados');
              }}
            >
              Recusar
            </button>
            <button
              type="button"
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] cursor-pointer"
              onClick={() => {
                setCookieVisible(false);
                onToast('Cookies aceitos');
              }}
            >
              Aceitar
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          onClick={() => setCookieVisible(true)}
        >
          Reexibir aviso de cookies
        </button>
      );

    case 'banner-crisscross-opposed':
      return (
        <div className="crisscross-stage">
          <div className="crisscross-tape tape-back">
            <div className="tape-track move-left">
              {[0, 1].map((dup) => (
                <div key={dup} className="tape-group" aria-hidden={dup === 1}>
                  {[0, 1].map((rep) => (
                    <React.Fragment key={rep}>
                      <span>
                        BLACK FRIDAY <span className="tape-accent">SALE</span>
                      </span>
                      <span className="tape-dot">✦</span>
                      <span>
                        ATÉ <span className="tape-accent">50% OFF</span>
                      </span>
                      <span className="tape-dot">✦</span>
                    </React.Fragment>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="crisscross-tape tape-front">
            <div className="tape-track move-right">
              {[0, 1].map((dup) => (
                <div key={dup} className="tape-group" aria-hidden={dup === 1}>
                  {[0, 1].map((rep) => (
                    <React.Fragment key={rep}>
                      <span>
                        BLACK FRIDAY <span className="tape-accent">SALE</span>
                      </span>
                      <span className="tape-dot">✦</span>
                      <span>OFERTA POR TEMPO LIMITADO</span>
                      <span className="tape-dot">✦</span>
                    </React.Fragment>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case 'banner-crisscross-glass':
      return (
        <div className="crisscross-stage">
          <div className="crisscross-tape tape-back">
            <div className="tape-track move-left">
              {[0, 1].map((dup) => (
                <div key={dup} className="tape-group" aria-hidden={dup === 1}>
                  {[0, 1].map((rep) => (
                    <React.Fragment key={rep}>
                      <span>
                        ACESSO ANTECIPADO <span className="tape-accent">VIP</span>
                      </span>
                      <span className="tape-dot">✦</span>
                      <span>
                        BLACK FRIDAY <span className="tape-accent">SALE</span>
                      </span>
                      <span className="tape-dot">✦</span>
                    </React.Fragment>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="crisscross-tape tape-glass-front">
            <div className="tape-track move-right">
              {[0, 1].map((dup) => (
                <div key={dup} className="tape-group" aria-hidden={dup === 1}>
                  {[0, 1].map((rep) => (
                    <React.Fragment key={rep}>
                      <span>
                        BLACK FRIDAY <span className="tape-accent">SALE</span>
                      </span>
                      <span className="tape-dot">✦</span>
                      <span>
                        CUPOM <span className="tape-accent">PRO40</span>
                      </span>
                      <span className="tape-dot">✦</span>
                    </React.Fragment>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case 'banner-corner-ribbon':
      return (
        <div className="ribbon-demo-box">
          <span className="corner-ribbon">Destaque</span>
          <h4 className="text-sm font-semibold mb-1">Plano Studio</h4>
          <p className="text-xs text-[var(--text-secondary)]">
            Fita diagonal ancorada a 45° no canto superior sem sobrepor o conteúdo.
          </p>
        </div>
      );

    case 'banner-divider':
      return (
        <div className="faixa-divisor">
          <span className="divisor-pill">Recursos Principais</span>
        </div>
      );

    case 'banner-social-proof':
      return (
        <div className="social-proof-banner">
          <div className="avatar-stack" aria-hidden="true">
            <span>AL</span>
            <span>MR</span>
            <span>JC</span>
            <span>+</span>
          </div>
          <span>
            ★★★★★ <strong>4.9/5</strong> por +1.420 times em produção
          </span>
        </div>
      );

    // ========================================================================
    // HEADLINES (5)
    // ========================================================================
    case 'hl-masked-reveal':
      return (
        <>
          <button
            type="button"
            className="hl-replay-btn"
            title="Repetir animação"
            onClick={() => setReplayKey((k) => k + 1)}
          >
            ↻ Repetir
          </button>
          <h3 key={replayKey} className="hl-masked is-animating">
            <span className="hl-mask-row">
              <span>Design silencioso.</span>
            </span>
            <span className="hl-mask-row">
              <span>Impacto imediato.</span>
            </span>
          </h3>
        </>
      );

    case 'hl-specular-sweep':
      return <h3 className="hl-specular">Precisão em cada pixel.</h3>;

    case 'hl-editorial-underline':
      return (
        <h3 className="hl-editorial">
          Construído para <span className="hl-editorial-mark">clareza</span>
          <span className="hl-editorial-sup">01</span>
        </h3>
      );

    case 'hl-glass-pill':
      return (
        <h3 className="hl-glass-inline">
          Interfaces com <span className="hl-glass-chip">Liquid Glass</span> nativo.
        </h3>
      );

    case 'hl-cursor-spotlight':
      return (
        <div
          className="w-full h-full flex items-center justify-center"
          onPointerMove={handleHeadlineSpot}
        >
          <div className="hl-spotlight-wrap" ref={spotRef}>
            <span className="hl-spotlight-base">Passe a luz sobre o título.</span>
            <span className="hl-spotlight-lit" aria-hidden="true">
              Passe a luz sobre o título.
            </span>
          </div>
        </div>
      );

    case 'hl-hero-gradient-reflexo':
      return (
        <section className="hero-headline">
          <h1 className="hero-title">Interfaces escuras com reflexo de precisão</h1>
          <p className="headline-subtitle">
            Interfaces escuras com acabamento fosco granulado e bordas especulares.
          </p>
          <a
            href="#comecar"
            className="btn-reflexo"
            onClick={(e) => {
              e.preventDefault();
              onToast('CTA Hero Reflexo acionado!');
            }}
          >
            <span>Explorar plataforma</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </a>
        </section>
      );

    case 'hl-hero-badge-magnetic':
      return (
        <section className="hero-headline is-compact">
          <span className="hero-status-pill">
            <span className="hero-status-dot" aria-hidden="true" />
            <span>Nova geração v3.0 · 60fps GPU</span>
          </span>
          <h1 className="hero-title is-two-tone">
            Design silencioso <span>que multiplica conversões.</span>
          </h1>
          <p className="headline-subtitle">
            Componentes prontos com contraste cirúrgico, resposta imediata no toque e código limpo.
          </p>
          <a
            href="#comecar"
            className="btn-magnetic hero-mag-cta"
            onPointerMove={handleHeroMagMove}
            onPointerLeave={() => setHeroMag({ x: 0, y: 0 })}
            onClick={(e) => {
              e.preventDefault();
              onToast('CTA Magnético do Hero acionado!');
            }}
            style={{
              transform: `translate3d(${heroMag.x}px, ${heroMag.y}px, 0)`,
            }}
          >
            <span
              style={{
                transform: `translate3d(${heroMag.x * 0.4}px, ${heroMag.y * 0.4}px, 0)`,
              }}
            >
              Começar gratuitamente →
            </span>
          </a>
          <span className="hero-micro-note">Sem cartão de crédito · Implantação em 2 minutos</span>
        </section>
      );

    case 'hl-hero-liquid-dual-cta':
      return (
        <section className="hero-headline is-compact">
          <h1 className="hero-title is-liquid-line">
            Arquitetura visual em <span className="hl-glass-chip">Liquid Glass</span> nativo.
          </h1>
          <p className="headline-subtitle">
            Camadas ópticas translúcidas com reflexo de borda 1.5px adaptadas aos modos Escuro e Claro.
          </p>
          <div className="hero-cta-row">
            <a
              href="#explorar"
              className="btn-apple-liquid"
              onClick={(e) => {
                e.preventDefault();
                onToast('CTA Principal Liquid Glass acionado!');
              }}
            >
              <span>Ver biblioteca</span>
            </a>
            <a
              href="#demo"
              className="btn-sheen"
              onClick={(e) => {
                e.preventDefault();
                onToast('Ação secundária Demo aberta!');
              }}
            >
              <span>Assistir prévia</span>
            </a>
          </div>
        </section>
      );

    case 'hl-hero-spotlight-social':
      return (
        <section
          className="hero-headline is-compact"
          onPointerMove={handleHeadlineSpot}
        >
          <div className="hl-spotlight-wrap hero-spot-title" ref={spotRef}>
            <span className="hl-spotlight-base">Ilumine cada seção da sua oferta.</span>
            <span className="hl-spotlight-lit" aria-hidden="true">
              Ilumine cada seção da sua oferta.
            </span>
          </div>
          <p className="headline-subtitle">
            Mova o cursor sobre o título para revelar o feixe focal com dupla órbita especular no CTA.
          </p>
          <a
            href="#assinar"
            className="btn-dual-beam hero-beam-cta"
            onClick={(e) => {
              e.preventDefault();
              onToast('CTA Duplo Feixe acionado!');
            }}
          >
            <span>Garantir acesso completo</span>
          </a>
          <div className="hero-social-strip">
            <div className="avatar-stack" aria-hidden="true">
              <span>AL</span>
              <span>MR</span>
              <span>JC</span>
            </div>
            <span>+1.420 times já usam em produção</span>
          </div>
        </section>
      );

    default:
      return null;
  }
};
