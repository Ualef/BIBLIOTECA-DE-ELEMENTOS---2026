import React, { useEffect, useRef, useState } from 'react';
import { ProjectSession } from '../types/session';

interface SessionManagerPopoverProps {
  sessions: ProjectSession[];
  activeSession: ProjectSession;
  onSelectSession: (sessionId: string) => void;
  onCreateSession: (name: string) => void;
  onRenameSession: (sessionId: string, newName: string) => void;
  onDuplicateSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
  onOpenWorkspace: () => void;
}

export const SessionManagerPopover: React.FC<SessionManagerPopoverProps> = ({
  sessions,
  activeSession,
  onSelectSession,
  onCreateSession,
  onRenameSession,
  onDuplicateSession,
  onDeleteSession,
  onOpenWorkspace,
}) => {
  const [open, setOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
        setEditingId(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setEditingId(null);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onCreateSession(trimmed);
    setNewName('');
  };

  const commitRename = (sessionId: string) => {
    const trimmed = editingText.trim();
    if (trimmed) {
      onRenameSession(sessionId, trimmed);
    }
    setEditingId(null);
  };

  return (
    <div ref={wrapRef} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="session-pill-trigger"
        title={`Sessão ativa: ${activeSession.name}`}
      >
        <span className="session-pill-dot" aria-hidden="true" />
        <span className="truncate max-w-[96px] sm:max-w-[155px] text-xs font-medium text-[var(--text-primary)]">
          {activeSession.name}
        </span>
        <span className="session-pill-count tabular-nums">{activeSession.items.length}</span>
        <svg
          className={`w-3.5 h-3.5 text-[var(--text-secondary)] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Gerenciador de Sessões de Projeto"
          className="session-popover"
        >
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
            <div className="min-w-0">
              <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                Sessões de Projeto
              </h2>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                Predefinições e blocos salvos localmente
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenWorkspace();
              }}
              className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-[var(--text-primary)] text-[var(--page-bg)] hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              Ver projeto ({activeSession.items.length})
            </button>
          </div>

          {/* Create new session */}
          <form onSubmit={handleCreate} className="flex items-center gap-1.5 pt-2.5">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nova sessão (ex.: Site Cliente A)"
              aria-label="Nome da nova sessão"
              className="flex-1 min-w-0 px-2.5 py-1.5 text-xs rounded-lg bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)]"
            />
            <button
              type="submit"
              disabled={!newName.trim()}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-45 cursor-pointer whitespace-nowrap"
            >
              + Criar
            </button>
          </form>

          {/* Session list */}
          <div className="flex flex-col gap-1.5 max-h-[240px] overflow-y-auto pt-2.5 pr-0.5">
            {sessions.map((sess) => {
              const isActive = sess.id === activeSession.id;
              const isEditing = editingId === sess.id;

              return (
                <div
                  key={sess.id}
                  className={`rounded-xl border p-2 transition-colors ${
                    isActive
                      ? 'bg-[var(--surface-2)] border-[var(--border-strong)]'
                      : 'bg-transparent border-[var(--border-subtle)] hover:bg-[var(--surface-2)]/60'
                  }`}
                >
                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            commitRename(sess.id);
                          } else if (e.key === 'Escape') {
                            e.stopPropagation();
                            setEditingId(null);
                          }
                        }}
                        autoFocus
                        aria-label="Renomear sessão"
                        className="flex-1 min-w-0 px-2 py-1 text-xs rounded-md bg-[var(--surface-1)] border border-[var(--border-strong)] text-[var(--text-primary)] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => commitRename(sess.id)}
                        className="px-2 py-1 text-[11px] font-medium rounded-md bg-[var(--text-primary)] text-[var(--page-bg)] cursor-pointer"
                      >
                        OK
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSession(sess.id);
                          setOpen(false);
                        }}
                        className="flex-1 min-w-0 text-left flex flex-col gap-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                            {sess.name}
                          </span>
                          {isActive && (
                            <span className="text-[10px] font-semibold text-[var(--text-secondary)]">
                              · Ativa
                            </span>
                          )}
                        </div>
                        <span className="text-[10.5px] text-[var(--text-muted)] tabular-nums">
                          {sess.items.length} {sess.items.length === 1 ? 'bloco' : 'blocos'} ·{' '}
                          {sess.theme === 'light' ? 'Claro' : 'Escuro'}
                        </span>
                      </button>

                      <div className="inline-flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          title="Renomear sessão"
                          aria-label={`Renomear ${sess.name}`}
                          onClick={() => {
                            setEditingId(sess.id);
                            setEditingText(sess.name);
                          }}
                          className="p-1.5 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
                        >
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          title="Duplicar sessão"
                          aria-label={`Duplicar ${sess.name}`}
                          onClick={() => onDuplicateSession(sess.id)}
                          className="p-1.5 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
                        >
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          title={sessions.length <= 1 ? 'Mantenha ao menos 1 sessão' : 'Excluir sessão'}
                          aria-label={`Excluir ${sess.name}`}
                          disabled={sessions.length <= 1}
                          onClick={() => onDeleteSession(sess.id)}
                          className="p-1.5 rounded-md text-[var(--text-secondary)] hover:text-red-400 hover:bg-[var(--surface-hover)] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3 6h18" />
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
