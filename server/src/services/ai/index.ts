import { env } from '../../config/env';
import { AIProvider } from './AIProvider';
import { DemoAIProvider } from './DemoAIProvider';
import { LiveLLMProvider } from './LiveLLMProviders';

let runtimeProviderOverride: 'demo' | 'gemini' | 'openai' | 'groq' | null = null;

export function setRuntimeAIProvider(provider: 'demo' | 'gemini' | 'openai' | 'groq'): void {
  runtimeProviderOverride = provider;
}

export function getAIProvider(): AIProvider {
  const selected = runtimeProviderOverride || env.AI_PROVIDER;

  if (selected === 'gemini' && env.GEMINI_API_KEY) {
    return new LiveLLMProvider('gemini', env.GEMINI_API_KEY);
  }
  if (selected === 'openai' && env.OPENAI_API_KEY) {
    return new LiveLLMProvider('openai', env.OPENAI_API_KEY);
  }
  if (selected === 'groq' && env.GROQ_API_KEY) {
    return new LiveLLMProvider('groq', env.GROQ_API_KEY);
  }

  const reason =
    selected === 'demo'
      ? 'Demo Mode active (deterministic sample AI responses). Configure an API key in .env to enable live LLM.'
      : `Configured provider "${selected}" has no API key set; using clearly labelled Demo Mode.`;

  return new DemoAIProvider(reason);
}
