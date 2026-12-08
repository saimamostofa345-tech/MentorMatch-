import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { TimeSlotButton } from '../availability/TimeSlotButton';
import { availabilityApi, bookingsApi } from '../../api/endpoints';
import { useAuth } from '../auth/AuthContext';
import { Calendar, Clock, DollarSign, CheckCircle2, AlertCircle, Globe } from 'lucide-react';

export const BookingModal = ({ isOpen, onClose, mentor, sessionType }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const detectedTz = user?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const [selectedTz, setSelectedTz] = useState(detectedTz);

  // Date selection (default to tomorrow)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const formatDateISO = (d) => d.toISOString().split('T')[0];

  const [selectedDate, setSelectedDate] = useState(formatDateISO(tomorrow));
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [notes, setNotes] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(null);

  // Generate date options for the next 7 days
  const dateOptions = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + 1 + i);
    return {
      iso: formatDateISO(d),
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNumber: d.getDate(),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
    };
  });

  const fetchSlots = async () => {
    if (!mentor || !sessionType) return;
    setLoadingSlots(true);
    setError(null);
    setSelectedSlot(null);

    try {
      const res = await availabilityApi.getSlots(mentor.id, {
        start_date: selectedDate,
        end_date: selectedDate,
        timezone: selectedTz,
        session_type_id: sessionType.id,
      });
      const slots = res.data?.slots || [];
      setAvailableSlots(slots);
    } catch (err) {
      console.error('Failed to load slots', err);
      setAvailableSlots([]);
      setError(err.detail || 'Could not load available slots for this date.');
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setBookingSuccess(null);
      setError(null);
      fetchSlots();
    }
  }, [isOpen, selectedDate, selectedTz]);

  const handleConfirmBooking = async () => {
    if (!selectedSlot) return;
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/mentors/${mentor.id}` } } });
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const idempotencyKey = window.crypto?.randomUUID
      ? window.crypto.randomUUID()
      : `mm-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

    try {
      const payload = {
        mentor_id: mentor.id,
        session_type_id: sessionType.id,
        start_at: selectedSlot.start_at,
        end_at: selectedSlot.end_at,
        idempotency_key: idempotencyKey,
      };

      const res = await bookingsApi.create(payload);
      setBookingSuccess(res.data);
    } catch (err) {
      if (err.status === 409) {
        setError('This slot was just booked by another candidate. Please select another slot.');
        fetchSlots();
      } else {
        setError(err.detail || 'Could not complete booking. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={bookingSuccess ? 'Session Confirmed!' : `Book Session with ${mentor?.user?.full_name}`}
      maxWidth="max-w-xl"
    >
      {bookingSuccess ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">You're All Set!</h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Your {sessionType.name} with {mentor?.user?.full_name} has been confirmed. A calendar invitation and meeting link have been prepared.
          </p>

          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-left text-xs space-y-2 mt-4">
            <div className="flex justify-between">
              <span className="text-slate-500">Date & Time:</span>
              <span className="font-semibold text-slate-800">
                {selectedDate} at {selectedSlot?.time || selectedSlot?.display_start}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Duration:</span>
              <span className="font-semibold text-slate-800">{sessionType.duration_minutes} Minutes</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Meeting Room:</span>
              <span className="font-semibold text-brand-600">Jitsi Secure Video (Included)</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 pt-4">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                onClose();
                navigate('/sessions');
              }}
            >
              Go to My Sessions
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Session Overview Banner */}
          <div className="bg-brand-50/60 border border-brand-100 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-slate-900 text-sm">{sessionType.name}</h4>
              <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-brand-600" />
                  {sessionType.duration_minutes} Mins
                </span>
                <span className="flex items-center gap-1 font-semibold text-slate-800">
                  <DollarSign className="w-3.5 h-3.5 text-brand-600" />
                  ${sessionType.price_amount} USD
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white border border-brand-200 flex items-center justify-center font-bold text-brand-700">
              {mentor?.user?.first_name?.[0] || 'M'}
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Date Picker Bar */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              Select Date (Next 7 Days)
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {dateOptions.map((d) => (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => setSelectedDate(d.iso)}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    selectedDate === d.iso
                      ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="block text-[10px] uppercase font-bold opacity-80">{d.dayName}</span>
                  <span className="block text-base font-extrabold">{d.dayNumber}</span>
                  <span className="block text-[9px] opacity-75">{d.month}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Available Slots */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Available Time Slots
              </label>
              <div className="flex items-center gap-1 text-[11px] text-slate-500">
                <Globe className="w-3 h-3 text-slate-400" />
                <span>{selectedTz}</span>
              </div>
            </div>

            {loadingSlots ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading available times...</div>
            ) : availableSlots.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                No slots available on this date. Please pick another date.
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {availableSlots.map((slot, idx) => (
                  <TimeSlotButton
                    key={idx}
                    slot={slot}
                    isSelected={selectedSlot?.start_at === slot.start_at}
                    onClick={() => setSelectedSlot(slot)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Optional Practice Goals Note */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Practice Focus or Notes for Mentor (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Focus on dynamic programming questions, system scalability bottlenecks, or behavioral leadership principles..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 placeholder-slate-400 resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!selectedSlot}
              isLoading={isSubmitting}
              onClick={handleConfirmBooking}
            >
              Confirm Booking
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};
