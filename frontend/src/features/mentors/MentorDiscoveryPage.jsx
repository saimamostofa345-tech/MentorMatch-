import React, { useState, useEffect } from 'react';
import { mentorsApi } from '../../api/endpoints';
import { MentorCard } from './MentorCard';
import { MentorSearch } from './MentorSearch';
import { MentorFilters } from './MentorFilters';
import { LoadingState } from '../../components/ui/LoadingState';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Users } from 'lucide-react';

export const MentorDiscoveryPage = () => {
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [minExp, setMinExp] = useState('');

  const fetchMentors = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (selectedSkills.length > 0) params.skills = selectedSkills.join(',');
      if (minExp) params.min_exp = minExp;

      const res = await mentorsApi.listMentors(params);
      // Handles paginated responses ({ results: [...] }) or direct arrays
      const list = res.data.results ? res.data.results : res.data;
      setMentors(list);
    } catch (err) {
      setError(err.detail || 'Failed to fetch mentors.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMentors();
    }, 250);
    return () => clearTimeout(timer);
  }, [search, selectedSkills, minExp]);

  const handleSkillToggle = (skill) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedSkills([]);
    setMinExp('');
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Explore Technical Mentors
        </h1>
        <p className="text-sm text-slate-500 mt-1 max-w-2xl">
          Book one-to-one mock interviews, system design drills, and resume reviews with experienced engineers.
        </p>
      </div>

      {/* Search & Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Sidebar Filters */}
        <div className="lg:col-span-1">
          <MentorFilters
            selectedSkills={selectedSkills}
            onSkillToggle={handleSkillToggle}
            minExp={minExp}
            onMinExpChange={setMinExp}
            onReset={handleResetFilters}
          />
        </div>

        {/* Mentor Results Grid */}
        <div className="lg:col-span-3 space-y-6">
          <MentorSearch
            value={search}
            onChange={setSearch}
            placeholder="Search by mentor name, skill, title, or keyword..."
          />

          {loading ? (
            <LoadingState message="Searching verified mentors..." />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchMentors} />
          ) : mentors.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No mentors match your search"
              description="Try adjusting your keywords or clearing the skill filters."
              actionLabel="Clear Filters"
              onAction={handleResetFilters}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {mentors.map((mentor) => (
                <MentorCard key={mentor.id} mentor={mentor} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

