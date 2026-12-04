import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CameraOff,
  CheckCircle2,
  Mic,
  MicOff,
  PhoneOff,
  RefreshCw,
  Send,
  ShieldCheck,
  Trash2,
  Video,
  Volume2,
  Wifi,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { DemoModeBanner } from '../components/ui/BadgesAndCards';

interface InterviewMsg {
  _id: string;
  sender: 'ai' | 'student' | 'system';
  content: string;
  questionTopic?: string;
}

interface EvaluationData {
  technicalCorrectness: number;
  relevance: number;
  conceptualUnderstanding: number;
  communicationClarity: number;
  structure: number;
  problemSolving: number;
  timeManagement: number;
  overallScore: number;
  communicationMetrics?: Record<string, number>;
  strengths: string[];
  weaknesses: string[];
  summary: string;
}

type PersonaType =
  | 'technical'
  | 'hr'
  | 'managerial'
  | 'project'
  | 'behavioural'
  | 'friendly_coach'
  | 'strict_panel'
  | 'gd_moderator'
  | 'english_trainer';

const PERSONAS: { id: PersonaType; label: string; desc: string }[] = [
  { id: 'technical', label: 'Technical Interviewer', desc: 'DSA, DBMS, OS & System Design' },
  { id: 'hr', label: 'HR Interviewer', desc: 'Culture fit, teamwork & situational' },
  { id: 'friendly_coach', label: 'Friendly Communication Coach', desc: 'Supportive clarity & confidence' },
  { id: 'strict_panel', label: 'Strict Interview Panel', desc: 'High-bar precision & trade-offs' },
  { id: 'gd_moderator', label: 'Group Discussion Moderator', desc: 'Structured debate & points' },
  { id: 'english_trainer', label: 'English Communication Trainer', desc: 'Grammar, vocabulary & fluency' },
  { id: 'managerial', label: 'Managerial Interviewer', desc: 'Ownership & project leadership' },
  { id: 'project', label: 'Project Walkthrough', desc: 'Deep dive into your architecture' },
];

export const LiveInterviewPage: React.FC = () => {
  const [stage, setStage] = useState<'setup' | 'live' | 'report'>('setup');
  const [interviewType, setInterviewType] = useState<PersonaType>('technical');
  const [roleSlug, setRoleSlug] = useState('java-full-stack-developer');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [consentCamera, setConsentCamera] = useState(true);
  const [consentRecording, setConsentRecording] = useState(false);

  const [sessionId, setSessionId] = useState('');
  const [messages, setMessages] = useState<InterviewMsg[]>([]);
  const [answerInput, setAnswerInput] = useState('');
  const [sending, setSending] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [evaluation, setEvaluation] = useState<EvaluationData | null>(null);

  // MediaDevices, Device Selection, Mic Level & Recording
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [camOn, setCamOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [mediaStatus, setMediaStatus] = useState<'idle' | 'requesting' | 'ready' | 'denied' | 'unavailable'>('idle');
  const [mediaError, setMediaError] = useState('');
  const [listening, setListening] = useState(false);

  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedVideoId, setSelectedVideoId] = useState('');
  const [selectedAudioId, setSelectedAudioId] = useState('');

  // Attach MediaStream to <video> whenever stage, stream, or camOn changes
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(() => {});
    }
  }, [stream, stage, camOn]);

  // Live Microphone Audio Level Meter
  useEffect(() => {
    if (!stream || !micOn) {
      setMicLevel(0);
      return;
    }
    const audioTracks = stream.getAudioTracks();
    if (audioTracks.length === 0) return;

    let rafId = 0;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    src.connect(analyser);
    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    const tick = () => {
      analyser.getByteFrequencyData(dataArray);
      const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
      rafId = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      ctx.close().catch(() => {});
    };
  }, [stream, micOn]);

  // Interview Timer
  useEffect(() => {
    if (stage !== 'live') return;
    const t = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [stage]);

  // Cleanup tracks on unmount
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshDevices = async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    const all = await navigator.mediaDevices.enumerateDevices();
    const cams = all.filter((d) => d.kind === 'videoinput');
    const mics = all.filter((d) => d.kind === 'audioinput');
    setVideoDevices(cams);
    setAudioDevices(mics);
    if (!selectedVideoId && cams[0]) setSelectedVideoId(cams[0].deviceId);
    if (!selectedAudioId && mics[0]) setSelectedAudioId(mics[0].deviceId);
  };

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    setStream(null);
    setCamOn(false);
    setMicOn(false);
  };

  const requestMedia = async (videoDevId?: string, audioDevId?: string) => {
    setMediaError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setMediaStatus('unavailable');
      setMediaError('Browser MediaDevices API is unavailable. Use HTTPS or localhost, or proceed in Camera-Free Text Mode.');
      return null;
    }

    setMediaStatus('requesting');
    stopStream();

    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: videoDevId ? { deviceId: { exact: videoDevId } } : true,
        audio: audioDevId ? { deviceId: { exact: audioDevId } } : true,
      });
      streamRef.current = s;
      setStream(s);
      setCamOn(s.getVideoTracks().length > 0);
      setMicOn(s.getAudioTracks().length > 0);
      setMediaStatus('ready');
      await refreshDevices();
      return s;
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setMediaStatus('denied');
        setMediaError('Camera/Microphone permission was denied. Click the lock/camera icon in your browser address bar to allow access, then click Retry Camera.');
      } else {
        setMediaStatus('unavailable');
        setMediaError('No camera or microphone hardware detected. You can still complete the full interview in Camera-Free Text/Voice Mode.');
      }
      return null;
    }
  };

  const toggleCam = () => {
    if (!streamRef.current) return;
    streamRef.current.getVideoTracks().forEach((t) => {
      t.enabled = !t.enabled;
      setCamOn(t.enabled);
    });
  };

  const toggleMic = () => {
    if (!streamRef.current) return;
    streamRef.current.getAudioTracks().forEach((t) => {
      t.enabled = !t.enabled;
      setMicOn(t.enabled);
    });
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text.replace(/\[Demo Mode\]\s*/i, ''));
      utter.rate = 1.0;
      window.speechSynthesis.speak(utter);
    }
  };

  const startSpeechRecognition = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
    if (!SpeechRec) {
      setMediaError('Browser SpeechRecognition is unavailable in this browser; please type your answer below.');
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rec = new (SpeechRec as any)();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (ev: { results: { transcript: string }[][] }) => {
      const transcript = ev.results[0][0].transcript;
      setAnswerInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.start();
  };

  const startSession = async () => {
    let activeStream = streamRef.current;
    if (consentCamera && !activeStream) {
      activeStream = await requestMedia(selectedVideoId, selectedAudioId);
    }

    const res = await apiRequest<{ session: { _id: string }; messages: InterviewMsg[] }>('/interviews/start', {
      method: 'POST',
      body: JSON.stringify({ type: interviewType, roleSlug, difficulty, consentCamera: Boolean(activeStream), consentRecording }),
    });

    if (consentRecording && activeStream && typeof MediaRecorder !== 'undefined') {
      recordedChunksRef.current = [];
      try {
        const rec = new MediaRecorder(activeStream);
        rec.ondataavailable = (e) => {
          if (e.data.size > 0) recordedChunksRef.current.push(e.data);
        };
        rec.onstop = () => {
          const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
          setRecordedUrl(URL.createObjectURL(blob));
        };
        rec.start();
        recorderRef.current = rec;
        setIsRecording(true);
      } catch {
        setIsRecording(false);
      }
    }

    setSessionId(res.data.session._id);
    setMessages(res.data.messages);
    setElapsedSec(0);
    setStage('live');
    if (res.data.messages[0]) speakText(res.data.messages[0].content);
  };

  const sendAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerInput.trim() || sending) return;
    const text = answerInput.trim();
    setAnswerInput('');
    setSending(true);
    try {
      const res = await apiRequest<{ studentMessage: InterviewMsg; aiMessage: InterviewMsg }>(`/interviews/${sessionId}/turn`, {
        method: 'POST',
        body: JSON.stringify({ answer: text }),
      });
      setMessages((prev) => [...prev, res.data.studentMessage, res.data.aiMessage]);
      speakText(res.data.aiMessage.content);
    } finally {
      setSending(false);
    }
  };

  const endInterview = async () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
      setIsRecording(false);
    }
    stopStream();
    const res = await apiRequest<{ session: { evaluation: EvaluationData } }>(`/interviews/${sessionId}/end`, {
      method: 'POST',
    });
    setEvaluation(res.data.session.evaluation);
    setStage('report');
  };

  const deleteRecording = async () => {
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
    if (sessionId) {
      await apiRequest(`/interviews/${sessionId}/recording`, { method: 'DELETE' }).catch(() => {});
    }
  };

  if (stage === 'report' && evaluation) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
          <div>
            <h1 className="font-display text-2xl font-bold">Session Evaluation: {evaluation.overallScore}%</h1>
            <p className="mt-1 text-sm text-slate-500">{evaluation.summary}</p>
          </div>
          <button onClick={() => setStage('setup')} className="rounded-lg bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white">
            Start New Session
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['Technical Correctness', evaluation.technicalCorrectness],
            ['Relevance', evaluation.relevance],
            ['Conceptual Depth', evaluation.conceptualUnderstanding],
            ['Communication Clarity', evaluation.communicationClarity],
            ['Answer Structure', evaluation.structure],
            ['Problem Solving', evaluation.problemSolving],
            ['Time Management', evaluation.timeManagement],
          ].map(([label, val]) => (
            <div key={String(label)} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4">
              <p className="text-xs text-slate-500">{label}</p>
              <p className="mt-1 font-display text-xl font-bold text-[#6366F1]">{val}%</p>
            </div>
          ))}
        </div>

        {evaluation.communicationMetrics && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
            <h3 className="font-display text-sm font-bold mb-3">Communication Rubric Breakdown</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
              {Object.entries(evaluation.communicationMetrics).map(([k, v]) => (
                <div key={k} className="rounded-lg bg-slate-50 dark:bg-[#0B1120] p-3">
                  <p className="capitalize text-slate-500">{k.replace(/([A-Z])/g, ' $1')}</p>
                  <p className="mt-1 font-bold text-[#06B6D4]">{v}%</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {recordedUrl && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold">Local Session Recording (Consent-Based)</h3>
              <button onClick={deleteRecording} className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-500">
                <Trash2 className="h-3.5 w-3.5" /> Delete Recording
              </button>
            </div>
            <video src={recordedUrl} controls className="w-full max-w-md rounded-lg bg-black" />
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
            <h3 className="font-display text-sm font-bold text-[#10B981]">Observed Strengths</h3>
            <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
              {evaluation.strengths.map((s, i) => <li key={i}>• {s}</li>)}
            </ul>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
            <h3 className="font-display text-sm font-bold text-[#F59E0B]">Areas to Improve</h3>
            <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
              {evaluation.weaknesses.map((w, i) => <li key={i}>• {w}</li>)}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'live') {
    const latestAI = [...messages].reverse().find((m) => m.sender === 'ai');
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-5 py-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-500">
              <Wifi className="h-3 w-3" /> Connected
            </span>
            {isRecording && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2.5 py-1 text-[11px] font-bold text-rose-500">
                <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" /> REC
              </span>
            )}
            <span className="font-display text-sm font-bold uppercase">{interviewType.replace(/_/g, ' ')} • {roleSlug}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-bold text-[#06B6D4]">
              {Math.floor(elapsedSec / 60)}:{String(elapsedSec % 60).padStart(2, '0')}
            </span>
            <button
              onClick={endInterview}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#EF4444] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-600"
            >
              <PhoneOff className="h-3.5 w-3.5" /> End & Evaluate
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-[#10172A] to-[#1E293B] p-5 text-white">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#06B6D4]">AI Persona: {PERSONAS.find((p) => p.id === interviewType)?.label}</span>
                <Volume2 className="h-4 w-4 text-slate-400" />
              </div>
              <div className="my-4 flex items-center justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#6366F1]/25 border border-[#6366F1]">
                  <Video className="h-7 w-7 text-[#818CF8]" />
                </div>
              </div>
              <p className="text-xs leading-relaxed text-slate-200">{latestAI?.content}</p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-black overflow-hidden relative aspect-video flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className={`h-full w-full object-cover ${stream && camOn ? 'block' : 'hidden'}`}
              />
              {(!stream || !camOn) && (
                <div className="text-center px-4">
                  <p className="text-xs text-slate-300">Camera Off / Camera-Free Mode</p>
                  {!stream && (
                    <button
                      onClick={() => requestMedia(selectedVideoId, selectedAudioId)}
                      className="mt-2 rounded-lg bg-[#6366F1] px-3 py-1 text-[11px] font-semibold text-white"
                    >
                      Enable Camera
                    </button>
                  )}
                </div>
              )}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                <div className="flex gap-2">
                  <button onClick={toggleCam} className="rounded-full bg-slate-900/80 p-2 text-white hover:bg-slate-800">
                    {camOn ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4 text-rose-400" />}
                  </button>
                  <button onClick={toggleMic} className="rounded-full bg-slate-900/80 p-2 text-white hover:bg-slate-800">
                    {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4 text-rose-400" />}
                  </button>
                </div>
                {micOn && (
                  <div className="flex items-center gap-1.5 rounded-full bg-slate-900/80 px-2.5 py-1">
                    <span className="text-[10px] text-slate-300">Mic</span>
                    <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-700">
                      <div className="h-full bg-[#10B981] transition-all" style={{ width: `${micLevel}%` }} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Live Captions & Transcript</h3>
            <div className="mt-3 flex-1 space-y-3 max-h-[360px] overflow-y-auto pr-1">
              {messages.map((m) => (
                <div
                  key={m._id}
                  className={`rounded-lg p-3 text-xs ${
                    m.sender === 'student'
                      ? 'ml-8 bg-[#6366F1] text-white'
                      : 'mr-8 bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <p className="font-semibold text-[10px] uppercase opacity-75">{m.sender}</p>
                  <p className="mt-1 leading-relaxed">{m.content}</p>
                </div>
              ))}
            </div>

            <form onSubmit={sendAnswer} className="mt-4 flex gap-2 border-t border-slate-200 dark:border-slate-800 pt-3">
              <button
                type="button"
                onClick={startSpeechRecognition}
                title="Voice Input (Speech-to-Text)"
                className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                  listening ? 'border-rose-500 bg-rose-500/10 text-rose-500' : 'border-slate-300 dark:border-slate-700'
                }`}
              >
                <Mic className="h-4 w-4" />
              </button>
              <input
                value={answerInput}
                onChange={(e) => setAnswerInput(e.target.value)}
                placeholder="Speak using mic or type your response..."
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs focus:border-[#6366F1] focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#6366F1] px-4 py-2 text-xs font-semibold text-white"
              >
                <Send className="h-3.5 w-3.5" /> Send
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">AI Live Video, Voice & Communication Studio</h1>
        <p className="mt-1 text-sm text-slate-500">
          Select an AI interviewer or communication coach, test your camera & microphone devices, and practice with real-time feedback.
        </p>
      </div>

      <DemoModeBanner />

      {mediaError && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-600 dark:text-amber-300">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{mediaError}</span>
          </div>
          <button
            onClick={() => requestMedia(selectedVideoId, selectedAudioId)}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-500/20 px-3 py-1 font-semibold hover:bg-amber-500/30"
          >
            <RefreshCw className="h-3 w-3" /> Retry Camera
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
          <h2 className="font-display text-base font-bold">1. Choose AI Persona & Role</h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {PERSONAS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setInterviewType(p.id)}
                className={`rounded-xl border p-3 text-left transition-all ${
                  interviewType === p.id
                    ? 'border-[#6366F1] bg-[#6366F1]/10'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                }`}
              >
                <p className="text-xs font-bold">{p.label}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{p.desc}</p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500">Target Role</label>
              <select
                value={roleSlug}
                onChange={(e) => setRoleSlug(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs"
              >
                <option value="java-full-stack-developer">Java Full Stack Developer</option>
                <option value="software-engineer">Software Engineer</option>
                <option value="mern-stack-developer">MERN Stack Developer</option>
                <option value="data-analyst">Data Analyst</option>
                <option value="ai-engineer">AI Engineer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 rounded-lg bg-slate-50 dark:bg-[#0B1120] p-4 text-xs">
            <p className="font-semibold flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#10B981]" /> Privacy & Consent Controls
            </p>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={consentCamera} onChange={(e) => setConsentCamera(e.target.checked)} />
              Enable Webcam & Microphone (Camera-free text/voice mode is always available)
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={consentRecording} onChange={(e) => setConsentRecording(e.target.checked)} />
              Consent to local session recording (deletable immediately after session)
            </label>
          </div>

          <button
            onClick={startSession}
            className="w-full rounded-lg bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] py-3 text-xs font-semibold text-white hover:opacity-95"
          >
            Start Live Session
          </button>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold">2. Camera & Mic Check</h3>
            {mediaStatus === 'ready' && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#10B981]">
                <CheckCircle2 className="h-4 w-4" /> Devices Ready
              </span>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => requestMedia(selectedVideoId, selectedAudioId)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#6366F1] px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Camera className="h-3.5 w-3.5" /> {stream ? 'Restart Camera' : 'Start Camera & Mic'}
            </button>
            {stream && (
              <button onClick={stopStream} className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs">
                Stop
              </button>
            )}
          </div>

          {videoDevices.length > 0 && (
            <div className="grid grid-cols-1 gap-2 text-xs">
              <select
                value={selectedVideoId}
                onChange={(e) => {
                  setSelectedVideoId(e.target.value);
                  requestMedia(e.target.value, selectedAudioId);
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-2.5 py-1.5"
              >
                {videoDevices.map((d, i) => (
                  <option key={d.deviceId} value={d.deviceId}>{d.label || `Camera ${i + 1}`}</option>
                ))}
              </select>
              <select
                value={selectedAudioId}
                onChange={(e) => {
                  setSelectedAudioId(e.target.value);
                  requestMedia(selectedVideoId, e.target.value);
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-2.5 py-1.5"
              >
                {audioDevices.map((d, i) => (
                  <option key={d.deviceId} value={d.deviceId}>{d.label || `Microphone ${i + 1}`}</option>
                ))}
              </select>
            </div>
          )}

          <div className="aspect-video rounded-xl bg-black overflow-hidden flex items-center justify-center relative">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className={`h-full w-full object-cover ${stream ? 'block' : 'hidden'}`}
            />
            {!stream && <span className="text-xs text-slate-400">Click "Start Camera & Mic" to preview webcam</span>}
          </div>

          {stream && (
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>Microphone Input Test</span>
                <span>{micLevel}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className="h-full bg-[#10B981] transition-all" style={{ width: `${micLevel}%` }} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
