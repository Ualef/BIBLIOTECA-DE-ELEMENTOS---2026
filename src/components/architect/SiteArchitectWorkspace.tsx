import React, { useMemo, useRef, useState } from 'react';
import {
  ArchitectBlock,
  ArchitectGoal,
  ArchitectInputMode,
  ArchitectProject,
} from '../../types/architect';
import { ComponentItem, ThemeMode } from '../../types/catalog';
import { copyToClipboard } from '../../utils/codeGenerator';
import {
  buildConsolidatedCode,
  buildMasterPrompt,
  buildSiteProjectFromIdea,
  buildSiteProjectFromUpload,
  createBlockUid,
  getCategoryLabel,
  getComponentByKey,
  getVariationsForCategory,
  GOAL_OPTIONS,
  IDEA_PRESETS,
} from '../../utils/siteArchitectEngine';
import { ComponentPreviewRenderer } from '../previews/ComponentPreviewRenderer';
import { LibraryPickerModal } from './LibraryPickerModal';
import { SitePreviewModal } from './SitePreviewModal';

interface SiteArchitectWorkspaceProps {
  theme: ThemeMode;
  onSetTheme: (theme: ThemeMode) => void;
  onToast: (msg: string) => void;
}

const SAMPLE_HTML_HINT = `<header><a href="#">NovaClinica</a><nav>Tratamentos | Equipe | Contato</nav></header>
<section>
  <h1>Estética avançada com protocolos personalizados.</h1>
  <p>Avaliação individual com tecnologia de ponta e acompanhamento clínico.</p>
  <button>Agendar avaliação</button>
</section>
<section>
  <h2>Planos e Pacotes</h2>
  <p>Protocolo Essencial a partir de R$ 390/sessão.</p>
</section>`;

export const SiteArchitectWorkspace: React.FC<SiteArchitectWorkspaceProps> = ({
  theme,
  onSetTheme,
  onToast,
}) => {
  const [inputMode, setInputMode] = useState<ArchitectInputMode>('idea');
  const [goal, setGoal] = useState<ArchitectGoal>('venda-direta');
  const [ideaText, setIdeaText] = useState<string>(IDEA_PRESETS[0].prompt);
  const [uploadText, setUploadText] = useState<string>('');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [project, setProject] = useState<ArchitectProject>(() =>
    buildSiteProjectFromIdea(IDEA_PRESETS[0].prompt, 'venda-direta')
  );

  const [expandedPreviewUid, setExpandedPreviewUid] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [insertAfterUid, setInsertAfterUid] = useState<string | null>(null);
  const [sitePreviewOpen, setSitePreviewOpen] = useState(false);
  const [outputTab, setOutputTab] = useState<'prompt' | 'code'>('prompt');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const outputPanelRef = useRef<HTMLElement | null>(null);

  const masterPrompt = useMemo(
    () => buildMasterPrompt(project, theme),
    [project, theme]
  );

  const consolidatedCode = useMemo(
    () => buildConsolidatedCode(project, theme),
    [project, theme]
  );

  const handleGenerateFromIdea = () => {
    const clean = ideaText.trim();
    if (!clean) {
      onToast('Descreva sua ideia ou selecione um exemplo rápido.');
      return;
    }
    const next = buildSiteProjectFromIdea(clean, goal);
    setProject(next);
    setExpandedPreviewUid(null);
    onToast(`Arquitetura gerada com ${next.blocks.length} blocos estratégicos!`);
  };

  const handleAnalyzeUpload = () => {
    const clean = uploadText.trim();
    if (!clean) {
      onToast('Suba um arquivo .html/.txt ou cole a estrutura do site atual.');
      return;
    }
    const next = buildSiteProjectFromUpload(clean, goal);
    setProject(next);
    setExpandedPreviewUid(null);
    onToast(next.diagnostic?.summaryText ?? 'Site analisado e reconstruído!');
  };

  const handleFileRead = async (file: File) => {
    const valid = /\.(html?|txt|md)$/i.test(file.name);
    if (!valid) {
      onToast('Envie um arquivo .html ou .txt válido.');
      return;
    }
    try {
      const content = await file.text();
      setUploadedFileName(file.name);
      setUploadText(content.slice(0, 120000));
      const next = buildSiteProjectFromUpload(content, goal);
      setProject(next);
      onToast(`Arquivo "${file.name}" analisado (${next.blocks.length} blocos gerados).`);
    } catch {
      onToast('Não foi possível ler o arquivo selecionado.');
    }
  };

  const handleMoveBlock = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= project.blocks.length) return;
    setProject((prev) => {
      const nextBlocks = [...prev.blocks];
      const [moved] = nextBlocks.splice(idx, 1);
      nextBlocks.splice(targetIdx, 0, moved);
      return { ...prev, blocks: nextBlocks };
    });
  };

  const handleRemoveBlock = (uid: string) => {
    setProject((prev) => ({
      ...prev,
      blocks: prev.blocks.filter((b) => b.uid !== uid),
    }));
    onToast('Bloco removido — Master Prompt atualizado.');
  };

  const handleSwapVariation = (uid: string, newTemplateKey: string) => {
    const comp = getComponentByKey(newTemplateKey);
    if (!comp) return;
    setProject((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.uid === uid
          ? {
              ...b,
              templateKey: comp.templateKey,
              rationale: `Variação selecionada: ${comp.desc}`,
            }
          : b
      ),
    }));
    onToast(`Variação alterada para "${comp.title}".`);
  };

  const handleCopyChange = (
    uid: string,
    field: 'heading' | 'subtext' | 'cta',
    value: string
  ) => {
    setProject((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.uid === uid
          ? { ...b, adaptedCopy: { ...b.adaptedCopy, [field]: value } }
          : b
      ),
    }));
  };

  const handleInsertComponent = (item: ComponentItem) => {
    const newBlock: ArchitectBlock = {
      uid: createBlockUid(),
      sectionRole: `${getCategoryLabel(item.category)} Adicionado`,
      category: item.category,
      templateKey: item.templateKey,
      rationale: item.desc,
      adaptedCopy: {
        heading: `${item.title} · ${project.brandName}`,
        subtext: item.desc,
        cta: project.primaryCta,
      },
    };

    setProject((prev) => {
      if (!insertAfterUid) {
        return { ...prev, blocks: [...prev.blocks, newBlock] };
      }
      const idx = prev.blocks.findIndex((b) => b.uid === insertAfterUid);
      if (idx === -1) return { ...prev, blocks: [...prev.blocks, newBlock] };
      const copy = [...prev.blocks];
      copy.splice(idx + 1, 0, newBlock);
      return { ...prev, blocks: copy };
    });

    setPickerOpen(false);
    setInsertAfterUid(null);
    onToast(`"${item.title}" inserido na arquitetura!`);
  };

  const handleCopyMasterPrompt = async () => {
    setOutputTab('prompt');
    const ok = await copyToClipboard(masterPrompt);
    onToast(
      ok
        ? 'Master Prompt + códigos completos copiados!'
        : 'Não foi possível copiar automaticamente.'
    );
    outputPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleCopyConsolidatedOnly = async () => {
    setOutputTab('code');
    const ok = await copyToClipboard(consolidatedCode);
    onToast(
      ok
        ? 'Código HTML/CSS/JS consolidado copiado!'
        : 'Não foi possível copiar automaticamente.'
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
        <div className="flex flex-col gap-1.5">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold text-[var(--text-muted)]">
            <span>✦ Arquiteto de Sites</span>
            <span aria-hidden="true">·</span>
            <span>Montador &amp; Recriador Modular</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Planeje, recrie e exporte sites completos com os componentes da biblioteca
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            Descreva uma ideia ou envie o código de um site existente para gerar uma arquitetura estratégica com justificativas, edição modular e Master Prompt com código completo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSitePreviewOpen(true)}
            className="px-3.5 py-2 text-xs font-medium rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer whitespace-nowrap"
          >
            Prévia do Site Completo
          </button>
          <button
            type="button"
            onClick={handleCopyMasterPrompt}
            className="arch-primary-btn px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer whitespace-nowrap"
          >
            <span>Gerar Prompt + Códigos Completos</span>
          </button>
        </div>
      </section>

      {/* 1. Entrada Dupla Inteligente */}
      <section className="arch-glass-panel p-4 sm:p-5 rounded-[20px] flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)]" role="tablist" aria-label="Modo de entrada do Arquiteto">
            <button
              type="button"
              role="tab"
              aria-selected={inputMode === 'idea'}
              onClick={() => setInputMode('idea')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                inputMode === 'idea'
                  ? 'bg-[var(--text-primary)] text-[var(--page-bg)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Criar a partir de uma Ideia
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={inputMode === 'upload'}
              onClick={() => setInputMode('upload')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                inputMode === 'upload'
                  ? 'bg-[var(--text-primary)] text-[var(--page-bg)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Subir / Colar Site Existente
            </button>
          </div>

          <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
            {project.blocks.length} blocos ativos na estrutura
          </span>
        </div>

        {/* Goal Selector (shared across both tabs) */}
        <div className="flex flex-col gap-2">
          <span className="text-[11px] font-semibold text-[var(--text-muted)]">
            Objetivo principal da página
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {GOAL_OPTIONS.map((opt) => {
              const active = goal === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setGoal(opt.value)}
                  className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer flex flex-col gap-0.5 ${
                    active
                      ? 'bg-[var(--comp-bg)] border-[var(--text-primary)] text-[var(--text-primary)]'
                      : 'bg-[var(--surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {opt.label}
                  </span>
                  <span className="text-[11px] text-[var(--text-secondary)] leading-snug">
                    {opt.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {inputMode === 'idea' ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[var(--text-muted)] mr-1">Exemplos rápidos:</span>
              {IDEA_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setIdeaText(preset.prompt);
                    setGoal(preset.goal);
                    const next = buildSiteProjectFromIdea(preset.prompt, preset.goal);
                    setProject(next);
                    onToast(`Exemplo "${preset.label}" carregado!`);
                  }}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-full bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={ideaText}
              onChange={(e) => setIdeaText(e.target.value)}
              placeholder="Descreva o projeto, nicho, público-alvo e oferta principal..."
              aria-label="Descrição do projeto"
              className="w-full p-3.5 text-[13px] rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)] resize-y"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-[var(--text-muted)]">
                O motor combina componentes reais de Fundo, Navbar, Hero, Prova Social, Bônus, Preço e FAQ.
              </span>
              <button
                type="button"
                onClick={handleGenerateFromIdea}
                className="arch-primary-btn px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer"
              >
                <span>Gerar Arquitetura do Site</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) void handleFileRead(file);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`p-4 rounded-2xl border border-dashed text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-[var(--text-primary)] bg-[var(--surface-hover)]'
                  : 'border-[var(--border-strong)] bg-[var(--surface-1)] hover:border-[var(--text-primary)]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".html,.htm,.txt"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFileRead(file);
                }}
              />
              <p className="text-xs font-medium text-[var(--text-primary)]">
                {uploadedFileName
                  ? `Arquivo carregado: ${uploadedFileName} (clique para trocar)`
                  : 'Arraste um arquivo .html ou .txt aqui, ou clique para selecionar'}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] mt-1">
                Análise semântica local via DOMParser — seus arquivos não saem do navegador.
              </p>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[var(--text-muted)]">
                Ou cole o HTML / rascunho de seções abaixo:
              </span>
              <button
                type="button"
                onClick={() => setUploadText(SAMPLE_HTML_HINT)}
                className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline cursor-pointer"
              >
                Inserir HTML de exemplo
              </button>
            </div>

            <textarea
              rows={4}
              value={uploadText}
              onChange={(e) => setUploadText(e.target.value)}
              placeholder="Cole aqui o código HTML do site atual ou os títulos e textos das seções..."
              aria-label="Código HTML ou textos do site existente"
              className="w-full p-3.5 text-xs font-['JetBrains_Mono',monospace] rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)] resize-y"
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAnalyzeUpload}
                className="arch-primary-btn px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer"
              >
                <span>Analisar &amp; Gerar Arquitetura do Site</span>
              </button>
            </div>
          </div>
        )}

        {/* Diagnostic Banner when Upload Mode reconstructed a site */}
        {project.diagnostic && (
          <div className="p-3.5 rounded-2xl bg-[var(--surface-1)] border border-[var(--border-strong)] flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="text-xs sm:text-[13px] text-[var(--text-primary)]">
                Diagnóstico: {project.diagnostic.summaryText}
              </strong>
              <span className="text-[11px] text-[var(--text-muted)]">
                Marca detectada: {project.diagnostic.brandName}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 text-[11px] text-[var(--text-secondary)]">
              <span>Detectadas: {project.diagnostic.detectedSectionLabels.join(' · ')}</span>
              {project.diagnostic.addedOpportunities.length > 0 && (
                <>
                  <span aria-hidden="true">|</span>
                  <span className="text-[var(--text-primary)] font-medium">
                    Oportunidades adicionadas: {project.diagnostic.addedOpportunities.join(' · ')}
                  </span>
                </>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Main Two-Column Architect Body (Modular Stack + Live Output Panel) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* 2 & 3. Modular Interactive Stack */}
        <section className="xl:col-span-7 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Fluxo Modular do Site ({project.blocks.length} blocos)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Reordene, troque variações da mesma categoria ou insira novos componentes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setInsertAfterUid(null);
                setPickerOpen(true);
              }}
              className="px-3.5 py-2 text-xs font-medium rounded-xl bg-[var(--text-primary)] text-[var(--page-bg)] hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              + Adicionar Elemento da Biblioteca
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {project.blocks.map((block, index) => {
              const comp = getComponentByKey(block.templateKey);
              const variations = getVariationsForCategory(block.category);
              const isExpanded = expandedPreviewUid === block.uid;

              return (
                <article
                  key={block.uid}
                  className="p-4 rounded-[18px] bg-[var(--surface-1)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors flex flex-col gap-3"
                >
                  {/* Top Bar: Index + Role + Controls */}
                  <div className="flex flex-wrap items-start justify-between gap-2.5">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-muted)] tabular-nums">
                        <span className="font-bold text-[var(--text-primary)]">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{block.sectionRole}</span>
                        <span aria-hidden="true">·</span>
                        <span>{getCategoryLabel(block.category)}</span>
                      </div>
                      <h3 className="text-[13.5px] font-semibold text-[var(--text-primary)] leading-snug">
                        {comp?.title ?? block.templateKey}
                      </h3>
                    </div>

                    <div className="inline-flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMoveBlock(index, -1)}
                        aria-label="Mover seção para cima"
                        title="Mover para cima"
                        className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={index === project.blocks.length - 1}
                        onClick={() => handleMoveBlock(index, 1)}
                        aria-label="Mover seção para baixo"
                        title="Mover para baixo"
                        className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveBlock(block.uid)}
                        aria-label="Remover bloco"
                        title="Remover bloco"
                        className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] text-xs text-[var(--text-secondary)] hover:text-red-400 hover:border-red-400/50 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {/* Strategic Rationale */}
                  <p className="text-[12px] leading-relaxed text-[var(--text-secondary)] m-0">
                    {block.rationale}
                  </p>

                  {/* Inline Copy Editor */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={block.adaptedCopy.heading}
                      onChange={(e) => handleCopyChange(block.uid, 'heading', e.target.value)}
                      aria-label={`Título sugerido para ${block.sectionRole}`}
                      className="px-2.5 py-1.5 text-xs rounded-lg bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-strong)]"
                    />
                    <input
                      type="text"
                      value={block.adaptedCopy.cta}
                      onChange={(e) => handleCopyChange(block.uid, 'cta', e.target.value)}
                      aria-label={`CTA sugerido para ${block.sectionRole}`}
                      className="px-2.5 py-1.5 text-xs rounded-lg bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>

                  {/* Swap Variation + Inline Preview + Insert After */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] min-w-0 flex-1">
                      <span className="shrink-0 font-medium">⇄ Variação:</span>
                      <select
                        value={block.templateKey}
                        onChange={(e) => handleSwapVariation(block.uid, e.target.value)}
                        aria-label={`Trocar variação de ${block.sectionRole}`}
                        className="min-w-0 max-w-[240px] px-2 py-1 text-[11.5px] rounded-lg bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-strong)] cursor-pointer"
                      >
                        {variations.map((v) => (
                          <option key={v.templateKey} value={v.templateKey}>
                            {v.title}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPreviewUid(isExpanded ? null : block.uid)
                        }
                        className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        {isExpanded ? 'Ocultar prévia' : 'Ver componente'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setInsertAfterUid(block.uid);
                          setPickerOpen(true);
                        }}
                        className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                      >
                        + Inserir abaixo
                      </button>
                    </div>
                  </div>

                  {isExpanded && comp && (
                    <div className="comp-stage mt-1">
                      <ComponentPreviewRenderer
                        item={comp}
                        config={comp.defaultConfig ?? {}}
                        theme={theme}
                        onToast={onToast}
                      />
                    </div>
                  )}
                </article>
              );
            })}

            {project.blocks.length === 0 && (
              <div className="p-10 rounded-[18px] bg-[var(--surface-1)] border border-[var(--border-subtle)] text-center flex flex-col items-center gap-3">
                <p className="text-xs text-[var(--text-secondary)]">
                  Nenhum bloco na arquitetura atual. Gere uma estrutura ou adicione componentes da biblioteca.
                </p>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="px-4 py-2 text-xs font-medium rounded-xl bg-[var(--text-primary)] text-[var(--page-bg)] cursor-pointer"
                >
                  + Adicionar Elemento da Biblioteca
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 4. Live Master Prompt & Consolidated Code Panel */}
        <aside
          ref={outputPanelRef}
          className="xl:col-span-5 xl:sticky xl:top-22 p-4 rounded-[20px] bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Master Prompt &amp; Código Consolidado
              </h2>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Atualizado em tempo real a cada edição nos blocos.
              </p>
            </div>
            <div className="inline-flex p-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setOutputTab('prompt')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer transition-colors ${
                  outputTab === 'prompt'
                    ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Master Prompt
              </button>
              <button
                type="button"
                onClick={() => setOutputTab('code')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer transition-colors ${
                  outputTab === 'code'
                    ? 'bg-[var(--surface-hover)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Código HTML
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={handleCopyMasterPrompt}
              className="flex-1 py-2 px-3 text-xs font-semibold rounded-xl bg-[var(--text-primary)] text-[var(--page-bg)] hover:opacity-90 cursor-pointer"
            >
              Copiar Prompt + Códigos Completos
            </button>
            <button
              type="button"
              onClick={handleCopyConsolidatedOnly}
              className="py-2 px-3 text-xs font-medium rounded-xl border border-[var(--border-strong)] bg-[var(--surface-2)] text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
            >
              Copiar Apenas o Código Consolidado
            </button>
          </div>

          <div className="max-h-[420px] overflow-auto p-3.5 rounded-xl bg-[var(--page-bg)] border border-[var(--border-subtle)]">
            <pre className="font-['JetBrains_Mono',monospace] text-[11px] leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap break-words m-0">
              {outputTab === 'prompt' ? masterPrompt : consolidatedCode}
            </pre>
          </div>

          <button
            type="button"
            onClick={() => setSitePreviewOpen(true)}
            className="w-full py-2.5 px-4 text-xs font-medium rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
          >
            Abrir Prévia Interativa do Site Completo →
          </button>
        </aside>
      </div>

      {/* Modals */}
      <LibraryPickerModal
        open={pickerOpen}
        onClose={() => {
          setPickerOpen(false);
          setInsertAfterUid(null);
        }}
        onSelectComponent={handleInsertComponent}
      />

      <SitePreviewModal
        open={sitePreviewOpen}
        project={project}
        theme={theme}
        onSetTheme={onSetTheme}
        onClose={() => setSitePreviewOpen(false)}
        onCopyConsolidated={handleCopyConsolidatedOnly}
        onToast={onToast}
      />
    </div>
  );
};
