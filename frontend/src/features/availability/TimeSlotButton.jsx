import React from 'react';

export const TimeSlotButton = ({ slot, isSelected, onClick, disabled = false }) => {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onClick(slot)}
      className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all text-center ${
        isSelected
          ? 'bg-brand-600 text-white border-brand-600 shadow-sm ring-2 ring-brand-500/20'
          : disabled
          ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-50'
          : 'bg-white text-slate-800 border-slate-200 hover:border-brand-500 hover:bg-brand-50/30'
      }`}
    >
      {slot.time || slot.display_start?.split(' ')[1] || 'Slot'}
    </button>
  );
};

