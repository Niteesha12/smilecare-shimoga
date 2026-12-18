import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Sparkles } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="gradient-mesh flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="glass-card relative z-10 max-w-md rounded-3xl p-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-aqua/15 text-aqua">
          <Sparkles className="h-8 w-8" />
        </div>
        <p className="mt-4 font-sora text-5xl font-bold text-aqua">404</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
          Page Not Found in Shimoga
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          The route you requested does not exist. Return to the SmileCare Shimoga dental directory.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-aqua to-electric px-6 py-3 text-sm font-bold text-navy-950"
        >
          <Home className="h-4 w-4" />
          Return Home
        </Link>
      </div>
    </div>
  );
}
