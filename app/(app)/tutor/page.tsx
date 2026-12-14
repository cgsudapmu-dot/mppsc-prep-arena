'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bot,
  ChevronDown,
  ChevronRight,
  Folder,
  FolderPlus,
  FolderX,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogTitle } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import { toast } from 'sonner';
import type { ChatThread } from '@/types';

const DEFAULT_FOLDERS = ['MP History & Culture', 'Polity & Economy', 'Current Affairs'];

export default function TutorPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { lang } = useUIStore();

  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [search, setSearch] = useState('');
  const [folders, setFolders] = useState<string[]>(DEFAULT_FOLDERS);
  const [threadFolders, setThreadFolders] = useState<Record<string, string>>({});
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [groupedView, setGroupedView] = useState(true);

  // Modals
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [moveThread, setMoveThread] = useState<ChatThread | null>(null);
  const [renameThread, setRenameThread] = useState<ChatThread | null>(null);
  const [renameTitle, setRenameTitle] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const storagePrefix = user?.id ? `mppsc_tutor_${user.id}` : 'mppsc_tutor_guest';

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('chat_threads')
        .select('*')
        .order('created_at', { ascending: false });
      if (data) setThreads(data as ChatThread[]);

      try {
        const savedFolders = localStorage.getItem(`${storagePrefix}_folders`);
        const savedMap = localStorage.getItem(`${storagePrefix}_map`);
        if (savedFolders) setFolders(JSON.parse(savedFolders));
        if (savedMap) setThreadFolders(JSON.parse(savedMap));
      } catch {
        // ignore storage errors
      }
    };
    load();
  }, [storagePrefix]);

  const persistFolders = (nextFolders: string[], nextMap: Record<string, string>) => {
    setFolders(nextFolders);
    setThreadFolders(nextMap);
    localStorage.setItem(`${storagePrefix}_folders`, JSON.stringify(nextFolders));
    localStorage.setItem(`${storagePrefix}_map`, JSON.stringify(nextMap));
  };

  const createNewChat = async (folderName?: string) => {
    const supabase = createClient();
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (!authUser) {
      router.push('/tutor/preview');
      return;
    }

    const { data, error } = await supabase
      .from('chat_threads')
      .insert({ user_id: authUser.id, title: 'New Chat' })
      .select('*')
      .single();

    if (error) {
      toast.error(error.message);
      return;
    }

    if (folderName && data?.id) {
      const nextMap = { ...threadFolders, [data.id]: folderName };
      persistFolders(folders, nextMap);
    }

    router.push(`/tutor/${data.id}`);
  };

  const handleCreateFolder = () => {
    const clean = newFolderName.trim();
    if (!clean) return;
    if (!folders.includes(clean)) {
      persistFolders([...folders, clean], threadFolders);
      toast.success(`Folder "${clean}" created`);
    }
    setNewFolderName('');
    setNewFolderOpen(false);
  };

  const handleDeleteFolder = (folderName: string) => {
    const nextFolders = folders.filter((f) => f !== folderName);
    const nextMap = { ...threadFolders };
    for (const [tid, fname] of Object.entries(nextMap)) {
      if (fname === folderName) delete nextMap[tid];
    }
    persistFolders(nextFolders, nextMap);
    toast.info(`Ungrouped chats from "${folderName}"`);
  };

  const handleAssignFolder = (threadId: string, folderName: string | null) => {
    const nextMap = { ...threadFolders };
    if (folderName) nextMap[threadId] = folderName;
    else delete nextMap[threadId];
    persistFolders(folders, nextMap);
    setMoveThread(null);
    toast.success(folderName ? `Moved to "${folderName}"` : 'Ungrouped chat');
  };

  const handleRename = async () => {
    if (!renameThread || !renameTitle.trim()) return;
    const supabase = createClient();
    const { error } = await supabase
      .from('chat_threads')
      .update({ title: renameTitle.trim() })
      .eq('id', renameThread.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setThreads((prev) =>
      prev.map((th) =>
        th.id === renameThread.id ? { ...th, title: renameTitle.trim() } : th
      )
    );
    setRenameThread(null);
    toast.success('Renamed conversation');
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const supabase = createClient();
    const { error } = await supabase.from('chat_threads').delete().eq('id', deleteId);
    if (error) {
      toast.error(error.message);
      return;
    }
    setThreads((prev) => prev.filter((th) => th.id !== deleteId));
    const nextMap = { ...threadFolders };
    delete nextMap[deleteId];
    persistFolders(folders, nextMap);
    setDeleteId(null);
    toast.success('Conversation deleted');
  };

  const filtered = threads.filter(
    (th) => !search.trim() || th.title.toLowerCase().includes(search.toLowerCase())
  );

  const renderThreadCard = (th: ChatThread) => {
    const assigned = threadFolders[th.id];
    return (
      <Card key={th.id} className="hover:border-[var(--color-accent)] transition">
        <CardContent className="p-3 flex items-center justify-between gap-2">
          <Link href={`/tutor/${th.id}`} className="flex items-center gap-3 min-w-0 flex-1">
            <MessageSquare className="h-4 w-4 text-[var(--color-accent)] shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{th.title}</p>
              <div className="flex items-center gap-2 text-[11px] text-[var(--color-text-muted)]">
                <span>{new Date(th.created_at).toLocaleDateString()}</span>
                {!groupedView && assigned && (
                  <Badge variant="secondary" className="text-[10px] py-0">
                    {assigned}
                  </Badge>
                )}
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setMoveThread(th)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)] cursor-pointer"
              title="Move to folder / Ungroup"
              aria-label="Move to folder"
            >
              <Folder className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setRenameThread(th);
                setRenameTitle(th.title);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)] cursor-pointer"
              title="Rename"
              aria-label="Rename conversation"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setDeleteId(th.id)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10 cursor-pointer"
              title="Delete"
              aria-label="Delete conversation"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </CardContent>
      </Card>
    );
  };

  const ungrouped = filtered.filter((th) => !threadFolders[th.id]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold flex items-center gap-2">
          <Bot className="h-5 w-5 text-[var(--color-accent)]" />
          {t('tutorTitle', lang)}
        </h2>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setNewFolderOpen(true)}>
            <FolderPlus className="h-4 w-4" />
          </Button>
          <Button size="sm" onClick={() => createNewChat()}>
            <Plus className="h-4 w-4" />
            <span>{t('newChat', lang)}</span>
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-[var(--color-text-muted)]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations..."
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

      {threads.length === 0 ? (
        <EmptyState
          title={t('tutorTitle', lang)}
          description={t('panditjiGreeting', lang)}
          actionLabel={t('newChat', lang)}
          onAction={() => createNewChat()}
        />
      ) : groupedView ? (
        <div className="space-y-4">
          {folders.map((folderName) => {
            const items = filtered.filter((th) => threadFolders[th.id] === folderName);
            const isCollapsed = collapsed[folderName];

            return (
              <div key={folderName} className="space-y-2">
                <div className="flex items-center justify-between rounded-[var(--radius-input)] bg-[var(--color-surface-2)]/70 px-3 py-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsed((prev) => ({ ...prev, [folderName]: !prev[folderName] }))
                    }
                    className="flex items-center gap-2 text-xs font-bold text-[var(--color-text-primary)] cursor-pointer"
                  >
                    {isCollapsed ? (
                      <ChevronRight className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                    <Folder className="h-4 w-4 text-[var(--color-accent)]" />
                    <span>{folderName}</span>
                    <Badge variant="secondary">{items.length}</Badge>
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => createNewChat(folderName)}
                      className="p-1 text-[var(--color-accent)] hover:opacity-80 cursor-pointer"
                      title="New chat in folder"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFolder(folderName)}
                      className="p-1 text-[var(--color-text-muted)] hover:text-[var(--color-danger)] cursor-pointer"
                      title="Ungroup & remove folder"
                    >
                      <FolderX className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {!isCollapsed && (
                  <div className="space-y-2 pl-2">
                    {items.length > 0 ? (
                      items.map(renderThreadCard)
                    ) : (
                      <p className="px-2 text-[11px] text-[var(--color-text-muted)]">
                        Empty folder — click + to start a chat here.
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {ungrouped.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                Ungrouped ({ungrouped.length})
              </p>
              <div className="space-y-2">{ungrouped.map(renderThreadCard)}</div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2">{filtered.map(renderThreadCard)}</div>
      )}

      {/* Create Folder Modal */}
      <Dialog open={newFolderOpen} onOpenChange={setNewFolderOpen}>
        <DialogTitle>Create Folder</DialogTitle>
        <div className="mt-4 space-y-3">
          <Input
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="e.g. MP Tribes, Polity Doubts"
          />
          <Button className="w-full" onClick={handleCreateFolder}>
            Create Folder
          </Button>
        </div>
      </Dialog>

      {/* Move to Folder / Ungroup Modal */}
      <Dialog open={moveThread !== null} onOpenChange={(o) => !o && setMoveThread(null)}>
        {moveThread && (
          <div className="space-y-3">
            <DialogTitle>Move &ldquo;{moveThread.title}&rdquo;</DialogTitle>
            <div className="space-y-2 pt-2">
              {folders.map((f) => (
                <Button
                  key={f}
                  variant={threadFolders[moveThread.id] === f ? 'default' : 'secondary'}
                  className="w-full justify-start"
                  onClick={() => handleAssignFolder(moveThread.id, f)}
                >
                  <Folder className="h-4 w-4" />
                  <span>{f}</span>
                </Button>
              ))}
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => handleAssignFolder(moveThread.id, null)}
              >
                <FolderX className="h-4 w-4" />
                <span>Ungroup (No Folder)</span>
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      {/* Rename Modal */}
      <Dialog open={renameThread !== null} onOpenChange={(o) => !o && setRenameThread(null)}>
        <DialogTitle>Rename Conversation</DialogTitle>
        <div className="mt-4 space-y-3">
          <Input
            value={renameTitle}
            onChange={(e) => setRenameTitle(e.target.value)}
            placeholder="Conversation title..."
          />
          <Button className="w-full" onClick={handleRename}>
            Save Title
          </Button>
        </div>
      </Dialog>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete Conversation"
        description="Are you sure you want to delete this conversation? This cannot be undone."
        destructive
        onConfirm={handleDelete}
      />
    </div>
  );
}
