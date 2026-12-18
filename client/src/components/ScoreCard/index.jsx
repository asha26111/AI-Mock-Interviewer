import './index.css';

function ScoreCard({ title, score = 0, comment }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const tier =
    clamped >= 80 ? 'high' : clamped >= 60 ? 'mid' : 'low';

  return (
    <div className="score-card">
      <div className="score-card-header">
        <span className="score-card-title">{title}</span>
        <span className={`score-card-badge score-${tier}`}>{clamped}/100</span>
      </div>
      <div className="score-bar-track">
        <div
          className={`score-bar-fill score-${tier}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {comment && <p className="score-card-comment">{comment}</p>}
    </div>
  );
}

export default ScoreCard;
