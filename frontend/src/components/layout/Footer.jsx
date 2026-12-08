import React from 'react';
import { Code2, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="w-full border-t border-slate-200/80 bg-white py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-50 border border-brand-100 flex items-center justify-center">
              <Code2 className="w-4 h-4 text-brand-600" />
            </div>
            <span className="font-semibold text-slate-800 tracking-tight">MentorMatch</span>
            <span className="text-xs text-slate-400 border-l border-slate-200 pl-2">
              Technical Mentorship & Mock Interviews
            </span>
          </div>
          <p className="text-xs text-slate-500">
            PostgreSQL Concurrency-Guaranteed Scheduling Engine.
          </p>
        </div>
      </div>
    </footer>
  );
};

