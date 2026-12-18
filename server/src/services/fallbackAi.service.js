const QUESTION_BANK = {
  Technical: {
    Easy: [
      {
        text: 'Explain the difference between synchronous and asynchronous execution in your primary programming language.',
        type: 'technical',
        isCodeQuestion: false,
      },
      {
        text: 'What is a RESTful API, and how do GET, POST, PUT, and DELETE methods differ?',
        type: 'technical',
        isCodeQuestion: false,
      },
      {
        text: 'Write a function that takes an array of numbers and returns the sum of all even numbers.',
        type: 'technical',
        isCodeQuestion: true,
        codeType: 'write',
        codeLanguage: 'javascript',
      },
      {
        text: 'What is the purpose of version control (Git), and how do you resolve a merge conflict?',
        type: 'technical',
        isCodeQuestion: false,
      },
      {
        text: 'This function is supposed to reverse a string, but it has a bug. Find and fix it.',
        type: 'technical',
        isCodeQuestion: true,
        codeType: 'fix',
        codeLanguage: 'javascript',
        codeSnippet: 'function reverseString(str) {\n  return str.split("").join("");\n}',
      },
    ],
    Medium: [
      {
        text: 'How do you optimize database queries when an application starts experiencing slow read performance?',
        type: 'technical',
        isCodeQuestion: false,
      },
      {
        text: 'Explain how authentication with JWT works and what security precautions you take when storing tokens.',
        type: 'technical',
        isCodeQuestion: false,
      },
      {
        text: 'Write a function to check whether two strings are valid anagrams of each other.',
        type: 'technical',
        isCodeQuestion: true,
        codeType: 'write',
        codeLanguage: 'javascript',
      },
      {
        text: 'Explain what this code does and what its time complexity is.',
        type: 'technical',
        isCodeQuestion: true,
        codeType: 'explain',
        codeLanguage: 'javascript',
        codeSnippet:
          'function hasDuplicate(nums) {\n  const seen = new Set();\n  for (const n of nums) {\n    if (seen.has(n)) return true;\n    seen.add(n);\n  }\n  return false;\n}',
      },
      {
        text: 'Describe a challenging technical bug you diagnosed recently and the steps you took to isolate the root cause.',
        type: 'technical',
        isCodeQuestion: false,
      },
    ],
    Hard: [
      {
        text: 'How would you design a rate limiter for a distributed API gateway handling thousands of requests per second?',
        type: 'technical',
        isCodeQuestion: false,
      },
      {
        text: 'Explain the trade-offs between eventual consistency and strong consistency in distributed data stores.',
        type: 'technical',
        isCodeQuestion: false,
      },
      {
        text: 'Implement a debounce function in JavaScript that delays invoking a callback until after a wait period has elapsed.',
        type: 'technical',
        isCodeQuestion: true,
        codeType: 'write',
        codeLanguage: 'javascript',
      },
      {
        text: 'How do you prevent N+1 query problems, memory leaks, and race conditions in production web services?',
        type: 'technical',
        isCodeQuestion: false,
      },
      {
        text: 'This LRU-style cache helper has a subtle bug when updating existing keys. Find and fix it.',
        type: 'technical',
        isCodeQuestion: true,
        codeType: 'fix',
        codeLanguage: 'javascript',
        codeSnippet:
          'function putCache(map, key, val, limit = 3) {\n  if (map.size >= limit) {\n    const firstKey = map.keys().next().value;\n    map.delete(firstKey);\n  }\n  map.set(key, val);\n}',
      },
    ],
  },
  HR: {
    Easy: [
      {
        text: 'What motivated you to apply for this role, and what do you know about our industry?',
        type: 'hr',
        isCodeQuestion: false,
      },
      {
        text: 'What are your greatest professional strengths, and how have they helped you in past projects?',
        type: 'hr',
        isCodeQuestion: false,
      },
      {
        text: 'Where do you see your career progressing over the next two to three years?',
        type: 'hr',
        isCodeQuestion: false,
      },
      {
        text: 'What type of work environment and team culture helps you do your best work?',
        type: 'hr',
        isCodeQuestion: false,
      },
      {
        text: 'What is one skill you are actively working to improve right now, and how are you practicing it?',
        type: 'hr',
        isCodeQuestion: false,
      },
    ],
    Medium: [
      {
        text: 'Why are you looking for a new opportunity right now, and what are your top priorities in your next role?',
        type: 'hr',
        isCodeQuestion: false,
      },
      {
        text: 'Tell me about a time you received constructive criticism. How did you respond and apply it?',
        type: 'hr',
        isCodeQuestion: false,
      },
      {
        text: 'How do you balance multiple competing deadlines when everything feels urgent?',
        type: 'hr',
        isCodeQuestion: false,
      },
      {
        text: 'What would your previous teammates or manager say is your biggest contribution to the team?',
        type: 'hr',
        isCodeQuestion: false,
      },
      {
        text: 'How do you handle a situation where you disagree with a decision made by leadership?',
        type: 'hr',
        isCodeQuestion: false,
      },
    ],
    Hard: [
      {
        text: 'Describe a major career setback or failed project. What did you own, and how did it change how you work?',
        type: 'hr',
        isCodeQuestion: false,
      },
      {
        text: 'How do you evaluate trade-offs between shipping quickly and maintaining long-term quality when stakeholders push for speed?',
        type: 'hr',
        isCodeQuestion: false,
      },
      {
        text: 'Tell me about a time you had to influence cross-functional stakeholders without formal authority.',
        type: 'hr',
        isCodeQuestion: false,
      },
      {
        text: 'If you joined our team tomorrow, what would your 30-60-90 day plan look like to create measurable impact?',
        type: 'hr',
        isCodeQuestion: false,
      },
      {
        text: 'What ethical or professional dilemma have you faced at work, and how did you navigate it?',
        type: 'hr',
        isCodeQuestion: false,
      },
    ],
  },
  Behavioral: {
    Easy: [
      {
        text: 'Tell me about a project you are proud of. What was your specific role and what was the outcome?',
        type: 'behavioral',
        isCodeQuestion: false,
      },
      {
        text: 'Describe a time you had to learn a new tool or technology quickly to complete a task.',
        type: 'behavioral',
        isCodeQuestion: false,
      },
      {
        text: 'Give an example of how you collaborated with a teammate to solve a problem.',
        type: 'behavioral',
        isCodeQuestion: false,
      },
      {
        text: 'Tell me about a time you noticed a small problem before it became a big issue.',
        type: 'behavioral',
        isCodeQuestion: false,
      },
      {
        text: 'How do you stay organized and keep track of your commitments during busy weeks?',
        type: 'behavioral',
        isCodeQuestion: false,
      },
    ],
    Medium: [
      {
        text: 'Tell me about a time you had a disagreement with a teammate. How did you resolve it?',
        type: 'behavioral',
        isCodeQuestion: false,
      },
      {
        text: 'Describe a situation where requirements changed mid-project. How did you adapt?',
        type: 'behavioral',
        isCodeQuestion: false,
      },
      {
        text: 'Share an example of a time you took ownership of a mistake and what you did to fix it.',
        type: 'behavioral',
        isCodeQuestion: false,
      },
      {
        text: 'Tell me about a time you helped unblock or mentor someone else on your team.',
        type: 'behavioral',
        isCodeQuestion: false,
      },
      {
        text: 'Describe a situation where you had to make a decision with incomplete information.',
        type: 'behavioral',
        isCodeQuestion: false,
      },
    ],
    Hard: [
      {
        text: 'Tell me about a high-stakes situation where you had to deliver under intense pressure and ambiguity.',
        type: 'behavioral',
        isCodeQuestion: false,
      },
      {
        text: 'Describe a time you challenged the status quo and drove a process or architecture improvement.',
        type: 'behavioral',
        isCodeQuestion: false,
      },
      {
        text: 'Give an example of managing conflict between two stakeholders with opposing goals.',
        type: 'behavioral',
        isCodeQuestion: false,
      },
      {
        text: 'Tell me about the most complex cross-team initiative you led or contributed to, and how you aligned everyone.',
        type: 'behavioral',
        isCodeQuestion: false,
      },
      {
        text: 'Describe a time you had to deliver difficult news or push back on an unrealistic commitment.',
        type: 'behavioral',
        isCodeQuestion: false,
      },
    ],
  },
};

export const generateFallbackQuestions = (role, category = 'Technical', difficulty = 'Medium', count = 4) => {
  const safeDifficulty = ['Easy', 'Medium', 'Hard'].includes(difficulty) ? difficulty : 'Medium';

  let pool = [];
  if (category === 'Mixed') {
    pool = [
      ...(QUESTION_BANK.Behavioral[safeDifficulty] || []).slice(0, 2),
      ...(QUESTION_BANK.Technical[safeDifficulty] || []).slice(0, 3),
      ...(QUESTION_BANK.HR[safeDifficulty] || []).slice(0, 2),
    ];
  } else {
    const catBank = QUESTION_BANK[category] || QUESTION_BANK.Technical;
    pool = [...(catBank[safeDifficulty] || catBank.Medium)];
  }

  // Personalize first role question if appropriate
  const selected = pool.slice(0, Math.max(1, count)).map((q, idx) => {
    if (idx === 0 && !q.isCodeQuestion) {
      return {
        ...q,
        text: q.text.replace('this role', `the ${role} role`),
      };
    }
    return { ...q };
  });

  return selected;
};

export const generateFallbackGreeting = (role, candidateName, category, difficulty) => {
  return `Hello ${candidateName}! Welcome to your ${difficulty} ${category} mock interview for the ${role} position. Take your time with each question and explain your thought process clearly. Let's start with the basics — tell me about yourself.`;
};

export const generateFallbackFollowUp = (answerText) => {
  const wordCount = (answerText || '').trim().split(/\s+/).filter(Boolean).length;
  if (wordCount < 12) {
    return 'Thank you for sharing that brief response. Expanding with specific examples can make your answers even stronger. Let us move on to the next question.';
  }
  if (wordCount < 35) {
    return 'Thanks for explaining your perspective on that. That gives a clear overview. Let us continue to the next question.';
  }
  return 'Thank you for the thorough and structured explanation — I appreciate the concrete details you shared. Let us move on to the next question.';
};

export const evaluateFallbackCode = (question, code, language, codeType) => {
  const trimmed = (code || '').trim();
  const lines = trimmed.split('\n').filter((l) => l.trim().length > 0);
  const hasFunction = /function\s+\w+|=>|def\s+\w+|class\s+\w+/.test(trimmed);
  const hasReturn = /\breturn\b/.test(trimmed);
  const hasLogic = /\bif\b|\bfor\b|\bwhile\b|\.filter\(|\.map\(|\.reduce\(|Set\(|Map\(/.test(trimmed);

  let score = 45;
  if (lines.length >= 2) score += 15;
  if (hasFunction) score += 15;
  if (hasReturn) score += 10;
  if (hasLogic) score += 10;
  if (trimmed.length > 80) score += 5;
  score = Math.min(95, score);

  if (codeType === 'explain') {
    const words = trimmed.split(/\s+/).filter(Boolean).length;
    score = Math.min(92, Math.max(40, 40 + words * 2));
    return {
      isCorrect: score >= 60,
      score,
      feedback: `Rule-based evaluation (${language}): Your explanation has ${words} words and ${score >= 70 ? 'covers the main logic well' : 'could be expanded with time/space complexity details'}.`,
      suggestions: 'Include time complexity, space complexity, and edge-case behavior in code explanations.',
    };
  }

  return {
    isCorrect: score >= 65,
    score,
    feedback: `Rule-based evaluation (${language}): Submitted ${lines.length} non-empty lines. ${hasFunction ? 'Includes function structure. ' : 'Consider wrapping logic in a named function. '}${hasReturn ? 'Includes a return statement.' : 'Make sure your solution returns the expected value.'}`,
    suggestions: 'Test your solution against empty inputs, boundary values, and large datasets, and mention time/space complexity.',
  };
};

export const generateFallbackFeedback = (role, category, difficulty, messages, codeSubmissions) => {
  const candidateAnswers = (messages || []).filter((m) => m.role === 'candidate');
  const totalAnswers = candidateAnswers.length || 1;
  const wordCounts = candidateAnswers.map((m) =>
    (m.content || '').trim().split(/\s+/).filter(Boolean).length
  );
  const avgWords = wordCounts.reduce((a, b) => a + b, 0) / totalAnswers;

  const combinedText = candidateAnswers.map((m) => m.content || '').join(' ').toLowerCase();
  const starSignals = ['situation', 'task', 'action', 'result', 'achieved', 'improved', 'built', 'led', 'designed', 'resolved'].filter(
    (kw) => combinedText.includes(kw)
  ).length;
  const techSignals = ['api', 'database', 'react', 'node', 'async', 'cache', 'index', 'complexity', 'test', 'security', 'token', 'algorithm', 'state', 'component'].filter(
    (kw) => combinedText.includes(kw)
  ).length;

  const commScore = Math.min(94, Math.max(45, Math.round(48 + avgWords * 0.9)));
  const techScore =
    codeSubmissions && codeSubmissions.length > 0
      ? Math.round(
          codeSubmissions.reduce((s, c) => s + (c.evaluation?.score || 70), 0) / codeSubmissions.length
        )
      : Math.min(92, Math.max(48, Math.round(52 + techSignals * 6 + avgWords * 0.35)));
  const problemScore = Math.min(92, Math.max(48, Math.round(50 + starSignals * 5 + avgWords * 0.45)));
  const codeScore =
    codeSubmissions && codeSubmissions.length > 0
      ? Math.round(
          codeSubmissions.reduce((s, c) => s + (c.evaluation?.score || 70), 0) / codeSubmissions.length
        )
      : Math.min(88, Math.max(55, Math.round(55 + techSignals * 4)));
  const confidenceScore = Math.min(93, Math.max(50, Math.round(52 + avgWords * 0.7)));

  const overallScore = Math.round(
    (commScore + techScore + problemScore + codeScore + confidenceScore) / 5
  );

  const strengths = [];
  if (avgWords >= 25) {
    strengths.push(`You provided detailed responses averaging ${Math.round(avgWords)} words per answer.`);
  } else {
    strengths.push('You answered every prompt concisely and stayed focused on the questions.');
  }
  if (starSignals >= 2) {
    strengths.push('You used action-oriented and outcome-focused language when describing your experience.');
  }
  if (techSignals >= 2) {
    strengths.push(`You incorporated relevant technical terminology suited for a ${role} interview.`);
  }
  if (strengths.length < 2) {
    strengths.push(`You completed the ${difficulty} ${category} interview session for ${role} from start to finish.`);
  }

  const areasOfImprovement = [];
  if (avgWords < 25) {
    areasOfImprovement.push('Expand your answers with concrete examples using the STAR method (Situation, Task, Action, Result).');
  }
  if (starSignals < 2) {
    areasOfImprovement.push('Quantify your impact with measurable outcomes (e.g., latency reduced, users served, bugs resolved).');
  }
  if (category === 'Technical' && techSignals < 3) {
    areasOfImprovement.push('Discuss trade-offs, edge cases, and system constraints more explicitly in technical answers.');
  }
  if (areasOfImprovement.length < 2) {
    areasOfImprovement.push('Continue practicing timed responses to sharpen clarity and structure under interview pressure.');
  }

  return {
    overallScore,
    evaluationMode: 'rule-based',
    categoryScores: {
      communicationSkills: {
        score: commScore,
        comment: `Rule-based analysis: Your answers averaged ${Math.round(avgWords)} words. ${avgWords >= 25 ? 'Good depth and clarity.' : 'Adding more context and examples will strengthen communication.'}`,
      },
      technicalKnowledge: {
        score: techScore,
        comment: `Rule-based analysis: Detected ${techSignals} domain/technical concepts across your responses for ${role}.`,
      },
      problemSolving: {
        score: problemScore,
        comment: `Rule-based analysis: Evaluated structured reasoning and outcome framing (${starSignals} STAR-method indicators found).`,
      },
      codeQuality: {
        score: codeScore,
        comment:
          codeSubmissions && codeSubmissions.length > 0
            ? `Rule-based analysis: Evaluated ${codeSubmissions.length} code submission(s) for structure, logic, and completeness.`
            : 'Rule-based analysis: No code editor submissions were required in this session.',
      },
      confidence: {
        score: confidenceScore,
        comment: 'Rule-based analysis: Assessed based on response completeness and directness.',
      },
    },
    strengths,
    areasOfImprovement,
    finalAssessment: `Rule-based assessment (offline fallback): You completed the ${difficulty} ${category} mock interview for ${role} with an overall score of ${overallScore}/100. Focus on structured STAR examples and explicit trade-off explanations to push your score even higher.`,
  };
};
