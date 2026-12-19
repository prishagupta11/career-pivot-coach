import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingScreen({ message = 'Verifying your session...' }: { message?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9] transition-colors">
      <div className="flex flex-col items-center gap-4 p-8 rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] shadow-lg max-w-sm w-full mx-4 text-center">
        <div className="relative flex items-center justify-center w-14 h-14">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-mark.png"
            alt="Career Pivot Coach"
            className="w-14 h-14 object-contain animate-pulse"
          />
          <div className="absolute -bottom-1 -right-1 bg-white dark:bg-[#111827] rounded-full p-0.5 shadow-xs border border-[#E2E8F0] dark:border-[#1E293B]">
            <Loader2 className="w-4 h-4 text-[#2563EB] dark:text-[#06B6D4] animate-spin" />
          </div>
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Career Pivot Coach</h2>
          <p className="text-xs text-[#475569] dark:text-[#94A3B8]">{message}</p>
        </div>
      </div>
    </div>
  );
}
