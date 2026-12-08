import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { mentorsApi } from '../../api/endpoints';
import { useAuth } from '../auth/AuthContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { LoadingState } from '../../components/ui/LoadingState';
import { ErrorState } from '../../components/ui/ErrorState';
import { BookingModal } from '../bookings/BookingModal';
import {
  CheckCircle2, Briefcase, Clock, Calendar, ArrowLeft, Star, Video, Award
} from 'lucide-react';

export const MentorDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [mentor, setMentor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Booking modal state
  const [selectedSessionType, setSelectedSessionType] = useState(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  const fetchMentor = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await mentorsApi.getMentor(id);
      setMentor(res.data);
    } catch (err) {
      setError(err.detail || 'Mentor profile not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMentor();
  }, [id]);

  const handleStartBooking = (sessionType) => {
    setSelectedSessionType(sessionType);
    setIsBookingOpen(true);
  };

  if (loading) return <LoadingState message="Loading mentor profile..." />;
  if (error || !mentor) return <ErrorState message={error} onRetry={fetchMentor} />;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Back Link */}
      <Link
        to="/mentors"
        className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-brand-600 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5 mr-1" />
        Back to Mentor Discovery
      </Link>

      {/* Profile Header Card */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-start justify-between gap-6">
          <div className="flex items-start gap-5">
            <div className="w-20 h-20 rounded-2xl bg-brand-100 text-brand-700 font-bold text-2xl flex items-center justify-center border-2 border-brand-200 shadow-sm">
              {mentor.user?.first_name ? mentor.user.first_name[0] : 'M'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {mentor.user?.full_name}
                </h1>
                {mentor.verification_status === 'VERIFIED' && (
                  <Badge variant="success" size="sm" className="gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verified
                  </Badge>
                )}
              </div>
              <p className="text-sm font-medium text-slate-600 mt-1">{mentor.headline}</p>
              <div className="flex items-center gap-4 text-xs text-slate-500 mt-3">
                <span className="flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                  {mentor.years_experience} Years of Industry Experience
                </span>
                <span className="flex items-center gap-1">
                  <Video className="w-3.5 h-3.5 text-slate-400" />
                  Live Mock Interviews
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bio */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            About the Mentor
          </h3>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
            {mentor.bio || 'No detailed biography provided.'}
          </p>
        </div>

        {/* Technical Skills & Proficiency */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Core Technical Skills & Proficiency
          </h3>
          <div className="flex flex-wrap gap-2">
            {mentor.skills?.map((ms) => (
              <div
                key={ms.id || ms.name}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700"
              >
                <span>{ms.name}</span>
                <span className="text-[10px] uppercase font-bold text-brand-700 bg-brand-100/60 px-1.5 py-0.5 rounded">
                  {ms.proficiency_level}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Available Session Offerings */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Available Sessions</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select a session format below to view live availability and book.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mentor.session_types?.map((st) => (
            <div
              key={st.id}
              className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-brand-500 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-slate-900 text-base">{st.name}</h3>
                  <span className="text-base font-bold text-brand-700">
                    ${st.price_amount}
                  </span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">
                  {st.description || 'Structured technical session with real-time feedback.'}
                </p>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-6">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{st.duration_minutes} Minutes Duration</span>
                </div>
              </div>

              <Button
                variant="primary"
                size="sm"
                onClick={() => handleStartBooking(st)}
                className="w-full justify-center"
              >
                <Calendar className="w-3.5 h-3.5 mr-1.5" />
                Select & View Available Slots
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Booking Calendar Modal */}
      {selectedSessionType && (
        <BookingModal
          isOpen={isBookingOpen}
          onClose={() => setIsBookingOpen(false)}
          mentor={mentor}
          sessionType={selectedSessionType}
        />
      )}
    </div>
  );
};

