import React, { useEffect, useState } from 'react';
import { CheckCircle2, Search, ShieldAlert, ShieldCheck } from 'lucide-react';
import { verifyCertificateById, type EarnedCertificate } from '../lib/forumService';

interface VerifyCredentialProps {
  initialCertId?: string;
}

export const VerifyCredential: React.FC<VerifyCredentialProps> = ({ initialCertId = '' }) => {
  const [inputId, setInputId] = useState(initialCertId);
  const [loading, setLoading] = useState(false);
  const [searchedId, setSearchedId] = useState<string | null>(null);
  const [result, setResult] = useState<EarnedCertificate | null>(null);

  const runLookup = async (idToCheck: string) => {
    const clean = idToCheck.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setSearchedId(clean);
    try {
      const found = await verifyCertificateById(clean);
      setResult(found);
    } catch {
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCertId) {
      setInputId(initialCertId);
      runLookup(initialCertId);
    }
  }, [initialCertId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup(inputId);
  };

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
          Verify Civil Engineering Credential
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Enter a Spanwork Credential ID (format <code className="font-mono text-slate-800">CE-2026-XXXX-XXXX</code>) to confirm its authenticity, recipient name, exam topic, and qualifying score.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={inputId}
            onChange={(e) => setInputId(e.target.value)}
            placeholder="CE-2026-A4K9-M2P7"
            className="w-full pl-10 pr-3 py-2.5 text-sm font-mono uppercase bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-[#0284C7]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-[#0284C7] text-white text-sm font-medium hover:bg-[#0369A1] disabled:opacity-60 transition-colors whitespace-nowrap"
        >
          {loading ? 'Verifying...' : 'Verify Credential'}
        </button>
      </form>

      {searchedId && !loading && (
        result ? (
          <div className="rounded-xl border border-emerald-200 bg-white p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#059669]">
                  <ShieldCheck className="w-4 h-4" />
                  AUTHENTIC VERIFIED CREDENTIAL
                </div>
                <h2 className="text-xl font-semibold text-slate-900">
                  {result.topicTitle}
                </h2>
              </div>
              <img
                src="/src/assets/images/cert_engineering_seal_1797014412335.jpg"
                alt="Verified Seal"
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-full object-cover border border-slate-200 shrink-0"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-xs text-slate-500">Awarded To</div>
                <div className="font-semibold text-slate-900 mt-0.5">{result.recipientName}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Credential ID</div>
                <div className="font-mono font-semibold text-slate-900 mt-0.5">
                  {result.certificateId}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Verified Exam Score</div>
                <div className="font-mono font-semibold text-[#059669] mt-0.5 tabular-nums flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  {result.scorePercent}% ({result.correctCount}/{result.totalQuestions} correct)
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Issue Date</div>
                <div className="font-mono text-slate-900 mt-0.5">
                  {new Date(result.issuedAtMs).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-red-200 bg-red-50/70 p-5 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="text-sm font-semibold text-red-900">
                No verified certificate found for {searchedId}
              </div>
              <p className="text-xs text-red-700">
                Double-check the Credential ID format (CE-YYYY-XXXX-XXXX) or confirm the recipient completed an exam with at least 80%.
              </p>
            </div>
          </div>
        )
      )}
    </section>
  );
};
