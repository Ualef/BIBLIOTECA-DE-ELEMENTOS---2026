import React, { useEffect, useMemo, useState } from 'react';
import { CATEGORIES, NATIVE_COMPONENTS } from '../../data/catalog';
import { CategoryId, ComponentItem } from '../../types/catalog';

interface LibraryPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelectComponent: (item: ComponentItem) => void;
}

export const LibraryPickerModal: React.FC<LibraryPickerModalProps> = ({
  open,
  onClose,
  onSelectComponent,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NATIVE_COMPONENTS.filter((item) => {
      const catOk = selectedCategory === 'all' || item.category === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.searchable.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[95] bg-black/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="library-picker-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="arch-glass-modal w-full max-w-[880px] max-h-[86vh] rounded-[22px] flex flex-col overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[var(--border-subtle)]">
          <div>
            <h3 id="library-picker-title" className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
              Adicionar Elemento da Biblioteca
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Escolha qualquer componente das {CATEGORIES.length - 1} categorias para inserir no fluxo do site.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Fechar
          </button>
        </div>

        <div className="px-5 py-3 border-b border-[var(--border-subtle)] flex flex-col gap-3">
          <div className="relative">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrar componente por nome, efeito ou função (ex.: Liquid Glass, FAQ, Pix, Tilt)..."
              aria-label="Buscar na biblioteca"
              className="w-full px-3.5 py-2 text-xs sm:text-[13px] rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`shrink-0 px-2.5 py-1 text-[11.5px] font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[var(--text-primary)] text-[var(--page-bg)] border-[var(--text-primary)]'
                      : 'bg-[var(--surface-2)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => {
              const catLabel =
                CATEGORIES.find((c) => c.id === item.category)?.label ?? item.category;
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] flex flex-col justify-between gap-3 transition-colors"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2 text-[10.5px] text-[var(--text-muted)]">
                      <span>{catLabel}</span>
                      <span>{item.badge}</span>
                    </div>
                    <h4 className="text-[13px] font-semibold text-[var(--text-primary)] leading-snug">
                      {item.title}
                    </h4>
                    <p className="text-[11.5px] text-[var(--text-secondary)] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectComponent(item)}
                    className="w-full py-2 px-3 text-xs font-medium rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--page-bg)] transition-colors cursor-pointer"
                  >
                    + Inserir no site
                  </button>
                </div>
              );
            })
          ) : (
            <div className="col-span-full py-12 text-center text-xs text-[var(--text-secondary)]">
              Nenhum componente encontrado para “{query.trim()}”.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
