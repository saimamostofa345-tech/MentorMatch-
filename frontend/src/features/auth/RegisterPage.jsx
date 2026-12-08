import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Code2 } from 'lucide-react';

export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    role: 'MENTEE',
    timezone: detectedTz,
  });

  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setIsLoading(true);

    try {
      await register(formData);
      navigate('/dashboard');
    } catch (err) {
      setError(err.detail || 'Registration failed. Please check the inputs.');
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-8 p-8 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
      <div className="text-center mb-6">
        <div className="w-12 h-12 rounded-2xl bg-brand-50 border border-brand-100 mx-auto flex items-center justify-center mb-3">
          <Code2 className="w-6 h-6 text-brand-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Create Account</h2>
        <p className="text-sm text-slate-500 mt-1">Join MentorMatch to accelerate your technical growth</p>
      </div>

      {error && (
        <div className="mb-6 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Role Selection */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
            I want to join as:
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormData((p) => ({ ...p, role: 'MENTEE' }))}
              className={`p-3 text-center border rounded-xl text-sm font-semibold transition-all ${
                formData.role === 'MENTEE'
                  ? 'border-brand-500 bg-brand-50/50 text-brand-700 ring-2 ring-brand-500/20'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              Mentee
              <span className="block text-xs font-normal text-slate-500 mt-0.5">Find & book mock interviews</span>
            </button>
            <button
              type="button"
              onClick={() => setFormData((p) => ({ ...p, role: 'MENTOR' }))}
              className={`p-3 text-center border rounded-xl text-sm font-semibold transition-all ${
                formData.role === 'MENTOR'
                  ? 'border-brand-500 bg-brand-50/50 text-brand-700 ring-2 ring-brand-500/20'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              Mentor
              <span className="block text-xs font-normal text-slate-500 mt-0.5">Host sessions & review</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="First Name"
            name="first_name"
            required
            placeholder="Saima"
            value={formData.first_name}
            onChange={handleChange}
            error={fieldErrors.first_name?.[0]}
          />
          <Input
            label="Last Name"
            name="last_name"
            required
            placeholder="Mostofa"
            value={formData.last_name}
            onChange={handleChange}
            error={fieldErrors.last_name?.[0]}
          />
        </div>

        <Input
          label="Email Address"
          name="email"
          type="email"
          required
          placeholder="saima@example.com"
          value={formData.email}
          onChange={handleChange}
          error={fieldErrors.email?.[0]}
        />

        <Input
          label="Password (min 8 chars)"
          name="password"
          type="password"
          required
          placeholder="••••••••"
          value={formData.password}
          onChange={handleChange}
          error={fieldErrors.password?.[0]}
        />

        <Input
          label="Your Timezone (IANA)"
          name="timezone"
          required
          placeholder="e.g. Asia/Dhaka or America/New_York"
          value={formData.timezone}
          onChange={handleChange}
          helperText="Used to convert session timings to your local clock"
          error={fieldErrors.timezone?.[0]}
        />

        <Button
          type="submit"
          variant="primary"
          isLoading={isLoading}
          className="w-full mt-2"
        >
          Create Account
        </Button>
      </form>

      <div className="mt-6 pt-6 border-t border-slate-100 text-center text-xs text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
          Sign In
        </Link>
      </div>
    </div>
  );
};

