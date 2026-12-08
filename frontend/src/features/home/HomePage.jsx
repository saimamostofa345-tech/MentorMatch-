import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { mentorsApi } from '../../api/endpoints';
import { MentorCard } from '../mentors/MentorCard';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import {
  Code2, Video, Calendar, Award, ShieldCheck, CheckCircle2, ArrowRight, Terminal, Cpu, Users, Star
} from 'lucide-react';

export const HomePage = () => {
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    mentorsApi
      .listMentors({ page_size: 3 })
      .then((res) => {
        const list = res.data?.results || res.data || [];
        setMentors(list.slice(0, 3));
      })
      .catch(() => {
        setMentors([]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-20 pb-12">
      {/* Hero Section */}
      <section className="relative text-center pt-8 sm:pt-16 pb-12 max-w-4xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200/80 text-xs font-semibold text-brand-700 shadow-sm animate-fade-in">
          <Terminal className="w-3.5 h-3.5" />
          <span>PostgreSQL Concurrency-Guaranteed Mock Interview Booking</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
          Master Your Technical Interviews with <span className="text-brand-600">Senior Mentors</span>
        </h1>

        <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Practice 1-on-1 coding challenges and systems design with verified industry engineers. Get real-time feedback and standardized scorecards across your local time zone.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link to="/mentors">
            <Button variant="primary" size="lg" className="w-full sm:w-auto gap-2 text-sm shadow-md">
              Find a Mentor
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/register">
            <Button variant="outline" size="lg" className="w-full sm:w-auto text-sm">
              Become a Mentor
            </Button>
          </Link>
        </div>

        {/* Tech Stacks Tag Pills */}
        <div className="pt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
          <span className="font-semibold text-slate-400">Popular Focus Areas:</span>
          {['Python & Django', 'React & Vite', 'System Design', 'Data Structures & Algorithms', 'PostgreSQL', 'Live Whiteboarding'].map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 rounded-lg bg-white border border-slate-200/80 text-slate-700 font-medium shadow-sm"
            >
              {tag}
            </span>
          ))}
        </div>
      </section>

      {/* Core Features & Architectural Guarantees */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-brand-500 transition-all">
          <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 mb-4">
            <Calendar className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm mb-1">Zero Double-Booking</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            PostgreSQL GiST mathematical exclusion constraints eliminate overlapping reservations at the storage level.
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-brand-500 transition-all">
          <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 mb-4">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm mb-1">Cross-Timezone Sync</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Dynamic interval engine renders slots seamlessly in your local timezone with full Daylight Saving Time support.
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-brand-500 transition-all">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-4">
            <Video className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm mb-1">Instant Video Rooms</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Pluggable Jitsi Meet integration provisions dedicated, encrypted video rooms without third-party account friction.
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-brand-500 transition-all">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 mb-4">
            <Award className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm mb-1">Structured Rubrics</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Evaluate code quality, problem solving, algorithms, and technical communication with actionable written feedback.
          </p>
        </div>
      </section>

      {/* Featured Mentors Preview */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Verified Technical Mentors</h2>
            <p className="text-xs text-slate-500 mt-1">
              Top engineers ready to conduct deep-dive technical mock interviews.
            </p>
          </div>
          <Link to="/mentors" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
            Browse all verified mentors <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-slate-400">Loading verified mentors...</div>
        ) : mentors.length === 0 ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center text-xs text-slate-500">
            Start the backend server and run <code className="font-mono text-slate-700">seed_demo_data</code> to browse verified mentors, or visit the{' '}
            <Link to="/mentors" className="text-brand-600 font-semibold hover:underline">
              Mentor Directory
            </Link>.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {mentors.map((m) => (
              <MentorCard key={m.id} mentor={m} />
            ))}
          </div>
        )}
      </section>

      {/* Step-by-Step How It Works */}
      <section className="bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-12 shadow-sm space-y-8">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">How MentorMatch Works</h2>
          <p className="text-xs text-slate-500 mt-1">
            From search to post-interview feedback in four straightforward steps.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 text-center">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-700 font-bold mx-auto flex items-center justify-center text-sm">
              1
            </div>
            <h4 className="font-semibold text-slate-900 text-sm">Discover Mentors</h4>
            <p className="text-xs text-slate-500">Filter by target stack, years of experience, and mock interview type.</p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-700 font-bold mx-auto flex items-center justify-center text-sm">
              2
            </div>
            <h4 className="font-semibold text-slate-900 text-sm">Pick a Slot</h4>
            <p className="text-xs text-slate-500">View real-time availability dynamically calculated in your local timezone.</p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-700 font-bold mx-auto flex items-center justify-center text-sm">
              3
            </div>
            <h4 className="font-semibold text-slate-900 text-sm">Practice Live</h4>
            <p className="text-xs text-slate-500">Join the secure video room for a realistic technical coding interview.</p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-700 font-bold mx-auto flex items-center justify-center text-sm">
              4
            </div>
            <h4 className="font-semibold text-slate-900 text-sm">Review Rubric</h4>
            <p className="text-xs text-slate-500">Receive an official scorecard evaluating your code quality and communication.</p>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 text-center space-y-4">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Ready to ace your next technical round?</h2>
        <p className="text-slate-400 text-xs sm:text-sm max-w-lg mx-auto">
          Join thousands of developers using MentorMatch to build confidence, sharpen algorithms, and land offer letters.
        </p>
        <div className="pt-2">
          <Link to="/register">
            <Button variant="primary" size="md">
              Create Free Account
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};
