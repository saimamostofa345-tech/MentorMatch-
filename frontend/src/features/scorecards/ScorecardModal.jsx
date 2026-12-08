import React, { useState, useEffect } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { scorecardsApi } from '../../api/endpoints';
import { Star, CheckCircle, AlertCircle, Award } from 'lucide-react';

export const ScorecardModal = ({ isOpen, onClose, booking, isMentor }) => {
  const [scorecard, setScorecard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Form fields for mentor submission
  const [formData, setFormData] = useState({
    technical_score: 4,
    problem_solving_score: 4,
    communication_score: 4,
    code_quality_score: 4,
    strengths: '',
    improvement_areas: '',
    written_feedback: '',
  });

  useEffect(() => {
    if (!isOpen || !booking) return;
    setLoading(true);
    setError(null);

    scorecardsApi
      .getForBooking(booking.id)
      .then((res) => {
        setScorecard(res.data);
        if (res.data) {
          setFormData({
            technical_score: res.data.technical_score,
            problem_solving_score: res.data.problem_solving_score,
            communication_score: res.data.communication_score,
            code_quality_score: res.data.code_quality_score,
            strengths: res.data.strengths || '',
            improvement_areas: res.data.improvement_areas || '',
            written_feedback: res.data.written_feedback || '',
          });
        }
      })
      .catch(() => {
        setScorecard(null);
      })
      .finally(() => setLoading(false));
  }, [isOpen, booking]);

  const handleSubmitScorecard = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const res = await scorecardsApi.submit(booking.id, formData);
      setScorecard(res.data);
      onClose();
    } catch (err) {
      setError(err.detail || 'Failed to submit scorecard.');
    } finally {
      setSaving(false);
    }
  };

  const StarRating = ({ value, onChange, readOnly = false }) => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          onClick={() => onChange && onChange(star)}
          className={`p-0.5 focus:outline-none ${readOnly ? 'cursor-default' : 'hover:scale-110 transition-transform'}`}
        >
          <Star
            className={`w-5 h-5 ${
              star <= value
                ? 'fill-amber-400 text-amber-400'
                : 'text-slate-200 fill-slate-100'
            }`}
          />
        </button>
      ))}
      <span className="ml-2 text-xs font-bold text-slate-700">{value}/5</span>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Mock Interview Feedback Rubric`}
      maxWidth="max-w-2xl"
    >
      {loading ? (
        <div className="p-8 text-center text-xs text-slate-400">Loading feedback rubric...</div>
      ) : isMentor && !scorecard ? (
        // Mentor submission form
        <form onSubmit={handleSubmitScorecard} className="space-y-4">
          <p className="text-xs text-slate-500">
            Provide structured evaluation across four core technical pillars. Your mentee will use this to guide their study plan.
          </p>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700 rounded-xl">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Technical Knowledge
              </label>
              <StarRating
                value={formData.technical_score}
                onChange={(v) => setFormData((p) => ({ ...p, technical_score: v }))}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Problem Solving & Algorithms
              </label>
              <StarRating
                value={formData.problem_solving_score}
                onChange={(v) => setFormData((p) => ({ ...p, problem_solving_score: v }))}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Communication & Reasoning
              </label>
              <StarRating
                value={formData.communication_score}
                onChange={(v) => setFormData((p) => ({ ...p, communication_score: v }))}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Code Quality & Modularity
              </label>
              <StarRating
                value={formData.code_quality_score}
                onChange={(v) => setFormData((p) => ({ ...p, code_quality_score: v }))}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Key Strengths Observed
            </label>
            <textarea
              required
              rows={2}
              value={formData.strengths}
              onChange={(e) => setFormData((p) => ({ ...p, strengths: e.target.value }))}
              placeholder="e.g. Strong grasp of asymptotic time complexity, clean variable naming, proactive clarifying questions..."
              className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Areas for Improvement
            </label>
            <textarea
              required
              rows={2}
              value={formData.improvement_areas}
              onChange={(e) => setFormData((p) => ({ ...p, improvement_areas: e.target.value }))}
              placeholder="e.g. Test edge cases before starting code, consider memory allocations under heavy traffic..."
              className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Additional Notes & Recommended Practice
            </label>
            <textarea
              required
              rows={2}
              value={formData.written_feedback}
              onChange={(e) => setFormData((p) => ({ ...p, written_feedback: e.target.value }))}
              placeholder="Suggested LeetCode questions, books, or architectural articles..."
              className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" isLoading={saving}>
              Submit Evaluation Scorecard
            </Button>
          </div>
        </form>
      ) : scorecard ? (
        // Read-only scorecard view for mentee or completed review
        <div className="space-y-6">
          <div className="bg-brand-50/50 border border-brand-100 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 text-sm">Official Interview Evaluation</h4>
                <p className="text-xs text-slate-500">Evaluated by mentor {scorecard.mentor_name || booking.mentor_name || 'Mentor'}</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block uppercase">Overall Average</span>
              <span className="text-lg font-extrabold text-brand-700">
                {(
                  (scorecard.technical_score +
                    scorecard.problem_solving_score +
                    scorecard.communication_score +
                    scorecard.code_quality_score) /
                  4
                ).toFixed(1)}{' '}
                / 5.0
              </span>
            </div>
          </div>

          {/* 4 Pillars */}
          <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div>
              <span className="block text-xs text-slate-500">Technical Knowledge</span>
              <StarRating value={scorecard.technical_score} readOnly />
            </div>
            <div>
              <span className="block text-xs text-slate-500">Problem Solving</span>
              <StarRating value={scorecard.problem_solving_score} readOnly />
            </div>
            <div>
              <span className="block text-xs text-slate-500">Communication</span>
              <StarRating value={scorecard.communication_score} readOnly />
            </div>
            <div>
              <span className="block text-xs text-slate-500">Code Quality</span>
              <StarRating value={scorecard.code_quality_score} readOnly />
            </div>
          </div>

          {/* Written Feedback */}
          <div className="space-y-4 text-xs">
            {scorecard.strengths && (
              <div className="p-3.5 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                <h5 className="font-semibold text-emerald-900 mb-1">Key Strengths</h5>
                <p className="text-emerald-800 leading-relaxed whitespace-pre-line">
                  {scorecard.strengths}
                </p>
              </div>
            )}

            {scorecard.improvement_areas && (
              <div className="p-3.5 bg-amber-50/50 border border-amber-100 rounded-xl">
                <h5 className="font-semibold text-amber-900 mb-1">Areas for Growth</h5>
                <p className="text-amber-800 leading-relaxed whitespace-pre-line">
                  {scorecard.improvement_areas}
                </p>
              </div>
            )}

            {scorecard.written_feedback && (
              <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl">
                <h5 className="font-semibold text-slate-900 mb-1">Recommended Next Steps</h5>
                <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                  {scorecard.written_feedback}
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center text-xs text-slate-500">
          The mentor has not submitted an evaluation scorecard for this session yet.
        </div>
      )}
    </Modal>
  );
};
