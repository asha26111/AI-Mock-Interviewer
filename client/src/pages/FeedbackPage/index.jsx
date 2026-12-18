import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FiAward,
  FiCheckCircle,
  FiTrendingUp,
  FiPlayCircle,
  FiClock,
  FiMessageSquare,
} from 'react-icons/fi';
import { getInterview } from '../../services/interviewService';
import ScoreCard from '../../components/ScoreCard';
import toast from '../../utils/toast';
import './index.css';

const CATEGORY_LABELS = {
  communicationSkills: 'Communication Skills',
  technicalKnowledge: 'Technical Knowledge',
  problemSolving: 'Problem Solving',
  codeQuality: 'Code Quality',
  confidence: 'Confidence & Clarity',
};

function FeedbackPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFeedback = async () => {
      try {
        const data = await getInterview(id);
        if (!data.feedback) {
          toast.error('No feedback available for this interview.');
          navigate('/');
          return;
        }
        setInterview(data);
      } catch (error) {
        toast.error('Failed to load feedback');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    loadFeedback();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner" />
        <span>Loading performance report...</span>
      </div>
    );
  }

  if (!interview) return null;

  const { feedback } = interview;
  const overall = feedback.overallScore ?? interview.overallScore ?? 0;
  const categoryScores = feedback.categoryScores || {};

  return (
    <div className="feedback-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Interview Performance Report</h1>
          <p className="page-subtitle">
            {interview.role} · {interview.category || 'Technical'} ·{' '}
            {interview.difficulty || 'Medium'}
          </p>
        </div>

        <div className="feedback-header-actions">
          <Link to="/history" className="btn btn-secondary">
            <FiClock /> History
          </Link>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/setup')}
          >
            <FiPlayCircle /> New Interview
          </button>
        </div>
      </div>

      <section className="card feedback-hero">
        <div className="overall-score-circle">
          <span className="overall-number">{overall}</span>
          <span className="overall-total">/ 100</span>
        </div>
        <div className="feedback-hero-text">
          <div className="feedback-badges">
            <span className="badge badge-primary">
              <FiAward /> Overall Performance
            </span>
            <span className="badge badge-neutral">
              {feedback.evaluationMode === 'rule-based' || interview.aiMode === 'rule-based'
                ? 'Rule-Based Evaluation'
                : 'Gemini AI Evaluation'}
            </span>
          </div>
          <p className="final-assessment">{feedback.finalAssessment}</p>
        </div>
      </section>

      <section>
        <h2 className="section-title">Category Breakdown</h2>
        <div className="scores-grid">
          {Object.entries(categoryScores).map(([key, item]) => (
            <ScoreCard
              key={key}
              title={CATEGORY_LABELS[key] || key}
              score={item?.score ?? 0}
              comment={item?.comment}
            />
          ))}
        </div>
      </section>

      <section className="insights-grid">
        <div className="card insight-card">
          <h3 className="insight-title insight-strength">
            <FiCheckCircle /> Key Strengths
          </h3>
          <ul className="insight-list">
            {(feedback.strengths || []).map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="card insight-card">
          <h3 className="insight-title insight-improve">
            <FiTrendingUp /> Improvement Suggestions
          </h3>
          <ul className="insight-list">
            {(feedback.areasOfImprovement || []).map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      {interview.messages && interview.messages.length > 0 && (
        <section className="card transcript-card">
          <h3 className="transcript-title">
            <FiMessageSquare /> Session Transcript
          </h3>
          <div className="transcript-list">
            {interview.messages.map((msg, idx) => (
              <div
                key={idx}
                className={`transcript-item ${
                  msg.role === 'interviewer' ? 'role-ai' : 'role-user'
                }`}
              >
                <span className="transcript-role">
                  {msg.role === 'interviewer' ? 'Interviewer' : 'You'}
                </span>
                <p>{msg.content}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default FeedbackPage;
