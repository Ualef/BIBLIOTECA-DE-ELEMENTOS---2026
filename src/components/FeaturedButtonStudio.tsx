import React from 'react';
import { ComponentConfig, ComponentItem, IntensityLevel } from '../types/catalog';

interface FeaturedButtonStudioProps {
  item: ComponentItem;
  config: ComponentConfig;
  onChangeConfig: (next: ComponentConfig) => void;
  onInspect: (item: ComponentItem, config: ComponentConfig) => void;
  onCopy: (item: ComponentItem, config: ComponentConfig) => void;
  isSaved?: boolean;
  onToggleSave?: (item: ComponentItem, config: ComponentConfig) => void;
  onToast: (msg: string) => void;
}

const RADIUS_OPTS = [
  { label: 'Pílula', value: '999px' },
  { label: 'Suave', value: '12px' },
  { label: 'Reto', value: '4px' },
];

const INTENSITY_OPTS: { label: string; value: IntensityLevel }[] = [
  { label: 'Sutil', value: 'subtle' },
  { label: 'Média', value: 'medium' },
  { label: 'Forte', value: 'strong' },
];

const SPEED_OPTS = [
  { label: 'Lento', value: '5.5s' },
  { label: 'Médio', value: '3.6s' },
  { label: 'Rápido', value: '2s' },
];

export const FeaturedButtonStudio: React.FC<FeaturedButtonStudioProps> = ({
  item,
  config,
  onChangeConfig,
  onInspect,
  onCopy,
  isSaved = false,
  onToggleSave,
  onToast,
}) => {
  return (
    <div className="bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-[20px] p-4 sm:p-5 flex flex-col gap-4">
      <div className="relative min-h-[180px] rounded-[14px] bg-[var(--page-bg)] border border-[var(--border-subtle)] flex items-center justify-center p-6">
        <span className="absolute top-3 left-3.5 text-[11px] font-medium text-[var(--text-muted)]">
          Destaque · Reflexo contínuo na borda
        </span>
        <button
          className="btn-reflexo"
          type="button"
          onClick={() => onToast('Ação do Estúdio executada!')}
        >
          <span>Explorar plataforma</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-[14px]">
        <div className="flex flex-col gap-1.5">
          <span className="text-[11.5px] font-medium text-[var(--text-secondary)]">
            Formato da borda
          </span>
          <div className="inline-flex bg-[var(--surface-1)] border border-[var(--border-subtle)] p-0.5 rounded-[10px]">
            {RADIUS_OPTS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChangeConfig({ ...config, radius: opt.value })}
                className={`flex-1 py-1 px-2 text-xs font-medium rounded-[7px] transition-colors cursor-pointer ${
                  (config.radius ?? '999px') === opt.value
                    ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[11.5px] font-medium text-[var(--text-secondary)]">
            Intensidade da luz
          </span>
          <div className="inline-flex bg-[var(--surface-1)] border border-[var(--border-subtle)] p-0.5 rounded-[10px]">
            {INTENSITY_OPTS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChangeConfig({ ...config, intensity: opt.value })}
                className={`flex-1 py-1 px-2 text-xs font-medium rounded-[7px] transition-colors cursor-pointer ${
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

        <div className="flex flex-col gap-1.5">
          <span className="text-[11.5px] font-medium text-[var(--text-secondary)]">
            Velocidade do giro
          </span>
          <div className="inline-flex bg-[var(--surface-1)] border border-[var(--border-subtle)] p-0.5 rounded-[10px]">
            {SPEED_OPTS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChangeConfig({ ...config, speed: opt.value })}
                className={`flex-1 py-1 px-2 text-xs font-medium rounded-[7px] transition-colors cursor-pointer ${
                  (config.speed ?? '3.6s') === opt.value
                    ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[var(--border-subtle)]">
        <span className="text-xs font-medium text-[var(--text-muted)]">
          100% CSS (@property)
        </span>
        <div className="inline-flex flex-wrap items-center gap-2">
          {onToggleSave && (
            <button
              type="button"
              aria-pressed={isSaved}
              onClick={() => onToggleSave(item, config)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer active:scale-[0.97] ${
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
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
          >
            Código
          </button>
          <button
            type="button"
            onClick={() => onCopy(item, config)}
            className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] border border-[var(--text-primary)] hover:opacity-90 active:scale-[0.97] transition-all cursor-pointer"
          >
            Copiar
          </button>
        </div>
      </div>
    </div>
  );
};
