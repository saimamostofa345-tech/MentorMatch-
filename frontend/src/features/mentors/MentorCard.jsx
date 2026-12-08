import React from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { CheckCircle2, Briefcase, Clock, Calendar } from 'lucide-react';

export const MentorCard = ({ mentor }) => {
  const isVerified = mentor.verification_status === 'VERIFIED';

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-brand-100 text-brand-700 font-bold text-lg flex items-center justify-center border border-brand-200">
              {mentor.user?.first_name ? mentor.user.first_name[0] : 'M'}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-semibold text-slate-900 text-base">
                  {mentor.user?.full_name}
                </h3>
                {isVerified && (
                  <CheckCircle2 className="w-4 h-4 text-brand-600 fill-brand-50" title="Verified Mentor" />
                )}
              </div>
              <p className="text-xs text-slate-500 line-clamp-1">{mentor.headline || 'Technical Mentor'}</p>
            </div>
          </div>
          {mentor.min_price && (
            <div className="text-right">
              <span className="text-xs text-slate-400 block">From</span>
              <span className="text-base font-bold text-slate-900">${mentor.min_price}</span>
            </div>
          )}
        </div>

        {/* Bio */}
        <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">
          {mentor.bio || 'Experienced software engineer offering technical guidance, code review, and mock interview preparation.'}
        </p>

        {/* Experience & Offerings */}
        <div className="flex items-center gap-4 text-xs text-slate-500 mb-4 pb-4 border-b border-slate-100">
          <span className="flex items-center gap-1">
            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
            {mentor.years_experience} {mentor.years_experience === 1 ? 'year' : 'years'} exp
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {mentor.active_session_count || 1} session types
          </span>
        </div>

        {/* Skills */}
        <div className="flex flex-wrap gap-1.5 mb-6">
          {mentor.skills?.slice(0, 5).map((ms) => (
            <Badge key={ms.id || ms.name} variant="primary" size="sm">
              {ms.name}
            </Badge>
          ))}
          {mentor.skills?.length > 5 && (
            <Badge variant="default" size="sm">
              +{mentor.skills.length - 5}
            </Badge>
          )}
        </div>
      </div>

      {/* Action */}
      <Link to={`/mentors/${mentor.id}`}>
        <Button variant="outline" size="sm" className="w-full justify-center">
          <Calendar className="w-3.5 h-3.5 mr-1.5 text-brand-600" />
          View Profile & Schedule
        </Button>
      </Link>
    </div>
  );
};

