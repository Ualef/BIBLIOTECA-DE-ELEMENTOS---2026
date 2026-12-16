import React, { useEffect, useState } from 'react';
import { ArchitectBlock, ArchitectProject } from '../../types/architect';
import { ThemeMode } from '../../types/catalog';
import { getCategoryLabel, getComponentByKey } from '../../utils/siteArchitectEngine';
import { ComponentPreviewRenderer } from '../previews/ComponentPreviewRenderer';

interface SitePreviewModalProps {
  open: boolean;
  project: ArchitectProject;
  theme: ThemeMode;
  onSetTheme: (theme: ThemeMode) => void;
  onClose: () => void;
  onCopyConsolidated: () => void;
  onToast: (msg: string) => void;
}

export const SitePreviewModal: React.FC<SitePreviewModalProps> = ({
  open,
  project,
  theme,
  onSetTheme,
  onClose,
  onCopyConsolidated,
  onToast,
}) => {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const bgBlocks = project.blocks.filter((b) => b.category === 'backgrounds');
  const bannerBlocks = project.blocks.filter((b) => b.category === 'banners');
  const navBlocks = project.blocks.filter((b) => b.category === 'navigation');
  const popupBlocks = project.blocks.filter((b) => b.category === 'popups');
  const flowBlocks = project.blocks.filter(
    (b) =>
      b.category !== 'backgrounds' &&
      b.category !== 'banners' &&
      b.category !== 'navigation' &&
      b.category !== 'popups'
  );

  const renderSection = (block: ArchitectBlock, idx: number) => {
    const item = getComponentByKey(block.templateKey);
    if (!item) return null;

    const isGlassCard =
      item.templateKey === 'bento-liquid' ||
      item.templateKey === 'liquid-input' ||
      item.templateKey === 'pricing-liquid-offer' ||
      item.templateKey === 'pricing-scale-slider' ||
      item.templateKey === 'banner-liquid-glass' ||
      item.templateKey === 'testi-liquid' ||
      item.templateKey === 'faq-liquid-glass' ||
      item.templateKey === 'bonus-liquid-gift' ||
      item.templateKey === 'bonus-cart-threshold' ||
      item.templateKey === 'wa-liquid-response' ||
      item.templateKey === 'wa-sticky-mobile-bar' ||
      item.templateKey === 'wa-vip-banner' ||
      item.templateKey === 'prismatic-glass';

    return (
      <section key={block.uid} className="w-full flex flex-col items-center gap-4">
        <div className="w-full max-w-[820px] flex flex-col items-center text-center gap-1.5 px-2">
          <span className="text-[11px] font-medium text-[var(--text-muted)] tabular-nums">
            {String(idx + 1).padStart(2, '0')} · {block.sectionRole}
          </span>
          {block.category !== 'headlines' && block.category !== 'buttons' && (
            <>
              <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] text-balance">
                {block.adaptedCopy.heading}
              </h2>
              <p className="text-xs sm:text-[13px] text-[var(--text-secondary)] max-w-xl leading-relaxed">
                {block.adaptedCopy.subtext}
              </p>
            </>
          )}
        </div>

        <div
          className={`w-full flex items-center justify-center rounded-2xl ${
            isGlassCard ? 'glass-pattern p-5 sm:p-7' : 'py-1'
          }`}
        >
          <ComponentPreviewRenderer
            item={item}
            config={item.defaultConfig ?? {}}
            theme={theme}
            onToast={onToast}
          />
        </div>
      </section>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[98] bg-black/78 backdrop-blur-md flex items-center justify-center p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-preview-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[1240px] h-[92vh] bg-[var(--page-bg)] border border-[var(--border-strong)] rounded-[22px] shadow-2xl flex flex-col overflow-hidden">
        {/* Top Browser Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[var(--surface-1)] border-b border-[var(--border-subtle)] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="hidden sm:inline-flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)]" />
            </div>
            <div className="hidden md:inline-flex items-center px-3 py-1 rounded-full bg-[var(--page-bg)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] truncate max-w-[220px]">
              https://{project.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'seusite'}.com.br
            </div>
            <span id="site-preview-title" className="text-xs font-semibold text-[var(--text-primary)] truncate">
              Prévia Ao Vivo · {project.brandName}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Viewport Switch */}
            <div className="inline-flex bg-[var(--surface-2)] border border-[var(--border-subtle)] p-0.5 rounded-full">
              {(
                [
                  { id: 'desktop', label: 'Desktop' },
                  { id: 'mobile', label: 'Mobile' },
                ] as const
              ).map((vp) => (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => setViewport(vp.id)}
                  className={`px-3 py-1 text-xs font-medium rounded-full cursor-pointer transition-colors ${
                    viewport === vp.id
                      ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {vp.label}
                </button>
              ))}
            </div>

            {/* Theme Switch */}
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
              onClick={onCopyConsolidated}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] hover:opacity-90 cursor-pointer"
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

        {/* Simulated Site Canvas */}
        <div className="flex-1 overflow-y-auto bg-[var(--surface-2)]/50 p-3 sm:p-5 flex justify-center">
          <div
            className={`relative w-full bg-[var(--page-bg)] border border-[var(--border-subtle)] rounded-[22px] overflow-x-hidden overflow-y-auto transition-all duration-300 shadow-2xl ${
              viewport === 'mobile' ? 'max-w-[390px]' : 'max-w-[1080px]'
            }`}
          >
            {/* Background Layer from Blueprint */}
            {bgBlocks.length > 0 && (
              <div className="absolute inset-0 pointer-events-none opacity-65 overflow-hidden">
                {bgBlocks.map((bg) => {
                  const item = getComponentByKey(bg.templateKey);
                  if (!item) return null;
                  return (
                    <div key={bg.uid} className="w-full h-full relative">
                      <ComponentPreviewRenderer
                        item={item}
                        config={item.defaultConfig ?? {}}
                        theme={theme}
                        onToast={onToast}
                      />
                    </div>
                  );
                })}
              </div>
            )}

            <div className="relative z-10 flex flex-col min-h-full">
              {/* Top Banners */}
              {bannerBlocks.map((b) => {
                const item = getComponentByKey(b.templateKey);
                if (!item) return null;
                return (
                  <div key={b.uid} className="w-full px-3 pt-3 flex justify-center">
                    <ComponentPreviewRenderer
                      item={item}
                      config={item.defaultConfig ?? {}}
                      theme={theme}
                      onToast={onToast}
                    />
                  </div>
                );
              })}

              {/* Sticky Navigation */}
              {navBlocks.length > 0 && (
                <div className="sticky top-0 z-30 px-3 sm:px-6 pt-3 flex justify-center">
                  {navBlocks.map((nav) => {
                    const item = getComponentByKey(nav.templateKey);
                    if (!item) return null;
                    return (
                      <div key={nav.uid} className="w-full max-w-[920px] flex justify-center">
                        <ComponentPreviewRenderer
                          item={item}
                          config={item.defaultConfig ?? {}}
                          theme={theme}
                          onToast={onToast}
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Brand / Context Lead Header */}
              <div className="px-4 sm:px-8 pt-10 pb-2 text-center flex flex-col items-center gap-3">
                <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                  {project.brandName} · {project.blocks.length} blocos ativos
                </span>
                <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] max-w-2xl text-balance">
                  {project.heroHeadline}
                </h1>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-xl leading-relaxed">
                  {project.heroSubheadline}
                </p>
              </div>

              {/* Ordered Interactive Flow Sections */}
              <div className="px-4 sm:px-8 py-8 flex flex-col items-center gap-12">
                {flowBlocks.map((block, idx) => renderSection(block, idx))}

                {project.blocks.length === 0 && (
                  <div className="py-16 text-center text-xs text-[var(--text-secondary)]">
                    Adicione blocos no editor para visualizar o site montado aqui.
                  </div>
                )}
              </div>

              {/* Conversion Pop-ups Section */}
              {popupBlocks.length > 0 && (
                <div className="px-4 sm:px-8 pb-10 pt-4 border-t border-[var(--border-subtle)] flex flex-col items-center gap-4">
                  <span className="text-[11px] font-medium text-[var(--text-muted)]">
                    Notificação / Gatilho de Retenção ({getCategoryLabel('popups')})
                  </span>
                  {popupBlocks.map((pop) => {
                    const item = getComponentByKey(pop.templateKey);
                    if (!item) return null;
                    return (
                      <div key={pop.uid} className="w-full flex justify-center">
                        <ComponentPreviewRenderer
                          item={item}
                          config={item.defaultConfig ?? {}}
                          theme={theme}
                          onToast={onToast}
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              <footer className="mt-auto px-6 py-5 border-t border-[var(--border-subtle)] text-center text-[11px] text-[var(--text-muted)]">
                {project.brandName} · Montado com o Arquiteto de Sites
              </footer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
