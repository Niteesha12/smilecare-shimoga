import React from 'react';

export default function SkeletonCard() {
  return (
    <div className="glass-card animate-pulse rounded-3xl p-5">
      <div className="h-44 w-full rounded-2xl bg-slate-300/30 dark:bg-slate-700/40" />
      <div className="mt-4 h-5 w-3/4 rounded-lg bg-slate-300/30 dark:bg-slate-700/40" />
      <div className="mt-2 h-4 w-1/2 rounded-lg bg-slate-300/20 dark:bg-slate-700/30" />
      <div className="mt-4 flex gap-2">
        <div className="h-6 w-20 rounded-full bg-slate-300/25 dark:bg-slate-700/35" />
        <div className="h-6 w-24 rounded-full bg-slate-300/25 dark:bg-slate-700/35" />
      </div>
      <div className="mt-5 h-10 w-full rounded-xl bg-slate-300/30 dark:bg-slate-700/40" />
    </div>
  );
}
