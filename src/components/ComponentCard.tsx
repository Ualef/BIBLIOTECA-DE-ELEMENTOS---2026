import React, { memo, useEffect, useRef, useState } from 'react';
import { ComponentConfig, ComponentItem, IntensityLevel, ThemeMode } from '../types/catalog';
import { ComponentPreviewRenderer } from './previews/ComponentPreviewRenderer';

interface ComponentCardProps {
  item: ComponentItem;
  theme: ThemeMode;
  onInspect: (item: ComponentItem, config: ComponentConfig) => void;
  onCopy: (item: ComponentItem, config: ComponentConfig) => void;
  onPreviewNav: (item: ComponentItem, config: ComponentConfig) => void;
  onSimulate?: (item: ComponentItem, config: ComponentConfig) => void;
  isSaved?: boolean;
  onToggleSave?: (item: ComponentItem, config: ComponentConfig) => void;
  onToast: (msg: string) => void;
  observer?: IntersectionObserver | null;
}

const INTENSITY_OPTIONS: { label: string; value: IntensityLevel }[] = [
  { label: 'Sutil', value: 'subtle' },
  { label: 'Média', value: 'medium' },
  { label: 'Forte', value: 'strong' },
];

export const ComponentCard: React.FC<ComponentCardProps> = memo(
  ({
    item,
    theme,
    onInspect,
    onCopy,
    onPreviewNav,
    onSimulate,
    isSaved = false,
    onToggleSave,
    onToast,
    observer,
  }) => {
    const [config, setConfig] = useState<ComponentConfig>(() => item.defaultConfig ?? {});
    const cardRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
      const el = cardRef.current;
      if (!el || !observer) return;
      observer.observe(el);
      return () => {
        observer.unobserve(el);
      };
    }, [observer]);

    const isGlassStage =
      item.templateKey === 'bento-liquid' ||
      item.templateKey === 'liquid-input' ||
      item.templateKey === 'pricing-liquid-offer' ||
      item.templateKey === 'pricing-scale-slider' ||
      item.templateKey === 'banner-liquid-glass' ||
      item.templateKey === 'testi-liquid' ||
      item.templateKey === 'testi-screenshot-proof' ||
      item.templateKey === 'faq-liquid-glass' ||
      item.templateKey === 'bonus-liquid-gift' ||
      item.templateKey === 'bonus-cart-threshold' ||
      item.templateKey === 'wa-liquid-response' ||
      item.templateKey === 'wa-sticky-mobile-bar' ||
      item.templateKey === 'wa-vip-banner' ||
      item.templateKey === 'wa-offer-liquid-magnetic' ||
      item.templateKey === 'wa-offer-glass-dual-beam' ||
      item.templateKey === 'wa-offer-glass-concierge' ||
      item.templateKey === 'wa-offer-glass-benefit-unlock' ||
      item.templateKey === 'wa-offer-glass-minimal-float' ||
      item.templateKey === 'wa-offer-last-call' ||
      item.templateKey === 'wa-offer-sticky-offer' ||
      item.templateKey === 'footer-floating-island' ||
      item.templateKey === 'footer-newsletter-glass' ||
      item.templateKey === 'footer-social-dock' ||
      item.templateKey === 'cmp-vs-capsule' ||
      item.templateKey === 'cmp-pre-checkout-compact' ||
      item.templateKey === 'nav-hybrid-liquid-dock' ||
      item.templateKey === 'g7-liquid-shield' ||
      item.templateKey === 'rz-liquid-wallet' ||
      item.templateKey === 'rz-inline-glass-pill' ||
      item.templateKey === 'prismatic-glass' ||
      item.templateKey === 'scroll-chapter-spy' ||
      item.templateKey === 'hero-liquid-glass-stage' ||
      item.templateKey === 'quiz-liquid-glass-concierge' ||
      item.templateKey === 'auth-press-glass-badges';

    const isHeadline = item.category === 'headlines';
    const isHero = item.category === 'heroes';
    const isBanner = item.category === 'banners';
    const isBackground = item.category === 'backgrounds';
    const isScroll = item.category === 'scroll';
    const isFooter = item.category === 'footers';
    const isComparison = item.category === 'comparisons';
    const isRiskZero = item.category === 'risk-zero';
    const isInteractivity = item.category === 'interactivity';
    const isQuizFunnel = item.category === 'quiz-funnels';
    const isAuthorityLogo = item.category === 'authority-logos';
    const isLeadForm = item.category === 'lead-forms';
    const isScrollCta = item.category === 'scroll-ctas';
    const isGuarantee = item.category === 'guarantees';
    const isNavHybrid = item.templateKey.startsWith('nav-hybrid-');
    const isCrisscross =
      item.templateKey === 'banner-crisscross-opposed' ||
      item.templateKey === 'banner-crisscross-glass';

    const hasCustomizer =
      Boolean(item.radiusOptions) || Boolean(item.intensityLabel) || Boolean(item.speedOptions);

    return (
      <article
        ref={cardRef}
        data-in-view="true"
        className="comp-card-perf flex flex-col justify-between gap-3.5 min-w-0 p-4 rounded-[18px] bg-[var(--surface-1)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors"
      >
        {(item.category === 'navigation' &&
          (item.templateKey === 'reflexo-navbar' || item.templateKey === 'liquid-navbar')) ||
        isNavHybrid ? (
          <ComponentPreviewRenderer item={item} config={config} theme={theme} onToast={onToast} />
        ) : isHeadline ? (
          <div className="hl-stage">
            <ComponentPreviewRenderer item={item} config={config} theme={theme} onToast={onToast} />
          </div>
        ) : isHero ? (
          <div className={`hero-stage ${isGlassStage ? 'glass-pattern' : ''}`}>
            <ComponentPreviewRenderer item={item} config={config} theme={theme} onToast={onToast} />
          </div>
        ) : isRiskZero ? (
          <div className={`rz-stage ${isGlassStage ? 'glass-pattern' : ''}`}>
            <ComponentPreviewRenderer item={item} config={config} theme={theme} onToast={onToast} />
          </div>
        ) : isInteractivity ? (
          <div className="ic-stage">
            <ComponentPreviewRenderer item={item} config={config} theme={theme} onToast={onToast} />
          </div>
        ) : isQuizFunnel ? (
          <div className={`qz-stage ${isGlassStage ? 'glass-pattern' : ''}`}>
            <ComponentPreviewRenderer item={item} config={config} theme={theme} onToast={onToast} />
          </div>
        ) : isAuthorityLogo ? (
          <div className={`auth-stage ${isGlassStage ? 'glass-pattern' : ''}`}>
            <ComponentPreviewRenderer item={item} config={config} theme={theme} onToast={onToast} />
          </div>
        ) : isLeadForm ? (
          <div className="lf-stage">
            <ComponentPreviewRenderer item={item} config={config} theme={theme} onToast={onToast} />
          </div>
        ) : isGuarantee ? (
          <div className={`g7-stage ${isGlassStage ? 'glass-pattern' : ''}`}>
            <ComponentPreviewRenderer item={item} config={config} theme={theme} onToast={onToast} />
          </div>
        ) : isBackground ? (
          <div className="bg-stage">
            <ComponentPreviewRenderer item={item} config={config} theme={theme} onToast={onToast} />
          </div>
        ) : isScroll ? (
          <div className={`scr-stage ${isGlassStage ? 'glass-pattern' : ''}`}>
            <ComponentPreviewRenderer item={item} config={config} theme={theme} onToast={onToast} />
          </div>
        ) : isScrollCta ? (
          <div className="scta-stage">
            <ComponentPreviewRenderer item={item} config={config} theme={theme} onToast={onToast} />
          </div>
        ) : isFooter ? (
          <div className={`ft-stage ${isGlassStage ? 'glass-pattern' : ''}`}>
            <ComponentPreviewRenderer item={item} config={config} theme={theme} onToast={onToast} />
          </div>
        ) : isComparison ? (
          <div className={`cmp-stage ${isGlassStage ? 'glass-pattern' : ''}`}>
            <ComponentPreviewRenderer item={item} config={config} theme={theme} onToast={onToast} />
          </div>
        ) : isCrisscross ? (
          <ComponentPreviewRenderer item={item} config={config} theme={theme} onToast={onToast} />
        ) : isBanner ? (
          <div
            className={`banner-stage ${isGlassStage ? 'glass-pattern' : ''}`}
            style={item.templateKey === 'banner-marquee' ? { padding: '22px 0' } : undefined}
          >
            <ComponentPreviewRenderer item={item} config={config} theme={theme} onToast={onToast} />
          </div>
        ) : (
          <div
            className={`comp-stage ${isGlassStage ? 'glass-pattern' : ''}`}
            style={
              item.templateKey === 'megamenu-navbar'
                ? { minHeight: 150, alignItems: 'flex-start', paddingTop: 22 }
                : undefined
            }
          >
            <ComponentPreviewRenderer item={item} config={config} theme={theme} onToast={onToast} />
          </div>
        )}

        <div className="flex flex-col gap-1">
          <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)] leading-snug">
            {item.title}
          </h3>
          <p className="text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
            {item.desc}
          </p>
        </div>

        {hasCustomizer && (
          <div className="flex flex-col gap-1.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)]">
            {item.radiusOptions && (
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">Borda</span>
                <div className="inline-flex bg-[var(--surface-1)] border border-[var(--border-subtle)] p-0.5 rounded-lg">
                  {item.radiusOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setConfig((c) => ({ ...c, radius: opt.value }))}
                      className={`px-2 py-0.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        config.radius === opt.value
                          ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {item.intensityLabel && (
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">
                  {item.intensityLabel}
                </span>
                <div className="inline-flex bg-[var(--surface-1)] border border-[var(--border-subtle)] p-0.5 rounded-lg">
                  {INTENSITY_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setConfig((c) => ({ ...c, intensity: opt.value }))}
                      className={`px-2 py-0.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        (config.intensity ?? 'medium') === opt.value
                          ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {item.speedOptions && (
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">
                  {item.speedLabel ?? 'Ritmo'}
                </span>
                <div className="inline-flex bg-[var(--surface-1)] border border-[var(--border-subtle)] p-0.5 rounded-lg">
                  {item.speedOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setConfig((c) => ({ ...c, speed: opt.value }))}
                      className={`px-2 py-0.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        config.speed === opt.value
                          ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[var(--border-subtle)]">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)] tabular-nums">
            <span>{item.badge}</span>
            {item.variantLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate max-w-[120px]">{item.variantLabel}</span>
              </>
            )}
          </div>

          <div className="inline-flex flex-wrap items-center gap-1.5">
            {item.hasPreview && (
              <button
                type="button"
                onClick={() => onPreviewNav(item, config)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                  <polygon points="6 3 20 12 6 21 6 3" />
                </svg>
                <span>Prévia</span>
              </button>
            )}
            {item.hasSimulate && onSimulate && (
              <button
                type="button"
                onClick={() => onSimulate(item, config)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                  <polygon points="6 3 20 12 6 21 6 3" />
                </svg>
                <span>{item.simulateLabel ?? 'Simular'}</span>
              </button>
            )}
            {onToggleSave && (
              <button
                type="button"
                aria-pressed={isSaved}
                onClick={() => onToggleSave(item, config)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer whitespace-nowrap active:scale-[0.97] ${
                  isSaved
                    ? 'bg-[var(--surface-hover)] border-[var(--text-primary)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)]'
                }`}
              >
                {isSaved ? '✓ Na Sessão' : '+ Salvar'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onInspect(item, config)}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer whitespace-nowrap"
            >
              Código
            </button>
            <button
              type="button"
              onClick={() => onCopy(item, config)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] border border-[var(--text-primary)] hover:opacity-90 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
            >
              Copiar
            </button>
          </div>
        </div>
      </article>
    );
  }
);

ComponentCard.displayName = 'ComponentCard';
