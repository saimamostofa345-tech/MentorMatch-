import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { bookingsApi, mentorsApi } from '../../api/endpoints';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { MentorCard } from '../mentors/MentorCard';
import {
  Calendar, Clock, Video, Award, ChevronRight, CheckCircle2, ShieldCheck, TrendingUp, Users
} from 'lucide-react';

export const DashboardPage = () => {
  const { user } = useAuth();
  const isMentor = user?.role === 'MENTOR';

  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [completedCount, setCompletedCount] = useState(0);
  const [featuredMentors, setFeaturedMentors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);
      try {
        const [bookingsRes, mentorsRes] = await Promise.all([
          bookingsApi.list().catch(() => ({ data: [] })),
          mentorsApi.listMentors({ page_size: 3 }).catch(() => ({ data: [] })),
        ]);

        const allBookings = bookingsRes.data?.results || bookingsRes.data || [];
        const now = new Date();
        const upcoming = allBookings
          .filter((b) => new Date(b.end_at) >= now && b.status !== 'CANCELLED' && b.status !== 'COMPLETED')
          .slice(0, 3);
        const completed = allBookings.filter((b) => b.status === 'COMPLETED').length;
        setUpcomingSessions(upcoming);
        setCompletedCount(completed);

        const mentorsList = mentorsRes.data?.results || mentorsRes.data || [];
        setFeaturedMentors(mentorsList.slice(0, 3));
      } catch (err) {
        console.error('Failed to load dashboard', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-700 via-teal-700 to-emerald-700 text-white rounded-3xl p-8 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold text-teal-100 mb-4">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-200" />
            <span>Role: {user?.role === 'MENTOR' ? 'Technical Mentor' : 'Mentee Candidate'}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Welcome back, {user?.first_name || 'Engineer'}!
          </h1>
          <p className="text-teal-100 text-sm mt-2 leading-relaxed">
            {isMentor
              ? 'Review candidate booking requests, host high-impact mock interviews, and submit post-session rubric scorecards.'
              : 'Browse top mentors, book transactional practice sessions across time zones, and prepare for upcoming technical interviews.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-6">
            {isMentor ? (
              <>
                <Link to="/availability">
                  <Button variant="secondary" size="md">
                    Manage Schedule & Pricing
                  </Button>
                </Link>
                <Link to="/sessions">
                  <Button variant="outline" size="md" className="bg-white/10 text-white border-white/30 hover:bg-white/20">
                    View Hosted Sessions
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/mentors">
                  <Button variant="secondary" size="md">
                    Find a Mentor
                  </Button>
                </Link>
                <Link to="/sessions">
                  <Button variant="outline" size="md" className="bg-white/10 text-white border-white/30 hover:bg-white/20">
                    My Upcoming Sessions
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Upcoming Sessions</span>
            <Calendar className="w-4 h-4 text-brand-600" />
          </div>
          <span className="text-2xl font-bold text-slate-900 mt-2 block">
            {upcomingSessions.length}
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">Scheduled on your calendar</span>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>{isMentor ? 'Sessions Hosted' : 'Mocks Completed'}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-2xl font-bold text-slate-900 mt-2 block">
            {completedCount}
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">With detailed rubrics</span>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Timezone Sync</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <span className="text-2xl font-bold text-slate-900 mt-2 block">
            {user?.timezone || 'UTC'}
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">Active local schedule</span>
        </div>
      </div>

      {/* Next Upcoming Session Card */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">Upcoming Sessions</h2>
          <Link to="/sessions" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
            See all <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {upcomingSessions.length === 0 ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center">
            <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="font-semibold text-slate-800 text-sm">No Upcoming Sessions</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {isMentor
                ? 'Your schedule is currently clear. Candidates will see your configured open slots.'
                : 'Accelerate your interview readiness with personalized feedback from FAANG engineers.'}
            </p>
            {!isMentor && (
              <Link to="/mentors" className="inline-block mt-4">
                <Button variant="primary" size="sm">
                  Browse Verified Mentors
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcomingSessions.map((session) => {
              const partnerName = isMentor
                ? session.mentee_name || session.mentee_email || 'Mentee'
                : session.mentor_name || session.mentor_email || 'Mentor';

              return (
                <div
                  key={session.id}
                  className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-brand-500 transition-all flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div>
                        <Badge variant="success" size="sm">Confirmed</Badge>
                        <h3 className="font-semibold text-slate-900 text-base mt-2">{partnerName}</h3>
                        <p className="text-xs text-slate-500">{session.session_type?.name || 'Mock Interview'}</p>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 text-brand-700 font-bold flex items-center justify-center">
                        {partnerName[0]}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-500 mt-4 pt-3 border-t border-slate-100">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {new Date(session.start_at).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {new Date(session.start_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>

                  <Link to="/sessions">
                    <Button variant="outline" size="sm" className="w-full justify-center gap-1.5">
                      <Video className="w-3.5 h-3.5 text-brand-600" />
                      View Session & Join Room
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Featured Mentors Discovery Section (For Mentees) */}
      {!isMentor && (
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Top Verified Mentors</h2>
              <p className="text-xs text-slate-500">Practice live technical interviews with industry professionals</p>
            </div>
            <Link to="/mentors" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
              Explore All Mentors <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {featuredMentors.map((m) => (
              <MentorCard key={m.id} mentor={m} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
