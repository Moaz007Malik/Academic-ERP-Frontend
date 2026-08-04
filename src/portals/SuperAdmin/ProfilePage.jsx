import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api, { setAccessToken } from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { useAsyncSubmit } from '../../hooks/useAsyncSubmit';
import { logout } from '../../features/auth/authSlice';
import PasswordRequirements from '../../components/common/PasswordRequirements';
import { checkPasswordStrength } from '../../utils/passwordPolicy';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({});
  const [passwordForm, setPasswordForm] = useState({});
  const [message, setMessage] = useState('');
  const [pwMessage, setPwMessage] = useState('');
  const { submitting, run } = useAsyncSubmit();

  useEffect(() => {
    api.get('/auth/me').then((res) => {
      const u = res.data.data;
      setProfile({ firstName: u.firstName || '', lastName: u.lastName || '', email: u.email || '' });
    });
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    setMessage('');
    await run(async () => {
      await api.put('/sa/profile', { firstName: profile.firstName, lastName: profile.lastName });
      setMessage('Profile updated successfully.');
    });
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwMessage('');

    const strength = checkPasswordStrength(passwordForm.newPassword);
    if (!strength.valid) {
      setPwMessage('Please meet all password requirements listed below.');
      return;
    }

    try {
      await api.put('/auth/change-password', {
        currentPassword: passwordForm.current,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({});
      setAccessToken(null);
      await dispatch(logout());
      navigate('/login', { replace: true, state: { message: 'Password changed successfully. Please sign in with your new password.' } });
    } catch (err) {
      setPwMessage(err.response?.data?.message || 'Failed to change password');
    }
  };

  return (
    <>
      <PageTitle title="My Profile" subtitle="Your super admin account details and security" />

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={saveProfile} className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Account Details</h2>
          <Input label="First Name" value={profile.firstName || ''} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} />
          <Input label="Last Name" value={profile.lastName || ''} onChange={(e) => setProfile({ ...profile, lastName: e.target.value })} />
          <Input label="Email" type="email" value={profile.email || ''} disabled />
          {message && <p className="text-sm text-green-600">{message}</p>}
          <Button type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Save Profile'}</Button>
        </form>

        <form onSubmit={changePassword} className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Change Password</h2>
          <Input label="Current Password" type="password" value={passwordForm.current || ''}
            onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })} required />
          <Input label="New Password" type="password" value={passwordForm.newPassword || ''}
            onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} required />
          <PasswordRequirements password={passwordForm.newPassword || ''} />
          {pwMessage && <p className={`text-sm ${pwMessage.includes('success') ? 'text-green-600' : 'text-red-600'}`}>{pwMessage}</p>}
          <Button type="submit" disabled={!checkPasswordStrength(passwordForm.newPassword || '').valid}>
            Update Password
          </Button>
        </form>
      </div>
    </>
  );
}
