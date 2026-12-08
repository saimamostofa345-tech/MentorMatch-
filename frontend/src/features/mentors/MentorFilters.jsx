import React from 'react';
import { Select } from '../../components/ui/Select';
import { Filter, X } from 'lucide-react';

const COMMON_SKILLS = [
  'Python', 'Django', 'React', 'JavaScript', 'TypeScript',
  'PostgreSQL', 'Docker', 'System Design', 'Algorithms', 'Go'
];

export const MentorFilters = ({
  selectedSkills = [],
  onSkillToggle,
  minExp,
  onMinExpChange,
  onReset
}) => {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
          <Filter className="w-4 h-4 text-brand-600" />
          Filter Mentors
        </h3>
        {(selectedSkills.length > 0 || minExp) && (
          <button
            onClick={onReset}
            className="text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1"
          >
            <X className="w-3.5 h-3.5" />
            Reset
          </button>
        )}
      </div>

      {/* Experience Filter */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
          Minimum Experience
        </label>
        <Select
          value={minExp}
          onChange={(e) => onMinExpChange(e.target.value)}
          options={[
            { value: '', label: 'Any Experience' },
            { value: '1', label: '1+ Years' },
            { value: '3', label: '3+ Years' },
            { value: '5', label: '5+ Years' },
            { value: '8', label: '8+ Years (Staff/Lead)' },
          ]}
        />
      </div>

      {/* Skills Badges */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
          Technical Skills
        </label>
        <div className="flex flex-wrap gap-1.5">
          {COMMON_SKILLS.map((skill) => {
            const isSelected = selectedSkills.includes(skill.toLowerCase());
            return (
              <button
                key={skill}
                onClick={() => onSkillToggle(skill.toLowerCase())}
                className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-all ${
                  isSelected
                    ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {skill}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

