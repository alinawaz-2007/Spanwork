import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  STARTER_THREADS,
  type CourseCode,
  type QuizId,
  type TopicType,
} from '../data/civilData';

export const LIMITS = {
  TITLE_MIN: 4,
  TITLE_MAX: 160,
  BODY_MIN: 10,
  BODY_MAX: 4000,
  REPLY_MIN: 2,
  REPLY_MAX: 2500,
  EQUATION_MAX: 240,
  CAPTION_MAX: 200,
  DIAGRAM_MAX: 180000,
  NAME_MIN: 2,
  NAME_MAX: 80,
} as const;

export interface ForumThread {
  id: string;
  title: string;
  body: string;
  courseCode: CourseCode;
  topicType: TopicType;
  equationSnippet?: string;
  hasDiagram: boolean;
  diagramId?: string;
  diagramCaption?: string;
  authorId: string;
  authorName: string;
  visibility: 'public';
  replyCount: number;
  helpfulCount: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ThreadDiagramDoc {
  id: string;
  threadId: string;
  authorId: string;
  kind: 'uploaded_image' | 'sketch_svg';
  dataUrl: string;
  caption?: string;
}

export interface ThreadReply {
  id: string;
  threadId: string;
  body: string;
  equationSnippet?: string;
  authorId: string;
  authorName: string;
  createdAtMs: number;
}

export interface EarnedCertificate {
  certificateId: string;
  userId: string;
  recipientName: string;
  quizId: QuizId;
  topicTitle: string;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  status: 'verified';
  issuedAtMs: number;
}

export type CertProgressStatus = 'bookmarked' | 'in_progress' | 'completed';

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) {
    return val.toMillis();
  }
  if (val && typeof val === 'object' && 'seconds' in val) {
    const secs = (val as { seconds?: number }).seconds;
    if (typeof secs === 'number') return secs * 1000;
  }
  return Date.now();
}

function makeId(prefix: string): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let suffix = '';
  for (let i = 0; i < 12; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}_${Date.now().toString(36)}_${suffix}`;
}

export function generateCertificateId(): string {
  const year = new Date().getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const block = () =>
    Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
  return `CE-${year}-${block()}-${block()}`;
}

export async function syncUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const existing = await getDoc(ref);
    const displayName = (user.displayName || user.email?.split('@')[0] || 'Civil Student')
      .trim()
      .slice(0, LIMITS.NAME_MAX);
    const email = (user.email || '').trim().slice(0, 160);
    if (!email) return;

    if (!existing.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        ref,
        {
          displayName,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listPublicThreads(): Promise<ForumThread[]> {
  const path = 'threads';
  try {
    const q = query(
      collection(db, 'threads'),
      where('visibility', '==', 'public'),
      limit(60),
    );
    const snap = await getDocs(q);
    const items: ForumThread[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        body: String(data.body || ''),
        courseCode: (data.courseCode as CourseCode) || 'CE-201',
        topicType: (data.topicType as TopicType) || 'Concept Question',
        equationSnippet: data.equationSnippet ? String(data.equationSnippet) : undefined,
        hasDiagram: Boolean(data.hasDiagram),
        diagramId: data.diagramId ? String(data.diagramId) : undefined,
        diagramCaption: data.diagramCaption ? String(data.diagramCaption) : undefined,
        authorId: String(data.authorId || ''),
        authorName: String(data.authorName || 'Student'),
        visibility: 'public',
        replyCount: typeof data.replyCount === 'number' ? data.replyCount : 0,
        helpfulCount: typeof data.helpfulCount === 'number' ? data.helpfulCount : 0,
        createdAtMs: timestampToMs(data.createdAt),
        updatedAtMs: timestampToMs(data.updatedAt),
      };
    });
    return items.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createThreadWithDiagram(
  user: User,
  payload: {
    title: string;
    body: string;
    courseCode: CourseCode;
    topicType: TopicType;
    equationSnippet?: string;
    diagram?: {
      kind: 'uploaded_image' | 'sketch_svg';
      dataUrl: string;
      caption?: string;
    } | null;
  },
): Promise<string> {
  const title = payload.title.trim().slice(0, LIMITS.TITLE_MAX);
  const body = payload.body.trim().slice(0, LIMITS.BODY_MAX);
  const equationSnippet = payload.equationSnippet?.trim().slice(0, LIMITS.EQUATION_MAX);

  if (title.length < LIMITS.TITLE_MIN) {
    throw new Error(`Title must be at least ${LIMITS.TITLE_MIN} characters.`);
  }
  if (body.length < LIMITS.BODY_MIN) {
    throw new Error(`Discussion body must be at least ${LIMITS.BODY_MIN} characters.`);
  }

  const threadId = makeId('th');
  const authorName = (user.displayName || user.email?.split('@')[0] || 'Civil Student')
    .trim()
    .slice(0, LIMITS.NAME_MAX);

  const batch = writeBatch(db);
  const threadRef = doc(db, 'threads', threadId);

  const threadData: Record<string, unknown> = {
    title,
    body,
    courseCode: payload.courseCode,
    topicType: payload.topicType,
    hasDiagram: Boolean(payload.diagram),
    authorId: user.uid,
    authorName,
    visibility: 'public',
    replyCount: 0,
    helpfulCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (equationSnippet) {
    threadData.equationSnippet = equationSnippet;
  }

  if (payload.diagram) {
    if (payload.diagram.dataUrl.length > LIMITS.DIAGRAM_MAX) {
      throw new Error('Diagram payload exceeds 180 KB limit. Please resize or simplify the diagram.');
    }
    const diagramId = makeId('dg');
    const caption = payload.diagram.caption?.trim().slice(0, LIMITS.CAPTION_MAX);
    threadData.diagramId = diagramId;
    if (caption) {
      threadData.diagramCaption = caption;
    }

    const diagramData: Record<string, unknown> = {
      threadId,
      authorId: user.uid,
      visibility: 'public',
      kind: payload.diagram.kind,
      dataUrl: payload.diagram.dataUrl,
      createdAt: serverTimestamp(),
    };
    if (caption) {
      diagramData.caption = caption;
    }
    batch.set(doc(db, 'diagrams', diagramId), diagramData);
  }

  batch.set(threadRef, threadData);

  try {
    await batch.commit();
    return threadId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `threads/${threadId}`);
  }
}

export async function getDiagramById(diagramId: string): Promise<ThreadDiagramDoc | null> {
  const path = `diagrams/${diagramId}`;
  try {
    const snap = await getDoc(doc(db, 'diagrams', diagramId));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      id: snap.id,
      threadId: String(data.threadId || ''),
      authorId: String(data.authorId || ''),
      kind: data.kind === 'sketch_svg' ? 'sketch_svg' : 'uploaded_image',
      dataUrl: String(data.dataUrl || ''),
      caption: data.caption ? String(data.caption) : undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function listThreadReplies(threadId: string): Promise<ThreadReply[]> {
  const path = `threads/${threadId}/replies`;
  try {
    const q = query(
      collection(db, 'threads', threadId, 'replies'),
      where('visibility', '==', 'public'),
      limit(80),
    );
    const snap = await getDocs(q);
    const replies: ThreadReply[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        threadId: String(data.threadId || threadId),
        body: String(data.body || ''),
        equationSnippet: data.equationSnippet ? String(data.equationSnippet) : undefined,
        authorId: String(data.authorId || ''),
        authorName: String(data.authorName || 'Student'),
        createdAtMs: timestampToMs(data.createdAt),
      };
    });
    return replies.sort((a, b) => a.createdAtMs - b.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addReplyToThread(
  user: User,
  thread: ForumThread,
  payload: { body: string; equationSnippet?: string },
): Promise<void> {
  const body = payload.body.trim().slice(0, LIMITS.REPLY_MAX);
  const equationSnippet = payload.equationSnippet?.trim().slice(0, LIMITS.EQUATION_MAX);

  if (body.length < LIMITS.REPLY_MIN) {
    throw new Error(`Reply must be at least ${LIMITS.REPLY_MIN} characters.`);
  }

  const replyId = makeId('rp');
  const authorName = (user.displayName || user.email?.split('@')[0] || 'Civil Student')
    .trim()
    .slice(0, LIMITS.NAME_MAX);

  const batch = writeBatch(db);
  const replyData: Record<string, unknown> = {
    threadId: thread.id,
    body,
    authorId: user.uid,
    authorName,
    visibility: 'public',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (equationSnippet) {
    replyData.equationSnippet = equationSnippet;
  }

  batch.set(doc(db, 'threads', thread.id, 'replies', replyId), replyData);
  batch.update(doc(db, 'threads', thread.id), {
    replyCount: thread.replyCount + 1,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `threads/${thread.id}/replies/${replyId}`);
  }
}

export async function hasUserVotedHelpful(threadId: string, uid: string): Promise<boolean> {
  const path = `threads/${threadId}/votes/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'threads', threadId, 'votes', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function toggleHelpfulVote(
  user: User,
  thread: ForumThread,
  currentlyVoted: boolean,
): Promise<boolean> {
  const voteRef = doc(db, 'threads', thread.id, 'votes', user.uid);
  const threadRef = doc(db, 'threads', thread.id);
  const batch = writeBatch(db);

  if (currentlyVoted) {
    batch.delete(voteRef);
    batch.update(threadRef, {
      helpfulCount: Math.max(0, thread.helpfulCount - 1),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(voteRef, {
      threadId: thread.id,
      userId: user.uid,
      createdAt: serverTimestamp(),
    });
    batch.update(threadRef, {
      helpfulCount: thread.helpfulCount + 1,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return !currentlyVoted;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `threads/${thread.id}/votes/${user.uid}`);
  }
}

export async function deleteThreadRecord(thread: ForumThread): Promise<void> {
  const path = `threads/${thread.id}`;
  try {
    await deleteDoc(doc(db, 'threads', thread.id));
    if (thread.diagramId) {
      await deleteDoc(doc(db, 'diagrams', thread.diagramId));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function checkStarterSeedStatus(user: User | null): Promise<boolean> {
  if (!user) return false;
  try {
    const snap = await getDoc(doc(db, 'meta', 'seed_v1'));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function seedStarterThreadsOnce(user: User): Promise<boolean> {
  const sentinelRef = doc(db, 'meta', 'seed_v1');
  try {
    const existing = await getDoc(sentinelRef);
    if (existing.exists()) return false;

    const batch = writeBatch(db);
    const authorName = (user.displayName || user.email?.split('@')[0] || 'Civil Mentor')
      .trim()
      .slice(0, LIMITS.NAME_MAX);

    for (const seed of STARTER_THREADS) {
      const threadId = makeId('seed');
      const replyId = makeId('rp');
      const threadData: Record<string, unknown> = {
        title: seed.title.slice(0, LIMITS.TITLE_MAX),
        body: seed.body.slice(0, LIMITS.BODY_MAX),
        courseCode: seed.courseCode,
        topicType: seed.topicType,
        hasDiagram: false,
        authorId: user.uid,
        authorName,
        visibility: 'public',
        replyCount: 0,
        helpfulCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (seed.equationSnippet) {
        threadData.equationSnippet = seed.equationSnippet.slice(0, LIMITS.EQUATION_MAX);
      }
      batch.set(doc(db, 'threads', threadId), threadData);

      // Commit threads first so starter replies satisfy exists(/threads/...)
      await batch.commit();

      const replyBatch = writeBatch(db);
      const replyData: Record<string, unknown> = {
        threadId,
        body: seed.starterReply.body.slice(0, LIMITS.REPLY_MAX),
        authorId: user.uid,
        authorName,
        visibility: 'public',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (seed.starterReply.equationSnippet) {
        replyData.equationSnippet = seed.starterReply.equationSnippet.slice(0, LIMITS.EQUATION_MAX);
      }
      replyBatch.set(doc(db, 'threads', threadId, 'replies', replyId), replyData);
      replyBatch.update(doc(db, 'threads', threadId), {
        replyCount: 1,
        updatedAt: serverTimestamp(),
      });
      await replyBatch.commit();
      break;
    }

    // Create remaining starter threads cleanly
    for (let i = 1; i < STARTER_THREADS.length; i += 1) {
      const seed = STARTER_THREADS[i];
      const threadId = makeId('seed');
      const replyId = makeId('rp');

      const tData: Record<string, unknown> = {
        title: seed.title.slice(0, LIMITS.TITLE_MAX),
        body: seed.body.slice(0, LIMITS.BODY_MAX),
        courseCode: seed.courseCode,
        topicType: seed.topicType,
        hasDiagram: false,
        authorId: user.uid,
        authorName,
        visibility: 'public',
        replyCount: 0,
        helpfulCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (seed.equationSnippet) {
        tData.equationSnippet = seed.equationSnippet.slice(0, LIMITS.EQUATION_MAX);
      }
      await setDoc(doc(db, 'threads', threadId), tData);

      const rBatch = writeBatch(db);
      const rData: Record<string, unknown> = {
        threadId,
        body: seed.starterReply.body.slice(0, LIMITS.REPLY_MAX),
        authorId: user.uid,
        authorName,
        visibility: 'public',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (seed.starterReply.equationSnippet) {
        rData.equationSnippet = seed.starterReply.equationSnippet.slice(0, LIMITS.EQUATION_MAX);
      }
      rBatch.set(doc(db, 'threads', threadId, 'replies', replyId), rData);
      rBatch.update(doc(db, 'threads', threadId), {
        replyCount: 1,
        updatedAt: serverTimestamp(),
      });
      await rBatch.commit();
    }

    await setDoc(sentinelRef, {
      seededBy: user.uid,
      seededAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'meta/seed_v1');
  }
}

export async function mintVerifiedCertificate(
  user: User,
  payload: {
    recipientName: string;
    quizId: QuizId;
    topicTitle: string;
    scorePercent: number;
    correctCount: number;
    totalQuestions: number;
  },
): Promise<EarnedCertificate> {
  if (payload.scorePercent < 80 || payload.correctCount < 8) {
    throw new Error('A minimum score of 80% is required to earn a verified certificate.');
  }
  const certificateId = generateCertificateId();
  const recipientName = payload.recipientName.trim().slice(0, LIMITS.NAME_MAX);
  if (recipientName.length < LIMITS.NAME_MIN) {
    throw new Error('Recipient name must be at least 2 characters.');
  }

  const path = `certificates/${certificateId}`;
  try {
    await setDoc(doc(db, 'certificates', certificateId), {
      certificateId,
      userId: user.uid,
      recipientName,
      quizId: payload.quizId,
      topicTitle: payload.topicTitle.slice(0, 120),
      scorePercent: Math.round(payload.scorePercent),
      correctCount: payload.correctCount,
      totalQuestions: payload.totalQuestions,
      status: 'verified',
      issuedAt: serverTimestamp(),
    });

    return {
      certificateId,
      userId: user.uid,
      recipientName,
      quizId: payload.quizId,
      topicTitle: payload.topicTitle,
      scorePercent: Math.round(payload.scorePercent),
      correctCount: payload.correctCount,
      totalQuestions: payload.totalQuestions,
      status: 'verified',
      issuedAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listMyCertificates(uid: string): Promise<EarnedCertificate[]> {
  const path = 'certificates';
  try {
    const q = query(
      collection(db, 'certificates'),
      where('userId', '==', uid),
      limit(30),
    );
    const snap = await getDocs(q);
    const list: EarnedCertificate[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        certificateId: String(data.certificateId || d.id),
        userId: String(data.userId || uid),
        recipientName: String(data.recipientName || ''),
        quizId: data.quizId as QuizId,
        topicTitle: String(data.topicTitle || ''),
        scorePercent: Number(data.scorePercent || 0),
        correctCount: Number(data.correctCount || 0),
        totalQuestions: Number(data.totalQuestions || 10),
        status: 'verified',
        issuedAtMs: timestampToMs(data.issuedAt),
      };
    });
    return list.sort((a, b) => b.issuedAtMs - a.issuedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function verifyCertificateById(
  rawId: string,
): Promise<EarnedCertificate | null> {
  const cleanId = rawId.trim().toUpperCase();
  if (!/^CE-[0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(cleanId)) {
    return null;
  }
  const path = `certificates/${cleanId}`;
  try {
    const snap = await getDoc(doc(db, 'certificates', cleanId));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      certificateId: String(data.certificateId || snap.id),
      userId: String(data.userId || ''),
      recipientName: String(data.recipientName || ''),
      quizId: data.quizId as QuizId,
      topicTitle: String(data.topicTitle || ''),
      scorePercent: Number(data.scorePercent || 0),
      correctCount: Number(data.correctCount || 0),
      totalQuestions: Number(data.totalQuestions || 10),
      status: 'verified',
      issuedAtMs: timestampToMs(data.issuedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getUserCertProgress(
  uid: string,
): Promise<Record<string, CertProgressStatus>> {
  const path = `users/${uid}/certProgress`;
  try {
    const snap = await getDocs(query(collection(db, 'users', uid, 'certProgress'), limit(40)));
    const result: Record<string, CertProgressStatus> = {};
    for (const d of snap.docs) {
      const st = d.data().status;
      if (st === 'bookmarked' || st === 'in_progress' || st === 'completed') {
        result[d.id] = st;
      }
    }
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserCertProgress(
  uid: string,
  certSlug: string,
  status: CertProgressStatus | null,
): Promise<void> {
  const path = `users/${uid}/certProgress/${certSlug}`;
  const ref = doc(db, 'users', uid, 'certProgress', certSlug);
  try {
    if (!status) {
      await deleteDoc(ref);
      return;
    }
    await setDoc(ref, {
      userId: uid,
      certSlug,
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
