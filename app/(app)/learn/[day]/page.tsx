'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { get, set } from 'idb-keyval';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Crown,
  ExternalLink,
  FileText,
  Flame,
  Loader2,
  Maximize2,
  Mic,
  MicOff,
  NotebookPen,
  PlayCircle,
  Plus,
  Search,
  Sparkles,
  Swords,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { PhotoUploader } from '@/components/photos/PhotoUploader';
import { MCQCard } from '@/components/mcqs/MCQCard';
import { Dialog, DialogTitle } from '@/components/ui/dialog';
import { StudyContentRenderer } from '@/components/study/StudyContentRenderer';
import { ConfettiBurst } from '@/components/gamification/ConfettiBurst';
import { DailyCurrentAffairsCard } from '@/components/study/DailyCurrentAffairsCard';
import { PdfViewer } from '@/components/study/PdfViewer';
import { createClient } from '@/lib/supabase/client';
import { useXp } from '@/hooks/useXp';
import { useStreak } from '@/hooks/useStreak';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { DAY_PLANS } from '@/lib/studyPlan';
import { toast } from 'sonner';
import type { MCQ, Subject, Topic } from '@/types';

type Step = 'list' | 'read' | 'notes' | 'mcq' | 'complete';

interface TopicWithSubject extends Topic {
  subject?: Subject;
}

interface StudyVideo {
  title: string;
  youtubeId?: string;
  query?: string;
  url?: string;
}

interface StudyPdf {
  title: string;
  url: string;
}

interface CachedTopicPayload {
  content: string;
  images: Array<{ url: string; caption: string }>;
  videos: StudyVideo[];
  pdfs: StudyPdf[];
  cachedAt: number;
}

const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;

export default function LearnDayPage() {
  const { day: dayParam } = useParams<{ day: string }>();
  const router = useRouter();
  const day = Math.max(1, Number(dayParam) || 1);
  const { user, profile } = useAuthStore();
  const { lang } = useUIStore();
  const { awardXp } = useXp();
  const { streak, frozenStreaks, touchStreak } = useStreak();

  const [step, setStep] = useState<Step>('list');
  const [topics, setTopics] = useState<TopicWithSubject[]>([]);
  const [studiedIds, setStudiedIds] = useState<Set<string>>(new Set());
  const [loadingList, setLoadingList] = useState(true);

  const [activeTopic, setActiveTopic] = useState<TopicWithSubject | null>(null);
  const [studyContent, setStudyContent] = useState('');
  const [images, setImages] = useState<Array<{ url: string; caption: string }>>([]);
  const [videos, setVideos] = useState<StudyVideo[]>([]);
  const [pdfs, setPdfs] = useState<StudyPdf[]>([]);
  const [loadingContent, setLoadingContent] = useState(false);

  // In-app Video / PDF modal & attach state
  const [activeVideo, setActiveVideo] = useState<StudyVideo | null>(null);
  const [resolvedVideos, setResolvedVideos] = useState<Array<{ videoId: string; title: string }>>([]);
  const [resolvingVideo, setResolvingVideo] = useState(false);
  const [videoXpClaimed, setVideoXpClaimed] = useState<Record<string, boolean>>({});
  const videoWrapperRef = useRef<HTMLDivElement | null>(null);
  const [activePdf, setActivePdf] = useState<StudyPdf | null>(null);
  const [attachTitle, setAttachTitle] = useState('');
  const [attachUrl, setAttachUrl] = useState('');
  const [attachType, setAttachType] = useState<'pdf' | 'video'>('pdf');
  const [attachOpen, setAttachOpen] = useState(false);

  // Notes state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  // MCQ state
  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [loadingMcqs, setLoadingMcqs] = useState(false);
  const [mcqIdx, setMcqIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [netScore, setNetScore] = useState(0);

  // Completion modal
  const [streakPopupOpen, setStreakPopupOpen] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);
  const [doneUnits, setDoneUnits] = useState<string[]>([]);
  const [earnedSummary, setEarnedSummary] = useState({
    baseXp: 0,
    masteryBonus: 0,
    accuracy: 0,
    newStreak: 0,
    newFreezes: 0,
  });

  const dayPlan = DAY_PLANS[(day - 1) % DAY_PLANS.length];
  const currentStreakDay = Math.max(1, (profile?.streak ?? 0) + 1);
  const isRevision = day < currentStreakDay;

  const markUnitDone = (unit: 'read' | 'notes' | 'mcq') => {
    setDoneUnits((prev) => {
      const next = prev.includes(unit) ? prev : [...prev, unit];
      if (user) {
        const map = JSON.parse(
          localStorage.getItem(`mppsc_day_units_${user.id}`) || '{}'
        ) as Record<number, string[]>;
        map[day] = next;
        localStorage.setItem(`mppsc_day_units_${user.id}`, JSON.stringify(map));
      }
      return next;
    });
  };

  useEffect(() => {
    if (!user) return;
    try {
      const map = JSON.parse(
        localStorage.getItem(`mppsc_day_units_${user.id}`) || '{}'
      ) as Record<number, string[]>;
      if (Array.isArray(map[day])) setDoneUnits(map[day]);
    } catch {
      // ignore
    }
  }, [day, user]);

  useEffect(() => {
    const load = async () => {
      try {
        const supabase = createClient();
        const [{ data: subs }, { data: allTopics }] = await Promise.all([
          supabase.from('subjects').select('*').order('unit_no'),
          supabase.from('topics').select('*'),
        ]);

        const subMap = new Map((subs ?? []).map((s) => [s.id, s as Subject]));
        const topicList: TopicWithSubject[] = (allTopics ?? []).map((t) => ({
          ...(t as Topic),
          subject: subMap.get(t.subject_id),
        }));

        const byCode = new Map(topicList.map((t) => [t.code, t]));
        const planned = dayPlan.topicCodes
          .map((code) => byCode.get(code))
          .filter((t): t is TopicWithSubject => Boolean(t));

        if (planned.length > 0) {
          setTopics(planned);
        } else if (topicList.length > 0) {
          const perDay = 4;
          const start = ((day - 1) * perDay) % topicList.length;
          const slice: TopicWithSubject[] = [];
          for (let i = 0; i < perDay; i++) {
            slice.push(topicList[(start + i) % topicList.length]);
          }
          setTopics(slice);
        }

        if (user) {
          const { data: prog } = await supabase
            .from('topic_progress')
            .select('topic_id')
            .eq('user_id', user.id)
            .eq('studied', true);
          if (prog) setStudiedIds(new Set(prog.map((p) => p.topic_id)));
        }

        // Advance pre-cache for next 2 days (5-day offline cache)
        const upcomingDays = [day + 1, day + 2];
        for (const nextDay of upcomingDays) {
          const nextPlan = DAY_PLANS[(nextDay - 1) % DAY_PLANS.length];
          for (const code of nextPlan.topicCodes) {
            const t = byCode.get(code);
            if (!t) continue;
            const cKey = `mppsc_topic_cache_v3_${t.code}_${lang}`;
            const existing = await get<CachedTopicPayload>(cKey).catch(() => undefined);
            if (!existing || Date.now() - existing.cachedAt >= FIVE_DAYS_MS) {
              fetch('/api/study/topic-content', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  topicId: t.id,
                  topicCode: t.code,
                  topicName: lang === 'hi' ? t.name_hi : t.name_en,
                  subjectName: t.subject?.name_en,
                  lang,
                }),
              })
                .then((r) => r.json())
                .then((d) => {
                  if (d.content) {
                    set(cKey, {
                      content: d.content,
                      images: d.images ?? [],
                      videos: d.videos ?? [],
                      pdfs: d.pdfs ?? [],
                      cachedAt: Date.now(),
                    });
                  }
                })
                .catch(() => {});
            }
          }
        }
      } finally {
        setLoadingList(false);
      }
    };
    load();
  }, [day, dayPlan, user]);

  const openTopic = async (topic: TopicWithSubject) => {
    setActiveTopic(topic);
    setNoteTitle(`${topic.name_en} — Notes`);
    setNoteText('');
    setAnswers({});
    setMcqIdx(0);
    setNetScore(0);
    setStep('read');

    const cacheKey = `mppsc_topic_cache_v3_${topic.code}_${lang}`;
    const cached = await get<CachedTopicPayload>(cacheKey).catch(() => undefined);
    if (cached && Date.now() - cached.cachedAt < FIVE_DAYS_MS) {
      setStudyContent(cached.content);
      setImages(cached.images);
      setVideos(cached.videos);
      setPdfs(cached.pdfs);
      return;
    }

    setLoadingContent(true);
    try {
      const res = await fetch('/api/study/topic-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicId: topic.id,
          topicCode: topic.code,
          topicName: lang === 'hi' ? topic.name_hi : topic.name_en,
          subjectName: topic.subject?.name_en,
          lang,
        }),
      });
      const data = await res.json();
      const payload: CachedTopicPayload = {
        content: data.content || topic.description_en || topic.name_en,
        images: Array.isArray(data.images) ? data.images : [],
        videos: Array.isArray(data.videos) ? data.videos : [],
        pdfs: Array.isArray(data.pdfs) ? data.pdfs : [],
        cachedAt: Date.now(),
      };
      setStudyContent(payload.content);
      setImages(payload.images);
      setVideos(payload.videos);
      setPdfs(payload.pdfs);
      await set(cacheKey, payload);
    } catch {
      setStudyContent(topic.description_en || `Study notes for ${topic.name_en}.`);
      setImages([]);
      setVideos([]);
      setPdfs([]);
    } finally {
      setLoadingContent(false);
    }
  };

  const handleAttachResource = async () => {
    if (!activeTopic || !attachTitle.trim() || !attachUrl.trim()) {
      toast.error('Title and URL are required');
      return;
    }
    try {
      const res = await fetch('/api/study/topic-content', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicId: activeTopic.id,
          type: attachType,
          title: attachTitle.trim(),
          url: attachUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to attach');
      if (attachType === 'pdf' && Array.isArray(data.pdfs)) setPdfs(data.pdfs);
      if (attachType === 'video' && Array.isArray(data.videos)) setVideos(data.videos);
      setAttachTitle('');
      setAttachUrl('');
      setAttachOpen(false);
      toast.success('Attached to topic!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Attach failed');
    }
  };

  const toggleVoiceNote = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };

    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      toast.error('Voice input is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    const rec = new SpeechRec();
    rec.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (event) => {
      const last = event.results[event.results.length - 1];
      const transcript = last?.[0]?.transcript ?? '';
      if (transcript) {
        setNoteText((prev) => (prev ? `${prev}\n${transcript}` : transcript));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
    recognitionRef.current = rec;
    setListening(true);
    toast.info('Listening... Speak your notes!');
  };

  const proceedToMcqs = async (saveCurrentNote: boolean) => {
    if (!activeTopic) return;
    if (saveCurrentNote && noteText.trim()) {
      setSavingNote(true);
      try {
        const supabase = createClient();
        if (user) {
          await supabase.from('notes').insert({
            user_id: user.id,
            subject_id: activeTopic.subject_id,
            topic_id: activeTopic.id,
            title: noteTitle.trim() || activeTopic.name_en,
            content_text: noteText.trim(),
            content_json: [{ type: 'paragraph', content: noteText.trim() }],
            tags: ['daily-quest', `day-${day}`],
          });
          await awardXp(isRevision ? 5 : 15, 'NOTE_CREATED');
          toast.success('Note saved!');
        }
      } finally {
        setSavingNote(false);
      }
    }

    markUnitDone('notes');
    setStep('mcq');
    setLoadingMcqs(true);
    try {
      const supabase = createClient();
      const { data: topicMcqs } = await supabase
        .from('mcqs')
        .select('*')
        .eq('topic_id', activeTopic.id)
        .limit(5);

      if (topicMcqs && topicMcqs.length > 0) {
        setMcqs(topicMcqs as MCQ[]);
      } else {
        const { data: subjectMcqs } = await supabase
          .from('mcqs')
          .select('*')
          .eq('subject_id', activeTopic.subject_id)
          .limit(5);

        if (subjectMcqs && subjectMcqs.length > 0) {
          setMcqs(subjectMcqs as MCQ[]);
        } else {
          const aiRes = await fetch('/api/ai/generate-mcqs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: `${activeTopic.name_en}\n${studyContent}`,
              subjectId: activeTopic.subject_id,
              topicId: activeTopic.id,
              lang,
            }),
          });
          if (aiRes.ok) {
            const aiData = await aiRes.json();
            if (Array.isArray(aiData.mcqs) && aiData.mcqs.length > 0) {
              setMcqs(aiData.mcqs as MCQ[]);
              return;
            }
          }
          setMcqs([
            {
              id: `local-${activeTopic.id}-1`,
              subject_id: activeTopic.subject_id,
              topic_id: activeTopic.id,
              difficulty: 'medium',
              question_en: `Which statement best relates to "${activeTopic.name_en}" in MPPSC Prelims?`,
              question_hi: `MPPSC प्रारंभिक परीक्षा में "${activeTopic.name_hi}" से संबंधित प्रमुख बिंदु कौन सा है?`,
              options_en: [
                'Core constitutional & historical linkage in MP',
                'Unrelated external concept',
                'Only applicable outside India',
                'None of the above',
              ],
              options_hi: [
                'मध्य प्रदेश से जुड़ा मुख्य संवैधानिक एवं ऐतिहासिक तथ्य',
                'असंबंधित बाहरी विषय',
                'केवल भारत के बाहर लागू',
                'उपरोक्त में से कोई नहीं',
              ],
              correct_index: 0,
              explanation_en: `Focus on Madhya Pradesh context and key Prelims facts for ${activeTopic.name_en}.`,
              explanation_hi: `${activeTopic.name_hi} के लिए मध्य प्रदेश संदर्भ एवं मुख्य तथ्यों पर ध्यान दें।`,
              source: 'practice',
              ai_generated: false,
              created_at: new Date().toISOString(),
            },
          ]);
        }
      }
    } finally {
      setLoadingMcqs(false);
    }
  };

  const handleMcqSelect = async (optIdx: number) => {
    if (answers[mcqIdx] !== undefined) return;
    const current = mcqs[mcqIdx];
    const isCorrect = optIdx === current.correct_index;

    setAnswers((prev) => ({ ...prev, [mcqIdx]: optIdx }));
    setNetScore((prev) => prev + (isCorrect ? 3 : -1));

    if (user && !current.id.startsWith('local-')) {
      const supabase = createClient();
      await supabase.from('mcq_attempts').insert({
        user_id: user.id,
        mcq_id: current.id,
        selected_index: optIdx,
        is_correct: isCorrect,
        time_spent_sec: 15,
        mode: 'practice',
      });

      if (!isCorrect) {
        await supabase.from('srs_queue').upsert(
          {
            user_id: user.id,
            mcq_id: current.id,
            due_date: new Date().toISOString().split('T')[0],
          },
          { onConflict: 'user_id,mcq_id', ignoreDuplicates: true }
        );
      }
    }
  };

  const finishTopicFlow = async () => {
    if (!activeTopic) return;
    const correctCount = mcqs.filter((m, idx) => answers[idx] === m.correct_index).length;
    const accuracy = mcqs.length > 0 ? Math.round((correctCount / mcqs.length) * 100) : 100;

    const baseXp = isRevision ? 10 : 25 + Math.max(0, netScore);
    const masteryBonus = accuracy >= 80 ? (isRevision ? 5 : 15) : 0;
    const totalAward = baseXp + masteryBonus;

    if (user) {
      const supabase = createClient();
      await supabase.from('topic_progress').upsert(
        {
          user_id: user.id,
          topic_id: activeTopic.id,
          studied: true,
          study_minutes: 30,
          last_studied_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,topic_id' }
      );
      setStudiedIds((prev) => new Set(prev).add(activeTopic.id));

      const savedCodes = JSON.parse(
        localStorage.getItem(`mppsc_completed_topic_codes_${user.id}`) || '[]'
      ) as string[];
      if (!savedCodes.includes(activeTopic.code)) {
        savedCodes.push(activeTopic.code);
        localStorage.setItem(
          `mppsc_completed_topic_codes_${user.id}`,
          JSON.stringify(savedCodes)
        );
      }

      const allDayDone = topics.every(
        (t) => t.id === activeTopic.id || studiedIds.has(t.id)
      );
      if (allDayDone) {
        const savedDays = JSON.parse(
          localStorage.getItem(`mppsc_completed_days_${user.id}`) || '[]'
        ) as number[];
        if (!savedDays.includes(day)) {
          savedDays.push(day);
          localStorage.setItem(`mppsc_completed_days_${user.id}`, JSON.stringify(savedDays));
        }
      }

      if (accuracy >= 80) {
        const masteredDays = JSON.parse(
          localStorage.getItem(`mppsc_mastered_days_${user.id}`) || '[]'
        ) as number[];
        if (!masteredDays.includes(day)) {
          masteredDays.push(day);
          localStorage.setItem(
            `mppsc_mastered_days_${user.id}`,
            JSON.stringify(masteredDays)
          );
        }
      }

      await awardXp(totalAward, isRevision ? 'REVISION_COMPLETE' : 'DAILY_QUEST_COMPLETE');
      const streakRes = await touchStreak();
      setEarnedSummary({
        baseXp,
        masteryBonus,
        accuracy,
        newStreak: streakRes?.streak ?? streak + 1,
        newFreezes: streakRes?.frozen_streaks ?? frozenStreaks,
      });
    } else {
      setEarnedSummary({
        baseXp,
        masteryBonus,
        accuracy,
        newStreak: 1,
        newFreezes: 0,
      });
    }

    markUnitDone('mcq');
    setStep('complete');
    setConfettiActive(true);
    setStreakPopupOpen(true);
    setTimeout(() => setConfettiActive(false), 1800);
  };

  const stepProgress =
    step === 'list' ? 10 : step === 'read' ? 35 : step === 'notes' ? 60 : step === 'mcq' ? 85 : 100;

  // Resolve topic-relevant YouTube lectures when a video without an ID is opened
  useEffect(() => {
    if (!activeVideo) {
      setResolvedVideos([]);
      setResolvingVideo(false);
      return;
    }
    if (activeVideo.youtubeId) return;

    let cancelled = false;
    setResolvingVideo(true);
    const q = activeVideo.query || activeVideo.title;
    fetch(`/api/study/youtube?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((data: { videos?: Array<{ videoId: string; title: string }> }) => {
        if (cancelled) return;
        const list = Array.isArray(data.videos) ? data.videos : [];
        setResolvedVideos(list);
        if (list.length > 0) {
          setActiveVideo((prev) =>
            prev && !prev.youtubeId ? { ...prev, youtubeId: list[0].videoId } : prev
          );
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setResolvingVideo(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeVideo]);

  function handleVideoFullscreen() {
    const el = videoWrapperRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  }

  return (
    <div className="space-y-4 w-full min-w-0">
      {/* Top Game Progress Header */}
      <Card className="border-[var(--color-accent)]/30 bg-[var(--color-surface)]/90 backdrop-blur-sm">
        <CardContent className="p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Badge variant={isRevision ? 'secondary' : 'success'}>
                Day {day} {isRevision ? '· Revision' : '· Active'}
              </Badge>
              <span className="truncate text-xs font-semibold text-[var(--color-text-secondary)]">
                {activeTopic
                  ? lang === 'hi'
                    ? activeTopic.name_hi
                    : activeTopic.name_en
                  : dayPlan.title}
              </span>
            </div>
            <span className="font-display text-xs font-bold text-[var(--color-accent)] shrink-0">
              {stepProgress}%
            </span>
          </div>
          <Progress value={stepProgress} className="h-2.5" />
          <div className="flex justify-between text-[10px] font-medium text-[var(--color-text-muted)]">
            <span className={step === 'list' ? 'text-[var(--color-accent)] font-bold' : ''}>1. Topics</span>
            <span className={step === 'read' ? 'text-[var(--color-accent)] font-bold' : ''}>2. Read</span>
            <span className={step === 'notes' ? 'text-[var(--color-accent)] font-bold' : ''}>3. Notes</span>
            <span className={step === 'mcq' ? 'text-[var(--color-accent)] font-bold' : ''}>4. MCQs</span>
            <span className={step === 'complete' ? 'text-[var(--color-success)] font-bold' : ''}>5. Mastery</span>
          </div>
        </CardContent>
      </Card>

      {/* STEP 0: Topics for this Day */}
      {step === 'list' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold">
                Day {day}: {dayPlan.title}
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)]">{dayPlan.subtitle}</p>
            </div>
            {isRevision && (
              <Badge variant="warning">Revision (Reduced XP)</Badge>
            )}
          </div>

          {loadingList ? (
            <Card>
              <CardContent className="p-6 flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-[var(--color-accent)]" />
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {topics.map((topic) => {
                const isDone = studiedIds.has(topic.id);
                const subUnits = [
                  {
                    id: 'read' as const,
                    title: 'Unit 1: Core Concepts, Images & Timeline',
                    desc: 'Structured study notes, inline images & extra PDFs/videos',
                    done: doneUnits.includes('read') || isDone,
                    action: () => openTopic(topic),
                  },
                  {
                    id: 'notes' as const,
                    title: 'Unit 2: Personal Notes (Text / Photo / Voice)',
                    desc: 'Lock in memory by saving your own notes',
                    done: doneUnits.includes('notes') || isDone,
                    action: async () => {
                      await openTopic(topic);
                      setStep('notes');
                    },
                  },
                  {
                    id: 'mcq' as const,
                    title: 'Unit 3: Topic Mastery MCQs (+3 / −1)',
                    desc: 'Test accuracy with 1/3rd negative marking',
                    done: doneUnits.includes('mcq') || isDone,
                    action: async () => {
                      await openTopic(topic);
                      proceedToMcqs(false);
                    },
                  },
                ];

                return (
                  <div key={topic.id} className="space-y-2.5">
                    <Card className="overflow-hidden border-[var(--color-accent)]/30">
                      <div
                        className="flex items-center justify-between gap-3 p-3.5 border-l-4"
                        style={{ borderLeftColor: topic.subject?.color ?? '#8B5CF6' }}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-2xl shrink-0">
                            {topic.subject?.icon ?? '📘'}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[var(--color-text-muted)] truncate">
                              {topic.subject
                                ? lang === 'hi'
                                  ? topic.subject.name_hi
                                  : topic.subject.name_en
                                : 'MPPSC Prelims'}
                            </p>
                            <p className="text-sm font-bold truncate">
                              {lang === 'hi' ? topic.name_hi : topic.name_en}
                            </p>
                          </div>
                        </div>
                        <Badge variant={isDone ? 'success' : 'secondary'}>
                          {doneUnits.length}/3 Units
                        </Badge>
                      </div>
                    </Card>

                    {subUnits.map((su) => (
                      <Card key={su.id} className="hover:border-[var(--color-accent)] transition">
                        <CardContent className="p-3.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              {su.done && (
                                <CheckCircle2 className="h-4 w-4 text-[var(--color-success)] shrink-0" />
                              )}
                              <p className="text-sm font-semibold truncate">{su.title}</p>
                            </div>
                            <p className="text-xs text-[var(--color-text-secondary)] truncate">
                              {su.desc}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            variant={su.done ? 'secondary' : 'default'}
                            onClick={su.action}
                          >
                            {su.done ? 'Redo' : 'Start'}
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                );
              })}
            </div>
          )}

          {/* Separate Daily Current Affairs Section */}
          <DailyCurrentAffairsCard />
        </div>
      )}

      {/* STEP 1: Read Topic + Internet Images + YouTube + PDFs */}
      {step === 'read' && activeTopic && (
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base flex items-center gap-2 min-w-0">
                  <BookOpen className="h-4 w-4 text-[var(--color-accent)] shrink-0" />
                  <span className="truncate">
                    {lang === 'hi' ? activeTopic.name_hi : activeTopic.name_en}
                  </span>
                </CardTitle>
                <Button size="sm" variant="ghost" onClick={() => setStep('list')}>
                  Back
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {loadingContent ? (
                <div className="py-10 flex flex-col items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                  <Loader2 className="h-6 w-6 animate-spin text-[var(--color-accent)]" />
                  <span>Loading topic notes, images &amp; study resources...</span>
                </div>
              ) : (
                <>
                  <StudyContentRenderer content={studyContent} images={images} />

                  {/* Extra Study: In-App YouTube Videos & Topic PDFs */}
                  <div className="border-t border-[var(--color-border)] pt-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
                        Extra Study (Videos &amp; PDFs)
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setAttachOpen(true)}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Attach</span>
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {videos.map((v, idx) => (
                        <button
                          key={`vid-${idx}`}
                          type="button"
                          onClick={() => setActiveVideo(v)}
                          className="group flex flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)]/60 text-left transition hover:border-[var(--color-accent)]/60 hover:shadow-md"
                        >
                          <div className="relative aspect-video w-full overflow-hidden bg-black/80">
                            {v.youtubeId && v.youtubeId !== 'M7lc1UVf-VE' ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`}
                                alt={v.title}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-rose-500/20 to-violet-500/20">
                                <PlayCircle className="h-9 w-9 text-[var(--color-danger)]" />
                              </div>
                            )}
                            <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition group-hover:bg-black/10">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-white shadow-lg backdrop-blur-sm transition-transform group-hover:scale-110">
                                <PlayCircle className="h-6 w-6 text-rose-400" />
                              </div>
                            </div>
                            <span className="absolute left-2 top-2 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-bold text-white">
                              YouTube
                            </span>
                            <span className="absolute right-2 top-2 rounded-full bg-emerald-500/90 px-2 py-0.5 text-[10px] font-bold text-white">
                              +{isRevision ? 5 : 10} XP
                            </span>
                          </div>
                          <div className="p-2.5">
                            <p className="line-clamp-2 text-xs font-semibold leading-snug text-[var(--color-text-primary)]">
                              {v.title}
                            </p>
                          </div>
                        </button>
                      ))}

                      {pdfs.map((p, idx) => {
                        const coverImg = images[idx]?.url || images[0]?.url;
                        return (
                          <button
                            key={`pdf-${idx}`}
                            type="button"
                            onClick={() => setActivePdf(p)}
                            className="group flex flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)]/60 text-left transition hover:border-[var(--color-accent)]/60 hover:shadow-md"
                          >
                            <div className="relative flex h-24 w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[var(--color-accent)]/15 via-[var(--color-surface-2)] to-cyan-500/15">
                              {coverImg && (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={coverImg}
                                  alt={p.title}
                                  className="absolute inset-0 h-full w-full object-cover opacity-20 blur-[1px] transition group-hover:opacity-30"
                                />
                              )}
                              <div className="relative flex flex-col items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]/90 px-3.5 py-2 shadow-sm backdrop-blur-sm transition-transform group-hover:scale-105">
                                <FileText className="h-5 w-5 text-[var(--color-accent)]" />
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent)]">
                                  PDF Document
                                </span>
                              </div>
                              <span className="absolute right-2 top-2 rounded-full bg-[var(--color-surface)]/90 px-2 py-0.5 text-[10px] font-semibold text-[var(--color-text-secondary)]">
                                Read Inline
                              </span>
                            </div>
                            <div className="p-2.5">
                              <p className="line-clamp-2 text-xs font-semibold leading-snug text-[var(--color-text-primary)]">
                                {p.title}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-1">
                      <a
                        href={`https://www.google.com/search?q=${encodeURIComponent(
                          `${activeTopic.name_en} MPPSC notes filetype:pdf`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button type="button" size="sm" variant="outline" className="w-full sm:w-auto">
                          <Search className="h-3.5 w-3.5" />
                          <span>Search More Topic PDFs on Google</span>
                        </Button>
                      </a>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="border-[var(--color-accent)]/30 bg-[var(--color-accent)]/10">
            <CardContent className="p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="text-xs">
                <p className="font-bold text-[var(--color-text-primary)]">
                  Ready to lock this in?
                </p>
                <p className="text-[var(--color-text-secondary)]">
                  Next: Add your own notes (Text, Photo, or Voice) — or upload later!
                </p>
              </div>
              <Button
                className="w-full sm:w-auto"
                onClick={() => {
                  markUnitDone('read');
                  setStep('notes');
                }}
              >
                <span>Next: Add Notes</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* STEP 2: Add Notes (Text, Photo + OCR, Voice) */}
      {step === 'notes' && activeTopic && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <NotebookPen className="h-4 w-4 text-[var(--color-accent)]" />
              <span>Add Notes ({activeTopic.name_en})</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Note title..."
            />

            <div className="flex flex-wrap gap-2">
              <PhotoUploader
                onUploaded={({ url, ocrText }) => {
                  setNoteText((prev) =>
                    [prev, `![Study Photo](${url})`, ocrText ? `OCR:\n${ocrText}` : '']
                      .filter(Boolean)
                      .join('\n\n')
                  );
                }}
              />
              <Button
                type="button"
                size="sm"
                variant={listening ? 'destructive' : 'secondary'}
                onClick={toggleVoiceNote}
              >
                {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                <span>{listening ? 'Stop Voice' : 'Voice Note'}</span>
              </Button>
            </div>

            <Textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Write your key takeaways, snap a photo, or use voice note..."
              className="min-h-[140px]"
            />

            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                className="flex-1"
                disabled={savingNote}
                onClick={() => proceedToMcqs(true)}
              >
                {savingNote && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Save Notes &amp; Start MCQs</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => proceedToMcqs(false)}
              >
                Upload Notes Later → MCQs
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* STEP 3: Topic MCQs (+3 / -1 Negative Marking) */}
      {step === 'mcq' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Swords className="h-4 w-4 text-[var(--color-accent)]" />
              <span className="font-display text-sm font-bold">
                Q {mcqIdx + 1} / {Math.max(1, mcqs.length)}
              </span>
            </div>
            <Badge variant={netScore >= 0 ? 'success' : 'danger'}>
              Points: {netScore >= 0 ? `+${netScore}` : netScore} (+3 / −1)
            </Badge>
          </div>

          {loadingMcqs ? (
            <Card>
              <CardContent className="p-8 flex flex-col items-center gap-2 text-xs">
                <Loader2 className="h-6 w-6 animate-spin text-[var(--color-accent)]" />
                <span>Preparing topic MCQs...</span>
              </CardContent>
            </Card>
          ) : mcqs[mcqIdx] ? (
            <>
              <MCQCard
                mcq={mcqs[mcqIdx]}
                selectedIndex={answers[mcqIdx] ?? null}
                showFeedback={answers[mcqIdx] !== undefined}
                lang={lang}
                showNegativeBadge
                onSelect={handleMcqSelect}
              />
              <div className="flex justify-between gap-2">
                <Button
                  variant="secondary"
                  disabled={mcqIdx === 0}
                  onClick={() => setMcqIdx((i) => i - 1)}
                >
                  Previous
                </Button>
                {mcqIdx < mcqs.length - 1 ? (
                  <Button
                    disabled={answers[mcqIdx] === undefined}
                    onClick={() => setMcqIdx((i) => i + 1)}
                  >
                    Next Question
                  </Button>
                ) : (
                  <Button
                    disabled={answers[mcqIdx] === undefined}
                    onClick={finishTopicFlow}
                  >
                    Finish &amp; Claim Rewards
                  </Button>
                )}
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* STEP 4: Completion Card */}
      {step === 'complete' && (
        <Card className="border-[var(--color-success)]/40 bg-gradient-to-br from-[var(--color-success)]/15 via-[var(--color-surface)] to-[var(--color-accent)]/15">
          <CardContent className="p-6 text-center space-y-4">
            <div className="text-5xl">🏆🔥</div>
            <h2 className="font-display text-2xl font-extrabold">
              Topic Completed!
            </h2>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Accuracy: <strong>{earnedSummary.accuracy}%</strong> · Net MCQ Score:{' '}
              <strong>{netScore}</strong>
            </p>
            <div className="grid grid-cols-2 gap-2.5 text-left">
              <div className="rounded-[var(--radius-input)] bg-[var(--color-surface)] p-3 border border-[var(--color-border)]">
                <p className="text-[11px] text-[var(--color-text-muted)]">Completion XP</p>
                <p className="font-display text-lg font-extrabold text-[var(--color-accent)]">
                  +{earnedSummary.baseXp} XP
                </p>
              </div>
              <div className="rounded-[var(--radius-input)] bg-[var(--color-surface)] p-3 border border-[var(--color-border)]">
                <p className="text-[11px] text-[var(--color-text-muted)]">Mastery Bonus</p>
                <p className="font-display text-lg font-extrabold text-[var(--color-reward-gold)]">
                  +{earnedSummary.masteryBonus} XP
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <Button className="flex-1" onClick={() => setStep('list')}>
                Next Topic on Day {day}
              </Button>
              <Link href="/" className="flex-1">
                <Button variant="secondary" className="w-full">
                  Back to Level Path
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* In-App YouTube Player Modal (Large Theater + Fullscreen) */}
      <Dialog
        open={activeVideo !== null}
        onOpenChange={(o) => !o && setActiveVideo(null)}
        className="max-w-5xl w-[96vw] p-3 sm:p-5"
      >
        {activeVideo && (
          <div className="space-y-3">
            <DialogTitle className="truncate">{activeVideo.title}</DialogTitle>
            {resolvingVideo && !activeVideo.youtubeId ? (
              <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg bg-black/90 text-xs text-white/80">
                <Loader2 className="h-6 w-6 animate-spin text-[var(--color-accent)]" />
                <span>Finding best MPPSC lecture on YouTube...</span>
              </div>
            ) : activeVideo.youtubeId ? (
              <div
                ref={videoWrapperRef}
                className="relative aspect-video w-full overflow-hidden rounded-lg bg-black"
              >
                <iframe
                  className="h-full w-full"
                  src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1&rel=0`}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              </div>
            ) : (
              <p className="text-xs text-[var(--color-text-secondary)]">
                Could not auto-load embed. Open YouTube directly for lectures on this topic:
              </p>
            )}

            {resolvedVideos.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                {resolvedVideos.slice(0, 4).map((rv, idx) => (
                  <button
                    key={rv.videoId}
                    type="button"
                    onClick={() =>
                      setActiveVideo((prev) =>
                        prev ? { ...prev, youtubeId: rv.videoId, title: rv.title } : prev
                      )
                    }
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                      activeVideo.youtubeId === rv.videoId
                        ? 'bg-[var(--color-accent)] text-white'
                        : 'bg-[var(--color-surface-2)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                    }`}
                  >
                    Lecture {idx + 1}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                  activeVideo.query || activeVideo.title
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-accent)] hover:underline"
              >
                <span>Open more lectures on YouTube</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <div className="flex items-center gap-2">
                {activeTopic && !videoXpClaimed[activeTopic.id] ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={async () => {
                      const xpGain = isRevision ? 5 : 10;
                      setVideoXpClaimed((prev) => ({ ...prev, [activeTopic.id]: true }));
                      await awardXp(xpGain, 'VIDEO_WATCHED');
                      toast.success(`+${xpGain} XP earned for watching lecture!`);
                    }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Mark Watched (+{isRevision ? 5 : 10} XP)</span>
                  </Button>
                ) : activeTopic ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>XP Claimed</span>
                  </span>
                ) : null}
                {activeVideo.youtubeId && (
                  <Button type="button" size="sm" variant="secondary" onClick={handleVideoFullscreen}>
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Fullscreen</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </Dialog>

      {/* In-App PDF Viewer Modal (Inline Preview, Larger Reader Box) */}
      <Dialog
        open={activePdf !== null}
        onOpenChange={(o) => !o && setActivePdf(null)}
        className="max-w-4xl w-[95vw]"
      >
        {activePdf && (
          <div className="space-y-3">
            <DialogTitle className="truncate">{activePdf.title}</DialogTitle>
            <PdfViewer
              proxyUrl={`/api/study/pdf-proxy?url=${encodeURIComponent(activePdf.url)}`}
              title={activePdf.title}
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[var(--color-text-muted)]">
                Reading inline — download only if needed
              </span>
              <a
                href={activePdf.url}
                download
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button size="sm" variant="secondary">
                  <span>Download PDF</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              </a>
            </div>
          </div>
        )}
      </Dialog>

      {/* Attach Custom PDF / YouTube Resource Modal */}
      <Dialog open={attachOpen} onOpenChange={setAttachOpen}>
        <DialogTitle>Attach PDF or YouTube Video</DialogTitle>
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              size="sm"
              variant={attachType === 'pdf' ? 'default' : 'secondary'}
              onClick={() => setAttachType('pdf')}
            >
              PDF Link
            </Button>
            <Button
              type="button"
              size="sm"
              variant={attachType === 'video' ? 'default' : 'secondary'}
              onClick={() => setAttachType('video')}
            >
              YouTube Video
            </Button>
          </div>
          <Input
            placeholder="Title (e.g. MP Dynasties Notes PDF)"
            value={attachTitle}
            onChange={(e) => setAttachTitle(e.target.value)}
          />
          <Input
            placeholder={attachType === 'pdf' ? 'https://.../notes.pdf' : 'https://youtube.com/watch?v=...'}
            value={attachUrl}
            onChange={(e) => setAttachUrl(e.target.value)}
          />
          <Button className="w-full" onClick={handleAttachResource}>
            Save Resource
          </Button>
        </div>
      </Dialog>

      {/* Confetti / Glitter Celebration */}
      <ConfettiBurst active={confettiActive} />

      {/* Streak & Mastery Celebration Popup */}
      <AnimatePresence>
        <Dialog open={streakPopupOpen} onOpenChange={setStreakPopupOpen}>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center space-y-3 py-2"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-flame)]/15 text-[var(--color-flame)]">
              <Flame className="h-9 w-9 fill-current animate-pulse" />
            </div>
            <DialogTitle className="pr-0 text-xl">
              Streak Going Strong! 🔥
            </DialogTitle>
            <p className="font-display text-3xl font-extrabold text-[var(--color-flame)]">
              {earnedSummary.newStreak} Day Streak
            </p>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Every 15 days of streak unlocks <strong>+2 Streak Freezes</strong>!
            </p>
            <div className="rounded-[var(--radius-input)] bg-[var(--color-surface-2)] p-3 space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span>❄️ Freezes: {earnedSummary.newFreezes}</span>
                <span>{earnedSummary.newStreak % 15} / 15 days to +2 Freezes</span>
              </div>
              <Progress value={((earnedSummary.newStreak % 15) / 15) * 100} className="h-2" />
            </div>
            {earnedSummary.masteryBonus > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-reward-gold)]/15 px-3 py-1 text-xs font-bold text-[var(--color-reward-gold)]">
                <Crown className="h-3.5 w-3.5" />
                <span>Mastery Bonus +{earnedSummary.masteryBonus} XP!</span>
              </div>
            )}
            <Button
              className="w-full mt-2"
              onClick={() => {
                setStreakPopupOpen(false);
                router.refresh();
              }}
            >
              <Sparkles className="h-4 w-4" />
              <span>Keep Going!</span>
            </Button>
          </motion.div>
        </Dialog>
      </AnimatePresence>
    </div>
  );
}
