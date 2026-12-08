import React, { useState, useEffect } from 'react';
import { bookingsApi } from '../../api/endpoints';
import { useAuth } from '../auth/AuthContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { LoadingState } from '../../components/ui/LoadingState';
import { EmptyState } from '../../components/ui/EmptyState';
import { ScorecardModal } from '../scorecards/ScorecardModal';
import {
  Calendar, Clock, Video, FileText, CheckCircle2, XCircle, AlertCircle, RefreshCw
} from 'lucide-react';

export const SessionsPage = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming'); // 'upcoming', 'past', 'all'
  const [selectedScorecardBooking, setSelectedScorecardBooking] = useState(null);
  const [isScorecardOpen, setIsScorecardOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const res = await bookingsApi.list();
      const list = res.data?.results || res.data || [];
      setSessions(list);
    } catch (err) {
      console.error('Failed to fetch bookings', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleCancelSession = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this mock interview session?')) return;
    setActionLoading(bookingId);
    try {
      await bookingsApi.cancel(bookingId, 'Cancelled by user');
      await fetchSessions();
    } catch (err) {
      alert(err.detail || 'Failed to cancel session.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCompleteSession = async (bookingId) => {
    setActionLoading(bookingId);
    try {
      await bookingsApi.complete(bookingId);
      await fetchSessions();
    } catch (err) {
      alert(err.detail || 'Failed to mark session completed.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleOpenMeeting = async (booking) => {
    if (booking.meeting_url) {
      window.open(booking.meeting_url, '_blank', 'noopener,noreferrer');
      return;
    }
    try {
      const res = await bookingsApi.getMeeting(booking.id);
      if (res.data?.meeting_url) {
        window.open(res.data.meeting_url, '_blank', 'noopener,noreferrer');
      } else {
        // Fallback default secure room
        const roomName = `MentorMatch-${booking.id.substring(0, 8)}`;
        window.open(`https://meet.jit.si/${roomName}`, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      const roomName = `MentorMatch-${booking.id.substring(0, 8)}`;
      window.open(`https://meet.jit.si/${roomName}`, '_blank', 'noopener,noreferrer');
    }
  };

  const now = new Date();
  const upcomingSessions = sessions.filter(
    (s) => new Date(s.end_at) >= now && s.status !== 'CANCELLED'
  );
  const pastSessions = sessions.filter(
    (s) => new Date(s.end_at) < now || s.status === 'COMPLETED' || s.status === 'CANCELLED'
  );

  const displayedSessions =
    activeTab === 'upcoming'
      ? upcomingSessions
      : activeTab === 'past'
      ? pastSessions
      : sessions;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'CONFIRMED':
        return <Badge variant="success">Confirmed</Badge>;
      case 'PENDING':
        return <Badge variant="warning">Pending</Badge>;
      case 'COMPLETED':
        return <Badge variant="info">Completed</Badge>;
      case 'CANCELLED':
        return <Badge variant="danger">Cancelled</Badge>;
      default:
        return <Badge variant="default">{status}</Badge>;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Page Title & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Sessions</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your technical mock interviews, join live video rooms, and inspect feedback scorecards.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'upcoming'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Upcoming ({upcomingSessions.length})
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'past'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Past & Completed ({pastSessions.length})
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading your sessions..." />
      ) : displayedSessions.length === 0 ? (
        <EmptyState
          title={`No ${activeTab} sessions found`}
          description={
            activeTab === 'upcoming'
              ? 'You have no mock interviews scheduled. Explore mentors and book your first session!'
              : 'You have no past sessions yet.'
          }
          actionLabel="Find Mentors"
          actionUrl="/mentors"
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {displayedSessions.map((booking) => {
            const isMentor = user?.role === 'MENTOR';
            const counterpartName = isMentor
              ? booking.mentee_name || booking.mentee_email || 'Mentee'
              : booking.mentor_name || booking.mentor_email || 'Mentor';
            const isCompleted = booking.status === 'COMPLETED' || new Date(booking.end_at) < now;
            const isLive =
              booking.status === 'CONFIRMED' &&
              new Date(booking.start_at) <= new Date(Date.now() + 15 * 60 * 1000) &&
              new Date(booking.end_at) >= now;

            return (
              <div
                key={booking.id}
                className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-slate-300 transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-brand-50 border border-brand-100 text-brand-700 font-bold flex items-center justify-center text-lg flex-shrink-0">
                    {counterpartName[0].toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900 text-base">{counterpartName}</h3>
                      {getStatusBadge(booking.status)}
                      {isLive && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full animate-pulse">
                          ● Ready to Join
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {booking.session_type?.name || 'Technical Mock Interview'}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-3">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {new Date(booking.start_at).toLocaleDateString([], {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {new Date(booking.start_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        -{' '}
                        {new Date(booking.end_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2.5 w-full md:w-auto justify-end border-t md:border-t-0 pt-4 md:pt-0">
                  {booking.status === 'CONFIRMED' && (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleOpenMeeting(booking)}
                        className="gap-1.5"
                      >
                        <Video className="w-3.5 h-3.5" />
                        Join Video Room
                      </Button>
                      {isMentor && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={actionLoading === booking.id}
                          onClick={() => handleCompleteSession(booking.id)}
                          className="gap-1.5 text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Complete
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={actionLoading === booking.id}
                        onClick={() => handleCancelSession(booking.id)}
                        className="text-red-600 hover:bg-red-50"
                      >
                        Cancel
                      </Button>
                    </>
                  )}

                  {/* Feedback / Scorecard */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedScorecardBooking(booking);
                      setIsScorecardOpen(true);
                    }}
                    className="gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5 text-brand-600" />
                    {isMentor && !booking.has_scorecard ? 'Submit Feedback' : 'View Scorecard'}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Scorecard Modal */}
      {selectedScorecardBooking && (
        <ScorecardModal
          isOpen={isScorecardOpen}
          onClose={() => {
            setIsScorecardOpen(false);
            fetchSessions();
          }}
          booking={selectedScorecardBooking}
          isMentor={user?.role === 'MENTOR'}
        />
      )}
    </div>
  );
};
