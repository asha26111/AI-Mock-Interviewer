import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUser, FiSave, FiLogOut, FiMail, FiBriefcase } from 'react-icons/fi';
import { getProfile, updateProfile, logoutUser } from '../../services/authService';
import toast from '../../utils/toast';
import './index.css';

function ProfilePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Entry Level');
  const [bio, setBio] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const user = await getProfile();
        setName(user.name || '');
        setEmail(user.email || '');
        setTargetRole(user.targetRole || '');
        setExperienceLevel(user.experienceLevel || 'Entry Level');
        setBio(user.bio || '');
      } catch (error) {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name cannot be empty');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        targetRole: targetRole.trim(),
        experienceLevel,
        bio: bio.trim(),
      });
      toast.success('Profile updated!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    toast.success('Logged out successfully');
    navigate('/login', { replace: true });
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner" />
        <span>Loading profile...</span>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Your Profile</h1>
          <p className="page-subtitle">
            Manage your account details and interview preferences.
          </p>
        </div>
        <button type="button" className="btn btn-danger" onClick={handleLogout}>
          <FiLogOut /> Logout
        </button>
      </div>

      <div className="card profile-card">
        <div className="profile-avatar-row">
          <div className="profile-avatar">
            <FiUser size={28} />
          </div>
          <div>
            <h2>{name}</h2>
            <p>
              <FiMail /> {email}
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="profile-form">
          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label" htmlFor="prof-name">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-role">
                <FiBriefcase /> Target Job Role
              </label>
              <input
                id="prof-role"
                type="text"
                className="form-input"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prof-exp">
              Experience Level
            </label>
            <select
              id="prof-exp"
              className="form-select"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
            >
              <option value="Entry Level">Entry Level</option>
              <option value="Mid Level">Mid Level</option>
              <option value="Senior Level">Senior Level</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prof-bio">
              Short Bio / Focus Areas
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              className="form-textarea"
              placeholder="Tell us about your skills or upcoming interviews..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div className="profile-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <FiSave /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfilePage;
