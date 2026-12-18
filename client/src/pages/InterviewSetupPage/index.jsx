import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiBriefcase,
  FiLayers,
  FiSliders,
  FiUploadCloud,
  FiCheckCircle,
  FiArrowRight,
  FiArrowLeft,
} from 'react-icons/fi';
import { uploadResume, getResume, startInterview } from '../../services/interviewService';
import toast from '../../utils/toast';
import './index.css';

const JOB_ROLES = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Data Scientist',
  'DevOps Engineer',
  'Product Manager',
  'Mobile App Developer',
  'QA / Automation Engineer',
];

const CATEGORIES = [
  {
    id: 'Technical',
    title: 'Technical Interview',
    desc: 'System concepts, role-specific knowledge, and live coding problems.',
  },
  {
    id: 'HR',
    title: 'HR Interview',
    desc: 'Motivation, culture fit, career goals, and workplace scenarios.',
  },
  {
    id: 'Behavioral',
    title: 'Behavioral Interview',
    desc: 'STAR-method questions on teamwork, ownership, and conflict resolution.',
  },
  {
    id: 'Mixed',
    title: 'Mixed (Full Loop)',
    desc: 'Balanced blend of Behavioral, Technical, Coding, and HR questions.',
  },
];

const DIFFICULTY_LEVELS = [
  { id: 'Easy', label: 'Easy', questions: 3, desc: '3 questions · Foundational concepts' },
  { id: 'Medium', label: 'Medium', questions: 5, desc: '5 questions · Industry standard' },
  { id: 'Hard', label: 'Hard', questions: 7, desc: '7 questions · Senior-level depth' },
];

function InterviewSetupPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState('Full Stack Developer');
  const [customRole, setCustomRole] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Technical');
  const [selectedDifficulty, setSelectedDifficulty] = useState('Medium');
  const [resumeText, setResumeText] = useState('');
  const [resumeFileName, setResumeFileName] = useState('');
  const [uploadingResume, setUploadingResume] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadResume = async () => {
      try {
        const data = await getResume();
        if (data) {
          setResumeText(data.text);
          setResumeFileName(data.fileName);
        }
      } catch {
        // No resume found - optional
      }
    };

    loadResume();
  }, []);

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Please upload a PDF file.');
      return;
    }

    setUploadingResume(true);
    try {
      const data = await uploadResume(file);
      setResumeText(data.text);
      setResumeFileName(data.fileName);
      toast.success('Resume uploaded successfully!');
    } catch (error) {
      const message =
        error.response?.data?.message || 'Failed to upload resume';
      toast.error(message);
    } finally {
      setUploadingResume(false);
    }
  };

  const effectiveRole = customRole.trim() || selectedRole;

  const handleStartInterview = async () => {
    if (!effectiveRole) {
      toast.error('Please select or enter a job role.');
      return;
    }

    setLoading(true);
    try {
      const difficultyConfig = DIFFICULTY_LEVELS.find(
        (d) => d.id === selectedDifficulty
      );
      const totalQuestions = difficultyConfig ? difficultyConfig.questions : 5;

      const data = await startInterview(
        effectiveRole,
        resumeText,
        totalQuestions,
        selectedCategory,
        selectedDifficulty
      );
      toast.success('Interview started!');
      navigate(`/interview/${data.interviewId}`, {
        state: { audio: data.audio },
      });
    } catch (error) {
      const message =
        error.response?.data?.message || 'Failed to start interview';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (step === 1 && !effectiveRole) {
      toast.error('Please select a role.');
      return;
    }
    setStep((prev) => Math.min(prev + 1, 3));
  };

  const handleBack = () => {
    setStep((prev) => Math.max(prev - 1, 1));
  };

  return (
    <div className="setup-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Configure Mock Interview</h1>
          <p className="page-subtitle">
            Choose your target role, interview category, difficulty, and optional resume.
          </p>
        </div>
      </div>

      <div className="setup-stepper">
        <div className={`stepper-item ${step >= 1 ? 'active' : ''}`}>
          <span>1</span> Job Role
        </div>
        <div className={`stepper-item ${step >= 2 ? 'active' : ''}`}>
          <span>2</span> Category &amp; Difficulty
        </div>
        <div className={`stepper-item ${step >= 3 ? 'active' : ''}`}>
          <span>3</span> Resume &amp; Launch
        </div>
      </div>

      <div className="card setup-card">
        {step === 1 && (
          <div className="setup-step">
            <h2 className="step-heading">
              <FiBriefcase /> Select Target Job Role
            </h2>
            <div className="roles-grid">
              {JOB_ROLES.map((role) => (
                <button
                  key={role}
                  type="button"
                  className={`choice-card ${
                    selectedRole === role && !customRole ? 'selected' : ''
                  }`}
                  onClick={() => {
                    setSelectedRole(role);
                    setCustomRole('');
                  }}
                >
                  {role}
                </button>
              ))}
            </div>

            <div className="form-group" style={{ marginTop: '20px' }}>
              <label className="form-label" htmlFor="custom-role">
                Or enter a custom role
              </label>
              <input
                id="custom-role"
                type="text"
                className="form-input"
                placeholder="e.g., Machine Learning Engineer, Cloud Architect..."
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="setup-step">
            <h2 className="step-heading">
              <FiLayers /> Interview Category
            </h2>
            <div className="options-grid-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`option-card ${selectedCategory === cat.id ? 'selected' : ''}`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  <strong>{cat.title}</strong>
                  <span>{cat.desc}</span>
                </button>
              ))}
            </div>

            <h2 className="step-heading" style={{ marginTop: '28px' }}>
              <FiSliders /> Difficulty Level
            </h2>
            <div className="options-grid-3">
              {DIFFICULTY_LEVELS.map((diff) => (
                <button
                  key={diff.id}
                  type="button"
                  className={`option-card ${selectedDifficulty === diff.id ? 'selected' : ''}`}
                  onClick={() => setSelectedDifficulty(diff.id)}
                >
                  <strong>{diff.label}</strong>
                  <span>{diff.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="setup-step">
            <h2 className="step-heading">
              <FiUploadCloud /> Upload Resume (Optional)
            </h2>
            <p className="step-desc">
              Upload a PDF resume to tailor questions to your projects, or skip and start
              immediately with role-based questions.
            </p>

            <label className="upload-dropzone">
              <input
                type="file"
                accept="application/pdf"
                onChange={handleResumeUpload}
                disabled={uploadingResume}
                hidden
              />
              <FiUploadCloud size={32} color="var(--primary)" />
              {uploadingResume ? (
                <span>Parsing PDF resume...</span>
              ) : resumeFileName ? (
                <span className="upload-success">
                  <FiCheckCircle /> Uploaded: <strong>{resumeFileName}</strong> (click to replace)
                </span>
              ) : (
                <span>Click to upload your PDF resume (max 5MB)</span>
              )}
            </label>

            <div className="summary-box">
              <h3>Session Summary</h3>
              <div className="summary-grid">
                <div>
                  <span>Role</span>
                  <strong>{effectiveRole}</strong>
                </div>
                <div>
                  <span>Category</span>
                  <strong>{selectedCategory}</strong>
                </div>
                <div>
                  <span>Difficulty</span>
                  <strong>{selectedDifficulty}</strong>
                </div>
                <div>
                  <span>Resume</span>
                  <strong>{resumeFileName || 'Not provided (using role profile)'}</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="setup-actions">
          {step > 1 ? (
            <button type="button" className="btn btn-secondary" onClick={handleBack}>
              <FiArrowLeft /> Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button type="button" className="btn btn-primary" onClick={handleNext}>
              Continue <FiArrowRight />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={handleStartInterview}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner spinner-sm" /> Preparing Interview...
                </>
              ) : (
                <>
                  Start Interview <FiArrowRight />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default InterviewSetupPage;
