import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  FiSend,
  FiCode,
  FiMessageSquare,
  FiFlag,
  FiCpu,
  FiCheckCircle,
} from 'react-icons/fi';
import {
  getInterview,
  submitTextAnswer,
  transcribeAudio,
  submitCode,
  endInterview,
} from '../../services/interviewService';
import AudioPlayer from '../../components/AudioPlayer';
import CodeEditor from '../../components/CodeEditor';
import VoiceRecorder from '../../components/VoiceRecorder';
import toast from '../../utils/toast';
import './index.css';

const STATE_SPEAKING = 'speaking';
const STATE_LISTENING = 'listening';
const STATE_THINKING = 'thinking';
const STATE_FAREWELL = 'farewell';

function InterviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [interviewMeta, setInterviewMeta] = useState({
    role: '',
    category: 'Technical',
    difficulty: 'Medium',
    aiMode: 'gemini',
  });
  const [currentQuestionNum, setCurrentQuestionNum] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [interviewerText, setInterviewerText] = useState('');
  const [interviewerState, setInterviewerState] = useState(STATE_LISTENING);
  const [currentAudio, setCurrentAudio] = useState(null);
  const [audioKey, setAudioKey] = useState(0);

  const [textAnswer, setTextAnswer] = useState('');
  const [code, setCode] = useState('');
  const [codeLanguage, setCodeLanguage] = useState('javascript');
  const [codeEvaluation, setCodeEvaluation] = useState(null);
  const [farewellMessage, setFarewellMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [ending, setEnding] = useState(false);

  useEffect(() => {
    const loadInterview = async () => {
      try {
        const data = await getInterview(id);
        if (data.status === 'completed' && data.feedback) {
          navigate(`/feedback/${id}`, { replace: true });
          return;
        }

        setInterviewMeta({
          role: data.role,
          category: data.category || 'Technical',
          difficulty: data.difficulty || 'Medium',
          aiMode: data.aiMode || 'gemini',
        });
        setCurrentQuestionNum(data.currentQuestion);
        setTotalQuestions(data.totalQuestions);

        if (data.questions && data.questions.length > 0) {
          const qIndex = data.currentQuestion - 1;
          const activeQ = data.questions[qIndex] || data.questions[0];
          setCurrentQuestion(activeQ);
          if (activeQ?.codeLanguage) {
            setCodeLanguage(activeQ.codeLanguage);
          }
          if (activeQ?.codeSnippet && activeQ.codeType === 'fix') {
            setCode(activeQ.codeSnippet);
          }
        }

        const interviewerMsgs = (data.messages || []).filter(
          (m) => m.role === 'interviewer'
        );
        if (data.currentQuestion === 1 && interviewerMsgs.length >= 1) {
          setInterviewerText(interviewerMsgs[0].content);
        } else if (interviewerMsgs.length > 0) {
          setInterviewerText(interviewerMsgs[interviewerMsgs.length - 1].content);
        }

        if (data.currentQuestion === 1) {
          const audio = location.state?.audio || data.lastAudio;
          if (audio) {
            setCurrentAudio(audio);
            setInterviewerState(STATE_SPEAKING);
          } else {
            setInterviewerState(STATE_LISTENING);
          }
        } else {
          setInterviewerState(STATE_LISTENING);
        }
      } catch (error) {
        toast.error('Failed to load interview');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    loadInterview();
  }, [id, navigate, location.state]);

  const handleAudioEnded = () => {
    if (interviewerState === STATE_FAREWELL) return;
    setInterviewerState(STATE_LISTENING);
  };

  const resetAnswerFields = (nextQ) => {
    setTextAnswer('');
    setCodeEvaluation(null);
    if (nextQ?.codeLanguage) {
      setCodeLanguage(nextQ.codeLanguage);
    }
    if (nextQ?.codeSnippet && nextQ.codeType === 'fix') {
      setCode(nextQ.codeSnippet);
    } else {
      setCode('');
    }
  };

  const processAnswerResult = (result) => {
    if (result.aiMode) {
      setInterviewMeta((prev) => ({ ...prev, aiMode: result.aiMode }));
    }

    if (result.isComplete) {
      const farewellText =
        'Thank you for completing the interview! Preparing your detailed feedback report...';
      setFarewellMessage(farewellText);
      setInterviewerState(STATE_FAREWELL);

      if (result.audio) {
        setTimeout(() => {
          setCurrentAudio(result.audio);
          setAudioKey((prev) => prev + 1);
        }, 100);
        setTimeout(() => handleEndInterview(), 3500);
      } else {
        setTimeout(() => handleEndInterview(), 1200);
      }
      return;
    }

    setInterviewerText(result.response);
    setCurrentQuestionNum(result.currentQuestion);
    setCurrentQuestion(result.question);
    setCurrentAudio(result.audio);
    setAudioKey((prev) => prev + 1);
    resetAnswerFields(result.question);

    setInterviewerState(result.audio ? STATE_SPEAKING : STATE_LISTENING);
  };

  const submitAndProcess = async (answerText) => {
    setSubmitting(true);
    setInterviewerState(STATE_THINKING);
    try {
      const result = await submitTextAnswer(id, answerText);
      processAnswerResult(result);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit answer');
      setInterviewerState(STATE_LISTENING);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecordingComplete = async (audioBlob) => {
    setSubmitting(true);
    setInterviewerState(STATE_THINKING);
    try {
      const data = await transcribeAudio(audioBlob);
      const answerText =
        data.text && !data.text.startsWith('[')
          ? data.text
          : 'The candidate provided a verbal response.';

      const result = await submitTextAnswer(id, answerText);
      processAnswerResult(result);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Voice transcription failed. Try typing your answer.');
      setInterviewerState(STATE_LISTENING);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitText = () => {
    if (!textAnswer.trim()) return toast.error('Please type your answer.');
    submitAndProcess(textAnswer.trim());
  };

  const handleSubmitCode = async () => {
    if (!code.trim()) return toast.error('Please write some code or explanation.');
    setSubmitting(true);
    setInterviewerState(STATE_THINKING);
    try {
      const result = await submitCode(id, code, codeLanguage);
      setCodeEvaluation(result.evaluation);
      toast.success(`Code evaluated: ${result.evaluation.score}/100`);

      if (result.isComplete) {
        setFarewellMessage(
          'Thank you for completing the interview! Preparing your detailed feedback report...'
        );
        setInterviewerState(STATE_FAREWELL);
        setTimeout(() => handleEndInterview(), 1800);
        return;
      }

      setTimeout(() => processAnswerResult(result), 1800);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to evaluate code');
      setInterviewerState(STATE_LISTENING);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEndInterview = async () => {
    setEnding(true);
    try {
      await endInterview(id);
      navigate(`/feedback/${id}`, { replace: true });
    } catch (error) {
      toast.error('Failed to generate feedback');
      setEnding(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner" />
        <span>Loading interview room...</span>
      </div>
    );
  }

  const progressPct = Math.round((currentQuestionNum / Math.max(1, totalQuestions)) * 100);

  return (
    <div className="interview-room">
      <AudioPlayer
        key={audioKey}
        audioBase64={currentAudio}
        autoPlay={Boolean(currentAudio)}
        onEnded={handleAudioEnded}
      />

      <div className="interview-topbar">
        <div className="interview-meta-group">
          <h1 className="interview-role-title">{interviewMeta.role}</h1>
          <div className="interview-badges">
            <span className="badge badge-primary">{interviewMeta.category}</span>
            <span className="badge badge-neutral">{interviewMeta.difficulty}</span>
            <span className="badge badge-neutral">
              <FiCpu /> {interviewMeta.aiMode === 'gemini' ? 'Gemini AI' : 'Rule-Based Evaluator'}
            </span>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={handleEndInterview}
          disabled={ending || submitting}
        >
          <FiFlag /> {ending ? 'Generating Report...' : 'End & Get Feedback'}
        </button>
      </div>

      <div className="progress-card">
        <div className="progress-labels">
          <span>
            Question <strong>{currentQuestionNum}</strong> of <strong>{totalQuestions}</strong>
          </span>
          <span>{progressPct}% complete</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {interviewerState === STATE_FAREWELL ? (
        <div className="card farewell-card">
          <FiCheckCircle size={40} color="var(--success)" />
          <h2>Interview Complete!</h2>
          <p>{farewellMessage}</p>
          <div className="spinner" />
        </div>
      ) : (
        <div className="interview-workspace">
          {interviewerText && (
            <div className="interviewer-bubble">
              <div className="interviewer-avatar">AI</div>
              <div>
                <span className="interviewer-name">
                  Interviewer{' '}
                  {interviewerState === STATE_THINKING && '· Thinking...'}
                  {interviewerState === STATE_SPEAKING && '· Speaking...'}
                </span>
                <p>{interviewerText}</p>
              </div>
            </div>
          )}

          <div className="card question-card">
            <div className="question-header">
              <span className="badge badge-primary">
                {currentQuestion?.isCodeQuestion ? <FiCode /> : <FiMessageSquare />}
                {currentQuestion?.isCodeQuestion
                  ? `Coding Challenge (${currentQuestion.codeType || 'write'})`
                  : `${currentQuestion?.type || 'Interview'} Question`}
              </span>
            </div>

            <h2 className="question-text">
              {currentQuestion?.text || 'Tell me about yourself.'}
            </h2>

            {currentQuestion?.codeSnippet && currentQuestion?.codeType === 'explain' && (
              <pre className="code-snippet-box">
                <code>{currentQuestion.codeSnippet}</code>
              </pre>
            )}
          </div>

          <div className="card answer-card">
            {currentQuestion?.isCodeQuestion ? (
              <div className="code-answer-section">
                <div className="code-toolbar">
                  <label htmlFor="code-lang" className="form-label" style={{ margin: 0 }}>
                    Language
                  </label>
                  <select
                    id="code-lang"
                    className="form-select code-lang-select"
                    value={codeLanguage}
                    onChange={(e) => setCodeLanguage(e.target.value)}
                    disabled={submitting}
                  >
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                  </select>
                </div>

                {currentQuestion.codeType === 'explain' ? (
                  <textarea
                    rows={5}
                    className="form-textarea"
                    placeholder="Explain what this code does, its output, and time/space complexity..."
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    disabled={submitting}
                  />
                ) : (
                  <CodeEditor
                    value={code}
                    onChange={setCode}
                    language={codeLanguage}
                    readOnly={submitting}
                  />
                )}

                {codeEvaluation && (
                  <div className="code-eval-box">
                    <strong>Score: {codeEvaluation.score}/100</strong>
                    <p>{codeEvaluation.feedback}</p>
                    {codeEvaluation.suggestions && (
                      <p className="eval-suggestion">Tip: {codeEvaluation.suggestions}</p>
                    )}
                  </div>
                )}

                <div className="answer-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSubmitCode}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner spinner-sm" /> Evaluating...
                      </>
                    ) : (
                      <>
                        <FiSend /> Submit Solution
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-answer-section">
                <label htmlFor="answer-textarea" className="form-label">
                  Your Answer
                </label>
                <textarea
                  id="answer-textarea"
                  rows={5}
                  className="form-textarea"
                  placeholder="Type your response here... Tip: Use concrete examples and the STAR method for behavioral questions."
                  value={textAnswer}
                  onChange={(e) => setTextAnswer(e.target.value)}
                  disabled={submitting}
                />

                <div className="answer-footer">
                  <VoiceRecorder
                    onRecordingComplete={handleRecordingComplete}
                    disabled={submitting}
                  />

                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSubmitText}
                    disabled={submitting || !textAnswer.trim()}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner spinner-sm" /> Submitting...
                      </>
                    ) : (
                      <>
                        <FiSend /> Submit Answer
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default InterviewPage;
