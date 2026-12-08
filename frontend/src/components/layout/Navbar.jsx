import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import { NotificationDropdown } from '../../features/notifications/NotificationDropdown';
import { Button } from '../ui/Button';
import { Code2, User as UserIcon, LogOut, LayoutDashboard, Calendar, Shield } from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 text-brand-600 hover:text-brand-700 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center shadow-sm">
            <Code2 className="w-6 h-6 text-brand-600" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Mentor<span className="text-brand-600">Match</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          <Link to="/mentors" className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">
            Find Mentors
          </Link>
          {user && (
            <>
              <Link to="/dashboard" className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">
                Dashboard
              </Link>
              <Link to="/sessions" className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">
                My Sessions
              </Link>
              {user.role === 'MENTOR' && (
                <Link to="/availability" className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">
                  Availability
                </Link>
              )}
              {user.role === 'ADMIN' && (
                <Link to="/admin" className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">
                  Admin
                </Link>
              )}
            </>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <NotificationDropdown />
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-full hover:bg-slate-100 transition-colors focus:outline-none"
                >
                  <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 font-semibold flex items-center justify-center text-xs border border-brand-200">
                    {user.first_name ? user.first_name[0] : user.email[0].toUpperCase()}
                  </div>
                </button>

                {userMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 rounded-xl bg-white p-2 shadow-xl border border-slate-100 z-50 text-sm"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <div className="px-3 py-2 border-b border-slate-100">
                      <p className="font-semibold text-slate-900">{user.full_name || user.email}</p>
                      <p className="text-xs text-slate-500 capitalize">{user.role.toLowerCase()}</p>
                    </div>
                    <Link
                      to="/dashboard"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors mt-1"
                    >
                      <LayoutDashboard className="w-4 h-4 text-slate-400" />
                      Dashboard
                    </Link>
                    <Link
                      to="/sessions"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <Calendar className="w-4 h-4 text-slate-400" />
                      My Sessions
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4 text-red-500" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Get Started
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

