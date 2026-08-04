import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { login, clearError, clearSession } from '../features/auth/authSlice';
import { getPortalRouteForRole } from '../utils/constants';
import Button from '../components/common/Button';

const FEATURES = [
  { icon: '🛡️', text: 'Role-based access for every staff type' },
  { icon: '🔗', text: 'One system for Academic, Degree & Course tracks' },
  { icon: '⏱️', text: 'Sessions expire automatically for your security' },
];

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error, isAuthenticated, user } = useSelector((s) => s.auth);

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const successMessage = location.state?.message;

  useEffect(() => {
    dispatch(clearSession());
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.subscriptionExpired && user.role === 'INSTITUTE_ADMIN') {
        navigate('/admin/subscription', { replace: true });
      } else {
        navigate(user.portalRoute || getPortalRouteForRole(user.role), { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());
    await dispatch(login(form));
  };

  return (
    <div className="flex min-h-screen bg-white">
      {/* Left panel — brand + pitch (hidden on small screens) */}
      <div className="relative hidden w-1/2 overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-primary-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-teal-500/20 blur-3xl" />
          <div className="absolute right-0 top-1/3 h-80 w-80 rounded-full bg-orange-500/15 blur-3xl" />
          <div className="absolute -bottom-20 left-1/4 h-72 w-72 rounded-full bg-primary-500/20 blur-3xl" />
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-xl font-bold text-white ring-1 ring-white/20">
            A
          </div>
          <div>
            <p className="text-sm font-bold tracking-wide text-white">ACADEMIC ERP</p>
            <p className="text-xs font-medium tracking-wider text-slate-400">INSTITUTE PLATFORM</p>
          </div>
        </div>

        <div className="relative z-10 space-y-5">
          <h1 className="text-4xl font-bold leading-tight text-white">
            One workspace for classes, fees, attendance &amp; results.
          </h1>
          <p className="max-w-md text-slate-300">
            The staff platform for your institute — teachers, admins, and finance, all in one place.
          </p>
          <div className="h-1 w-24 rounded-full bg-gradient-to-r from-teal-400 via-orange-400 to-primary-400" />
        </div>

        <div className="relative z-10 space-y-3 rounded-2xl border border-white/10 bg-white/5 p-2">
          {FEATURES.map((f) => (
            <div key={f.text} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-200">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-base">
                {f.icon}
              </span>
              {f.text}
            </div>
          ))}
        </div>
      </div>

      {/* Right panel — sign-in form */}
      <div className="flex w-full flex-col justify-center px-6 py-12 sm:px-12 lg:w-1/2 lg:px-16">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700">
            🔒 Institute staff sign-in
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Welcome back</h2>
          <p className="mt-1 text-sm text-gray-500">Sign in to continue to your institute workspace.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input
                type="text"
                inputMode="email"
                autoComplete="username"
                placeholder="you@institute.edu"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <Link to="/forgot-password" className="text-xs font-medium text-primary-600 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 pr-16 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 px-3 text-xs font-medium text-primary-600 hover:text-primary-700"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <p className="text-xs text-gray-400">Sessions expire automatically for your security.</p>

            {successMessage && (
              <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{successMessage}</div>
            )}

            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
            )}

            <Button type="submit" className="w-full justify-center py-2.5" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in securely'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
