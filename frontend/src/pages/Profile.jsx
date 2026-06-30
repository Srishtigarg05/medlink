import React, { useState, useEffect } from 'react';
import { User, Phone, MapPin, Key, AlertCircle } from 'lucide-react';
import { userAPI } from '../services/api';
import Spinner from '../components/Spinner';

const Profile = ({ showToast }) => {
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: ''
  });
  
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const response = await userAPI.getProfile();
      setProfileData(response.data);
    } catch (err) {
      console.error('Error fetching profile:', err);
      showToast('Failed to load profile details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileError('');
    setSavingProfile(true);

    try {
      await userAPI.updateProfile(profileData);
      showToast('Profile updated successfully.', 'success');
      
      // Update local storage user name
      const localUser = JSON.parse(localStorage.getItem('user'));
      if (localUser) {
        localUser.name = profileData.name;
        localUser.email = profileData.email;
        localStorage.setItem('user', JSON.stringify(localUser));
      }
    } catch (err) {
      console.error('Update profile error:', err);
      if (err.response && err.response.data && err.response.data.message) {
        setProfileError(err.response.data.message);
      } else {
        setProfileError('Failed to update profile. Check details and try again.');
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }

    setSavingPassword(true);
    try {
      await userAPI.changePassword({
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword
      });

      showToast('Password updated successfully.', 'success');
      setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      console.error('Change password error:', err);
      if (err.response && err.response.data && err.response.data.message) {
        setPasswordError(err.response.data.message);
      } else {
        setPasswordError('Failed to change password. Make sure current password is correct.');
      }
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return <Spinner fullPage={true} />;
  }

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 800 }}>Profile Settings</h2>
        <p style={{ color: 'var(--text-sub)' }}>Update your personal profile information, address details, and update security credentials.</p>
      </div>

      <div className="dashboard-columns">
        {/* Left Column: Edit Info */}
        <div className="card">
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <User size={20} style={{ color: 'var(--primary)' }} /> Edit Profile Info
          </h3>

          {profileError && (
            <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '10px 12px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={16} /> {profileError}
            </div>
          )}

          <form onSubmit={handleProfileSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="prof-name">Full Name</label>
              <input
                type="text"
                id="prof-name"
                name="name"
                className="form-input"
                value={profileData.name}
                onChange={handleProfileChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-email">Email Address</label>
              <input
                type="email"
                id="prof-email"
                name="email"
                className="form-input"
                value={profileData.email}
                onChange={handleProfileChange}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-phone">Phone Number</label>
                <div style={{ position: 'relative' }}>
                  <Phone style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} size={18} />
                  <input
                    type="text"
                    id="prof-phone"
                    name="phone"
                    className="form-input"
                    style={{ paddingLeft: '44px' }}
                    value={profileData.phone}
                    onChange={handleProfileChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prof-city">City</label>
                <div style={{ position: 'relative' }}>
                  <MapPin style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} size={18} />
                  <input
                    type="text"
                    id="prof-city"
                    name="city"
                    className="form-input"
                    style={{ paddingLeft: '44px' }}
                    value={profileData.city}
                    onChange={handleProfileChange}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-address">Full Address</label>
              <div style={{ position: 'relative' }}>
                <MapPin style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} size={18} />
                <input
                  type="text"
                  id="prof-address"
                  name="address"
                  className="form-input"
                  style={{ paddingLeft: '44px' }}
                  value={profileData.address}
                  onChange={handleProfileChange}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }} disabled={savingProfile}>
              {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>

        {/* Right Column: Change Password */}
        <div className="card" style={{ height: 'fit-content' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Key size={20} style={{ color: 'var(--secondary)' }} /> Change Password
          </h3>

          {passwordError && (
            <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '10px 12px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={16} /> {passwordError}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="pass-current">Current Password</label>
              <input
                type="password"
                id="pass-current"
                name="oldPassword"
                className="form-input"
                value={passwordData.oldPassword}
                onChange={handlePasswordChange}
                placeholder="••••••••"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pass-new">New Password</label>
              <input
                type="password"
                id="pass-new"
                name="newPassword"
                className="form-input"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                placeholder="••••••••"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pass-confirm">Confirm New Password</label>
              <input
                type="password"
                id="pass-confirm"
                name="confirmPassword"
                className="form-input"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                placeholder="••••••••"
                required
              />
            </div>

            <button type="submit" className="btn btn-secondary" style={{ width: '100%', marginTop: '8px' }} disabled={savingPassword}>
              {savingPassword ? 'Changing Password...' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
