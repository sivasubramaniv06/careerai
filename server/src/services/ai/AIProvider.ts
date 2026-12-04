export interface AIProviderStatus {
  providerName: 'demo' | 'gemini' | 'openai' | 'groq';
  isDemoMode: boolean;
  label: string;
}

export interface MentorChatInput {
  studentName: string;
  roleTitle?: string;
  skills: string[];
  weaknesses: string[];
  readinessScore: number;
  message: string;
  history: { sender: 'user' | 'assistant'; content: string }[];
}

export interface InterviewTurnInput {
  type: string;
  roleTitle: string;
  companyName?: string;
  difficulty: string;
  history: { sender: 'ai' | 'student' | 'system'; content: string }[];
  studentLatestAnswer?: string;
}

export interface InterviewTurnOutput {
  reply: string;
  questionTopic: string;
  evaluationNote: string;
  nextDifficulty: 'easy' | 'medium' | 'hard';
  isClosing: boolean;
  isDemoMode: boolean;
}

export interface InterviewEvalOutput {
  technicalCorrectness: number;
  relevance: number;
  conceptualUnderstanding: number;
  communicationClarity: number;
  structure: number;
  problemSolving: number;
  timeManagement: number;
  overallScore: number;
  communicationMetrics?: {
    grammar: number;
    vocabulary: number;
    sentenceConstruction: number;
    clarity: number;
    relevance: number;
    answerStructure: number;
    professionalCommunication: number;
    conciseness: number;
  };
  strengths: string[];
  weaknesses: string[];
  summary: string;
  isDemoMode: boolean;
}

export interface GDTurnInput {
  topic: string;
  personaName: string;
  personaStance: string;
  recentTranscript: { speakerName: string; message: string }[];
}

export interface CodeReviewInput {
  problemTitle: string;
  problemTopic: string;
  language: string;
  code: string;
  executionStatus: string;
  passedCases: number;
  totalCases: number;
  errorMessage?: string;
}

export interface CodeReviewOutput {
  correctnessSummary: string;
  whatWasDoneRight: string[];
  issuesFound: string[];
  whyItFailed?: string;
  timeComplexity: string;
  spaceComplexity: string;
  readabilityAndNaming: string;
  edgeCasesToCheck: string[];
  optimizedApproach: string;
  improvedCodeExample: string;
  isDemoMode: boolean;
}

export interface AIProvider {
  getStatus(): AIProviderStatus;
  chatMentor(input: MentorChatInput): Promise<{ reply: string; isDemoMode: boolean }>;
  generateInterviewTurn(input: InterviewTurnInput): Promise<InterviewTurnOutput>;
  evaluateInterview(input: {
    type: string;
    roleTitle: string;
    transcript: { sender: string; content: string }[];
    durationSeconds: number;
  }): Promise<InterviewEvalOutput>;
  generateGDTurn(input: GDTurnInput): Promise<{ message: string; isDemoMode: boolean }>;
  reviewCode(input: CodeReviewInput): Promise<CodeReviewOutput>;
}
