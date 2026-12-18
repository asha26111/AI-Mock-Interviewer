import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiTrash2, FiPlayCircle, FiClock } from 'react-icons/fi';
import {
  getHistory,
  deleteHistoryItem,
  clearHistory,
} from '../../services/historyService';
import InterviewCard from '../../components/InterviewCard';
import toast from '../../utils/toast';
import './index.css';

const ITEMS_PER_PAGE = 9;

function HistoryPage() {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEntries, setTotalEntries] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true);
      try {
        const data = await getHistory(page, ITEMS_PER_PAGE);
        setInterviews(data.entries || []);
        setTotalPages(data.totalPages || 1);
        setTotalEntries(data.totalEntries || 0);
      } catch (error) {
        toast.error('Failed to load history');
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, [page]);

  const handleDelete = async (id) => {
    try {
      await deleteHistoryItem(id);
      setInterviews((prev) => prev.filter((item) => item._id !== id));
      setTotalEntries((prev) => Math.max(0, prev - 1));
      toast.success('Interview deleted');
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Are you sure you want to delete all interviews?')) {
      return;
    }

    try {
      await clearHistory();
      setInterviews([]);
      setTotalEntries(0);
      setTotalPages(1);
      toast.success('All history cleared');
    } catch (error) {
      toast.error('Failed to clear history');
    }
  };

  const handleCardClick = (interview) => {
    if (interview.status === 'completed') {
      navigate(`/feedback/${interview._id}`);
    } else {
      navigate(`/interview/${interview._id}`);
    }
  };

  return (
    <div className="history-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Interview History</h1>
          <p className="page-subtitle">
            {totalEntries} total mock interview{totalEntries === 1 ? '' : 's'} recorded
          </p>
        </div>

        <div className="history-actions">
          {interviews.length > 0 && (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleClearAll}
            >
              <FiTrash2 /> Clear All
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => navigate('/setup')}
          >
            <FiPlayCircle /> New Interview
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <span>Loading interview history...</span>
        </div>
      ) : interviews.length === 0 ? (
        <div className="empty-state">
          <FiClock size={36} color="var(--primary)" />
          <h3>No interview history yet</h3>
          <p>Complete a mock interview to see your scores and feedback reports here.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/setup')}
          >
            Start Mock Interview
          </button>
        </div>
      ) : (
        <>
          <div className="history-grid">
            {interviews.map((interview) => (
              <InterviewCard
                key={interview._id}
                interview={interview}
                onClick={handleCardClick}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination-bar">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default HistoryPage;
