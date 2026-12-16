import React, { useState } from 'react';
import { ThemeMode } from '../types/catalog';
import { CustomizerPreset, SessionCustomizerState } from '../types/session';
import { BUILT_IN_PALETTE_PRESETS, BuiltInPalettePreset } from '../utils/sessionStorage';

type ControlTab = 'appearance' | 'geometry' | 'content' | 'presets';

interface SessionCustomizerControlsProps {
  theme: ThemeMode;
  customizer: SessionCustomizerState;
  customPresets: CustomizerPreset[];
  onChangeTheme: (next: ThemeMode) => void;
  onChangeCustomizer: (updater: (prev: SessionCustomizerState) => SessionCustomizerState) => void;
  onResetCustomizer: () => void;
  onApplyBuiltInPalette: (preset: BuiltInPalettePreset) => void;
  onSavePreset: (name: string) => void;
  onApplyPreset: (preset: CustomizerPreset) => void;
  onDeletePreset: (id: string) => void;
}

export const SessionCustomizerControls: React.FC<SessionCustomizerControlsProps> = ({
  theme,
  customizer,
  customPresets,
  onChangeTheme,
  onChangeCustomizer,
  onResetCustomizer,
  onApplyBuiltInPalette,
  onSavePreset,
  onApplyPreset,
  onDeletePreset,
}) => {
  const [activeTab, setActiveTab] = useState<ControlTab>('appearance');
  const [presetName, setPresetName] = useState('');

  const updateField = <K extends keyof SessionCustomizerState>(
    key: K,
    value: SessionCustomizerState[K]
  ) => {
    onChangeCustomizer((prev) => ({ ...prev, [key]: value }));
  };

  const handleSavePresetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = presetName.trim() || `Preset ${customPresets.length + 1}`;
    onSavePreset(trimmed);
    setPresetName('');
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Customizador ao Vivo
        </span>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Tema base da prévia"
            className="inline-flex bg-[var(--surface-2)] border border-[var(--border-subtle)] p-0.5 rounded-lg"
          >
            {(['dark', 'light'] as ThemeMode[]).map((tMode) => (
              <button
                key={tMode}
                type="button"
                onClick={() => onChangeTheme(tMode)}
                className={`px-2 py-0.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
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
            onClick={onResetCustomizer}
            className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer whitespace-nowrap"
          >
            Restaurar
          </button>
        </div>
      </div>

      {/* Control Section Tabs */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)]">
        {(
          [
            { id: 'appearance', label: 'Cores' },
            { id: 'geometry', label: 'Efeitos' },
            { id: 'content', label: 'Textos' },
            { id: 'presets', label: 'Presets' },
          ] as { id: ControlTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`py-1.5 px-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: APARÊNCIA & CORES */}
      {activeTab === 'appearance' && (
        <div className="flex flex-col gap-3">
          {/* Quick Palette Presets */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[var(--text-muted)]">
              Paletas rápidas
            </span>
            <div className="grid grid-cols-5 gap-1.5 flex-1 max-w-[340px]">
              {BUILT_IN_PALETTE_PRESETS.map((preset) => {
                const isActive =
                  customizer.glintColor.toLowerCase() === preset.glintColor.toLowerCase() &&
                  customizer.compBg.toLowerCase() === preset.compBg.toLowerCase();
                return (
                  <button
                    key={preset.id}
                    type="button"
                    title={preset.name}
                    aria-label={`Aplicar paleta ${preset.name}`}
                    onClick={() => onApplyBuiltInPalette(preset)}
                    className={`h-7 rounded-lg border flex items-center justify-center gap-1 cursor-pointer transition-transform active:scale-95 ${
                      isActive
                        ? 'border-[var(--text-primary)] ring-1 ring-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                    }`}
                    style={{ backgroundColor: preset.pageBg }}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white/20"
                      style={{ backgroundColor: preset.compBg }}
                    />
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: preset.glintColor }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Individual Color Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(
              [
                { key: 'glintColor', label: 'Cor do Reflexo / Destaque' },
                { key: 'compBg', label: 'Superfície dos Blocos' },
                { key: 'pageBg', label: 'Fundo da Seção' },
                { key: 'textPrimary', label: 'Texto Principal' },
                { key: 'textSecondary', label: 'Texto Secundário' },
              ] as {
                key: 'glintColor' | 'compBg' | 'pageBg' | 'textPrimary' | 'textSecondary';
                label: string;
              }[]
            ).map((field) => (
              <label
                key={field.key}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] cursor-pointer transition-colors"
              >
                <span className="text-xs text-[var(--text-secondary)] truncate">{field.label}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-[11px] text-[var(--text-primary)] uppercase tabular-nums">
                    {customizer[field.key]}
                  </span>
                  <input
                    type="color"
                    value={customizer[field.key]}
                    onChange={(e) => updateField(field.key, e.target.value)}
                    aria-label={field.label}
                    className="w-7 h-6 rounded-md border border-[var(--border-strong)] bg-transparent cursor-pointer p-0.5"
                  />
                </div>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: GEOMETRIA & EFEITOS */}
      {activeTab === 'geometry' && (
        <div className="flex flex-col gap-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* Border Radius */}
            <div className="flex flex-col gap-1.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[var(--text-secondary)]">Arredondamento</span>
                <span className="font-mono text-[11px] text-[var(--text-primary)] tabular-nums">
                  {customizer.radiusMode === 'pill' ? 'Pílula (999px)' : `${customizer.radiusPx}px`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onChangeCustomizer((prev) => ({
                      ...prev,
                      radiusMode: prev.radiusMode === 'pill' ? 'custom' : 'pill',
                    }))
                  }
                  className={`px-2 py-0.5 text-[11px] font-medium rounded-md border cursor-pointer whitespace-nowrap transition-colors ${
                    customizer.radiusMode === 'pill'
                      ? 'bg-[var(--text-primary)] text-[var(--page-bg)] border-[var(--text-primary)]'
                      : 'bg-[var(--surface-1)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Pílula
                </button>
                <input
                  type="range"
                  min={0}
                  max={32}
                  step={2}
                  value={customizer.radiusPx}
                  aria-label="Arredondamento em pixels"
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    onChangeCustomizer((prev) => ({
                      ...prev,
                      radiusMode: 'custom',
                      radiusPx: val,
                    }));
                  }}
                  className="flex-1 accent-[var(--text-primary)] cursor-pointer"
                />
              </div>
            </div>

            {/* Border Thickness */}
            <div className="flex flex-col gap-1.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Espessura da Borda</span>
                <span className="font-mono text-[11px] text-[var(--text-primary)] tabular-nums">
                  {customizer.borderThickness.toFixed(1)}px
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={3}
                step={0.5}
                value={customizer.borderThickness}
                aria-label="Espessura da borda"
                onChange={(e) => updateField('borderThickness', Number(e.target.value))}
                className="w-full accent-[var(--text-primary)] cursor-pointer"
              />
            </div>

            {/* Glint Intensity */}
            <div className="flex flex-col gap-1.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Intensidade do Brilho</span>
                <span className="font-mono text-[11px] text-[var(--text-primary)] tabular-nums">
                  {Math.round(customizer.glintIntensity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.25}
                max={1}
                step={0.05}
                value={customizer.glintIntensity}
                aria-label="Intensidade do brilho"
                onChange={(e) => updateField('glintIntensity', Number(e.target.value))}
                className="w-full accent-[var(--text-primary)] cursor-pointer"
              />
            </div>

            {/* Animation Speed */}
            <div className="flex flex-col gap-1.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Velocidade da Animação</span>
                <span className="font-mono text-[11px] text-[var(--text-primary)] tabular-nums">
                  {customizer.glintSpeed.toFixed(1)}s
                </span>
              </div>
              <input
                type="range"
                min={1.4}
                max={8}
                step={0.2}
                value={customizer.glintSpeed}
                aria-label="Velocidade da animação"
                onChange={(e) => updateField('glintSpeed', Number(e.target.value))}
                className="w-full accent-[var(--text-primary)] cursor-pointer"
              />
            </div>
          </div>

          {/* Behavior Toggles */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => updateField('compactMode', !customizer.compactMode)}
              className={`px-2.5 py-2 text-xs font-medium rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                customizer.compactMode
                  ? 'bg-[var(--surface-hover)] border-[var(--text-primary)] text-[var(--text-primary)]'
                  : 'bg-[var(--surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {customizer.compactMode ? 'Espaço: Compacto' : 'Espaço: Amplo'}
            </button>

            <button
              type="button"
              onClick={() => updateField('showBlockLabels', !customizer.showBlockLabels)}
              className={`px-2.5 py-2 text-xs font-medium rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                customizer.showBlockLabels
                  ? 'bg-[var(--surface-hover)] border-[var(--text-primary)] text-[var(--text-primary)]'
                  : 'bg-[var(--surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {customizer.showBlockLabels ? 'Rótulos: Visíveis' : 'Rótulos: Ocultos'}
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: CONTEÚDO & LINKS */}
      {activeTab === 'content' && (
        <div className="flex flex-col gap-2.5">
          <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
            Atualize títulos, botões, links e WhatsApp diretamente na prévia e no código exportado. Deixe vazio para manter o padrão nativo.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(
              [
                {
                  key: 'headlineTitle',
                  label: 'Título / Headline Principal',
                  placeholder: 'Ex.: Interfaces escuras de alta conversão',
                },
                {
                  key: 'ctaLabel',
                  label: 'Texto do Botão (CTA)',
                  placeholder: 'Ex.: Começar agora',
                },
                {
                  key: 'ctaHref',
                  label: 'Link do CTA',
                  placeholder: 'Ex.: #oferta ou https://seusite.com',
                },
                {
                  key: 'waPhone',
                  label: 'WhatsApp (DDI + DDD + Número)',
                  placeholder: 'Ex.: 5511999998888',
                },
                {
                  key: 'waMessage',
                  label: 'Mensagem Inicial WhatsApp',
                  placeholder: 'Ex.: Olá! Quero saber mais sobre o plano.',
                },
                {
                  key: 'voucherCode',
                  label: 'Código / Cupom',
                  placeholder: 'Ex.: STUDIO30',
                },
              ] as {
                key:
                  | 'headlineTitle'
                  | 'ctaLabel'
                  | 'ctaHref'
                  | 'waPhone'
                  | 'waMessage'
                  | 'voucherCode';
                label: string;
                placeholder: string;
              }[]
            ).map((field) => (
              <div key={field.key} className="flex flex-col gap-1">
                <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                  {field.label}
                </label>
                <input
                  type="text"
                  value={customizer[field.key]}
                  onChange={(e) => updateField(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)]"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PRESETS SALVOS */}
      {activeTab === 'presets' && (
        <div className="flex flex-col gap-3">
          <form onSubmit={handleSavePresetSubmit} className="flex items-center gap-1.5">
            <input
              type="text"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder="Nome do preset (ex.: Ouro Black)"
              aria-label="Nome do novo preset de tokens"
              className="flex-1 min-w-0 px-2.5 py-1.5 text-xs rounded-lg bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)]"
            />
            <button
              type="submit"
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              + Salvar
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                Paletas Nativas
              </span>
              <div className="flex flex-col gap-1.5 max-h-[175px] overflow-y-auto pr-0.5 sidebar-scroll-area">
                {BUILT_IN_PALETTE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onApplyBuiltInPalette(preset)}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-left cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0"
                        style={{ background: preset.glintColor }}
                      />
                      <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                        {preset.name}
                      </span>
                    </div>
                    <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                      {preset.theme === 'light' ? 'Claro' : 'Escuro'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                Meus Presets ({customPresets.length})
              </span>
              {customPresets.length > 0 ? (
                <div className="flex flex-col gap-1.5 max-h-[175px] overflow-y-auto pr-0.5 sidebar-scroll-area">
                  {customPresets.map((preset) => (
                    <div
                      key={preset.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)]"
                    >
                      <button
                        type="button"
                        onClick={() => onApplyPreset(preset)}
                        className="flex-1 min-w-0 flex items-center gap-2 text-left cursor-pointer"
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0"
                          style={{ backgroundColor: preset.state.glintColor }}
                        />
                        <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                          {preset.name}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePreset(preset.id)}
                        aria-label={`Excluir preset ${preset.name}`}
                        className="px-1.5 py-0.5 text-xs text-[var(--text-muted)] hover:text-red-400 cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="px-3 py-4 rounded-xl bg-[var(--surface-2)] border border-dashed border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)] text-center">
                  Salve suas combinações de cores e efeitos para reutilizar rapidamente.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
