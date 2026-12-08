import React, { useState, useEffect } from 'react';
import { availabilityApi, sessionTypesApi } from '../../api/endpoints';
import { useAuth } from '../auth/AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Badge } from '../../components/ui/Badge';
import {
  Calendar, Clock, Plus, Trash2, ShieldAlert, CheckCircle2, DollarSign
} from 'lucide-react';

const WEEKDAYS = [
  { value: 0, label: 'Monday' },
  { value: 1, label: 'Tuesday' },
  { value: 2, label: 'Wednesday' },
  { value: 3, label: 'Thursday' },
  { value: 4, label: 'Friday' },
  { value: 5, label: 'Saturday' },
  { value: 6, label: 'Sunday' },
];

export const AvailabilityPage = () => {
  const { user } = useAuth();
  const [rules, setRules] = useState([]);
  const [sessionTypes, setSessionTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingRule, setSavingRule] = useState(false);
  const [savingSessionType, setSavingSessionType] = useState(false);
  const [error, setError] = useState(null);

  // New rule state
  const [newRule, setNewRule] = useState({
    weekday: 1, // Tuesday
    start_time: '18:00',
    end_time: '21:00',
    timezone: user?.timezone || 'America/New_York',
  });

  // New session type state
  const [newSessionType, setNewSessionType] = useState({
    name: '45-Min Algorithm & Data Structures Mock',
    description: 'Realistic live coding interview covering arrays, trees, graphs, and dynamic programming.',
    duration_minutes: 45,
    price_amount: '40.00',
  });

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [rulesRes, stRes] = await Promise.all([
        availabilityApi.getRules().catch(() => ({ data: [] })),
        sessionTypesApi.list().catch(() => ({ data: [] })),
      ]);
      setRules(rulesRes.data?.results || rulesRes.data || []);
      setSessionTypes(stRes.data?.results || stRes.data || []);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch availability configurations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddRule = async (e) => {
    e.preventDefault();
    setSavingRule(true);
    setError(null);
    try {
      await availabilityApi.createRule({
        ...newRule,
        weekday: parseInt(newRule.weekday, 10),
      });
      await fetchData();
    } catch (err) {
      setError(err.detail || 'Could not save recurring rule. Ensure start time < end time.');
    } finally {
      setSavingRule(false);
    }
  };

  const handleDeleteRule = async (id) => {
    try {
      await availabilityApi.deleteRule(id);
      setRules((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      alert(err.detail || 'Failed to delete rule.');
    }
  };

  const handleAddSessionType = async (e) => {
    e.preventDefault();
    setSavingSessionType(true);
    setError(null);
    try {
      await sessionTypesApi.create(newSessionType);
      await fetchData();
      setNewSessionType({
        name: '',
        description: '',
        duration_minutes: 45,
        price_amount: '50.00',
      });
    } catch (err) {
      setError(err.detail || 'Could not create session type offering.');
    } finally {
      setSavingSessionType(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Schedule & Session Offerings
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Configure when you are available for mock interviews. Our backend timezone engine converts these hours into candidates' local time zones automatically.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-xs text-red-700 rounded-2xl flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Grid: Recurring Availability & Offerings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recurring Weekly Rules */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-brand-600" />
              Weekly Recurring Availability
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Specify hours when candidates may book mock sessions with you.
            </p>
          </div>

          <form onSubmit={handleAddRule} className="space-y-4 bg-slate-50/70 p-4 rounded-xl border border-slate-100">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                  Weekday
                </label>
                <select
                  value={newRule.weekday}
                  onChange={(e) => setNewRule({ ...newRule, weekday: e.target.value })}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
                >
                  {WEEKDAYS.map((w) => (
                    <option key={w.value} value={w.value}>
                      {w.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                  Start Time
                </label>
                <input
                  type="time"
                  required
                  value={newRule.start_time}
                  onChange={(e) => setNewRule({ ...newRule, start_time: e.target.value })}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                  End Time
                </label>
                <input
                  type="time"
                  required
                  value={newRule.end_time}
                  onChange={(e) => setNewRule({ ...newRule, end_time: e.target.value })}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={savingRule}
              className="w-full gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Recurring Window
            </Button>
          </form>

          {/* Active Rules List */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Configured Recurring Windows
            </h3>
            {rules.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">No weekly rules added yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
                {rules.map((rule) => {
                  const dayName = WEEKDAYS.find((w) => w.value === rule.weekday)?.label || 'Day';
                  return (
                    <div key={rule.id} className="p-3 bg-white flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-slate-900">{dayName}: </span>
                        <span className="text-slate-600">
                          {rule.start_time.substring(0, 5)} - {rule.end_time.substring(0, 5)}
                        </span>
                        <span className="text-[10px] text-slate-400 block">{rule.timezone}</span>
                      </div>
                      <button
                        onClick={() => handleDeleteRule(rule.id)}
                        className="text-slate-400 hover:text-red-600 p-1 rounded transition-colors"
                        title="Delete rule"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Mock Interview Session Offerings */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-600" />
              Session Offerings & Formats
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Define the types of mock interviews you offer, their duration, and pricing.
            </p>
          </div>

          <form onSubmit={handleAddSessionType} className="space-y-4 bg-slate-50/70 p-4 rounded-xl border border-slate-100">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                Format Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 60-Min Distributed Systems Design"
                value={newSessionType.name}
                onChange={(e) => setNewSessionType({ ...newSessionType, name: e.target.value })}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                  Duration (Minutes)
                </label>
                <input
                  type="number"
                  min="15"
                  step="15"
                  required
                  value={newSessionType.duration_minutes}
                  onChange={(e) => setNewSessionType({ ...newSessionType, duration_minutes: parseInt(e.target.value, 10) })}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                  Price ($ USD)
                </label>
                <input
                  type="number"
                  step="5"
                  min="0"
                  required
                  value={newSessionType.price_amount}
                  onChange={(e) => setNewSessionType({ ...newSessionType, price_amount: e.target.value })}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                Description & Agenda
              </label>
              <textarea
                rows={2}
                value={newSessionType.description}
                onChange={(e) => setNewSessionType({ ...newSessionType, description: e.target.value })}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={savingSessionType}
              className="w-full gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Session Offering
            </Button>
          </form>

          {/* Existing Offerings */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Active Offerings ({sessionTypes.length})
            </h3>
            <div className="space-y-2">
              {sessionTypes.map((st) => (
                <div key={st.id} className="p-3 rounded-xl border border-slate-200/80 bg-white flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-slate-900 text-xs">{st.name}</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {st.duration_minutes} mins · ${st.price_amount} USD
                    </p>
                  </div>
                  <Badge variant="success" size="sm">Active</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
