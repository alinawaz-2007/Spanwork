import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  ChevronRight,
  Image as ImageIcon,
  Maximize2,
  MessageSquare,
  Plus,
  Search,
  Send,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import {
  COURSES,
  type CourseCode,
  type TopicType,
} from '../data/civilData';
import {
  addReplyToThread,
  checkStarterSeedStatus,
  createThreadWithDiagram,
  deleteThreadRecord,
  getDiagramById,
  hasUserVotedHelpful,
  LIMITS,
  listPublicThreads,
  listThreadReplies,
  seedStarterThreadsOnce,
  toggleHelpfulVote,
  type ForumThread,
  type ThreadDiagramDoc,
  type ThreadReply,
} from '../lib/forumService';
import { DiagramUploader, type DiagramPayload } from './DiagramUploader';

interface CourseForumProps {
  user: User | null;
  onRequireSignIn: () => void;
  composeDraft: {
    open: boolean;
    courseCode?: CourseCode;
    title?: string;
    equationSnippet?: string;
  } | null;
  onClearComposeDraft: () => void;
  initialCourseFilter?: CourseCode | 'ALL';
}

const TOPIC_TYPES: TopicType[] = [
  'Concept Question',
  'Problem Walkthrough',
  'Certification Guide',
  'Study Resource',
];

function formatRelativeDate(ms: number): string {
  const diffMin = Math.floor((Date.now() - ms) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export const CourseForum: React.FC<CourseForumProps> = ({
  user,
  onRequireSignIn,
  composeDraft,
  onClearComposeDraft,
  initialCourseFilter = 'ALL',
}) => {
  const [threads, setThreads] = useState<ForumThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [courseFilter, setCourseFilter] = useState<CourseCode | 'ALL'>(initialCourseFilter);
  const [topicFilter, setTopicFilter] = useState<TopicType | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'helpful'>('recent');

  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [courseCode, setCourseCode] = useState<CourseCode>('CE-201');
  const [topicType, setTopicType] = useState<TopicType>('Concept Question');
  const [equationSnippet, setEquationSnippet] = useState('');
  const [body, setBody] = useState('');
  const [diagram, setDiagram] = useState<DiagramPayload | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [selectedThread, setSelectedThread] = useState<ForumThread | null>(null);
  const [selectedDiagram, setSelectedDiagram] = useState<ThreadDiagramDoc | null>(null);
  const [replies, setReplies] = useState<ThreadReply[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [replyBody, setReplyBody] = useState('');
  const [replyEquation, setReplyEquation] = useState('');
  const [replySubmitting, setReplySubmitting] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const [alreadySeeded, setAlreadySeeded] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const refreshThreads = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await listPublicThreads();
      setThreads(list);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load course discussions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshThreads();
  }, []);

  useEffect(() => {
    setCourseFilter(initialCourseFilter);
  }, [initialCourseFilter]);

  useEffect(() => {
    if (!user) return;
    checkStarterSeedStatus(user).then((seeded) => setAlreadySeeded(seeded));
  }, [user]);

  useEffect(() => {
    if (composeDraft?.open) {
      setIsComposerOpen(true);
      if (composeDraft.courseCode) setCourseCode(composeDraft.courseCode);
      if (composeDraft.title) setTitle(composeDraft.title);
      if (composeDraft.equationSnippet) setEquationSnippet(composeDraft.equationSnippet);
      setSelectedThread(null);
      onClearComposeDraft();
    }
  }, [composeDraft, onClearComposeDraft]);

  const openThreadDetail = async (thread: ForumThread) => {
    setSelectedThread(thread);
    setSelectedDiagram(null);
    setReplies([]);
    setHasVoted(false);
    setReplyError(null);
    setLoadingDetail(true);

    try {
      const [replyList, diagramDoc, voted] = await Promise.all([
        listThreadReplies(thread.id),
        thread.hasDiagram && thread.diagramId ? getDiagramById(thread.diagramId) : Promise.resolve(null),
        user ? hasUserVotedHelpful(thread.id, user.uid) : Promise.resolve(false),
      ]);
      setReplies(replyList);
      setSelectedDiagram(diagramDoc);
      setHasVoted(voted);
    } catch (err) {
      setReplyError(err instanceof Error ? err.message : 'Error loading thread details.');
    } finally {
      setLoadingDetail(false);
    }
  };

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = threads.filter((t) => {
      if (courseFilter !== 'ALL' && t.courseCode !== courseFilter) return false;
      if (topicFilter !== 'ALL' && t.topicType !== topicFilter) return false;
      if (q) {
        const hay = `${t.title} ${t.body} ${t.courseCode} ${t.authorName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (sortBy === 'helpful') {
      return [...list].sort((a, b) => b.helpfulCount - a.helpfulCount || b.createdAtMs - a.createdAtMs);
    }
    return [...list].sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [threads, courseFilter, topicFilter, searchQuery, sortBy]);

  const courseCounts = useMemo(() => {
    const map: Record<string, number> = { ALL: threads.length };
    for (const c of COURSES) map[c.code] = 0;
    for (const t of threads) {
      map[t.courseCode] = (map[t.courseCode] || 0) + 1;
    }
    return map;
  }, [threads]);

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequireSignIn();
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      const createdId = await createThreadWithDiagram(user, {
        title,
        body,
        courseCode,
        topicType,
        equationSnippet,
        diagram,
      });
      setTitle('');
      setBody('');
      setEquationSnippet('');
      setDiagram(null);
      setIsComposerOpen(false);
      await refreshThreads();
      const refreshed = await listPublicThreads();
      const found = refreshed.find((t) => t.id === createdId);
      if (found) openThreadDetail(found);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to publish discussion.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePostReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequireSignIn();
      return;
    }
    if (!selectedThread) return;
    setReplyError(null);
    setReplySubmitting(true);
    try {
      await addReplyToThread(user, selectedThread, {
        body: replyBody,
        equationSnippet: replyEquation,
      });
      setReplyBody('');
      setReplyEquation('');
      const updatedThread: ForumThread = {
        ...selectedThread,
        replyCount: selectedThread.replyCount + 1,
      };
      setSelectedThread(updatedThread);
      setThreads((prev) => prev.map((t) => (t.id === updatedThread.id ? updatedThread : t)));
      const updatedReplies = await listThreadReplies(selectedThread.id);
      setReplies(updatedReplies);
    } catch (err) {
      setReplyError(err instanceof Error ? err.message : 'Failed to post reply.');
    } finally {
      setReplySubmitting(false);
    }
  };

  const handleToggleHelpful = async () => {
    if (!user) {
      onRequireSignIn();
      return;
    }
    if (!selectedThread) return;
    try {
      const nextState = await toggleHelpfulVote(user, selectedThread, hasVoted);
      setHasVoted(nextState);
      const delta = nextState ? 1 : -1;
      const updated: ForumThread = {
        ...selectedThread,
        helpfulCount: Math.max(0, selectedThread.helpfulCount + delta),
      };
      setSelectedThread(updated);
      setThreads((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setReplyError(err instanceof Error ? err.message : 'Could not update vote.');
    }
  };

  const handleDeleteThread = async () => {
    if (!user || !selectedThread) return;
    try {
      await deleteThreadRecord(selectedThread);
      setThreads((prev) => prev.filter((t) => t.id !== selectedThread.id));
      setSelectedThread(null);
    } catch (err) {
      setReplyError(err instanceof Error ? err.message : 'Failed to delete thread.');
    }
  };

  const handleSeedStarter = async () => {
    if (!user) {
      onRequireSignIn();
      return;
    }
    setSeeding(true);
    try {
      await seedStarterThreadsOnce(user);
      setAlreadySeeded(true);
      await refreshThreads();
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load starter threads.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar: University Course Categories */}
        <aside className="lg:col-span-4 xl:col-span-3 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-900">University Courses</h2>
              <span className="text-xs font-mono text-slate-500 tabular-nums">{threads.length}</span>
            </div>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  setCourseFilter('ALL');
                  setSelectedThread(null);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-sm transition-colors ${
                  courseFilter === 'ALL'
                    ? 'bg-[#0284C7]/10 text-[#0284C7] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="truncate">All Engineering Courses</span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {courseCounts.ALL}
                </span>
              </button>
              {COURSES.map((course) => (
                <button
                  key={course.code}
                  type="button"
                  onClick={() => {
                    setCourseFilter(course.code);
                    setSelectedThread(null);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors ${
                    courseFilter === course.code
                      ? 'bg-[#0284C7]/10 text-[#0284C7] font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="text-xs font-mono text-slate-500">{course.code}</div>
                    <div className="text-sm truncate">{course.shortName}</div>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                    {courseCounts[course.code] ?? 0}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {user && !alreadySeeded && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">Starter Course Discussions</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Populate four curated sample threads covering Beam BMDs, Rankine earth pressure, ACI 318 design, and free student certifications.
              </p>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedStarter}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors"
              >
                {seeding ? 'Loading Starter Threads...' : 'Load Starter Discussions'}
              </button>
            </div>
          )}
        </aside>

        {/* Main Column */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-5">
          {/* Forum Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
                {courseFilter === 'ALL'
                  ? 'Civil Engineering Course Forum'
                  : COURSES.find((c) => c.code === courseFilter)?.name}
              </h1>
              <p className="text-sm text-slate-600 mt-0.5">
                Discuss derivations, upload free-body diagrams, and exchange certification strategies.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!user) {
                  onRequireSignIn();
                  return;
                }
                setSelectedThread(null);
                setIsComposerOpen((v) => !v);
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#0284C7] text-white text-sm font-medium hover:bg-[#0369A1] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              {isComposerOpen ? 'Close Composer' : 'New Discussion'}
            </button>
          </div>

          {/* Composer Drawer */}
          {isComposerOpen && (
            <form
              onSubmit={handleCreateThread}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">
                  Start a Course Discussion
                </h2>
                <button
                  type="button"
                  onClick={() => setIsComposerOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md"
                  aria-label="Close composer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    University Course
                  </label>
                  <select
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value as CourseCode)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0284C7]"
                  >
                    {COURSES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} · {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Discussion Type
                  </label>
                  <select
                    value={topicType}
                    onChange={(e) => setTopicType(e.target.value as TopicType)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0284C7]"
                  >
                    {TOPIC_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Thread Title
                </label>
                <input
                  type="text"
                  required
                  minLength={LIMITS.TITLE_MIN}
                  maxLength={LIMITS.TITLE_MAX}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Clarifying sign convention for internal shear in cantilevered beams"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Governing Equation / Key Formula (Optional)
                </label>
                <input
                  type="text"
                  maxLength={LIMITS.EQUATION_MAX}
                  value={equationSnippet}
                  onChange={(e) => setEquationSnippet(e.target.value)}
                  placeholder="e.g., sigma_max = M·c / I   or   Ka = tan^2(45° - phi'/2)"
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Concept Details or Question
                </label>
                <textarea
                  required
                  minLength={LIMITS.BODY_MIN}
                  maxLength={LIMITS.BODY_MAX}
                  rows={4}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Explain the boundary conditions, units, or where your derivation diverges..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <DiagramUploader value={diagram} onChange={setDiagram} />

              {formError && <p className="text-xs font-medium text-red-600">{formError}</p>}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsComposerOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-lg bg-[#0284C7] text-white text-sm font-medium hover:bg-[#0369A1] disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Publishing...' : 'Publish Discussion'}
                </button>
              </div>
            </form>
          )}

          {/* Selected Thread Detail View */}
          {selectedThread ? (
            <div className="space-y-5">
              <button
                type="button"
                onClick={() => setSelectedThread(null)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Course Threads
              </button>

              <article className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-medium text-[#0284C7]">
                      {selectedThread.courseCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedThread.topicType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedThread.authorName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatRelativeDate(selectedThread.createdAtMs)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleToggleHelpful}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                        hasVoted
                          ? 'border-[#0284C7] bg-[#0284C7]/10 text-[#0284C7]'
                          : 'border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      Helpful
                      <span className="font-mono tabular-nums">{selectedThread.helpfulCount}</span>
                    </button>
                    {user && user.uid === selectedThread.authorId && (
                      <button
                        type="button"
                        onClick={handleDeleteThread}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                <h2 className="text-xl font-semibold text-slate-900 leading-snug">
                  {selectedThread.title}
                </h2>

                {selectedThread.equationSnippet && (
                  <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-2.5 font-mono text-sm text-slate-800 overflow-x-auto">
                    {selectedThread.equationSnippet}
                  </div>
                )}

                <p className="text-[15px] leading-relaxed text-slate-700 whitespace-pre-wrap">
                  {selectedThread.body}
                </p>

                {selectedThread.hasDiagram && (
                  <div className="pt-2">
                    {loadingDetail && !selectedDiagram ? (
                      <div className="h-40 rounded-lg border border-slate-200 bg-slate-50 animate-pulse" />
                    ) : selectedDiagram ? (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-slate-600">
                            {selectedDiagram.caption || selectedThread.diagramCaption || 'Attached Engineering Diagram'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setLightboxImage(selectedDiagram.dataUrl)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#0284C7] hover:underline"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                            Inspect Full Size
                          </button>
                        </div>
                        <img
                          src={selectedDiagram.dataUrl}
                          alt={selectedDiagram.caption || 'Engineering diagram'}
                          referrerPolicy="no-referrer"
                          className="max-h-80 w-full object-contain rounded-lg bg-white border border-slate-200"
                        />
                      </div>
                    ) : null}
                  </div>
                )}
              </article>

              {/* Replies List */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  Engineering Replies ({replies.length})
                </h3>
                {loadingDetail ? (
                  <div className="h-24 rounded-xl border border-slate-200 bg-white animate-pulse" />
                ) : replies.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                    No replies yet. Share your derivation, unit check, or study note below.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                    {replies.map((reply) => (
                      <div key={reply.id} className="p-5 space-y-2.5">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-medium text-slate-800">{reply.authorName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatRelativeDate(reply.createdAtMs)}</span>
                        </div>
                        {reply.equationSnippet && (
                          <div className="rounded-md bg-slate-50 border border-slate-200 px-3 py-2 font-mono text-xs text-slate-800 overflow-x-auto">
                            {reply.equationSnippet}
                          </div>
                        )}
                        <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">
                          {reply.body}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Reply Composer */}
                <form
                  onSubmit={handlePostReply}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
                >
                  <h4 className="text-sm font-semibold text-slate-900">Post a Reply</h4>
                  <input
                    type="text"
                    maxLength={LIMITS.EQUATION_MAX}
                    value={replyEquation}
                    onChange={(e) => setReplyEquation(e.target.value)}
                    placeholder="Optional formula / equation line (e.g., Rh = A / P)"
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0284C7]"
                  />
                  <textarea
                    required
                    minLength={LIMITS.REPLY_MIN}
                    maxLength={LIMITS.REPLY_MAX}
                    rows={3}
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder={
                      user
                        ? 'Write your step-by-step explanation or certification tip...'
                        : 'Sign in with Google to contribute a reply to this discussion.'
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0284C7]"
                  />
                  {replyError && <p className="text-xs font-medium text-red-600">{replyError}</p>}
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={replySubmitting}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {user ? (replySubmitting ? 'Posting...' : 'Post Reply') : 'Sign In to Reply'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            /* Threads List */
            <div className="space-y-4">
              {/* Search & Filter Row */}
              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search equations, soil mechanics, ACI 318, FEMA..."
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
                <select
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value as TopicType | 'ALL')}
                  className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0284C7]"
                >
                  <option value="ALL">All Types</option>
                  {TOPIC_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
                  <button
                    type="button"
                    onClick={() => setSortBy('recent')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      sortBy === 'recent' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Recent
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortBy('helpful')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      sortBy === 'helpful' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Most Helpful
                  </button>
                </div>
              </div>

              {loadError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {loadError}
                </div>
              )}

              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((k) => (
                    <div key={k} className="h-28 rounded-xl border border-slate-200 bg-white animate-pulse" />
                  ))}
                </div>
              ) : filteredThreads.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-3">
                  <p className="text-base font-medium text-slate-900">
                    No discussions match this course filter yet.
                  </p>
                  <p className="text-sm text-slate-500 max-w-md mx-auto">
                    Start the first question or load the starter civil engineering discussions from the left sidebar once signed in.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        onRequireSignIn();
                      } else {
                        setIsComposerOpen(true);
                      }
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0284C7] text-white text-sm font-medium hover:bg-[#0369A1] transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Start First Discussion
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white overflow-hidden">
                  {filteredThreads.map((thread) => (
                    <button
                      key={thread.id}
                      type="button"
                      onClick={() => openThreadDetail(thread)}
                      className="w-full text-left p-5 hover:bg-slate-50/80 transition-colors flex items-start justify-between gap-4"
                    >
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-[#0284C7]">
                            {thread.courseCode}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{thread.topicType}</span>
                          <span aria-hidden="true">·</span>
                          <span>{thread.authorName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatRelativeDate(thread.createdAtMs)}</span>
                          {thread.hasDiagram && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                                <ImageIcon className="w-3.5 h-3.5 text-[#0284C7]" />
                                Diagram attached
                              </span>
                            </>
                          )}
                        </div>
                        <h3 className="text-base font-semibold text-slate-900 leading-snug">
                          {thread.title}
                        </h3>
                        <p className="text-sm text-slate-600 line-clamp-2">{thread.body}</p>
                        <div className="flex items-center gap-4 pt-1 text-xs text-slate-500 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <MessageSquare className="w-3.5 h-3.5" />
                            {thread.replyCount} {thread.replyCount === 1 ? 'reply' : 'replies'}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <ThumbsUp className="w-3.5 h-3.5" />
                            {thread.helpfulCount} helpful
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Diagram Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-xl p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute top-3 right-3 p-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
              aria-label="Close lightbox"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={lightboxImage}
              alt="Full-size engineering diagram"
              referrerPolicy="no-referrer"
              className="max-h-[80vh] mx-auto object-contain rounded"
            />
          </div>
        </div>
      )}
    </section>
  );
};
