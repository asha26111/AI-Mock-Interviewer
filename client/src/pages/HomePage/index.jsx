import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FiPlayCircle,
  FiAward,
  FiCheckCircle,
  FiTrendingUp,
  FiClock,
  FiArrowRight,
} from 'react-icons/fi';
import { getHistory, deleteHistoryItem } from '../../services/historyService';
import { getStoredUser } from '../../services/authService';
import InterviewCard from '../../components/InterviewCard';
import toast from '../../utils/toast';
import './index.css';

function HomePage() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const [allInterviews, setAllInterviews] = useState([]);
  const [recentInterviews, setRecentInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const allData = await getHistory(1, 100);
        setAllInterviews(allData.entries || []);
        setRecentInterviews((allData.entries || []).slice(0, 3));
      } catch (error) {
        console.error('Failed to load history:', error.message);
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteHistoryItem(id);
      setAllInterviews((prev) => {
        const updated = prev.filter((item) => item._id !== id);
        setRecentInterviews(updated.slice(0, 3));
        return updated;
      });
      toast.success('Interview deleted');
    } catch (error) {
      toast.error('Failed to delete interview');
    }
  };

  const handleCardClick = (interview) => {
    if (interview.status === 'completed') {
      navigate(`/feedback/${interview._id}`);
    } else {
      navigate(`/interview/${interview._id}`);
    }
  };

  const completedCount = allInterviews.filter(
    (i) => i.status === 'completed'
  ).length;

  const scoredInterviews = allInterviews.filter(
    (i) => typeof i.overallScore === 'number' && i.overallScore > 0
  );

  const avgScore =
    scoredInterviews.length > 0
      ? Math.round(
          scoredInterviews.reduce((sum, i) => sum + i.overallScore, 0) /
            scoredInterviews.length
        )
      : 0;

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div>
          <span className="badge badge-primary">Interview Readiness Hub</span>
          <h1>Welcome back, {user?.name?.split(' ')[0] || 'Candidate'}</h1>
          <p>
            Target role: <strong>{user?.targetRole || 'Full Stack Developer'}</strong>.
            Start a tailored mock interview or review your past performance reports.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-lg"
          onClick={() => navigate('/setup')}
        >
          <FiPlayCircle /> Start New Interview
        </button>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon stat-icon-primary">
            <FiClock />
          </div>
          <div>
            <span className="stat-label">Total Sessions</span>
            <strong className="stat-value">{allInterviews.length}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-success">
            <FiCheckCircle />
          </div>
          <div>
            <span className="stat-label">Completed</span>
            <strong className="stat-value">{completedCount}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-warning">
            <FiAward />
          </div>
          <div>
            <span className="stat-label">Average Score</span>
            <strong className="stat-value">{avgScore ? `${avgScore}%` : '—'}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-info">
            <FiTrendingUp />
          </div>
          <div>
            <span className="stat-label">In Progress</span>
            <strong className="stat-value">
              {allInterviews.length - completedCount}
            </strong>
          </div>
        </div>
      </section>

      <section className="recent-section">
        <div className="section-header">
          <div>
            <h2>Recent Interviews</h2>
            <p>Jump back into an active session or inspect your latest feedback.</p>
          </div>
          {allInterviews.length > 0 && (
            <Link to="/history" className="btn btn-secondary btn-sm">
              View All History <FiArrowRight />
            </Link>
          )}
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <span>Loading your dashboard...</span>
          </div>
        ) : recentInterviews.length === 0 ? (
          <div className="empty-state">
            <FiPlayCircle size={36} color="var(--primary)" />
            <h3>No interviews yet</h3>
            <p>
              Launch your first AI mock interview to get personalized questions,
              live scoring, and actionable improvement suggestions.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/setup')}
            >
              Start Your First Interview
            </button>
          </div>
        ) : (
          <div className="interviews-grid">
            {recentInterviews.map((interview) => (
              <InterviewCard
                key={interview._id}
                interview={interview}
                onClick={handleCardClick}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default HomePage;
