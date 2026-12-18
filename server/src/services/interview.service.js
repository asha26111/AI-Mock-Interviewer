import Interview from '../models/Interview.model.js';
import { askGemini } from './gemini.service.js';
import { generateAudio } from './murf.service.js';
import { parseGeminiJSON } from '../utils/prompts.utils.js';
import {
  GENERATE_QUESTIONS_PROMPT,
  INTERVIEW_GREETING_PROMPT,
  FOLLOW_UP_PROMPT,
  FEEDBACK_PROMPT,
  EVALUATE_CODE_PROMPT,
  buildConversationHistory,
} from '../constants/prompts.js';
import {
  generateFallbackQuestions,
  generateFallbackGreeting,
  generateFallbackFollowUp,
  evaluateFallbackCode,
  generateFallbackFeedback,
} from './fallbackAi.service.js';

const tryGenerateAudio = async (text) => {
  if (!process.env.MURF_API_KEY) return null;
  try {
    return await generateAudio(text);
  } catch (audioError) {
    console.error('Audio generation failed, continuing without audio:', audioError.message);
    return null;
  }
};

export const startInterview = async (
  userId,
  role,
  resumeText = '',
  candidateName = 'Candidate',
  totalQuestions = 5,
  category = 'Technical',
  difficulty = 'Medium'
) => {
  let aiQuestions = null;
  let aiMode = 'gemini';

  const count = Math.max(2, Math.min(10, Number(totalQuestions) || 5));

  try {
    const questionsPrompt = GENERATE_QUESTIONS_PROMPT(
      role,
      resumeText || 'No resume provided. Tailor questions to the selected role, category, and difficulty.',
      count,
      category,
      difficulty
    );
    const questionsResponse = await askGemini(questionsPrompt);
    const parsed = parseGeminiJSON(questionsResponse);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error('Invalid questions array from Gemini');
    }
    aiQuestions = parsed.slice(0, count - 1);
  } catch (err) {
    console.warn('Using rule-based question fallback:', err.message);
    aiMode = 'rule-based';
    aiQuestions = generateFallbackQuestions(role, category, difficulty, count - 1);
  }

  const introQuestion = {
    text: "Tell me about yourself — your background, what you're currently working on, and what excites you about this role.",
    type: category === 'HR' ? 'hr' : 'behavioral',
    isCodeQuestion: false,
  };
  const questions = [introQuestion, ...aiQuestions];

  let greeting = '';
  if (aiMode === 'gemini') {
    try {
      const greetingPrompt = INTERVIEW_GREETING_PROMPT(role, candidateName);
      greeting = await askGemini(greetingPrompt);
    } catch (err) {
      aiMode = 'rule-based';
      greeting = generateFallbackGreeting(role, candidateName, category, difficulty);
    }
  } else {
    greeting = generateFallbackGreeting(role, candidateName, category, difficulty);
  }

  const interview = await Interview.create({
    userId,
    role,
    category,
    difficulty,
    aiMode,
    resumeText: resumeText || '',
    totalQuestions: questions.length,
    currentQuestion: 1,
    questions,
    status: 'in_progress',
    messages: [
      {
        role: 'interviewer',
        content: greeting,
        timestamp: new Date(),
      },
    ],
  });

  const audioBase64 = await tryGenerateAudio(greeting);
  interview.lastAudio = audioBase64 || '';
  await interview.save();

  return {
    interviewId: interview._id,
    greeting,
    currentQuestion: 1,
    totalQuestions: questions.length,
    question: introQuestion,
    category,
    difficulty,
    aiMode,
    audio: audioBase64,
  };
};

export const submitAnswer = async (interviewId, userId, answerText) => {
  const interview = await Interview.findOne({ _id: interviewId, userId });
  if (!interview) {
    const error = new Error('Interview not found');
    error.statusCode = 404;
    throw error;
  }
  if (interview.status === 'completed') {
    const error = new Error('Interview already completed');
    error.statusCode = 400;
    throw error;
  }

  interview.messages.push({
    role: 'candidate',
    content: answerText,
    timestamp: new Date(),
  });

  const nextQuestionIndex = interview.currentQuestion;
  if (nextQuestionIndex >= interview.questions.length) {
    await interview.save();

    const farewellText =
      'Thank you for completing the interview! I really enjoyed our conversation. Let me prepare your detailed feedback report.';
    const farewellAudio = await tryGenerateAudio(farewellText);

    return { isComplete: true, message: farewellText, audio: farewellAudio };
  }

  const conversationHistory = buildConversationHistory(interview.messages);
  const nextQuestion = interview.questions[nextQuestionIndex];

  let followUpResponse = '';
  try {
    const followUpPrompt = FOLLOW_UP_PROMPT(interview.role, conversationHistory, nextQuestion.text);
    followUpResponse = await askGemini(followUpPrompt);
  } catch (err) {
    console.warn('Using rule-based follow-up fallback:', err.message);
    interview.aiMode = 'rule-based';
    followUpResponse = generateFallbackFollowUp(answerText);
  }

  interview.messages.push({
    role: 'interviewer',
    content: followUpResponse,
    timestamp: new Date(),
  });

  interview.currentQuestion += 1;

  const spokenText = `${followUpResponse} ... ${nextQuestion.text}`;
  const audioBase64 = await tryGenerateAudio(spokenText);

  interview.lastAudio = audioBase64 || '';
  await interview.save();

  return {
    isComplete: false,
    response: followUpResponse,
    currentQuestion: interview.currentQuestion,
    totalQuestions: interview.totalQuestions,
    question: nextQuestion,
    aiMode: interview.aiMode,
    audio: audioBase64,
  };
};

export const submitCode = async (interviewId, userId, code, language) => {
  const interview = await Interview.findOne({ _id: interviewId, userId });
  if (!interview) {
    const error = new Error('Interview not found');
    error.statusCode = 404;
    throw error;
  }
  if (interview.status === 'completed') {
    const error = new Error('Interview already completed');
    error.statusCode = 400;
    throw error;
  }

  const questionIndex = interview.currentQuestion - 1;
  const question = interview.questions[questionIndex];
  const codeType = question?.codeType || 'write';

  let evaluation;
  try {
    const evalPrompt = EVALUATE_CODE_PROMPT(question?.text || '', code, language, codeType);
    const evalResponse = await askGemini(evalPrompt);
    evaluation = parseGeminiJSON(evalResponse);
  } catch (err) {
    console.warn('Using rule-based code evaluation fallback:', err.message);
    interview.aiMode = 'rule-based';
    evaluation = evaluateFallbackCode(question?.text || '', code, language, codeType);
  }

  interview.codeSubmissions.push({
    questionIndex,
    codeType,
    code,
    language,
    evaluation,
    timestamp: new Date(),
  });

  interview.messages.push({
    role: 'candidate',
    content: `[Code ${codeType} in ${language}] Score: ${evaluation.score}/100\n${code}`,
    timestamp: new Date(),
  });

  const nextQuestionIndex = interview.currentQuestion;
  if (nextQuestionIndex >= interview.questions.length) {
    await interview.save();

    const farewellText =
      'Thank you for completing the interview! I really enjoyed our conversation. Let me prepare your detailed feedback report.';
    const farewellAudio = await tryGenerateAudio(farewellText);

    return { evaluation, isComplete: true, audio: farewellAudio };
  }

  const conversationHistory = buildConversationHistory(interview.messages);
  const nextQuestion = interview.questions[nextQuestionIndex];

  let followUpResponse = '';
  try {
    const followUpPrompt = FOLLOW_UP_PROMPT(interview.role, conversationHistory, nextQuestion.text);
    followUpResponse = await askGemini(followUpPrompt);
  } catch (err) {
    interview.aiMode = 'rule-based';
    followUpResponse = generateFallbackFollowUp(code);
  }

  interview.messages.push({
    role: 'interviewer',
    content: followUpResponse,
    timestamp: new Date(),
  });

  interview.currentQuestion += 1;

  const spokenText = `${followUpResponse} ... ${nextQuestion.text}`;
  const audioBase64 = await tryGenerateAudio(spokenText);

  interview.lastAudio = audioBase64 || '';
  await interview.save();

  return {
    evaluation,
    isComplete: false,
    response: followUpResponse,
    currentQuestion: interview.currentQuestion,
    totalQuestions: interview.totalQuestions,
    question: nextQuestion,
    aiMode: interview.aiMode,
    audio: audioBase64,
  };
};

export const endInterview = async (interviewId, userId) => {
  const interview = await Interview.findOne({ _id: interviewId, userId });
  if (!interview) {
    const error = new Error('Interview not found');
    error.statusCode = 404;
    throw error;
  }

  if (interview.status === 'completed' && interview.feedback) {
    return {
      interviewId: interview._id,
      feedback: interview.feedback,
      overallScore: interview.overallScore,
      aiMode: interview.aiMode,
    };
  }

  const conversationHistory = buildConversationHistory(interview.messages);

  let codeSubmissionsSummary = '';
  if (interview.codeSubmissions.length > 0) {
    codeSubmissionsSummary = interview.codeSubmissions
      .map(
        (sub, i) =>
          `Submission ${i + 1} (${sub.language}):\n${sub.code}\nEvaluation: ${JSON.stringify(sub.evaluation)}`
      )
      .join('\n\n');
  }

  let feedback;
  try {
    const feedbackPrompt = FEEDBACK_PROMPT(
      interview.role,
      conversationHistory,
      codeSubmissionsSummary
    );
    const feedbackResponse = await askGemini(feedbackPrompt);
    feedback = parseGeminiJSON(feedbackResponse);
    feedback.evaluationMode = 'gemini';
  } catch (err) {
    console.warn('Using rule-based feedback fallback:', err.message);
    interview.aiMode = 'rule-based';
    feedback = generateFallbackFeedback(
      interview.role,
      interview.category,
      interview.difficulty,
      interview.messages,
      interview.codeSubmissions
    );
  }

  interview.feedback = feedback;
  interview.overallScore = feedback.overallScore || 0;
  interview.status = 'completed';
  await interview.save();

  return {
    interviewId: interview._id,
    feedback,
    overallScore: interview.overallScore,
    aiMode: interview.aiMode,
  };
};

export const getInterviewById = async (interviewId, userId) => {
  const interview = await Interview.findOne({ _id: interviewId, userId }).select('-__v');
  if (!interview) {
    const error = new Error('Interview not found');
    error.statusCode = 404;
    throw error;
  }
  return interview;
};
