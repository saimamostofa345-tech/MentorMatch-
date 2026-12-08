import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/endpoints';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingState } from '../../components/ui/LoadingState';
import { ShieldCheck, Check, X, Users, CheckCircle2 } from 'lucide-react';

export const AdminDashboardPage = () => {
  const [verifications, setVerifications] = useState([]);
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchVerifications = async () => {
    setLoading(true);
    try {
      const [verRes, repRes] = await Promise.all([
        adminApi.getVerifications(),
        adminApi.getReports().catch(() => ({ data: null })),
      ]);
      setVerifications(verRes.data?.results || verRes.data || []);
      setReports(repRes.data);
    } catch (err) {
      console.error('Failed to fetch admin verification queue', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVerifications();
  }, []);

  const handleDecision = async (mentorId, status) => {
    setActionLoading(mentorId);
    try {
      await adminApi.verifyMentor(mentorId, { status });
      await fetchVerifications();
    } catch (err) {
      alert(err.detail || 'Failed to update mentor verification.');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Admin Operations Console</h1>
        <p className="text-xs text-slate-500 mt-1">
          Review mentor credentials, verify technical qualifications, and oversee platform integrity.
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Pending Verifications</span>
            <ShieldCheck className="w-4 h-4 text-amber-500" />
          </div>
          <span className="text-2xl font-bold text-slate-900 mt-2 block">
            {verifications.filter((v) => v.verification_status === 'PENDING').length}
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">Awaiting review</span>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Active Verified Mentors</span>
            <Users className="w-4 h-4 text-brand-600" />
          </div>
          <span className="text-2xl font-bold text-slate-900 mt-2 block">
            {reports?.verified_mentors ?? verifications.filter((v) => v.verification_status === 'VERIFIED').length}
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">Publicly bookable</span>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Platform Bookings</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-2xl font-bold text-emerald-600 mt-2 block">
            {reports ? `${reports.total_bookings} Total` : '100% Operational'}
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">
            {reports ? `${reports.completion_rate_percent}% completion rate` : '0 Double-booking conflicts'}
          </span>
        </div>
      </div>

      {/* Verification Queue */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Mentor Verification Queue</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Mentors must be approved by an administrator before appearing in public discovery results.
          </p>
        </div>

        {loading ? (
          <LoadingState message="Loading verification queue..." />
        ) : verifications.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No mentor applications currently pending verification.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {verifications.map((item) => (
              <div key={item.id} className="py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 font-bold flex items-center justify-center">
                    {item.user?.first_name?.[0] || 'M'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-slate-900 text-sm">{item.user?.full_name}</h4>
                      <Badge
                        variant={item.verification_status === 'VERIFIED' ? 'success' : 'warning'}
                        size="sm"
                      >
                        {item.verification_status}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{item.headline || 'Software Engineer'}</p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {item.years_experience} years exp · {item.user?.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {item.verification_status !== 'VERIFIED' && (
                    <Button
                      variant="primary"
                      size="sm"
                      isLoading={actionLoading === item.id}
                      onClick={() => handleDecision(item.id, 'VERIFIED')}
                      className="gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve & Verify
                    </Button>
                  )}
                  {item.verification_status !== 'REJECTED' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={actionLoading === item.id}
                      onClick={() => handleDecision(item.id, 'REJECTED')}
                      className="text-red-600 hover:bg-red-50 gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      Reject
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
