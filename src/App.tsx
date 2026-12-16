import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { CodeInspectorModal } from './components/CodeInspectorModal';
import { FeaturedButtonStudio } from './components/FeaturedButtonStudio';
import { LivePopupOverlay } from './components/LivePopupOverlay';
import { NavbarSimulatorModal } from './components/NavbarSimulatorModal';
import { SessionManagerPopover } from './components/SessionManagerPopover';
import { SessionWorkspaceView } from './components/SessionWorkspaceView';
import { VirtualizedGrid } from './components/VirtualizedGrid';
import { CATEGORIES, NATIVE_COMPONENTS } from './data/catalog';
import {
  CategoryId,
  ComponentConfig,
  ComponentItem,
  TechFilter,
  ThemeMode,
} from './types/catalog';
import {
  CustomizerPreset,
  ProjectSession,
  SessionCustomizerState,
  SessionsStoreState,
} from './types/session';
import {
  copyToClipboard,
  generateComponentSnippet,
  generateCustomizedSnippet,
  generateProjectBundle,
} from './utils/codeGenerator';
import { buildSearchIndex, querySearchIndex } from './utils/searchIndex';
import {
  BuiltInPalettePreset,
  createPresetId,
  createSessionId,
  DEFAULT_STUDIO_CONFIG,
  getDefaultCustomizerState,
  loadSessionsState,
  saveSessionsState,
} from './utils/sessionStorage';

const TECH_OPTIONS: { label: string; value: TechFilter }[] = [
  { label: 'Todos', value: 'all' },
  { label: '100% CSS', value: 'css' },
  { label: 'CSS + JS', value: 'js' },
];

export default function App() {
  const [sessionsState, setSessionsState] = useState<SessionsStoreState>(() => {
    const loaded = loadSessionsState();
    const validKeys = new Set(NATIVE_COMPONENTS.map((c) => c.templateKey));
    return {
      ...loaded,
      sessions: loaded.sessions.map((s) => ({
        ...s,
        items: s.items.filter((it) => validKeys.has(it.templateKey)),
      })),
    };
  });

  const activeSession = useMemo<ProjectSession>(
    () =>
      sessionsState.sessions.find((s) => s.id === sessionsState.activeSessionId) ??
      sessionsState.sessions[0],
    [sessionsState]
  );

  const [theme, setTheme] = useState<ThemeMode>(() => activeSession.theme);
  const [studioConfig, setStudioConfig] = useState<ComponentConfig>(
    () => activeSession.studioConfig ?? DEFAULT_STUDIO_CONFIG
  );
  const [viewMode, setViewMode] = useState<'catalog' | 'session'>('catalog');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('buttons');
  const [techFilter, setTechFilter] = useState<TechFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const deferredQuery = useDeferredValue(searchQuery);

  const [inspectorState, setInspectorState] = useState<
    | { kind: 'component'; item: ComponentItem; config: ComponentConfig }
    | { kind: 'project'; title: string; code: string }
    | null
  >(null);

  const [simulatorState, setSimulatorState] = useState<{
    item: ComponentItem;
    config: ComponentConfig;
  } | null>(null);

  const [simulatedPopupState, setSimulatedPopupState] = useState<{
    item: ComponentItem;
    config: ComponentConfig;
  } | null>(null);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [mountedCount, setMountedCount] = useState(0);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Persist sessions & presets automatically to localStorage
  useEffect(() => {
    saveSessionsState(sessionsState);
  }, [sessionsState]);

  const handleThemeChange = useCallback((nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    setSessionsState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) => {
        if (s.id !== prev.activeSessionId) return s;
        const prevDefaults = getDefaultCustomizerState(s.theme);
        const nextDefaults = getDefaultCustomizerState(nextTheme);
        const cur = s.customizer ?? prevDefaults;
        const syncColor = (val: string, oldDef: string, newDef: string) =>
          val.toLowerCase() === oldDef.toLowerCase() ? newDef : val;

        return {
          ...s,
          theme: nextTheme,
          customizer: {
            ...cur,
            glintColor: syncColor(cur.glintColor, prevDefaults.glintColor, nextDefaults.glintColor),
            compBg: syncColor(cur.compBg, prevDefaults.compBg, nextDefaults.compBg),
            pageBg: syncColor(cur.pageBg, prevDefaults.pageBg, nextDefaults.pageBg),
            textPrimary: syncColor(
              cur.textPrimary,
              prevDefaults.textPrimary,
              nextDefaults.textPrimary
            ),
            textSecondary: syncColor(
              cur.textSecondary,
              prevDefaults.textSecondary,
              nextDefaults.textSecondary
            ),
          },
          updatedAt: Date.now(),
        };
      }),
    }));
  }, []);

  const handleStudioConfigChange = useCallback((nextConfig: ComponentConfig) => {
    setStudioConfig(nextConfig);
    setSessionsState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === prev.activeSessionId
          ? { ...s, studioConfig: nextConfig, updatedAt: Date.now() }
          : s
      ),
    }));
  }, []);

  const handleChangeCustomizer = useCallback(
    (updater: (prev: SessionCustomizerState) => SessionCustomizerState) => {
      setSessionsState((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) => {
          if (s.id !== prev.activeSessionId) return s;
          const base = s.customizer ?? getDefaultCustomizerState(s.theme);
          const next = updater(base);
          return {
            ...s,
            customizer: next,
            updatedAt: Date.now(),
          };
        }),
      }));
    },
    []
  );

  const handleResetCustomizer = useCallback(() => {
    setSessionsState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) => {
        if (s.id !== prev.activeSessionId) return s;
        return {
          ...s,
          customizer: getDefaultCustomizerState(s.theme),
          updatedAt: Date.now(),
        };
      }),
    }));
    showToast('Tokens restaurados para o padrão nativo.');
  }, [showToast]);

  const handleApplyBuiltInPalette = useCallback(
    (preset: BuiltInPalettePreset) => {
      setTheme(preset.theme);
      setSessionsState((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) => {
          if (s.id !== prev.activeSessionId) return s;
          const cur = s.customizer ?? getDefaultCustomizerState(preset.theme);
          return {
            ...s,
            theme: preset.theme,
            customizer: {
              ...cur,
              glintColor: preset.glintColor,
              compBg: preset.compBg,
              pageBg: preset.pageBg,
              textPrimary: preset.textPrimary,
              textSecondary: preset.textSecondary,
            },
            updatedAt: Date.now(),
          };
        }),
      }));
      showToast(`Paleta "${preset.name}" aplicada!`);
    },
    [showToast]
  );

  const handleSavePreset = useCallback(
    (name: string) => {
      const currentState =
        activeSession.customizer ?? getDefaultCustomizerState(activeSession.theme);
      const created: CustomizerPreset = {
        id: createPresetId(),
        name,
        theme: activeSession.theme,
        state: { ...currentState },
        createdAt: Date.now(),
      };
      setSessionsState((prev) => ({
        ...prev,
        customPresets: [created, ...(prev.customPresets ?? [])],
      }));
      showToast(`Preset "${name}" salvo!`);
    },
    [activeSession, showToast]
  );

  const handleApplyPreset = useCallback(
    (preset: CustomizerPreset) => {
      setTheme(preset.theme);
      setSessionsState((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) =>
          s.id === prev.activeSessionId
            ? {
                ...s,
                theme: preset.theme,
                customizer: { ...preset.state },
                updatedAt: Date.now(),
              }
            : s
        ),
      }));
      showToast(`Preset "${preset.name}" aplicado!`);
    },
    [showToast]
  );

  const handleDeletePreset = useCallback(
    (presetId: string) => {
      setSessionsState((prev) => ({
        ...prev,
        customPresets: (prev.customPresets ?? []).filter((p) => p.id !== presetId),
      }));
      showToast('Preset removido.');
    },
    [showToast]
  );

  // Sync theme attributes & studio CSS custom properties on document root
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
      root.classList.remove('dark');
    } else {
      root.removeAttribute('data-theme');
      root.classList.add('dark');
    }

    const intensity = studioConfig.intensity ?? 'medium';
    const isLight = theme === 'light';
    const peak = isLight
      ? { subtle: 'rgba(0,0,0,0.28)', medium: 'rgba(0,0,0,0.55)', strong: 'rgba(0,0,0,0.88)' }[intensity]
      : { subtle: 'rgba(255,255,255,0.45)', medium: 'rgba(255,255,255,0.85)', strong: 'rgba(255,255,255,1)' }[intensity];
    const secondary = isLight
      ? { subtle: 'rgba(0,0,0,0.08)', medium: 'rgba(0,0,0,0.16)', strong: 'rgba(0,0,0,0.28)' }[intensity]
      : { subtle: 'rgba(255,255,255,0.10)', medium: 'rgba(255,255,255,0.22)', strong: 'rgba(255,255,255,0.40)' }[intensity];

    root.style.setProperty('--btn-radius', studioConfig.radius ?? '999px');
    root.style.setProperty('--glint-duration', studioConfig.speed ?? '3.6s');
    root.style.setProperty('--glint-peak', peak);
    root.style.setProperty('--glint-secondary', secondary);
  }, [theme, studioConfig]);

  // Global keyboard shortcuts: Cmd/Ctrl+K to focus search, Escape to clear search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (
        e.key === 'Escape' &&
        !inspectorState &&
        !simulatorState &&
        document.activeElement === searchInputRef.current &&
        searchQuery
      ) {
        setSearchQuery('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectorState, simulatorState, searchQuery]);

  // Build catalog & inverted search index (unique components only)
  const catalogItems = NATIVE_COMPONENTS;
  const catalogMap = useMemo(() => {
    const map = new Map<string, ComponentItem>();
    for (const item of catalogItems) {
      map.set(item.templateKey, item);
    }
    return map;
  }, [catalogItems]);

  const featuredItem = useMemo(
    () => catalogItems.find((i) => i.isFeaturedStudio) ?? catalogItems[0],
    [catalogItems]
  );
  const searchIndex = useMemo(() => buildSearchIndex(catalogItems), [catalogItems]);

  const isViewingSession = viewMode === 'session' && !deferredQuery.trim();
  const effectiveCategory: CategoryId = deferredQuery.trim() ? 'all' : activeCategory;

  const queryResult = useMemo(
    () => querySearchIndex(searchIndex, deferredQuery, effectiveCategory, techFilter),
    [searchIndex, deferredQuery, effectiveCategory, techFilter]
  );

  const showStudio =
    !isViewingSession &&
    effectiveCategory === 'buttons' &&
    !deferredQuery.trim() &&
    techFilter !== 'js';

  const gridItems = useMemo(
    () =>
      showStudio
        ? queryResult.items.filter((i) => !i.isFeaturedStudio)
        : queryResult.items,
    [queryResult.items, showStudio]
  );

  const activeCategoryMeta = useMemo(
    () => CATEGORIES.find((c) => c.id === effectiveCategory) ?? CATEGORIES[0],
    [effectiveCategory]
  );

  const savedItemIds = useMemo(
    () => new Set(activeSession.items.map((i) => i.id)),
    [activeSession.items]
  );

  const handleSelectSession = useCallback(
    (sessionId: string) => {
      const target = sessionsState.sessions.find((s) => s.id === sessionId);
      if (!target) return;
      setSessionsState((prev) => ({ ...prev, activeSessionId: sessionId }));
      setTheme(target.theme);
      setStudioConfig(target.studioConfig ?? DEFAULT_STUDIO_CONFIG);
      showToast(`Sessão "${target.name}" ativada.`);
    },
    [sessionsState.sessions, showToast]
  );

  const handleCreateSession = useCallback(
    (name: string) => {
      const created: ProjectSession = {
        id: createSessionId(),
        name,
        theme,
        studioConfig: { ...studioConfig },
        customizer: getDefaultCustomizerState(theme),
        items: [],
        updatedAt: Date.now(),
      };
      setSessionsState((prev) => ({
        ...prev,
        activeSessionId: created.id,
        sessions: [created, ...prev.sessions],
      }));
      showToast(`Sessão "${name}" criada!`);
    },
    [theme, studioConfig, showToast]
  );

  const handleRenameSession = useCallback(
    (sessionId: string, newName: string) => {
      setSessionsState((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) =>
          s.id === sessionId ? { ...s, name: newName, updatedAt: Date.now() } : s
        ),
      }));
      showToast(`Sessão renomeada para "${newName}".`);
    },
    [showToast]
  );

  const handleDuplicateSession = useCallback(
    (sessionId: string) => {
      const source = sessionsState.sessions.find((s) => s.id === sessionId);
      if (!source) return;
      const copy: ProjectSession = {
        ...source,
        id: createSessionId(),
        name: `${source.name} (Cópia)`,
        studioConfig: { ...source.studioConfig },
        customizer: source.customizer
          ? { ...source.customizer }
          : getDefaultCustomizerState(source.theme),
        items: source.items.map((it) => ({ ...it, config: { ...it.config } })),
        updatedAt: Date.now(),
      };
      setSessionsState((prev) => ({
        ...prev,
        activeSessionId: copy.id,
        sessions: [copy, ...prev.sessions],
      }));
      setTheme(copy.theme);
      setStudioConfig(copy.studioConfig);
      showToast(`Sessão duplicada como "${copy.name}".`);
    },
    [sessionsState.sessions, showToast]
  );

  const handleDeleteSession = useCallback(
    (sessionId: string) => {
      if (sessionsState.sessions.length <= 1) return;
      const remaining = sessionsState.sessions.filter((s) => s.id !== sessionId);
      const nextActive =
        sessionsState.activeSessionId === sessionId ? remaining[0] : activeSession;
      setSessionsState((prev) => ({
        ...prev,
        activeSessionId: nextActive.id,
        sessions: remaining,
      }));
      if (sessionsState.activeSessionId === sessionId) {
        setTheme(nextActive.theme);
        setStudioConfig(nextActive.studioConfig ?? DEFAULT_STUDIO_CONFIG);
      }
      showToast('Sessão excluída.');
    },
    [sessionsState, activeSession, showToast]
  );

  const handleToggleSaveItem = useCallback(
    (item: ComponentItem, config: ComponentConfig) => {
      const exists = activeSession.items.some((i) => i.id === item.id);
      setSessionsState((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) => {
          if (s.id !== prev.activeSessionId) return s;
          if (s.items.some((i) => i.id === item.id)) {
            return {
              ...s,
              items: s.items.filter((i) => i.id !== item.id),
              updatedAt: Date.now(),
            };
          }
          return {
            ...s,
            items: [
              ...s.items,
              {
                id: item.id,
                templateKey: item.templateKey,
                config: { ...config },
                addedAt: Date.now(),
                enabled: true,
              },
            ],
            updatedAt: Date.now(),
          };
        }),
      }));
      showToast(
        exists
          ? `"${item.title}" removido de "${activeSession.name}".`
          : `"${item.title}" salvo em "${activeSession.name}"!`
      );
    },
    [activeSession.items, activeSession.name, showToast]
  );

  const handleToggleSessionItemEnabled = useCallback((id: string) => {
    setSessionsState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === prev.activeSessionId
          ? {
              ...s,
              items: s.items.map((it) =>
                it.id === id ? { ...it, enabled: it.enabled === false ? true : false } : it
              ),
              updatedAt: Date.now(),
            }
          : s
      ),
    }));
  }, []);

  const handleMoveSessionItem = useCallback((index: number, direction: -1 | 1) => {
    setSessionsState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) => {
        if (s.id !== prev.activeSessionId) return s;
        const target = index + direction;
        if (target < 0 || target >= s.items.length) return s;
        const nextItems = [...s.items];
        const [moved] = nextItems.splice(index, 1);
        nextItems.splice(target, 0, moved);
        return { ...s, items: nextItems, updatedAt: Date.now() };
      }),
    }));
  }, []);

  const handleRemoveSessionItem = useCallback(
    (id: string) => {
      setSessionsState((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) =>
          s.id === prev.activeSessionId
            ? { ...s, items: s.items.filter((i) => i.id !== id), updatedAt: Date.now() }
            : s
        ),
      }));
      showToast('Bloco removido da sessão.');
    },
    [showToast]
  );

  const handleInspect = useCallback((item: ComponentItem, config: ComponentConfig) => {
    setInspectorState({ kind: 'component', item, config });
  }, []);

  const handleCopy = useCallback(
    async (item: ComponentItem, config: ComponentConfig) => {
      const code = isViewingSession
        ? generateCustomizedSnippet(
            item.templateKey,
            theme,
            config,
            activeSession.customizer
          )
        : generateComponentSnippet(item.templateKey, theme, config);
      const ok = await copyToClipboard(code);
      showToast(ok ? `Código de "${item.title}" copiado!` : 'Não foi possível copiar automaticamente.');
    },
    [isViewingSession, activeSession.customizer, theme, showToast]
  );

  const handleCopyProjectBundle = useCallback(async () => {
    const enabledCount = activeSession.items.filter((i) => i.enabled !== false).length;
    const html = generateProjectBundle(activeSession, catalogMap, activeSession.customizer);
    const ok = await copyToClipboard(html);
    showToast(
      ok
        ? `Projeto "${activeSession.name}" (${enabledCount} blocos ativos) copiado!`
        : 'Não foi possível copiar automaticamente.'
    );
  }, [activeSession, catalogMap, showToast]);

  const handleDownloadProjectBundle = useCallback(() => {
    const html = generateProjectBundle(activeSession, catalogMap, activeSession.customizer);
    const slug =
      activeSession.name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'projeto-ui';
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Arquivo ${slug}.html baixado!`);
  }, [activeSession, catalogMap, showToast]);

  const handleInspectProjectBundle = useCallback(() => {
    const enabledCount = activeSession.items.filter((i) => i.enabled !== false).length;
    const html = generateProjectBundle(activeSession, catalogMap, activeSession.customizer);
    setInspectorState({
      kind: 'project',
      title: `${activeSession.name} · Código Unificado (${enabledCount} blocos ativos)`,
      code: html,
    });
  }, [activeSession, catalogMap]);

  const handlePreviewNav = useCallback((item: ComponentItem, config: ComponentConfig) => {
    setSimulatorState({ item, config });
  }, []);

  const handleSimulatePopup = useCallback((item: ComponentItem, config: ComponentConfig) => {
    setSimulatedPopupState({ item, config });
  }, []);

  const inspectorCode = useMemo(() => {
    if (!inspectorState) return '';
    if (inspectorState.kind === 'project') return inspectorState.code;
    return isViewingSession
      ? generateCustomizedSnippet(
          inspectorState.item.templateKey,
          theme,
          inspectorState.config,
          activeSession.customizer
        )
      : generateComponentSnippet(
          inspectorState.item.templateKey,
          theme,
          inspectorState.config
        );
  }, [inspectorState, isViewingSession, activeSession.customizer, theme]);

  const inspectorTitle = useMemo(() => {
    if (!inspectorState) return '';
    return inspectorState.kind === 'project'
      ? inspectorState.title
      : `${inspectorState.item.title} · Código`;
  }, [inspectorState]);

  const handleSelectCategory = useCallback((catId: CategoryId) => {
    setViewMode('catalog');
    setActiveCategory(catId);
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenSessionView = useCallback(() => {
    setViewMode('session');
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleResetFilters = useCallback(() => {
    setViewMode('catalog');
    setSearchQuery('');
    setTechFilter('all');
    setActiveCategory('all');
  }, []);

  const singleColumnMode =
    !deferredQuery.trim() &&
    (effectiveCategory === 'navigation' ||
      effectiveCategory === 'banners' ||
      effectiveCategory === 'heroes' ||
      effectiveCategory === 'quiz-funnels' ||
      effectiveCategory === 'authority-logos' ||
      effectiveCategory === 'lead-forms' ||
      effectiveCategory === 'footers' ||
      effectiveCategory === 'comparisons');

  const totalDisplayed = gridItems.length + (showStudio ? 1 : 0);
  const effectiveMountedCount = (gridItems.length === 0 ? 0 : mountedCount) + (showStudio ? 1 : 0);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--page-bg)] text-[var(--text-primary)]">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-40 bg-[var(--page-bg)]/88 backdrop-blur-xl border-b border-[var(--border-subtle)]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Search */}
          <div className="flex-1 min-w-0 max-w-[460px] relative">
            <svg
              className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              ref={searchInputRef}
              id="global-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar componente, efeito ou estilo..."
              aria-label="Buscar componentes"
              className="w-full pl-9 pr-14 py-2 text-[13px] rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)] transition-colors"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Limpar
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)] bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-md absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                ⌘K
              </kbd>
            )}
          </div>

          {/* Right Controls: Session Manager + Theme */}
          <div className="flex items-center gap-2 shrink-0">
            <SessionManagerPopover
              sessions={sessionsState.sessions}
              activeSession={activeSession}
              onSelectSession={handleSelectSession}
              onCreateSession={handleCreateSession}
              onRenameSession={handleRenameSession}
              onDuplicateSession={handleDuplicateSession}
              onDeleteSession={handleDeleteSession}
              onOpenWorkspace={handleOpenSessionView}
            />

            <div className="inline-flex bg-[var(--surface-1)] border border-[var(--border-subtle)] p-0.5 rounded-full">
              {(['dark', 'light'] as ThemeMode[]).map((tMode) => (
                <button
                  key={tMode}
                  type="button"
                  onClick={() => handleThemeChange(tMode)}
                  className={`px-2.5 sm:px-3 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                    theme === tMode
                      ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tMode === 'dark' ? 'Escuro' : 'Claro'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Category Bar */}
        <div className="lg:hidden border-t border-[var(--border-subtle)] px-4 py-2 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={handleOpenSessionView}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
              isViewingSession
                ? 'bg-[var(--text-primary)] border-[var(--text-primary)] text-[var(--page-bg)]'
                : 'bg-[var(--surface-2)] border-[var(--border-strong)] text-[var(--text-primary)]'
            }`}
          >
            <span>Minha Sessão</span>
            <span className="text-[11px] opacity-80 tabular-nums">{activeSession.items.length}</span>
          </button>

          {CATEGORIES.map((cat) => {
            const count =
              cat.id === 'all' ? queryResult.totalMatches : queryResult.categoryCounts[cat.id];
            const active = !isViewingSession && effectiveCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[var(--surface-hover)] border-[var(--border-strong)] text-[var(--text-primary)]'
                    : 'bg-transparent border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                <span>{cat.label}</span>
                <span className="text-[11px] text-[var(--text-muted)] tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-6 flex gap-7">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col gap-4 w-[240px] shrink-0 sticky top-[5.25rem] self-start max-h-[calc(100vh-6rem)]">
          {/* Highlighted Current Project Session Entry */}
          <div className="flex flex-col gap-1.5 shrink-0">
            <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Projeto Atual
            </span>
            <button
              type="button"
              onClick={handleOpenSessionView}
              className={`sidebar-session-btn w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-colors cursor-pointer ${
                isViewingSession
                  ? 'is-active bg-[var(--surface-2)] text-[var(--text-primary)] border border-transparent'
                  : 'bg-[var(--surface-1)] text-[var(--text-primary)] border border-[var(--border-strong)] hover:bg-[var(--surface-2)]'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-primary)] shrink-0" />
                <span className="truncate">Minha Sessão</span>
              </span>
              <span className="px-1.5 py-0.5 rounded-md bg-[var(--surface-hover)] text-[11px] text-[var(--text-primary)] tabular-nums">
                {activeSession.items.length}
              </span>
            </button>
          </div>

          <nav
            aria-label="Categorias de componentes"
            className="flex flex-col gap-1 flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1 sidebar-scroll-area"
          >
            <span className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] sticky top-0 bg-[var(--page-bg)] z-10 py-0.5">
              Categorias
            </span>
            {CATEGORIES.map((cat) => {
              const count =
                cat.id === 'all' ? queryResult.totalMatches : queryResult.categoryCounts[cat.id];
              const active = !isViewingSession && effectiveCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-colors cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[var(--surface-2)] text-[var(--text-primary)] border border-[var(--border-strong)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-1)] border border-transparent'
                  }`}
                >
                  <span className="truncate">{cat.label}</span>
                  <span className="text-[11.5px] text-[var(--text-muted)] tabular-nums">
                    {count.toLocaleString('pt-BR')}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Compact Performance Readout */}
          <div className="p-3.5 rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col gap-2 shrink-0">
            <span className="text-[11px] font-semibold text-[var(--text-muted)]">
              Desempenho da Grade
            </span>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Nós montados</span>
              <span className="font-medium text-[var(--text-primary)] tabular-nums">
                {effectiveMountedCount} / {totalDisplayed.toLocaleString('pt-BR')}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Busca indexada</span>
              <span className="font-medium text-[var(--text-primary)] tabular-nums">
                {queryResult.elapsedMs.toFixed(2)} ms
              </span>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 flex flex-col gap-6">
          {/* Category Header & Tech Filter */}
          <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
            <div className="flex flex-col gap-1.5">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {deferredQuery.trim()
                  ? `Resultados para "${deferredQuery.trim()}"`
                  : isViewingSession
                  ? `Projeto Atual · ${activeSession.name}`
                  : activeCategoryMeta.title}
              </h1>
              <p className="text-[13px] text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                {deferredQuery.trim()
                  ? 'Filtragem em tempo real usando índice invertido por tokens e prefixos.'
                  : isViewingSession
                  ? 'Organize a ordem dos blocos salvos, ajuste a predefinição visual e exporte o projeto em HTML único.'
                  : activeCategoryMeta.subtitle}
              </p>
              {isViewingSession ? (
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums pt-0.5">
                  <span>
                    {activeSession.items.length}{' '}
                    {activeSession.items.length === 1 ? 'bloco salvo' : 'blocos salvos'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Tema {theme === 'light' ? 'Claro' : 'Escuro'}</span>
                  <span aria-hidden="true">·</span>
                  <span>Salvo no navegador</span>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums pt-0.5">
                  <span>
                    {totalDisplayed.toLocaleString('pt-BR')}{' '}
                    {totalDisplayed === 1 ? 'componente' : 'componentes'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{effectiveMountedCount} renderizados na janela</span>
                  <span aria-hidden="true">·</span>
                  <span>{queryResult.elapsedMs.toFixed(2)} ms</span>
                </div>
              )}
            </div>

            {!isViewingSession && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {/* Tech Filter */}
                <div className="inline-flex bg-[var(--surface-1)] border border-[var(--border-subtle)] p-0.5 rounded-xl">
                  {TECH_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setTechFilter(opt.value)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-[9px] transition-colors cursor-pointer whitespace-nowrap ${
                        techFilter === opt.value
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
          </section>

          {isViewingSession ? (
            <SessionWorkspaceView
              session={activeSession}
              catalogMap={catalogMap}
              theme={theme}
              customPresets={sessionsState.customPresets ?? []}
              onChangeTheme={handleThemeChange}
              onChangeCustomizer={handleChangeCustomizer}
              onResetCustomizer={handleResetCustomizer}
              onApplyBuiltInPalette={handleApplyBuiltInPalette}
              onSavePreset={handleSavePreset}
              onApplyPreset={handleApplyPreset}
              onDeletePreset={handleDeletePreset}
              onToggleItemEnabled={handleToggleSessionItemEnabled}
              onMoveItem={handleMoveSessionItem}
              onRemoveItem={handleRemoveSessionItem}
              onInspectItem={handleInspect}
              onCopyItem={handleCopy}
              onPreviewNav={handlePreviewNav}
              onSimulate={handleSimulatePopup}
              onCopyProjectBundle={handleCopyProjectBundle}
              onDownloadProjectBundle={handleDownloadProjectBundle}
              onInspectProjectBundle={handleInspectProjectBundle}
              onExploreCatalog={() => handleSelectCategory('buttons')}
              onToast={showToast}
            />
          ) : (
            <>
              {/* Featured Studio Card (when viewing Buttons without active search) */}
              {showStudio && featuredItem && (
                <FeaturedButtonStudio
                  item={featuredItem}
                  config={studioConfig}
                  onChangeConfig={handleStudioConfigChange}
                  onInspect={handleInspect}
                  onCopy={handleCopy}
                  isSaved={savedItemIds.has(featuredItem.id)}
                  onToggleSave={handleToggleSaveItem}
                  onToast={showToast}
                />
              )}

              {/* Virtualized Component Grid */}
              {gridItems.length > 0 ? (
                <VirtualizedGrid
                  items={gridItems}
                  singleColumn={singleColumnMode}
                  minColWidth={
                    !deferredQuery.trim() &&
                    (effectiveCategory === 'whatsapp' ||
                      effectiveCategory === 'scroll' ||
                      effectiveCategory === 'scroll-ctas' ||
                      effectiveCategory === 'risk-zero' ||
                      effectiveCategory === 'interactivity')
                      ? 460
                      : !deferredQuery.trim() &&
                        (effectiveCategory === 'pricing' ||
                          effectiveCategory === 'headlines' ||
                          effectiveCategory === 'guarantees' ||
                          effectiveCategory === 'testimonials' ||
                          effectiveCategory === 'popups' ||
                          effectiveCategory === 'faq' ||
                          effectiveCategory === 'bonuses' ||
                          effectiveCategory === 'illustrations' ||
                          effectiveCategory === 'animations' ||
                          effectiveCategory === 'backgrounds')
                      ? 400
                      : undefined
                  }
                  theme={theme}
                  onInspect={handleInspect}
                  onCopy={handleCopy}
                  onPreviewNav={handlePreviewNav}
                  onSimulate={handleSimulatePopup}
                  savedItemIds={savedItemIds}
                  onToggleSave={handleToggleSaveItem}
                  onToast={showToast}
                  onRenderedCountChange={setMountedCount}
                />
              ) : (
                !showStudio && (
                  <div className="py-16 px-6 rounded-[20px] bg-[var(--surface-1)] border border-[var(--border-subtle)] text-center flex flex-col items-center gap-3">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Nenhum componente encontrado
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] max-w-md">
                      Tente ajustar os termos de busca ou remover o filtro de tecnologia ativo.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-1 px-4 py-2 text-xs font-medium rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] hover:opacity-90 cursor-pointer"
                    >
                      Limpar filtros
                    </button>
                  </div>
                )
              )}
            </>
          )}
        </main>
      </div>

      {/* Code Inspector Modal */}
      <CodeInspectorModal
        open={Boolean(inspectorState)}
        title={inspectorTitle}
        code={inspectorCode}
        onClose={() => setInspectorState(null)}
        onCopy={async () => {
          if (!inspectorCode) return;
          const ok = await copyToClipboard(inspectorCode);
          showToast(ok ? 'Código copiado!' : 'Falha ao copiar código.');
        }}
      />

      {/* Interactive Navbar Preview Simulator Modal */}
      <NavbarSimulatorModal
        item={simulatorState?.item ?? null}
        config={simulatorState?.config ?? {}}
        theme={theme}
        onSetTheme={handleThemeChange}
        onClose={() => setSimulatorState(null)}
        onCopy={async () => {
          if (!simulatorState) return;
          const code = generateComponentSnippet(
            simulatorState.item.templateKey,
            theme,
            simulatorState.config
          );
          const ok = await copyToClipboard(code);
          showToast(ok ? `Código de "${simulatorState.item.title}" copiado!` : 'Falha ao copiar.');
        }}
        onToast={showToast}
      />

      {/* Live Conversion Pop-up Simulator Overlay */}
      <LivePopupOverlay
        item={simulatedPopupState?.item ?? null}
        config={simulatedPopupState?.config ?? {}}
        theme={theme}
        onSetTheme={handleThemeChange}
        onClose={() => setSimulatedPopupState(null)}
        onCopy={async () => {
          if (!simulatedPopupState) return;
          const code = generateComponentSnippet(
            simulatedPopupState.item.templateKey,
            theme,
            simulatedPopupState.config
          );
          const ok = await copyToClipboard(code);
          showToast(
            ok ? `Código de "${simulatedPopupState.item.title}" copiado!` : 'Falha ao copiar.'
          );
        }}
        onToast={showToast}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[110] px-4 py-2.5 rounded-xl bg-[var(--text-primary)] text-[var(--page-bg)] text-xs font-medium shadow-xl pointer-events-none"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
