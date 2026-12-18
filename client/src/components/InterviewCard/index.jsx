import { FiTrash2, FiArrowRight, FiCalendar, FiLayers } from 'react-icons/fi';
import './index.css';

function InterviewCard({ interview, onClick, onDelete }) {
  const isCompleted = interview.status === 'completed';
  const formattedDate = interview.createdAt
    ? new Date(interview.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(interview._id);
    }
  };

  return (
    <article className="interview-card" onClick={() => onClick && onClick(interview)}>
      <div className="interview-card-top">
        <div>
          <h3 className="interview-card-role">{interview.role}</h3>
          <div className="interview-card-meta">
            <span className="meta-item">
              <FiLayers />
              {interview.category || 'Technical'} · {interview.difficulty || 'Medium'}
            </span>
            {formattedDate && (
              <span className="meta-item">
                <FiCalendar />
                {formattedDate}
              </span>
            )}
          </div>
        </div>

        <span className={`badge ${isCompleted ? 'badge-success' : 'badge-warning'}`}>
          {isCompleted ? 'Completed' : 'In Progress'}
        </span>
      </div>

      <div className="interview-card-bottom">
        <div className="interview-card-score">
          {isCompleted && interview.overallScore !== null && interview.overallScore !== undefined ? (
            <>
              <span className="score-value">{interview.overallScore}</span>
              <span className="score-label">/ 100</span>
            </>
          ) : (
            <span className="score-pending">
              {interview.totalQuestions || 5} questions
            </span>
          )}
        </div>

        <div className="interview-card-actions">
          {onDelete && (
            <button
              type="button"
              className="icon-delete-btn"
              onClick={handleDeleteClick}
              aria-label={`Delete ${interview.role} interview`}
              title="Delete interview"
            >
              <FiTrash2 />
            </button>
          )}
          <span className="card-cta">
            {isCompleted ? 'View Report' : 'Resume'} <FiArrowRight />
          </span>
        </div>
      </div>
    </article>
  );
}

export default InterviewCard;
