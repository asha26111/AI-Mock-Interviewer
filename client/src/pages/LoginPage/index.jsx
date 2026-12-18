import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCpu, FiMail, FiLock, FiUser, FiBriefcase, FiArrowRight } from 'react-icons/fi';
import { loginUser, registerUser, isAuthenticated } from '../../services/authService';
import toast from '../../utils/toast';
import './index.css';

function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isAuthenticated()) {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Please enter your email and password.');
      return;
    }

    if (mode === 'register') {
      if (!name.trim() || name.trim().length < 2) {
        setErrorMsg('Please enter your full name (at least 2 characters).');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters long.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await loginUser(email.trim(), password);
        toast.success('Welcome back!');
      } else {
        await registerUser({
          name: name.trim(),
          email: email.trim(),
          password,
          targetRole: targetRole.trim() || 'Full Stack Developer',
        });
        toast.success('Account created successfully!');
      }
      navigate('/', { replace: true });
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        (mode === 'login' ? 'Failed to sign in.' : 'Failed to create account.');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-hero">
          <div className="auth-brand">
            <span className="brand-icon">
              <FiCpu />
            </span>
            <span>PrepAI</span>
          </div>
          <h1>Master your next interview with confidence.</h1>
          <p>
            Practice role-specific Technical, HR, and Behavioral interviews, write
            real code, and get structured feedback on every session.
          </p>
          <ul className="auth-highlights">
            <li>Role-tailored Technical, HR &amp; Behavioral tracks</li>
            <li>Interactive code editor for live coding challenges</li>
            <li>Detailed scorecards, strengths &amp; improvement tips</li>
          </ul>
        </div>

        <div className="auth-card">
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
            >
              Create Account
            </button>
          </div>

          <h2 className="auth-form-title">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="auth-form-subtitle">
            {mode === 'login'
              ? 'Enter your credentials to access your dashboard.'
              : 'Start practicing mock interviews in under a minute.'}
          </p>

          {errorMsg && (
            <div className="auth-error" role="alert">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="auth-name">
                    Full Name
                  </label>
                  <div className="input-with-icon">
                    <FiUser className="input-icon" />
                    <input
                      id="auth-name"
                      type="text"
                      className="form-input"
                      placeholder="Alex Johnson"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="auth-role">
                    Target Job Role
                  </label>
                  <div className="input-with-icon">
                    <FiBriefcase className="input-icon" />
                    <input
                      id="auth-role"
                      type="text"
                      className="form-input"
                      placeholder="Full Stack Developer"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                    />
                  </div>
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="auth-email">
                Email Address
              </label>
              <div className="input-with-icon">
                <FiMail className="input-icon" />
                <input
                  id="auth-email"
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="auth-password">
                Password
              </label>
              <div className="input-with-icon">
                <FiLock className="input-icon" />
                <input
                  id="auth-password"
                  type="password"
                  className="form-input"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg auth-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner spinner-sm" />
                  {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                </>
              ) : (
                <>
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                  <FiArrowRight />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
