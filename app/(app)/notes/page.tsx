'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  ChevronRight,
  Folder,
  FolderPlus,
  FolderX,
  GripVertical,
  Loader2,
  Pin,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogTitle } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { Skeleton } from '@/components/shared/Skeleton';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import { notify } from '@/lib/toast';
import { cn } from '@/lib/utils';
import type { Note } from '@/types';

const DEFAULT_FOLDERS = ['MP History & Culture', 'MP Geography', 'Indian Polity'];

export default function NotesPage() {
  const { user } = useAuthStore();
  const { lang } = useUIStore();

  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [groupedView, setGroupedView] = useState(true);
  const [folders, setFolders] = useState<string[]>(DEFAULT_FOLDERS);
  const [noteFolders, setNoteFolders] = useState<Record<string, string>>({});
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  // Drag & drop state
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null);

  // Modals & AI
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [moveNote, setMoveNote] = useState<Note | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [arranging, setArranging] = useState(false);

  const storagePrefix = user?.id ? `mppsc_notes_org_${user.id}` : 'mppsc_notes_org_guest';

  useEffect(() => {
    const load = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('notes')
          .select('*')
          .order('is_pinned', { ascending: false })
          .order('updated_at', { ascending: false });
        if (data) setNotes(data as Note[]);

        try {
          const sf = localStorage.getItem(`${storagePrefix}_folders`);
          const sm = localStorage.getItem(`${storagePrefix}_map`);
          if (sf) setFolders(JSON.parse(sf));
          if (sm) setNoteFolders(JSON.parse(sm));
        } catch {
          // ignore
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [storagePrefix]);

  const persistOrg = (nextFolders: string[], nextMap: Record<string, string>) => {
    setFolders(nextFolders);
    setNoteFolders(nextMap);
    localStorage.setItem(`${storagePrefix}_folders`, JSON.stringify(nextFolders));
    localStorage.setItem(`${storagePrefix}_map`, JSON.stringify(nextMap));
  };

  const assignNoteToFolder = (noteId: string, folderName: string | null) => {
    const nextMap = { ...noteFolders };
    if (folderName) nextMap[noteId] = folderName;
    else delete nextMap[noteId];
    persistOrg(folders, nextMap);
    setMoveNote(null);
    notify.success(folderName ? `Moved note to "${folderName}"` : 'Extracted note to Ungrouped');
  };

  const handleCreateFolder = () => {
    const clean = newFolderName.trim();
    if (!clean) return;
    if (!folders.includes(clean)) {
      persistOrg([...folders, clean], noteFolders);
      notify.success(`Folder "${clean}" created`);
    }
    setNewFolderName('');
    setNewFolderOpen(false);
  };

  const handleRemoveFolder = (folderName: string) => {
    const nextFolders = folders.filter((f) => f !== folderName);
    const nextMap = { ...noteFolders };
    for (const [nid, fname] of Object.entries(nextMap)) {
      if (fname === folderName) delete nextMap[nid];
    }
    persistOrg(nextFolders, nextMap);
    notify.info(`Ungrouped notes from "${folderName}"`);
  };

  const handleDeleteNote = async () => {
    if (!deleteId) return;
    const supabase = createClient();
    const { error } = await supabase.from('notes').delete().eq('id', deleteId);
    if (error) {
      notify.error(error.message);
      return;
    }
    setNotes((prev) => prev.filter((n) => n.id !== deleteId));
    const nextMap = { ...noteFolders };
    delete nextMap[deleteId];
    persistOrg(folders, nextMap);
    setDeleteId(null);
    notify.success('Note deleted');
  };

  const handleAiAutoArrange = async () => {
    if (notes.length === 0) {
      notify.info('Create some notes first to auto-arrange them.');
      return;
    }
    setArranging(true);
    try {
      const res = await fetch('/api/ai/arrange-notes', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI arrange failed');

      const mergedFolders = Array.from(
        new Set([...folders, ...((data.folders as string[]) ?? [])])
      );
      const mergedMap = { ...noteFolders, ...((data.assignments as Record<string, string>) ?? {}) };
      persistOrg(mergedFolders, mergedMap);
      setGroupedView(true);
      notify.success(`AI arranged ${data.count ?? 0} notes into Subject & Topic folders!`, {
        icon: <Sparkles className="h-5 w-5 text-[#8B5CF6]" />,
      });
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'AI auto-arrange failed');
    } finally {
      setArranging(false);
    }
  };

  const allTags = Array.from(new Set(notes.flatMap((n) => n.tags)));
  const filtered = notes.filter((n) => {
    const matchesQuery =
      !query.trim() ||
      n.title.toLowerCase().includes(query.toLowerCase()) ||
      n.content_text.toLowerCase().includes(query.toLowerCase());
    const matchesTag = !selectedTag || n.tags.includes(selectedTag);
    return matchesQuery && matchesTag;
  });

  const renderNoteCard = (note: Note) => {
    const assigned = noteFolders[note.id];
    return (
      <Card
        key={note.id}
        draggable
        onDragStart={(e) => {
          setDraggingId(note.id);
          e.dataTransfer.setData('text/plain', note.id);
        }}
        onDragEnd={() => {
          setDraggingId(null);
          setDragOverTarget(null);
        }}
        className={cn(
          'transition hover:border-[var(--color-accent)]',
          draggingId === note.id && 'opacity-50 scale-[0.98]'
        )}
      >
        <CardContent className="p-3.5 flex items-start gap-2.5">
          <div
            className="mt-1 text-[var(--color-text-muted)] cursor-grab active:cursor-grabbing shrink-0"
            title="Drag to move to a folder or ungroup"
          >
            <GripVertical className="h-4 w-4" />
          </div>

          <Link href={`/notes/${note.id}`} className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-sm font-semibold line-clamp-1">
                {note.title || 'Untitled Note'}
              </h3>
              {note.is_pinned && (
                <Pin className="h-3.5 w-3.5 shrink-0 text-[var(--color-reward-gold)]" />
              )}
            </div>
            <p className="mt-0.5 line-clamp-2 text-xs text-[var(--color-text-secondary)]">
              {note.content_text || 'Empty note...'}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {!groupedView && assigned && (
                <Badge variant="default" className="text-[10px]">
                  {assigned}
                </Badge>
              )}
              {note.tags.slice(0, 2).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-[10px]">
                  #{tag}
                </Badge>
              ))}
              <span className="ml-auto text-[10px] text-[var(--color-text-muted)]">
                {new Date(note.updated_at).toLocaleDateString()}
              </span>
            </div>
          </Link>

          <div className="flex flex-col gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setMoveNote(note)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)] cursor-pointer"
              title="Move to folder / Ungroup"
            >
              <Folder className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDeleteId(note.id)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10 cursor-pointer"
              title="Delete note"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </CardContent>
      </Card>
    );
  };

  const ungrouped = filtered.filter((n) => !noteFolders[n.id]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold">{t('notesTitle', lang)}</h2>
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            disabled={arranging}
            onClick={handleAiAutoArrange}
            title="AI Auto-Arrange notes into Subject & Topic folders"
          >
            {arranging ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 text-[var(--color-accent)]" />
            )}
            <span className="hidden sm:inline">AI Arrange</span>
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setNewFolderOpen(true)}>
            <FolderPlus className="h-4 w-4" />
          </Button>
          <Link href="/notes/new">
            <Button size="sm">
              <Plus className="h-4 w-4" />
              <span>{t('newNote', lang)}</span>
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-[var(--color-text-muted)]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search', lang)}
            className="pl-9"
          />
        </div>
        <Button
          type="button"
          size="sm"
          variant={groupedView ? 'default' : 'secondary'}
          onClick={() => setGroupedView((v) => !v)}
        >
          {groupedView ? 'Folders' : 'All'}
        </Button>
      </div>

      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setSelectedTag(null)} className="cursor-pointer">
            <Badge variant={!selectedTag ? 'default' : 'secondary'}>{t('all', lang)}</Badge>
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
              className="cursor-pointer"
            >
              <Badge variant={selectedTag === tag ? 'default' : 'secondary'}>
                #{tag}
              </Badge>
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="space-y-2.5">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title={t('notesTitle', lang)}
          description={t('noNotesEmpty', lang)}
          actionLabel={t('newNote', lang)}
        />
      ) : groupedView ? (
        <div className="space-y-4">
          <p className="text-[11px] text-[var(--color-text-muted)]">
            Tip: Drag any note into a folder or drop into Ungrouped to extract it.
          </p>

          {folders.map((folderName) => {
            const items = filtered.filter((n) => noteFolders[n.id] === folderName);
            const isCollapsed = collapsed[folderName];
            const isDropActive = dragOverTarget === folderName;

            return (
              <div
                key={folderName}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverTarget(folderName);
                }}
                onDragLeave={() => setDragOverTarget(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  const nid = e.dataTransfer.getData('text/plain') || draggingId;
                  if (nid) assignNoteToFolder(nid, folderName);
                  setDragOverTarget(null);
                  setDraggingId(null);
                }}
                className={cn(
                  'space-y-2 rounded-[var(--radius-card)] p-1 transition',
                  isDropActive && 'ring-2 ring-[var(--color-accent)] bg-[var(--color-accent)]/10'
                )}
              >
                <div className="flex items-center justify-between rounded-[var(--radius-input)] bg-[var(--color-surface-2)]/70 px-3 py-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsed((prev) => ({ ...prev, [folderName]: !prev[folderName] }))
                    }
                    className="flex items-center gap-2 text-xs font-bold text-[var(--color-text-primary)] cursor-pointer min-w-0"
                  >
                    {isCollapsed ? (
                      <ChevronRight className="h-4 w-4 shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0" />
                    )}
                    <Folder className="h-4 w-4 text-[var(--color-accent)] shrink-0" />
                    <span className="truncate">{folderName}</span>
                    <Badge variant="secondary">{items.length}</Badge>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRemoveFolder(folderName)}
                    className="p-1 text-[var(--color-text-muted)] hover:text-[var(--color-danger)] cursor-pointer shrink-0"
                    title="Ungroup & remove folder"
                  >
                    <FolderX className="h-4 w-4" />
                  </button>
                </div>

                {!isCollapsed && (
                  <div className="space-y-2 pl-2">
                    {items.length > 0 ? (
                      items.map(renderNoteCard)
                    ) : (
                      <p className="px-2 py-1 text-[11px] text-[var(--color-text-muted)]">
                        Drop a note here to add to this folder.
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Ungrouped Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverTarget('__ungrouped__');
            }}
            onDragLeave={() => setDragOverTarget(null)}
            onDrop={(e) => {
              e.preventDefault();
              const nid = e.dataTransfer.getData('text/plain') || draggingId;
              if (nid) assignNoteToFolder(nid, null);
              setDragOverTarget(null);
              setDraggingId(null);
            }}
            className={cn(
              'space-y-2 rounded-[var(--radius-card)] p-2 border border-dashed border-[var(--color-border)] transition',
              dragOverTarget === '__ungrouped__' &&
                'ring-2 ring-[var(--color-accent)] bg-[var(--color-accent)]/10'
            )}
          >
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
              Ungrouped ({ungrouped.length}) — Drop here to extract
            </p>
            <div className="space-y-2">{ungrouped.map(renderNoteCard)}</div>
          </div>
        </div>
      ) : (
        <div className="space-y-2">{filtered.map(renderNoteCard)}</div>
      )}

      {/* Create Folder Modal */}
      <Dialog open={newFolderOpen} onOpenChange={setNewFolderOpen}>
        <DialogTitle>Create Notes Folder</DialogTitle>
        <div className="mt-4 space-y-3">
          <Input
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="e.g. MP Tribes, Polity Articles"
          />
          <Button className="w-full" onClick={handleCreateFolder}>
            Create Folder
          </Button>
        </div>
      </Dialog>

      {/* Move / Ungroup Modal */}
      <Dialog open={moveNote !== null} onOpenChange={(o) => !o && setMoveNote(null)}>
        {moveNote && (
          <div className="space-y-3">
            <DialogTitle>Move &ldquo;{moveNote.title}&rdquo;</DialogTitle>
            <div className="space-y-2 pt-2 max-h-72 overflow-y-auto">
              {folders.map((f) => (
                <Button
                  key={f}
                  variant={noteFolders[moveNote.id] === f ? 'default' : 'secondary'}
                  className="w-full justify-start"
                  onClick={() => assignNoteToFolder(moveNote.id, f)}
                >
                  <Folder className="h-4 w-4" />
                  <span className="truncate">{f}</span>
                </Button>
              ))}
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => assignNoteToFolder(moveNote.id, null)}
              >
                <FolderX className="h-4 w-4" />
                <span>Ungroup (Extract)</span>
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete Note"
        description="Are you sure you want to delete this note?"
        destructive
        onConfirm={handleDeleteNote}
      />
    </div>
  );
}
