'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  Mic, 
  Target, 
  Award, 
  Loader2, 
  AlertCircle, 
  ArrowRight,
  ShieldCheck,
  UserCheck,
  Info
} from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import { ReadinessRing } from '@/components/charts/PivotCharts';

export default function LoginClient() {
  const { user, isConfigured, signInWithGoogle, signInWithDemo } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [signingIn, setSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // If already authenticated, redirect cleanly inside effect
  useEffect(() => {
    if (user) {
      const target = searchParams?.get('redirect');
      const destination = target && target.startsWith('/') && !target.startsWith('//') ? target : '/';
      router.replace(destination);
    }
  }, [user, searchParams, router]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setErrorMessage(null);

    try {
      await signInWithGoogle();
    } catch {
      setErrorMessage('Something went wrong. Please try again.');
    } finally {
      setSigningIn(false);
    }
  };

  const bullets = [
    {
      icon: Mic,
      title: 'Speak your experience and we translate it',
      description:
        'Speak freely about your daily work and past responsibilities. We translate past duties into target-domain language with transferable competency rationales.',
    },
    {
      icon: Target,
      title: 'Real job posting gap map',
      description:
        'Rather than guessing what employers want, input real job postings from your target market to distinguish Critical Gaps from Nice-to-Haves.',
    },
    {
      icon: Award,
      title: 'Scored voice mock interviews',
      description:
        'Practice speaking your new domain’s vocabulary aloud. Answers are scored with targeted feedback and sample rewrites to build domain fluency.',
    },
  ];

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9] px-4 sm:px-6 lg:px-8 py-12 transition-colors">
      <div className="absolute top-4 right-4 sm:top-6 sm:right-8">
        <ThemeToggle />
      </div>
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        
        {/* LEFT COLUMN: Product Pitch & 3 Core Capabilities */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Logo & Headline */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo-mark.png"
                alt="Career Pivot Coach"
                className="w-11 h-11 rounded-2xl object-contain shrink-0"
              />
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                Career Pivot Coach
              </h1>
            </div>

            <p className="text-base sm:text-lg text-[#475569] dark:text-[#94A3B8] leading-relaxed max-w-xl">
              Practical tools for career switchers pivoting into tech and analytics.
            </p>
          </div>

          {/* Visual Snapshot Preview */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <ReadinessRing percentage={78} size={64} strokeWidth={6} />
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#06B6D4]">
                  Visual Pivot Telemetry
                </div>
                <div className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] mt-0.5">
                  Readiness Score, Skill-Gap Radar &amp; Study Velocity
                </div>
                <div className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">
                  Track real job-market fit instead of guessing what to learn next.
                </div>
              </div>
            </div>
          </div>

          {/* Three Bullets */}
          <div className="space-y-3">
            {bullets.map((bullet) => {
              const Icon = bullet.icon;
              return (
                <div
                  key={bullet.title}
                  className="flex items-start gap-4 p-4 rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#2563EB]/40 dark:hover:border-[#06B6D4]/40 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] dark:bg-[#06B6D4]/15 text-[#2563EB] dark:text-[#06B6D4] flex items-center justify-center shrink-0 border border-[#DBEAFE] dark:border-[#06B6D4]/30">
                    <Icon className="w-5 h-5 shrink-0" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-1.5">
                      <span>{bullet.title}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#06B6D4] shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </h2>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                      {bullet.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Target Audience Highlight */}
          <div className="pt-1 flex flex-wrap items-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
            <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Pivots:</span>
            <span className="px-2.5 py-1 rounded-md bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B]">
              Educators → Data / Analytics
            </span>
            <span className="px-2.5 py-1 rounded-md bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B]">
              Finance → Product &amp; BizOps
            </span>
            <span className="px-2.5 py-1 rounded-md bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B]">
              Ops Leaders → PM &amp; Tech
            </span>
          </div>

        </div>

        {/* RIGHT COLUMN: Sign-in Card */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="w-full max-w-md bg-white dark:bg-[#111827] rounded-2xl p-6 sm:p-8 border border-[#E2E8F0] dark:border-[#1E293B] shadow-sm space-y-6">
            
            <div className="space-y-1 text-center sm:text-left">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight">
                Sign in
              </h2>
              <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
                Continue with Google or try the demo candidate workspace.
              </p>
            </div>

            {/* Development-only: Missing config setup callout */}
            {process.env.NODE_ENV !== 'production' && !isConfigured && (
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2.5">
                <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold">Setup Tip: Firebase Keys Not Detected</p>
                  <p className="text-[11px] leading-relaxed text-amber-700 dark:text-amber-400">
                    To enable live Google login, copy <code className="bg-amber-100 dark:bg-amber-900/50 px-1 py-0.5 rounded font-mono text-[10px]">.env.local.example</code> to <code className="bg-amber-100 dark:bg-amber-900/50 px-1 py-0.5 rounded font-mono text-[10px]">.env.local</code>. Or click the demo button below.
                  </p>
                </div>
              </div>
            )}

            {/* Development-only: Error Message Banner */}
            {process.env.NODE_ENV !== 'production' && errorMessage && (
              <div 
                role="alert" 
                className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-3 animate-in fade-in duration-150"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1">
                  <p className="font-semibold">Sign-in Notice</p>
                  <p className="leading-relaxed text-rose-700 dark:text-rose-300">{errorMessage}</p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={handleSignIn}
                disabled={signingIn}
                className="w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-100 font-semibold text-sm shadow-xs hover:border-slate-400 dark:hover:border-slate-600 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              >
                {signingIn ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span>Signing in with Google...</span>
                  </>
                ) : (
                  <>
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      className="shrink-0"
                      style={{ width: '20px', height: '20px' }}
                      aria-hidden="true"
                    >
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3h3.88c2.27-2.09 3.66-5.17 3.66-9.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.1C3.27 21.44 7.35 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.32c-.25-.72-.38-1.49-.38-2.32s.13-1.6.38-2.32V6.58H1.25C.45 8.17 0 9.99 0 12s.45 3.83 1.25 5.42l4.03-3.1z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.27 2.56 1.25 6.58l4.03 3.1c.95-2.83 3.6-4.93 6.72-4.93z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </>
                )}
              </button>

              {/* Developer Demo Account Bypass */}
              <button
                type="button"
                onClick={() => signInWithDemo()}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#2563EB]/30 dark:border-[#06B6D4]/40 bg-[#EFF6FF] dark:bg-[#06B6D4]/10 hover:bg-[#DBEAFE] dark:hover:bg-[#06B6D4]/20 text-[#2563EB] dark:text-[#06B6D4] font-semibold text-xs transition-colors cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Continue with Demo Candidate Account</span>
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#475569] dark:text-[#94A3B8] text-center pt-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0D9488] dark:text-[#34D399] shrink-0" />
                <span>Protected by Firebase Authentication</span>
              </div>
            </div>

            {/* Subtle Divider & Note */}
            <div className="border-t border-[#E2E8F0] dark:border-[#1E293B] pt-4 text-center">
              <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed">
                By continuing, your progress and interview practice will be securely saved to your account.
              </p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
