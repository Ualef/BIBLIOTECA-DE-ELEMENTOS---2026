import React, { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ComponentConfig, ComponentItem, ThemeMode } from '../types/catalog';
import {
  CustomizerPreset,
  ProjectSession,
  SavedSessionItem,
  SessionCustomizerState,
} from '../types/session';
import {
  copyToClipboard,
  generateExportTabs,
} from '../utils/codeGenerator';
import {
  BuiltInPalettePreset,
  getDefaultCustomizerState,
} from '../utils/sessionStorage';
import { ComponentPreviewRenderer } from './previews/ComponentPreviewRenderer';
import { SessionCustomizerControls } from './SessionCustomizerControls';

interface SessionWorkspaceViewProps {
  session: ProjectSession;
  catalogMap: Map<string, ComponentItem>;
  theme: ThemeMode;
  customPresets: CustomizerPreset[];
  onChangeTheme: (next: ThemeMode) => void;
  onChangeCustomizer: (
    updater: (prev: SessionCustomizerState) => SessionCustomizerState
  ) => void;
  onResetCustomizer: () => void;
  onApplyBuiltInPalette: (preset: BuiltInPalettePreset) => void;
  onSavePreset: (name: string) => void;
  onApplyPreset: (preset: CustomizerPreset) => void;
  onDeletePreset: (id: string) => void;
  onToggleItemEnabled: (id: string) => void;
  onMoveItem: (index: number, direction: -1 | 1) => void;
  onRemoveItem: (id: string) => void;
  onInspectItem: (item: ComponentItem, config: ComponentConfig) => void;
  onCopyItem: (item: ComponentItem, config: ComponentConfig) => void;
  onPreviewNav: (item: ComponentItem, config: ComponentConfig) => void;
  onSimulate: (item: ComponentItem, config: ComponentConfig) => void;
  onCopyProjectBundle: () => void;
  onDownloadProjectBundle: () => void;
  onInspectProjectBundle: () => void;
  onExploreCatalog: () => void;
  onToast: (msg: string) => void;
}

function isGlassStageKey(templateKey: string): boolean {
  return (
    templateKey === 'bento-liquid' ||
    templateKey === 'liquid-input' ||
    templateKey === 'pricing-liquid-offer' ||
    templateKey === 'pricing-scale-slider' ||
    templateKey === 'banner-liquid-glass' ||
    templateKey === 'testi-liquid' ||
    templateKey === 'testi-screenshot-proof' ||
    templateKey === 'faq-liquid-glass' ||
    templateKey === 'bonus-liquid-gift' ||
    templateKey === 'bonus-cart-threshold' ||
    templateKey === 'wa-liquid-response' ||
    templateKey === 'wa-sticky-mobile-bar' ||
    templateKey === 'wa-vip-banner' ||
    templateKey === 'wa-offer-liquid-magnetic' ||
    templateKey === 'wa-offer-glass-dual-beam' ||
    templateKey === 'wa-offer-glass-concierge' ||
    templateKey === 'wa-offer-glass-benefit-unlock' ||
    templateKey === 'wa-offer-glass-minimal-float' ||
    templateKey === 'wa-offer-last-call' ||
    templateKey === 'wa-offer-sticky-offer' ||
    templateKey === 'footer-floating-island' ||
    templateKey === 'footer-newsletter-glass' ||
    templateKey === 'footer-social-dock' ||
    templateKey === 'cmp-vs-capsule' ||
    templateKey === 'cmp-pre-checkout-compact' ||
    templateKey === 'nav-hybrid-liquid-dock' ||
    templateKey === 'g7-liquid-shield' ||
    templateKey === 'rz-liquid-wallet' ||
    templateKey === 'rz-inline-glass-pill' ||
    templateKey === 'prismatic-glass' ||
    templateKey === 'scroll-chapter-spy' ||
    templateKey === 'hero-liquid-glass-stage' ||
    templateKey === 'quiz-liquid-glass-concierge' ||
    templateKey === 'auth-press-glass-badges'
  );
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = (hex || '#ffffff').replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [255, 255, 255];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function shiftHex(hex: string, delta: number): string {
  const [r, g, b] = hexToRgbTuple(hex);
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const toHex = (n: number) => clamp(n).toString(16).padStart(2, '0');
  return `#${toHex(r + delta)}${toHex(g + delta)}${toHex(b + delta)}`;
}

interface LiveStageBlocksProps {
  visibleItems: SavedSessionItem[];
  catalogMap: Map<string, ComponentItem>;
  theme: ThemeMode;
  compactMode: boolean;
  showBlockLabels: boolean;
  stageViewport: 'desktop' | 'mobile';
  onToast: (msg: string) => void;
}

const LiveStageBlocks = memo<LiveStageBlocksProps>(
  ({
    visibleItems,
    catalogMap,
    theme,
    compactMode,
    showBlockLabels,
    stageViewport,
    onToast,
  }) => {
    if (visibleItems.length === 0) {
      return (
        <div className="py-12 px-6 text-center flex flex-col items-center gap-2">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Nenhum bloco ativo na prévia
          </p>
          <p className="text-xs text-[var(--text-secondary)] max-w-sm">
            Ative ao menos um componente na lista de elementos salvos acima para visualizar a montagem ao vivo.
          </p>
        </div>
      );
    }

    return (
      <div
        className={`flex flex-col w-full ${compactMode ? 'gap-3.5' : 'gap-6'} ${
          stageViewport === 'mobile' ? 'is-mobile-sim' : ''
        }`}
      >
        {visibleItems.map((saved) => {
          const item = catalogMap.get(saved.templateKey);
          if (!item) return null;

          const isGlass = isGlassStageKey(item.templateKey);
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

          const renderStageContent = () => {
            if (
              (item.category === 'navigation' &&
                (item.templateKey === 'reflexo-navbar' || item.templateKey === 'liquid-navbar')) ||
              isNavHybrid
            ) {
              return (
                <ComponentPreviewRenderer
                  item={item}
                  config={saved.config}
                  theme={theme}
                  onToast={onToast}
                />
              );
            }
            if (isHeadline) {
              return (
                <div className="hl-stage">
                  <ComponentPreviewRenderer
                    item={item}
                    config={saved.config}
                    theme={theme}
                    onToast={onToast}
                  />
                </div>
              );
            }
            if (isHero) {
              return (
                <div className={`hero-stage ${isGlass ? 'glass-pattern' : ''}`}>
                  <ComponentPreviewRenderer
                    item={item}
                    config={saved.config}
                    theme={theme}
                    onToast={onToast}
                  />
                </div>
              );
            }
            if (isRiskZero) {
              return (
                <div className={`rz-stage ${isGlass ? 'glass-pattern' : ''}`}>
                  <ComponentPreviewRenderer
                    item={item}
                    config={saved.config}
                    theme={theme}
                    onToast={onToast}
                  />
                </div>
              );
            }
            if (isInteractivity) {
              return (
                <div className="ic-stage">
                  <ComponentPreviewRenderer
                    item={item}
                    config={saved.config}
                    theme={theme}
                    onToast={onToast}
                  />
                </div>
              );
            }
            if (isQuizFunnel) {
              return (
                <div className={`qz-stage ${isGlass ? 'glass-pattern' : ''}`}>
                  <ComponentPreviewRenderer
                    item={item}
                    config={saved.config}
                    theme={theme}
                    onToast={onToast}
                  />
                </div>
              );
            }
            if (isAuthorityLogo) {
              return (
                <div className={`auth-stage ${isGlass ? 'glass-pattern' : ''}`}>
                  <ComponentPreviewRenderer
                    item={item}
                    config={saved.config}
                    theme={theme}
                    onToast={onToast}
                  />
                </div>
              );
            }
            if (isLeadForm) {
              return (
                <div className="lf-stage">
                  <ComponentPreviewRenderer
                    item={item}
                    config={saved.config}
                    theme={theme}
                    onToast={onToast}
                  />
                </div>
              );
            }
            if (isGuarantee) {
              return (
                <div className={`g7-stage ${isGlass ? 'glass-pattern' : ''}`}>
                  <ComponentPreviewRenderer
                    item={item}
                    config={saved.config}
                    theme={theme}
                    onToast={onToast}
                  />
                </div>
              );
            }
            if (isBackground) {
              return (
                <div className="bg-stage">
                  <ComponentPreviewRenderer
                    item={item}
                    config={saved.config}
                    theme={theme}
                    onToast={onToast}
                  />
                </div>
              );
            }
            if (isScroll) {
              return (
                <div className={`scr-stage ${isGlass ? 'glass-pattern' : ''}`}>
                  <ComponentPreviewRenderer
                    item={item}
                    config={saved.config}
                    theme={theme}
                    onToast={onToast}
                  />
                </div>
              );
            }
            if (isScrollCta) {
              return (
                <div className="scta-stage">
                  <ComponentPreviewRenderer
                    item={item}
                    config={saved.config}
                    theme={theme}
                    onToast={onToast}
                  />
                </div>
              );
            }
            if (isFooter) {
              return (
                <div className={`ft-stage ${isGlass ? 'glass-pattern' : ''}`}>
                  <ComponentPreviewRenderer
                    item={item}
                    config={saved.config}
                    theme={theme}
                    onToast={onToast}
                  />
                </div>
              );
            }
            if (isComparison) {
              return (
                <div className={`cmp-stage ${isGlass ? 'glass-pattern' : ''}`}>
                  <ComponentPreviewRenderer
                    item={item}
                    config={saved.config}
                    theme={theme}
                    onToast={onToast}
                  />
                </div>
              );
            }
            if (isCrisscross) {
              return (
                <ComponentPreviewRenderer
                  item={item}
                  config={saved.config}
                  theme={theme}
                  onToast={onToast}
                />
              );
            }
            if (isBanner) {
              return (
                <div
                  className={`banner-stage ${isGlass ? 'glass-pattern' : ''}`}
                  style={
                    item.templateKey === 'banner-marquee' ? { padding: '22px 0' } : undefined
                  }
                >
                  <ComponentPreviewRenderer
                    item={item}
                    config={saved.config}
                    theme={theme}
                    onToast={onToast}
                  />
                </div>
              );
            }
            return (
              <div
                className={`comp-stage ${isGlass ? 'glass-pattern' : ''}`}
                style={
                  item.templateKey === 'megamenu-navbar'
                    ? { minHeight: 150, alignItems: 'flex-start', paddingTop: 22 }
                    : undefined
                }
              >
                <ComponentPreviewRenderer
                  item={item}
                  config={saved.config}
                  theme={theme}
                  onToast={onToast}
                />
              </div>
            );
          };

          return (
            <div
              key={saved.id}
              className="customizer-block flex flex-col gap-1.5 w-full"
              data-template-key={saved.templateKey}
            >
              {showBlockLabels && (
                <div className="flex items-center justify-between gap-2 px-1 text-[11px] text-[var(--text-muted)]">
                  <span className="font-medium truncate">{item.title}</span>
                  <span className="shrink-0 font-mono">{item.badge}</span>
                </div>
              )}
              {renderStageContent()}
            </div>
          );
        })}
      </div>
    );
  }
);
LiveStageBlocks.displayName = 'LiveStageBlocks';

export const SessionWorkspaceView: React.FC<SessionWorkspaceViewProps> = ({
  session,
  catalogMap,
  theme,
  customPresets,
  onChangeTheme,
  onChangeCustomizer,
  onResetCustomizer,
  onApplyBuiltInPalette,
  onSavePreset,
  onApplyPreset,
  onDeletePreset,
  onToggleItemEnabled,
  onMoveItem,
  onRemoveItem,
  onInspectItem,
  onCopyItem,
  onPreviewNav,
  onSimulate,
  onCopyProjectBundle,
  onDownloadProjectBundle,
  onInspectProjectBundle,
  onExploreCatalog,
  onToast,
}) => {
  const customizer = useMemo(
    () => session.customizer ?? getDefaultCustomizerState(theme),
    [session.customizer, theme]
  );

  const [stageScope, setStageScope] = useState<'all' | 'focus'>('all');
  const [focusedItemId, setFocusedItemId] = useState<string | null>(null);
  const [stageViewport, setStageViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [activeExportTabId, setActiveExportTabId] = useState<string>('bundle');
  const [copiedCode, setCopiedCode] = useState(false);

  const liveStageRef = useRef<HTMLDivElement | null>(null);
  const exporterRef = useRef<HTMLElement | null>(null);
  const copyFeedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyFeedbackTimerRef.current) window.clearTimeout(copyFeedbackTimerRef.current);
    };
  }, []);

  const validItems = useMemo(
    () => session.items.filter((it) => catalogMap.has(it.templateKey)),
    [session.items, catalogMap]
  );

  const enabledItems = useMemo(
    () => validItems.filter((it) => it.enabled !== false),
    [validItems]
  );

  // Keep focusedItemId valid when items change
  const effectiveFocusedItem = useMemo(() => {
    if (validItems.length === 0) return null;
    if (focusedItemId) {
      const found = validItems.find((i) => i.id === focusedItemId);
      if (found) return found;
    }
    return enabledItems[0] ?? validItems[0];
  }, [validItems, enabledItems, focusedItemId]);

  const focusedIndex = useMemo(() => {
    if (!effectiveFocusedItem) return -1;
    return validItems.findIndex((i) => i.id === effectiveFocusedItem.id);
  }, [validItems, effectiveFocusedItem]);

  const handleStepFocus = useCallback(
    (delta: -1 | 1) => {
      if (validItems.length === 0) return;
      const base = focusedIndex >= 0 ? focusedIndex : 0;
      const nextIndex = (base + delta + validItems.length) % validItems.length;
      setFocusedItemId(validItems[nextIndex].id);
      setStageScope('focus');
    },
    [validItems, focusedIndex]
  );

  const visibleStageItems = useMemo(() => {
    if (stageScope === 'focus' && effectiveFocusedItem) {
      return [effectiveFocusedItem];
    }
    return enabledItems;
  }, [stageScope, effectiveFocusedItem, enabledItems]);

  // 1. ZERO-REBUILD CSS CUSTOM PROPERTY INJECTION (setProperty directly on Live Stage)
  useLayoutEffect(() => {
    const el = liveStageRef.current;
    if (!el) return;

    const isLight = theme === 'light';
    const [r, g, b] = hexToRgbTuple(customizer.glintColor);
    const glintRgb = `${r}, ${g}, ${b}`;
    const peakRgba = `rgba(${glintRgb}, ${customizer.glintIntensity.toFixed(2)})`;
    const secAlpha = Math.max(0.08, customizer.glintIntensity * 0.26).toFixed(2);
    const secRgba = `rgba(${glintRgb}, ${secAlpha})`;

    const compHover = shiftHex(customizer.compBg, isLight ? -6 : 8);
    const surface2 = shiftHex(customizer.compBg, isLight ? -4 : 6);
    const surfaceHover = shiftHex(customizer.compBg, isLight ? -9 : 13);

    const btnRadius =
      customizer.radiusMode === 'pill' ? '999px' : `${customizer.radiusPx}px`;
    const cardRadius =
      customizer.radiusMode === 'pill' ? '18px' : `${customizer.radiusPx}px`;
    const speedStr = `${customizer.glintSpeed}s`;

    el.style.setProperty('--page-bg', customizer.pageBg);
    el.style.setProperty('--comp-bg', customizer.compBg);
    el.style.setProperty('--comp-bg-hover', compHover);
    el.style.setProperty('--surface-1', customizer.compBg);
    el.style.setProperty('--surface-2', surface2);
    el.style.setProperty('--surface-hover', surfaceHover);
    el.style.setProperty('--text-primary', customizer.textPrimary);
    el.style.setProperty('--text-secondary', customizer.textSecondary);
    el.style.setProperty('--text-muted', customizer.textSecondary);

    el.style.setProperty('--btn-radius', btnRadius);
    el.style.setProperty('--card-r', cardRadius);
    el.style.setProperty('--nav-r', btnRadius);
    el.style.setProperty('--nlg-r', btnRadius);
    el.style.setProperty('--clg-r', cardRadius);
    el.style.setProperty('--tl-r', cardRadius);
    el.style.setProperty('--testi-r', cardRadius);
    el.style.setProperty('--bonus-radius', cardRadius);
    el.style.setProperty('--custom-radius', btnRadius);
    el.style.setProperty('--custom-card-radius', cardRadius);

    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const onAccent = luminance > 0.62 ? '#09090b' : '#ffffff';
    const borderTint = `rgba(${glintRgb}, 0.11)`;
    const borderStrongTint = `rgba(${glintRgb}, 0.26)`;

    el.style.setProperty('--border-base', borderTint);
    el.style.setProperty('--border-subtle', borderTint);
    el.style.setProperty('--border-strong', borderStrongTint);

    el.style.setProperty('--glint-peak', peakRgba);
    el.style.setProperty('--glint-secondary', secRgba);
    el.style.setProperty('--card-peak', peakRgba);
    el.style.setProperty('--nav-peak', peakRgba);
    el.style.setProperty('--ft-peak', peakRgba);
    el.style.setProperty('--cmp-peak', peakRgba);
    el.style.setProperty('--testi-peak', peakRgba);
    el.style.setProperty('--bonus-peak', peakRgba);
    el.style.setProperty('--db-peak', peakRgba);
    el.style.setProperty('--pm-peak', peakRgba);
    el.style.setProperty('--orbit-peak', peakRgba);

    el.style.setProperty('--glint-duration', speedStr);
    el.style.setProperty('--card-spd', speedStr);
    el.style.setProperty('--nav-spd', speedStr);
    el.style.setProperty('--ft-spd', speedStr);
    el.style.setProperty('--cmp-spd', speedStr);
    el.style.setProperty('--testi-spd', speedStr);
    el.style.setProperty('--bonus-spd', speedStr);
    el.style.setProperty('--faq-spd', speedStr);
    el.style.setProperty('--wa-speed', speedStr);
    el.style.setProperty('--il-speed', speedStr);
    el.style.setProperty(
      '--liq-spd',
      `${Math.max(0.25, customizer.glintSpeed * 0.14).toFixed(2)}s`
    );
    el.style.setProperty(
      '--kin-spd',
      `${Math.max(0.2, customizer.glintSpeed * 0.11).toFixed(2)}s`
    );
    el.style.setProperty('--sheen-spd', speedStr);
    el.style.setProperty('--pulse-spd', speedStr);

    el.style.setProperty('--custom-border-thickness', `${customizer.borderThickness}px`);
    el.style.setProperty('--custom-glint-hex', customizer.glintColor);
    el.style.setProperty('--custom-glint-rgb', glintRgb);
    el.style.setProperty('--custom-glint-alpha', customizer.glintIntensity.toFixed(2));
    el.style.setProperty('--custom-glint-peak', peakRgba);
    el.style.setProperty('--custom-glint-sec', secRgba);
    el.style.setProperty('--custom-glint-soft', `rgba(${glintRgb}, 0.13)`);
    el.style.setProperty('--custom-glint-mid', `rgba(${glintRgb}, 0.36)`);
    el.style.setProperty('--custom-glint-border', borderTint);
    el.style.setProperty('--custom-glint-on-accent', onAccent);
  }, [customizer, theme]);

  // 2. TARGETED DYNAMIC ATTRIBUTE & TEXT PATCHING IN LIVE STAGE
  useEffect(() => {
    const el = liveStageRef.current;
    if (!el) return;

    const cleanPhone = customizer.waPhone.replace(/\D/g, '');
    const trimmedMsg = customizer.waMessage.trim();
    const trimmedTitle = customizer.headlineTitle.trim();
    const trimmedCta = customizer.ctaLabel.trim();
    const trimmedHref = customizer.ctaHref.trim();
    const trimmedVoucher = customizer.voucherCode.trim().toUpperCase();

    // Update headings
    el.querySelectorAll<HTMLElement>(
      '.customizer-block h1, .customizer-block .hl-title, .customizer-block .hl-display, .customizer-block .hl-split-title, .customizer-block .hero-title, .customizer-block .hero2-title'
    ).forEach((node) => {
      if (node.dataset.origText === undefined) {
        node.dataset.origText = node.textContent ?? '';
      }
      node.textContent = trimmedTitle || node.dataset.origText;
    });

    // Update primary CTA labels
    el.querySelectorAll<HTMLElement>(
      '.customizer-block .btn-reflexo > span:first-of-type, .customizer-block .btn-magnetic > span:first-of-type, .customizer-block .btn-liquid > span:first-of-type, .customizer-block .btn-apple-liquid > span:first-of-type, .customizer-block .btn-dual-beam > span:first-of-type, .customizer-block .wa-specular-pill > span:first-of-type, .customizer-block .ft-cta-btn, .customizer-block .nav-cta, .customizer-block .hl-cta, .customizer-block .hero2-cta-primary > span:first-of-type'
    ).forEach((node) => {
      if (node.dataset.origText === undefined) {
        node.dataset.origText = node.textContent ?? '';
      }
      node.textContent = trimmedCta || node.dataset.origText;
    });

    // Update anchor hrefs & WhatsApp links
    el.querySelectorAll<HTMLAnchorElement>('.customizer-block a[href]').forEach((anchor) => {
      if (anchor.dataset.origHref === undefined) {
        anchor.dataset.origHref = anchor.getAttribute('href') ?? '';
      }
      const orig = anchor.dataset.origHref;
      if (/wa\.me\//i.test(orig)) {
        let next = orig;
        if (cleanPhone) {
          next = next.replace(/wa\.me\/\d+/i, `wa.me/${cleanPhone}`);
        }
        if (trimmedMsg) {
          const encoded = encodeURIComponent(trimmedMsg);
          next = next.includes('?text=')
            ? next.replace(/(\?text=)[^&]*/i, `$1${encoded}`)
            : `${next}?text=${encoded}`;
        }
        anchor.setAttribute('href', next);
      } else if (trimmedHref) {
        anchor.setAttribute('href', trimmedHref);
      } else {
        anchor.setAttribute('href', orig);
      }
    });

    // Update voucher/coupon code pills
    el.querySelectorAll<HTMLElement>(
      '.customizer-block .il-v-main code, .customizer-block .scratch-coupon-btn span'
    ).forEach((codeNode) => {
      if (codeNode.dataset.origText === undefined) {
        codeNode.dataset.origText = codeNode.textContent ?? '';
      }
      codeNode.textContent = trimmedVoucher || codeNode.dataset.origText;
    });
  }, [
    customizer.headlineTitle,
    customizer.ctaLabel,
    customizer.ctaHref,
    customizer.waPhone,
    customizer.waMessage,
    customizer.voucherCode,
    visibleStageItems,
  ]);

  // 3. LIVE EXPORT CODE BUNDLER (`renderExportCode`)
  const exportTabs = useMemo(
    () => generateExportTabs(session, catalogMap, customizer),
    [session, catalogMap, customizer]
  );

  const activeExportTab = useMemo(() => {
    return (
      exportTabs.find((tab) => tab.id === activeExportTabId) ??
      exportTabs[0]
    );
  }, [exportTabs, activeExportTabId]);

  const codeByteSize = useMemo(() => {
    if (!activeExportTab) return '0 KB';
    const bytes = new Blob([activeExportTab.code]).size;
    return bytes >= 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${bytes} B`;
  }, [activeExportTab]);

  const codeLineCount = useMemo(() => {
    if (!activeExportTab) return 0;
    return activeExportTab.code.split('\n').length;
  }, [activeExportTab]);

  const handleCopyActiveExport = useCallback(async () => {
    if (!activeExportTab) return;
    const ok = await copyToClipboard(activeExportTab.code);
    if (ok) {
      setCopiedCode(true);
      if (copyFeedbackTimerRef.current) window.clearTimeout(copyFeedbackTimerRef.current);
      copyFeedbackTimerRef.current = window.setTimeout(() => {
        setCopiedCode(false);
      }, 1800);
      onToast(
        activeExportTab.isBundle
          ? `Bundle completo (${enabledItems.length} blocos) copiado!`
          : `Código de "${activeExportTab.label}" copiado!`
      );
    } else {
      onToast('Não foi possível copiar automaticamente.');
    }
  }, [activeExportTab, enabledItems.length, onToast]);

  const handleDownloadActiveExport = useCallback(() => {
    if (!activeExportTab) return;
    if (activeExportTab.isBundle) {
      onDownloadProjectBundle();
      return;
    }
    const slug =
      (activeExportTab.templateKey || 'componente')
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-') || 'componente';
    const blob = new Blob([activeExportTab.code], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onToast(`Arquivo ${slug}.html baixado!`);
  }, [activeExportTab, onDownloadProjectBundle, onToast]);

  const focusedItemMeta = effectiveFocusedItem
    ? catalogMap.get(effectiveFocusedItem.templateKey)
    : undefined;

  if (validItems.length === 0) {
    return (
      <div className="py-16 px-6 rounded-[20px] bg-[var(--surface-1)] border border-[var(--border-subtle)] text-center flex flex-col items-center gap-3">
        <p className="text-sm font-semibold text-[var(--text-primary)]">
          Nenhum componente salvo em “{session.name}”
        </p>
        <p className="text-xs text-[var(--text-secondary)] max-w-md leading-relaxed">
          Clique em <strong>+ Salvar</strong> em qualquer componente da biblioteca para montar sua página, customizar tokens ao vivo e exportar o código unificado.
        </p>
        <button
          type="button"
          onClick={onExploreCatalog}
          className="mt-1 px-4 py-2 text-xs font-medium rounded-xl bg-[var(--text-primary)] text-[var(--page-bg)] hover:opacity-90 cursor-pointer"
        >
          Explorar biblioteca
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* 1. TOP WORKSPACE HEADER & QUICK EXPORT BAR */}
      <div className="session-export-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)] tabular-nums">
            <span className="font-semibold uppercase tracking-wider">Workspace de Montagem</span>
            <span aria-hidden="true">·</span>
            <span>
              {enabledItems.length} de {validItems.length}{' '}
              {validItems.length === 1 ? 'bloco ativo' : 'blocos ativos'}
            </span>
          </div>
          <h2 className="text-base font-semibold text-[var(--text-primary)] truncate">
            {session.name}
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Ative, reordene e customize cores, bordas, animações e textos com atualização instantânea e exportação deduplicada.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={enabledItems.length === 0}
            onClick={onInspectProjectBundle}
            className="px-3 py-2 text-xs font-medium rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)] disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            Inspecionar Modal
          </button>
          <button
            type="button"
            disabled={enabledItems.length === 0}
            onClick={onCopyProjectBundle}
            className="px-3.5 py-2 text-xs font-medium rounded-xl border border-[var(--border-strong)] bg-[var(--surface-2)] text-[var(--text-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            Copiar Bundle
          </button>
          <button
            type="button"
            disabled={enabledItems.length === 0}
            onClick={onDownloadProjectBundle}
            className="session-export-btn disabled:opacity-40"
          >
            <span>Baixar .html</span>
          </button>
        </div>
      </div>

      {/* 2. TOP CONTROL DOCK: SAVED ELEMENTS (LEFT) + LIVE CUSTOMIZER (RIGHT) */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(320px,0.88fr)_minmax(0,1.32fr)] gap-4 items-stretch">
        {/* SAVED COLLECTION */}
        <section
          aria-label="Elementos salvos na sessão"
          className="p-4 rounded-[18px] bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col gap-3 min-w-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Elementos Salvos
              </span>
              <span className="text-[11px] text-[var(--text-secondary)] tabular-nums">
                {enabledItems.length}/{validItems.length}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {stageScope === 'focus' && (
                <button
                  type="button"
                  onClick={() => setStageScope('all')}
                  className="px-2 py-0.5 text-[11px] font-medium rounded-md border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer whitespace-nowrap"
                >
                  Ver Todos
                </button>
              )}
              <button
                type="button"
                onClick={onExploreCatalog}
                className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
              >
                + Adicionar
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 flex-1 min-h-0 max-h-[290px] overflow-y-auto pr-1 sidebar-scroll-area">
            {validItems.map((saved, index) => {
              const meta = catalogMap.get(saved.templateKey);
              if (!meta) return null;
              const isEnabled = saved.enabled !== false;
              const isFocused =
                stageScope === 'focus' && effectiveFocusedItem?.id === saved.id;

              return (
                <div
                  key={saved.id}
                  className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border transition-colors ${
                    isFocused
                      ? 'bg-[var(--surface-hover)] border-[var(--text-primary)]'
                      : isEnabled
                      ? 'bg-[var(--surface-2)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                      : 'bg-transparent border-[var(--border-subtle)] opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={isEnabled}
                      onChange={() => onToggleItemEnabled(saved.id)}
                      aria-label={`Incluir ${meta.title} na montagem`}
                      title={isEnabled ? 'Ativo na montagem' : 'Desativado da montagem'}
                      className="w-3.5 h-3.5 accent-[var(--text-primary)] cursor-pointer shrink-0"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (isFocused) {
                          setStageScope('all');
                        } else {
                          setFocusedItemId(saved.id);
                          setStageScope('focus');
                        }
                      }}
                      className="flex-1 min-w-0 text-left flex flex-col cursor-pointer"
                      title={
                        isFocused
                          ? 'Clique para voltar a ver todos os blocos'
                          : 'Focar este componente na prévia'
                      }
                    >
                      <span className="text-xs font-medium text-[var(--text-primary)] truncate tabular-nums">
                        {String(index + 1).padStart(2, '0')}. {meta.title}
                      </span>
                      <span className="text-[10.5px] text-[var(--text-muted)] truncate">
                        {meta.badge}
                        {isFocused ? ' · Em foco' : ''}
                      </span>
                    </button>
                  </div>

                  <div className="inline-flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => onMoveItem(index, -1)}
                      aria-label={`Subir ${meta.title}`}
                      title="Mover para antes"
                      className="w-6 h-6 rounded-md text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-30 cursor-pointer flex items-center justify-center"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={index === validItems.length - 1}
                      onClick={() => onMoveItem(index, 1)}
                      aria-label={`Descer ${meta.title}`}
                      title="Mover para depois"
                      className="w-6 h-6 rounded-md text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-30 cursor-pointer flex items-center justify-center"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(saved.id)}
                      aria-label={`Remover ${meta.title}`}
                      title="Remover da sessão"
                      className="w-6 h-6 rounded-md text-xs text-[var(--text-muted)] hover:text-red-400 hover:bg-[var(--surface-hover)] cursor-pointer flex items-center justify-center"
                    >
                      ×
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* REAL-TIME CUSTOMIZER (TOP DOCK RIGHT) */}
        <aside
          aria-label="Customizador ao vivo"
          className="p-4 rounded-[18px] bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col justify-between min-w-0"
        >
          <SessionCustomizerControls
            theme={theme}
            customizer={customizer}
            customPresets={customPresets}
            onChangeTheme={onChangeTheme}
            onChangeCustomizer={onChangeCustomizer}
            onResetCustomizer={onResetCustomizer}
            onApplyBuiltInPalette={onApplyBuiltInPalette}
            onSavePreset={onSavePreset}
            onApplyPreset={onApplyPreset}
            onDeletePreset={onDeletePreset}
          />
        </aside>
      </div>

      {/* 3. FULL-WIDTH LIVE PREVIEW STAGE */}
      <section
        aria-label="Palco de prévia ao vivo"
        className="rounded-[18px] bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col overflow-hidden min-w-0"
      >
        {/* Stage Controls Toolbar */}
        <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
          {/* Scope Switcher: All vs Focused + Quick Stepper */}
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <div className="inline-flex bg-[var(--surface-2)] border border-[var(--border-subtle)] p-0.5 rounded-xl">
              <button
                type="button"
                onClick={() => setStageScope('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-[9px] transition-colors cursor-pointer whitespace-nowrap ${
                  stageScope === 'all'
                    ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Todos Ativos ({enabledItems.length})
              </button>
              <button
                type="button"
                onClick={() => setStageScope('focus')}
                className={`px-3 py-1.5 text-xs font-medium rounded-[9px] transition-colors cursor-pointer whitespace-nowrap ${
                  stageScope === 'focus'
                    ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Focar Bloco
              </button>
            </div>

            {stageScope === 'focus' && validItems.length > 0 && (
              <div className="flex items-center gap-1">
                {validItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleStepFocus(-1)}
                    aria-label="Bloco anterior"
                    title="Bloco anterior"
                    className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer flex items-center justify-center"
                  >
                    ←
                  </button>
                )}
                <select
                  value={effectiveFocusedItem?.id ?? ''}
                  onChange={(e) => setFocusedItemId(e.target.value)}
                  aria-label="Selecionar componente focado"
                  className="px-2.5 py-1.5 text-xs rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] max-w-[220px] focus:outline-none focus:border-[var(--border-strong)] cursor-pointer"
                >
                  {validItems.map((saved, i) => {
                    const meta = catalogMap.get(saved.templateKey);
                    return (
                      <option key={saved.id} value={saved.id}>
                        {String(i + 1).padStart(2, '0')}. {meta?.title ?? saved.templateKey}
                      </option>
                    );
                  })}
                </select>
                {validItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleStepFocus(1)}
                    aria-label="Próximo bloco"
                    title="Próximo bloco"
                    className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer flex items-center justify-center"
                  >
                    →
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Viewport Simulator + Quick Component Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {stageScope === 'focus' && effectiveFocusedItem && focusedItemMeta && (
              <>
                {focusedItemMeta.hasPreview && (
                  <button
                    type="button"
                    onClick={() =>
                      onPreviewNav(focusedItemMeta, effectiveFocusedItem.config)
                    }
                    className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer whitespace-nowrap"
                  >
                    Prévia Tela
                  </button>
                )}
                {focusedItemMeta.hasSimulate && (
                  <button
                    type="button"
                    onClick={() =>
                      onSimulate(focusedItemMeta, effectiveFocusedItem.config)
                    }
                    className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer whitespace-nowrap"
                  >
                    {focusedItemMeta.simulateLabel ?? 'Simular'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    onInspectItem(focusedItemMeta, effectiveFocusedItem.config)
                  }
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer whitespace-nowrap"
                >
                  Código
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onCopyItem(focusedItemMeta, effectiveFocusedItem.config)
                  }
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer whitespace-nowrap"
                >
                  Copiar
                </button>
              </>
            )}

            <div className="inline-flex bg-[var(--surface-2)] border border-[var(--border-subtle)] p-0.5 rounded-xl">
              <button
                type="button"
                onClick={() => setStageViewport('desktop')}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-[9px] transition-colors cursor-pointer whitespace-nowrap ${
                  stageViewport === 'desktop'
                    ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setStageViewport('mobile')}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-[9px] transition-colors cursor-pointer whitespace-nowrap ${
                  stageViewport === 'mobile'
                    ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Mobile · 390px
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                exporterRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer whitespace-nowrap"
            >
              Código ↓
            </button>
          </div>
        </div>

        {/* Live Stage Canvas (CSS variables updated directly via setProperty) */}
        <div className="p-4 sm:p-6 bg-[var(--surface-2)] flex justify-center min-h-[380px]">
          <div
            ref={liveStageRef}
            data-theme={theme === 'light' ? 'light' : undefined}
            className={`customizer-live-stage live-stage-viewport-frame w-full transition-[max-width] duration-300 ${
              stageViewport === 'mobile'
                ? 'max-w-[390px] rounded-[28px] border-2 border-[var(--border-strong)] shadow-2xl px-3.5 py-5 is-mobile-sim'
                : 'max-w-full rounded-2xl border border-[var(--border-subtle)] p-4 sm:p-6'
            }`}
            style={{
              backgroundColor: 'var(--page-bg)',
              color: 'var(--text-primary)',
            }}
          >
            <LiveStageBlocks
              visibleItems={visibleStageItems}
              catalogMap={catalogMap}
              theme={theme}
              compactMode={customizer.compactMode}
              showBlockLabels={customizer.showBlockLabels}
              stageViewport={stageViewport}
              onToast={onToast}
            />
          </div>
        </div>
      </section>

      {/* 4. UNIFIED CODE BUNDLER & INDIVIDUAL EXPORT TABS */}
      <section
        ref={exporterRef}
        aria-label="Exportador de código unificado"
        className="p-4 sm:p-5 rounded-[18px] bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col gap-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)] tabular-nums">
              <span className="font-semibold uppercase tracking-wider">
                Exportação &amp; Mesclagem Inteligente
              </span>
              <span aria-hidden="true">·</span>
              <span>{codeByteSize}</span>
              <span aria-hidden="true">·</span>
              <span>{codeLineCount} linhas</span>
            </div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Código HTML, CSS e JS Pronto com Tokens Customizados
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyActiveExport}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                copiedCode
                  ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-400'
                  : 'bg-[var(--text-primary)] text-[var(--page-bg)] border-[var(--text-primary)] hover:opacity-90'
              }`}
            >
              {copiedCode ? '✓ Copiado' : 'Copiar Código'}
            </button>
            <button
              type="button"
              onClick={handleDownloadActiveExport}
              className="px-3 py-2 text-xs font-medium rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)] cursor-pointer whitespace-nowrap"
            >
              Baixar HTML
            </button>
          </div>
        </div>

        {/* Export Tabs: Bundle + Individual Active Components */}
        <div
          role="tablist"
          aria-label="Arquivos exportáveis"
          className="flex flex-wrap items-center gap-1.5"
        >
          {exportTabs.map((tab) => {
            const isActive = activeExportTab?.id === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveExportTabId(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[var(--text-primary)] text-[var(--page-bg)] border-[var(--text-primary)]'
                    : 'bg-[var(--surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Generated Code Preview */}
        <div className="rounded-xl bg-[#0b0b0e] border border-[var(--border-subtle)] p-4 max-h-[380px] overflow-auto">
          <pre className="m-0 font-mono text-[12px] leading-relaxed text-[#e4e4e7] whitespace-pre">
            {activeExportTab?.code ?? ''}
          </pre>
        </div>
      </section>
    </div>
  );
};
