import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Button from '../components/common/Button';
import PasswordRequirements from '../components/common/PasswordRequirements';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const requestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setDevOtp(res.data?.data?.devOtp || '');
      setStep('reset');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send reset code');
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { email, otp, newPassword });
      navigate('/login', { state: { message: 'Password reset — sign in with your new password.' } });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-orange-50 via-white to-orange-50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-orange-100 bg-white p-8 shadow-soft">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Reset password</h1>
          <p className="mt-1 text-sm text-gray-500">
            {step === 'email' ? "We'll send a code to your work email." : `Enter the code sent to ${email}.`}
          </p>
        </div>

        {step === 'email' ? (
          <form onSubmit={requestOtp} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input
                type="text"
                inputMode="email"
                autoComplete="username"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
            <Button type="submit" className="w-full justify-center py-2.5" disabled={loading}>
              {loading ? 'Sending...' : 'Send reset code'}
            </Button>
          </form>
        ) : (
          <form onSubmit={resetPassword} className="space-y-4">
            {devOtp && (
              <div className="rounded-lg bg-orange-50 p-3 text-xs text-orange-800">
                Dev mode — OTP: <span className="font-mono font-bold">{devOtp}</span>
              </div>
            )}
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Reset code</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm tracking-widest shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">New password</label>
              <input
                type="password"
                autoComplete="new-password"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            {newPassword && <PasswordRequirements password={newPassword} />}
            {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
            <Button type="submit" className="w-full justify-center py-2.5" disabled={loading}>
              {loading ? 'Resetting...' : 'Reset password'}
            </Button>
            <button type="button" className="w-full text-center text-xs text-gray-400 hover:text-gray-600" onClick={() => setStep('email')}>
              Use a different email
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-gray-500">
          <Link to="/login" className="font-medium text-primary-600 hover:underline">← Back to sign in</Link>
        </p>
      </div>
    </div>
  );
}
