import {
  AIProvider,
  AIProviderStatus,
  CodeReviewInput,
  CodeReviewOutput,
  GDTurnInput,
  InterviewEvalOutput,
  InterviewTurnInput,
  InterviewTurnOutput,
  MentorChatInput,
} from './AIProvider';

export class DemoAIProvider implements AIProvider {
  private reason: string;

  constructor(reason = 'Running in deterministic Demo Mode (no live LLM API key configured)') {
    this.reason = reason;
  }

  getStatus(): AIProviderStatus {
    return {
      providerName: 'demo',
      isDemoMode: true,
      label: this.reason,
    };
  }

  async chatMentor(input: MentorChatInput): Promise<{ reply: string; isDemoMode: boolean }> {
    const q = input.message.toLowerCase();
    const role = input.roleTitle || 'Software Engineer';
    const skillsList = input.skills.length > 0 ? input.skills.slice(0, 5).join(', ') : 'Core Programming & Problem Solving';
    const weaknessHint =
      input.weaknesses.length > 0
        ? `Based on your recorded profile, prioritize strengthening: ${input.weaknesses.slice(0, 2).join(' and ')}.`
        : 'Complete an initial skill assessment so I can pinpoint your exact weak areas.';

    let advice = `[Demo Mode] For your target role (${role}), your current readiness score is ${input.readinessScore}%. Recorded skills: ${skillsList}. ${weaknessHint}`;

    if (q.includes('which it role') || q.includes('role should')) {
      advice = `[Demo Mode] Role Fit Analysis based on your skills (${skillsList}):\n• Best immediate fit: ${role}.\n• Strong adjacent roles: Backend Developer, Full Stack Engineer.\n• Next step: Check the Domains & Roles explorer to compare skill gaps and salary ranges.`;
    } else if (q.includes('roadmap') || q.includes('learn today') || q.includes('study') || q.includes('next')) {
      advice = `[Demo Mode] Today's Action Plan for ${role}:\n1. Solve 2 medium DSA problems in the Coding Arena.\n2. Complete one 15-minute Aptitude or Technical MCQ drill.\n3. Practice explaining your top project architecture using the STAR method in the AI Video Interview studio.\n${weaknessHint}`;
    } else if (q.includes('coding') || q.includes('dsa')) {
      advice = `[Demo Mode] How to Improve Coding for Placements:\n• Focus on Hashing, Two Pointers, Sliding Window, and Dynamic Programming.\n• After submitting code in the Coding Arena, read the AI Code Review complexity & edge-case feedback carefully.`;
    } else if (q.includes('aptitude') || q.includes('failing')) {
      advice = `[Demo Mode] Improving Aptitude Accuracy:\n• Identify which topic pulls your score down (e.g., Time & Work, Probability, Number Systems) from your Topic Breakdown.\n• Practice 10 untimed questions per weak topic first, then switch to 15-minute timed drills.`;
    } else if (q.includes('java') || q.includes('interview')) {
      advice = `[Demo Mode] Java & Technical Interview Prep for ${role}:\n• Master OOP principles, Collections internal working (HashMap, ConcurrentHashMap), Exception Handling, and SQL Indexing.\n• Practice with the "Strict Interview Panel" or "Technical Interviewer" persona in the Live Interview Studio.`;
    } else if (q.includes('resume') || q.includes('missing')) {
      advice = `[Demo Mode] Resume & Skill Gap Action:\n• Upload your latest PDF/DOCX resume in Resume Intelligence and paste a target JD.\n• Quantify your projects (e.g., "Reduced API latency by 35%") and add any missing core skills.`;
    }

    return { reply: advice, isDemoMode: true };
  }

  async generateInterviewTurn(input: InterviewTurnInput): Promise<InterviewTurnOutput> {
    const aiTurns = input.history.filter((m) => m.sender === 'ai').length;
    const role = input.roleTitle || 'Software Engineer';
    const companyContext = input.companyName ? ` at ${input.companyName}` : '';

    const personaGreetings: Record<string, string> = {
      friendly_coach: `Hi! I'm your Friendly Communication Coach. Let's have a relaxed conversation to sharpen your clarity and confidence for ${role} roles. To start, tell me about yourself and what excites you about technology?`,
      strict_panel: `Good day. We are a Strict Technical & Hiring Panel evaluating candidates for ${role}${companyContext}. Keep your answers precise, structured, and backed by metrics. Introduce yourself and your most complex engineering project in 60 seconds.`,
      gd_moderator: `Welcome! I am your Group Discussion Moderator. Let's practice structured argumentation for ${role} campus placements. Share your opening stance on: "Should freshers focus more on CS fundamentals or AI tools?"`,
      english_trainer: `Hello! I am your English Communication Trainer. Today we will focus on grammar, sentence construction, and professional vocabulary. Please describe your final-year or favorite academic project in 4–5 clear sentences.`,
    };

    if (aiTurns === 0) {
      const greeting =
        personaGreetings[input.type] ||
        `Hello! I am your CAREERAI ${input.type.toUpperCase()} Interviewer. Welcome to this simulated ${role} interview${companyContext}. Could you briefly introduce yourself and walk me through one technical project you are most proud of?`;
      return {
        reply: `[Demo Mode] ${greeting}`,
        questionTopic: 'Introduction & Opening',
        evaluationNote: 'Session started.',
        nextDifficulty: input.difficulty as 'easy' | 'medium' | 'hard',
        isClosing: false,
        isDemoMode: true,
      };
    }

    const answerLen = (input.studentLatestAnswer || '').trim().split(/\s+/).length;
    const qualityNote =
      answerLen >= 25
        ? 'Detailed response with good context.'
        : answerLen >= 10
          ? 'Concise answer; consider adding concrete examples or trade-offs.'
          : 'Very brief response; elaborate on reasoning in real interviews.';

    const questionBank: Record<string, { topic: string; prompt: string }[]> = {
      technical: [
        {
          topic: 'Data Structures & Complexity',
          prompt: `In ${role} roles, choosing the right data structure is critical. Compare a HashMap vs. a Balanced Binary Search Tree in terms of lookup time, ordering, and memory overhead.`,
        },
        {
          topic: 'Database & Indexing',
          prompt: `Suppose a query filtering by (status, createdAt) on a 10-million-row table is slow. How do B+ Tree indexes speed up reads, and what write trade-offs do they introduce?`,
        },
        {
          topic: 'System Design & Scalability',
          prompt: `If your application suddenly receives 10x traffic spikes during campus placements, what bottlenecks would you check first across the API server, database, and caching layer?`,
        },
      ],
      strict_panel: [
        {
          topic: 'Failure & Debugging',
          prompt: `Tell us about a critical bug or production failure you caused or debugged. What was the root cause, and how did you prevent recurrence?`,
        },
        {
          topic: 'Architecture Trade-offs',
          prompt: `Why did you choose your project's database and backend stack over alternatives? Be specific about consistency and latency.`,
        },
        {
          topic: 'Algorithmic Optimization',
          prompt: `How would you optimize an O(n^2) search over 1 million records down to O(n) or O(log n)?`,
        },
      ],
      communication: [
        {
          topic: 'Clarity & Structure',
          prompt: `Good point. Now explain a complex technical concept—like REST APIs or Asynchronous Programming—as if you are speaking to a non-technical stakeholder.`,
        },
        {
          topic: 'Professional Disagreeing',
          prompt: `Imagine a senior teammate proposes a solution you believe has a security flaw. How would you voice your concern professionally?`,
        },
        {
          topic: 'Concise Summarization',
          prompt: `Summarize your key strengths for a ${role} role in exactly three crisp sentences.`,
        },
      ],
      hr: [
        {
          topic: 'Conflict Resolution & Teamwork',
          prompt: `Tell me about a time you disagreed with a teammate on a project decision. How did you handle it and what was the outcome?`,
        },
        {
          topic: 'Adaptability & Learning',
          prompt: `Describe a situation where you had to learn an unfamiliar technology under a tight deadline. What was your approach?`,
        },
        {
          topic: 'Career Motivation',
          prompt: `Why are you interested in this ${role} role${companyContext}, and what kind of engineering problems excite you most over the next 2 years?`,
        },
      ],
    };

    let pool = questionBank.technical;
    if (input.type === 'hr' || input.type === 'behavioural') pool = questionBank.hr;
    else if (input.type === 'strict_panel') pool = questionBank.strict_panel;
    else if (['friendly_coach', 'gd_moderator', 'english_trainer'].includes(input.type)) pool = questionBank.communication;

    if (aiTurns >= 4) {
      return {
        reply: `[Demo Mode] Thank you for your responses throughout this ${input.type.replace(/_/g, ' ')} session for ${role}. Click "End & Evaluate" now to generate your detailed evaluation report.`,
        questionTopic: 'Closing',
        evaluationNote: qualityNote,
        nextDifficulty: input.difficulty as 'easy' | 'medium' | 'hard',
        isClosing: true,
        isDemoMode: true,
      };
    }

    const nextQ = pool[(aiTurns - 1) % pool.length];
    return {
      reply: `[Demo Mode] ${nextQ.prompt}`,
      questionTopic: nextQ.topic,
      evaluationNote: qualityNote,
      nextDifficulty: answerLen >= 25 ? 'hard' : 'medium',
      isClosing: false,
      isDemoMode: true,
    };
  }

  async evaluateInterview(input: {
    type: string;
    roleTitle: string;
    transcript: { sender: string; content: string }[];
    durationSeconds: number;
  }): Promise<InterviewEvalOutput> {
    const studentMsgs = input.transcript.filter((m) => m.sender === 'student');
    const avgWords =
      studentMsgs.length > 0
        ? studentMsgs.reduce((acc, m) => acc + m.content.trim().split(/\s+/).length, 0) / studentMsgs.length
        : 0;

    const base = studentMsgs.length === 0 ? 35 : Math.min(88, Math.round(52 + Math.min(avgWords, 40) * 0.75 + studentMsgs.length * 2));
    const technicalCorrectness = Math.max(40, Math.min(92, base));
    const relevance = Math.max(45, Math.min(90, base + 2));
    const conceptualUnderstanding = Math.max(40, Math.min(90, base - 2));
    const communicationClarity = Math.max(45, Math.min(92, base + 3));
    const structure = Math.max(42, Math.min(89, base - 1));
    const problemSolving = Math.max(40, Math.min(88, base - 3));
    const timeManagement = input.durationSeconds > 30 ? Math.min(90, base + 4) : 60;
    const overallScore = Math.round(
      (technicalCorrectness + relevance + conceptualUnderstanding + communicationClarity + structure + problemSolving + timeManagement) / 7
    );

    return {
      technicalCorrectness,
      relevance,
      conceptualUnderstanding,
      communicationClarity,
      structure,
      problemSolving,
      timeManagement,
      overallScore,
      communicationMetrics: {
        grammar: Math.min(92, base + 2),
        vocabulary: Math.min(90, base),
        sentenceConstruction: Math.min(91, base + 1),
        clarity: communicationClarity,
        relevance,
        answerStructure: structure,
        professionalCommunication: Math.min(92, base + 3),
        conciseness: avgWords >= 12 && avgWords <= 60 ? 84 : 68,
      },
      strengths: [
        studentMsgs.length >= 3 ? 'Consistent engagement across multiple interview turns.' : 'Completed the interview workflow.',
        avgWords >= 20 ? 'Provided detailed explanations instead of one-line answers.' : 'Concise communication style.',
      ],
      weaknesses: [
        avgWords < 20 ? 'Expand answers with concrete examples, metrics, and edge cases.' : 'Include explicit time/space complexity trade-offs where applicable.',
        'Demo Mode Note: Generated using deterministic heuristics because no live LLM API key is configured.',
      ],
      summary: `[Demo Mode Evaluation] Completed ${input.type.replace(/_/g, ' ')} session for ${input.roleTitle} with ${studentMsgs.length} responses (avg ${Math.round(avgWords)} words/response).`,
      isDemoMode: true,
    };
  }

  async generateGDTurn(input: GDTurnInput): Promise<{ message: string; isDemoMode: boolean }> {
    const turnCount = input.recentTranscript.length;
    const stance = input.personaStance.toLowerCase();
    let msg = '';

    if (stance.includes('moderator')) {
      msg =
        turnCount === 0
          ? `[Demo Mode] Welcome everyone to this Group Discussion on: "${input.topic}". Let's keep our points structured, evidence-based, and respectful. Who would like to open?`
          : `[Demo Mode] Thank you for those perspectives. Let's hear from another participant on the practical trade-offs in the Indian IT ecosystem.`;
    } else if (stance.includes('support')) {
      msg = `[Demo Mode] Building on "${input.topic}", adopting modern automation significantly boosts developer productivity, allowing engineers to focus on architecture and domain logic.`;
    } else if (stance.includes('oppose')) {
      msg = `[Demo Mode] While productivity gains are real, tools cannot replace deep engineering judgment. Security, reliability, and ambiguous requirements still require accountable human engineers.`;
    } else if (stance.includes('challenge')) {
      msg = `[Demo Mode] Both sides raise valid points, but entry-level hiring expectations have shifted toward stronger fundamentals, debugging, and system integration rather than syntax memorization.`;
    } else {
      msg = `[Demo Mode] Indian IT firms are actively upskilling teams. Students who combine strong CS fundamentals with practical AI literacy will have a clear advantage.`;
    }

    return { message: msg, isDemoMode: true };
  }

  /**
   * Analyzes the student's actual submitted code (static AST/pattern inspection)
   * and separates real test execution verdicts from AI review suggestions.
   */
  async reviewCode(input: CodeReviewInput): Promise<CodeReviewOutput> {
    const code = input.code || '';
    const lines = code.split(/\r?\n/).filter((l) => l.trim().length > 0);
    const hasNestedLoops =
      /for\s*\(.*\n[\s\S]*?for\s*\(|for\s+.*:\s*\n[\s\S]*?for\s+.*:/.test(code) ||
      /while\s*\(.*\n[\s\S]*?while\s*\(/.test(code);
    const usesHashMap = /Map\(|unordered_map|HashMap|dict\(|\{\s*\}/.test(code);
    const hasComments = /\/\/|\/\*|#\s/.test(code);
    const shortVarNames = (code.match(/\b(a|b|c|x|y|z|i|j|k|tmp)\b/g) || []).length;
    const hasEdgeGuard = /if\s*\(.*(length|size|empty|null|None|==\s*0|<\s*1)/.test(code);

    const whatWasDoneRight: string[] = [];
    const issuesFound: string[] = [];
    const edgeCasesToCheck: string[] = [
      'Empty or single-element input (n = 0 or n = 1)',
      'Negative values or duplicate elements',
      'Large input constraints (up to 10^5 elements — avoid O(n^2) timeouts)',
    ];

    if (input.executionStatus === 'accepted') {
      whatWasDoneRight.push(`Passed all ${input.passedCases}/${input.totalCases} hidden test cases.`);
    } else {
      issuesFound.push(`Execution verdict was "${input.executionStatus}" (${input.passedCases}/${input.totalCases} cases passed).`);
    }

    if (usesHashMap) {
      whatWasDoneRight.push('Used hash-based lookup structure for O(1) average-case access.');
    }
    if (hasEdgeGuard) {
      whatWasDoneRight.push('Included explicit boundary/empty-input guard conditions.');
    } else {
      issuesFound.push('Consider adding explicit boundary checks for empty or minimum-size inputs.');
    }

    if (hasNestedLoops) {
      issuesFound.push('Detected nested loop structure — verify whether an O(n) or O(n log n) approach can replace O(n^2).');
    }
    if (!hasComments && lines.length > 12) {
      issuesFound.push('Add brief inline comments explaining key invariants or state transitions.');
    }
    if (shortVarNames > 8) {
      issuesFound.push('Use descriptive variable names (e.g., `leftIndex`, `seenValues`) instead of single-letter names.');
    }

    const timeComplexity = hasNestedLoops ? 'O(n^2) (detected nested loops)' : usesHashMap ? 'O(n) average-case' : 'O(n) / O(n log n) linear/log-linear';
    const spaceComplexity = usesHashMap ? 'O(n) auxiliary space for hash map' : 'O(1) auxiliary space';

    return {
      correctnessSummary:
        input.executionStatus === 'accepted'
          ? `[Demo Mode Review] Solution passed ${input.passedCases}/${input.totalCases} test cases for "${input.problemTitle}".`
          : `[Demo Mode Review] Solution did not pass all cases (${input.passedCases}/${input.totalCases}). Review the failure reason below.`,
      whatWasDoneRight: whatWasDoneRight.length > 0 ? whatWasDoneRight : ['Submitted valid syntactically structured code.'],
      issuesFound: issuesFound.length > 0 ? issuesFound : ['No major static issues detected; check large-input performance.'],
      whyItFailed:
        input.executionStatus !== 'accepted'
          ? input.errorMessage || `Output did not match expected test case result (${input.executionStatus}). Check 0-based vs 1-based indexing, whitespace, and edge cases.`
          : undefined,
      timeComplexity,
      spaceComplexity,
      readabilityAndNaming:
        shortVarNames > 8
          ? 'Readable structure, though several single-letter identifiers could be renamed for clarity.'
          : 'Clean formatting and readable identifier naming.',
      edgeCasesToCheck,
      optimizedApproach: hasNestedLoops
        ? `For ${input.problemTopic}, replace the inner loop with a Hash Map / Two-Pointer / Kadane scan to achieve O(n) time.`
        : `Your current ${timeComplexity} approach is well-aligned with standard interview expectations for ${input.problemTopic}.`,
      improvedCodeExample:
        input.language === 'python'
          ? `# Clean ${input.problemTopic} pattern with explicit guard & descriptive names\ndef solve(nums, target):\n    if not nums:\n        return []\n    seen_indices = {}\n    for idx, value in enumerate(nums):\n        complement = target - value\n        if complement in seen_indices:\n            return [seen_indices[complement], idx]\n        seen_indices[value] = idx\n    return []`
          : `// Clean ${input.problemTopic} pattern: validate input size, use O(1) lookup where possible, and handle edge cases early.`,
      isDemoMode: true,
    };
  }
}
