import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { LogOut } from 'lucide-react';
import {
  auth,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './lib/firebase';
import { syncUserProfile } from './lib/forumService';
import type { CourseCode } from './data/civilData';
import { CourseForum } from './components/CourseForum';
import { ConceptLab } from './components/ConceptLab';
import { CertificationsHub } from './components/CertificationsHub';
import { VerifyCredential } from './components/VerifyCredential';
import { ErrorBoundary } from './components/ErrorBoundary';

type AppTab = 'forum' | 'lab' | 'certifications' | 'verify';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('forum');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [composeDraft, setComposeDraft] = useState<{
    open: boolean;
    courseCode?: CourseCode;
    title?: string;
    equationSnippet?: string;
  } | null>(null);
  const [forumCourseFilter, setForumCourseFilter] = useState<CourseCode | 'ALL'>('ALL');
  const [verifyCertId, setVerifyCertId] = useState('');

  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        try {
          await syncUserProfile(nextUser);
        } catch {
          // Profile sync handled gracefully
        }
      }
    });
    return unsubscribe;
  }, []);

  const handleSignIn = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.');
    }
  }, []);

  const handleDiscussFromConcept = useCallback(
    (draft: { courseCode: CourseCode; title: string; equationSnippet?: string }) => {
      setForumCourseFilter(draft.courseCode);
      setComposeDraft({ open: true, ...draft });
      setActiveTab('forum');
    },
    [],
  );

  const handleDiscussTopic = useCallback((courseCode: CourseCode, title: string) => {
    setForumCourseFilter(courseCode);
    setComposeDraft({ open: true, courseCode, title });
    setActiveTab('forum');
  }, []);

  const handleOpenVerifyWithId = useCallback((certId: string) => {
    setVerifyCertId(certId);
    setActiveTab('verify');
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
        {/* Top Bar Contract: 3 zones separated by gap-8 */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Single text element wordmark */}
            <button
              type="button"
              onClick={() => setActiveTab('forum')}
              className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
            >
              Spanwork
            </button>

            {/* Zone 2: 4 clean single-line navigation links */}
            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
              <button
                type="button"
                onClick={() => setActiveTab('forum')}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'forum'
                    ? 'border-[#0284C7] text-slate-900 font-semibold'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                Course Forum
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('lab')}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'lab'
                    ? 'border-[#0284C7] text-slate-900 font-semibold'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                Concept Lab
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('certifications')}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'certifications'
                    ? 'border-[#0284C7] text-slate-900 font-semibold'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                Certifications
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('verify')}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'verify'
                    ? 'border-[#0284C7] text-slate-900 font-semibold'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                Verify Credential
              </button>
            </nav>

            {/* Zone 3: 1 primary action */}
            <div className="shrink-0">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setComposeDraft({ open: true });
                    setActiveTab('forum');
                  }}
                  className="px-4 py-2 rounded-lg bg-[#0284C7] text-white text-xs font-semibold hover:bg-[#0369A1] transition-colors whitespace-nowrap shrink-0"
                >
                  New Thread
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!authReady}
                  onClick={handleSignIn}
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Tab Strip (kept compact below sticky header, not sticky) */}
        <div className="md:hidden border-b border-slate-200 bg-white px-4 py-2 flex items-center gap-2 overflow-x-auto no-print">
          {(
            [
              ['forum', 'Forum'],
              ['lab', 'Concept Lab'],
              ['certifications', 'Certifications'],
              ['verify', 'Verify ID'],
            ] as const
          ).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${
                activeTab === tab
                  ? 'bg-[#0284C7]/10 text-[#0284C7] font-semibold'
                  : 'text-slate-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Workspace Account Strip (only rendered when signed in or on auth notice) */}
        {(user || authError) && (
          <div className="border-b border-slate-200 bg-white/70 no-print">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
              {user ? (
                <>
                  <div className="text-slate-600">
                    Signed in as <span className="font-semibold text-slate-900">{user.displayName || user.email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={signOutUser}
                    className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </>
              ) : null}
              {authError && <span className="text-red-600 font-medium">{authError}</span>}
            </div>
          </div>
        )}

        {/* Editorial Hero Strip on Forum Home */}
        {activeTab === 'forum' && (
          <div className="border-b border-slate-200 bg-white">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-6">
              <div className="relative rounded-xl overflow-hidden border border-slate-200 min-h-[220px] sm:min-h-[250px] flex items-end">
                <img
                  src="/src/assets/images/hero_bridge_engineering_1797014409661.jpg"
                  alt="Cable-stayed concrete and steel bridge spanning a river gorge"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/20" />
                <div className="relative z-10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6 w-full">
                  <div className="space-y-2 max-w-2xl">
                    <div className="text-xs font-mono text-sky-300 font-medium">
                      Civil Engineering Commons · CE 201 – CE 410
                    </div>
                    <h1
                      className="text-2xl sm:text-3xl font-semibold text-white tracking-tight leading-tight"
                      style={{ textWrap: 'balance' }}
                    >
                      Master university coursework, explore free technical credentials, and test your readiness.
                    </h1>
                    <p className="text-sm text-slate-200 max-w-xl">
                      Attach free-body diagrams to peer discussions, simulate beam bending and open-channel flow, and pass 80%+ exams for verifiable credentials.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveTab('lab')}
                      className="px-4 py-2.5 rounded-lg bg-white text-slate-900 text-xs font-semibold hover:bg-slate-100 transition-colors whitespace-nowrap"
                    >
                      Open Concept Lab
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('certifications')}
                      className="px-4 py-2.5 rounded-lg bg-[#0284C7] text-white text-xs font-semibold hover:bg-[#0369A1] transition-colors whitespace-nowrap"
                    >
                      Take Certification Exam
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active View */}
        <main className="flex-1">
          {activeTab === 'forum' && (
            <CourseForum
              user={user}
              onRequireSignIn={handleSignIn}
              composeDraft={composeDraft}
              onClearComposeDraft={() => setComposeDraft(null)}
              initialCourseFilter={forumCourseFilter}
            />
          )}
          {activeTab === 'lab' && (
            <ConceptLab onDiscussConcept={handleDiscussFromConcept} />
          )}
          {activeTab === 'certifications' && (
            <CertificationsHub
              user={user}
              onRequireSignIn={handleSignIn}
              onDiscussTopic={handleDiscussTopic}
              onOpenVerifyWithId={handleOpenVerifyWithId}
            />
          )}
          {activeTab === 'verify' && (
            <VerifyCredential initialCertId={verifyCertId} />
          )}
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="border-t border-slate-200 bg-white mt-12 no-print">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <span>Spanwork · Civil Engineering Course & Certification Commons</span>
            <div className="flex items-center gap-5">
              <button type="button" onClick={() => setActiveTab('forum')} className="hover:text-slate-900">
                Course Forum
              </button>
              <button type="button" onClick={() => setActiveTab('lab')} className="hover:text-slate-900">
                Concept Lab
              </button>
              <button type="button" onClick={() => setActiveTab('certifications')} className="hover:text-slate-900">
                Free Certs & Exams
              </button>
              <button type="button" onClick={() => setActiveTab('verify')} className="hover:text-slate-900">
                Verify ID
              </button>
            </div>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}
