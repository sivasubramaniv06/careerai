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
import { DemoAIProvider } from './DemoAIProvider';

export class LiveLLMProvider implements AIProvider {
  private provider: 'gemini' | 'openai' | 'groq';
  private apiKey: string;
  private demoFallback = new DemoAIProvider('Fallback to Demo Mode due to missing or unreachable live LLM API');

  constructor(provider: 'gemini' | 'openai' | 'groq', apiKey: string) {
    this.provider = provider;
    this.apiKey = apiKey;
  }

  getStatus(): AIProviderStatus {
    return {
      providerName: this.provider,
      isDemoMode: false,
      label: `Live AI (${this.provider.toUpperCase()})`,
    };
  }

  private async callLLM(systemPrompt: string, userPrompt: string): Promise<string> {
    if (this.provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${this.apiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        }),
      });
      if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);
      const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
      return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    }

    const endpoint =
      this.provider === 'groq'
        ? 'https://api.groq.com/openai/v1/chat/completions'
        : 'https://api.openai.com/v1/chat/completions';
    const model = this.provider === 'groq' ? 'llama-3.3-70b-versatile' : 'gpt-4o-mini';

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.5,
      }),
    });
    if (!res.ok) throw new Error(`${this.provider} API error: ${res.status}`);
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return data.choices?.[0]?.message?.content || '';
  }

  async chatMentor(input: MentorChatInput): Promise<{ reply: string; isDemoMode: boolean }> {
    try {
      const systemPrompt = `You are CAREERAI Personal Career Mentor for Indian college students and IT job seekers.
Student: ${input.studentName}, Target Role: ${input.roleTitle || 'Not selected'}, Readiness: ${input.readinessScore}%, Skills: ${input.skills.join(', ')}, Weaknesses: ${input.weaknesses.join(', ')}.
Give concise, actionable, context-aware guidance. Never fabricate company hiring guarantees.`;
      const reply = await this.callLLM(systemPrompt, input.message);
      return { reply: reply.trim(), isDemoMode: false };
    } catch {
      return this.demoFallback.chatMentor(input);
    }
  }

  async generateInterviewTurn(input: InterviewTurnInput): Promise<InterviewTurnOutput> {
    try {
      const systemPrompt = `You are a professional ${input.type} persona conducting a session for ${input.roleTitle}${input.companyName ? ` (${input.companyName})` : ''}.
Conduct an adaptive conversation. Keep responses under 90 words. Return JSON only with keys: reply, questionTopic, evaluationNote, nextDifficulty (easy|medium|hard), isClosing (boolean).`;
      const transcript = input.history.map((m) => `${m.sender}: ${m.content}`).join('\n');
      const raw = await this.callLLM(systemPrompt, `Transcript:\n${transcript}\nLatest candidate answer: ${input.studentLatestAnswer || 'N/A'}`);
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          reply: String(parsed.reply || raw),
          questionTopic: String(parsed.questionTopic || 'Assessment'),
          evaluationNote: String(parsed.evaluationNote || 'Evaluated by AI'),
          nextDifficulty: parsed.nextDifficulty || 'medium',
          isClosing: Boolean(parsed.isClosing),
          isDemoMode: false,
        };
      }
      return {
        reply: raw.trim(),
        questionTopic: 'Interview Follow-up',
        evaluationNote: 'Evaluated by live AI',
        nextDifficulty: 'medium',
        isClosing: false,
        isDemoMode: false,
      };
    } catch {
      return this.demoFallback.generateInterviewTurn(input);
    }
  }

  async evaluateInterview(input: {
    type: string;
    roleTitle: string;
    transcript: { sender: string; content: string }[];
    durationSeconds: number;
  }): Promise<InterviewEvalOutput> {
    try {
      const systemPrompt = `Evaluate this ${input.type} session for ${input.roleTitle}. Return strict JSON with numeric scores 0-100 for: technicalCorrectness, relevance, conceptualUnderstanding, communicationClarity, structure, problemSolving, timeManagement, overallScore, communicationMetrics ({grammar, vocabulary, sentenceConstruction, clarity, relevance, answerStructure, professionalCommunication, conciseness}), plus arrays strengths, weaknesses, and string summary.`;
      const raw = await this.callLLM(systemPrompt, JSON.stringify(input.transcript));
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return { ...parsed, isDemoMode: false };
      }
      return this.demoFallback.evaluateInterview(input);
    } catch {
      return this.demoFallback.evaluateInterview(input);
    }
  }

  async generateGDTurn(input: GDTurnInput): Promise<{ message: string; isDemoMode: boolean }> {
    try {
      const systemPrompt = `You are ${input.personaName} in a Group Discussion on "${input.topic}". Your stance: ${input.personaStance}. Reply in 2-3 concise, respectful, evidence-based sentences.`;
      const recent = input.recentTranscript.slice(-4).map((t) => `${t.speakerName}: ${t.message}`).join('\n');
      const reply = await this.callLLM(systemPrompt, `Recent discussion:\n${recent}`);
      return { message: reply.trim(), isDemoMode: false };
    } catch {
      return this.demoFallback.generateGDTurn(input);
    }
  }

  async reviewCode(input: CodeReviewInput): Promise<CodeReviewOutput> {
    try {
      const systemPrompt = `You are a senior software engineer performing a code review for "${input.problemTitle}" (${input.problemTopic}) in ${input.language}.
Execution result: ${input.executionStatus} (${input.passedCases}/${input.totalCases} passed).
Return strict JSON with keys: correctnessSummary, whatWasDoneRight (string[]), issuesFound (string[]), whyItFailed (string), timeComplexity, spaceComplexity, readabilityAndNaming, edgeCasesToCheck (string[]), optimizedApproach, improvedCodeExample.`;
      const raw = await this.callLLM(systemPrompt, `Submitted code:\n${input.code}\nError:\n${input.errorMessage || 'None'}`);
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return { ...parsed, isDemoMode: false };
      }
      return this.demoFallback.reviewCode(input);
    } catch {
      return this.demoFallback.reviewCode(input);
    }
  }
}
