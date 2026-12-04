import React, { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Camera, CameraOff, Clock, Hand, LogOut, Mic, MicOff, Send, Users, Wifi } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { DemoModeBanner } from '../components/ui/BadgesAndCards';

interface GDRoom {
  _id: string;
  title: string;
  topic: string;
  mode: 'ai' | 'human';
  status: 'waiting' | 'active' | 'completed';
  durationMinutes: number;
  summary?: string;
  transcript: { speakerName: string; isAI: boolean; message: string; timestamp: string }[];
}

interface GDParticipant {
  _id: string;
  displayName: string;
  isAI: boolean;
  aiPersonaRole?: string;
  aiStance?: string;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }],
};

export const GroupDiscussionPage: React.FC = () => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState<GDRoom[]>([]);
  const [activeRoom, setActiveRoom] = useState<GDRoom | null>(null);
  const [participants, setParticipants] = useState<GDParticipant[]>([]);
  const [topic, setTopic] = useState('Will Artificial Intelligence replace software developers?');
  const [mode, setMode] = useState<'ai' | 'human'>('ai');
  const [messageInput, setMessageInput] = useState('');
  const [handRaised, setHandRaised] = useState(false);
  const [evaluation, setEvaluation] = useState<Record<string, number | string> | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(900);

  // Socket & WebRTC state
  const [socket, setSocket] = useState<Socket | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [webrtcState, setWebrtcState] = useState<'idle' | 'connecting' | 'connected' | 'local-only'>('idle');
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peersRef = useRef<Record<string, RTCPeerConnection>>({});
  const [camOn, setCamOn] = useState(false);
  const [micOn, setMicOn] = useState(false);

  useEffect(() => {
    apiRequest<GDRoom[]>('/gd/rooms').then((res) => setRooms(res.data)).catch(() => {});
  }, []);

  // Countdown timer
  useEffect(() => {
    if (!activeRoom || activeRoom.status === 'completed') return;
    const t = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [activeRoom]);

  const cleanupMediaAndPeers = () => {
    Object.values(peersRef.current).forEach((pc) => pc.close());
    peersRef.current = {};
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    setCamOn(false);
    setMicOn(false);
    setWebrtcState('idle');
  };

  useEffect(() => {
    return () => cleanupMediaAndPeers();
  }, []);

  const enableRoomMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localStreamRef.current = stream;
      setCamOn(true);
      setMicOn(true);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      setWebrtcState('local-only');
      return stream;
    } catch {
      return null;
    }
  };

  // Human GD Socket.IO + WebRTC PeerConnection
  useEffect(() => {
    if (!activeRoom || activeRoom.mode !== 'human') return;
    const socketUrl = import.meta.env.VITE_API_URL || '/';
    const s = io(socketUrl, { transports: ['websocket', 'polling'] });
    setSocket(s);

    const createPeer = (targetSocketId: string, initiator: boolean) => {
      const pc = new RTCPeerConnection(RTC_CONFIG);
      peersRef.current[targetSocketId] = pc;

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => pc.addTrack(track, localStreamRef.current!));
      }

      pc.onicecandidate = (ev) => {
        if (ev.candidate) {
          s.emit('webrtc:signal', { roomId: activeRoom._id, targetSocketId, signal: { candidate: ev.candidate } });
        }
      };

      pc.ontrack = (ev) => {
        if (remoteVideoRef.current && ev.streams[0]) {
          remoteVideoRef.current.srcObject = ev.streams[0];
          setWebrtcState('connected');
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') setWebrtcState('connected');
      };

      if (initiator) {
        pc.createOffer()
          .then((offer) => pc.setLocalDescription(offer))
          .then(() => {
            s.emit('webrtc:signal', { roomId: activeRoom._id, targetSocketId, signal: { sdp: pc.localDescription } });
          })
          .catch(() => {});
      }
      return pc;
    };

    s.on('connect', () => {
      setSocketConnected(true);
      s.emit('gd:join', activeRoom._id);
    });

    s.on('disconnect', () => setSocketConnected(false));

    s.on('gd:peer_joined', ({ socketId }: { socketId: string }) => {
      setWebrtcState('connecting');
      createPeer(socketId, true);
    });

    s.on('gd:peer_left', ({ socketId }: { socketId: string }) => {
      peersRef.current[socketId]?.close();
      delete peersRef.current[socketId];
    });

    s.on('webrtc:signal', async ({ from, signal }: { from: string; signal: { sdp?: RTCSessionDescriptionInit; candidate?: RTCIceCandidateInit } }) => {
      let pc = peersRef.current[from];
      if (!pc) pc = createPeer(from, false);
      if (signal.sdp) {
        await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
        if (signal.sdp.type === 'offer') {
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          s.emit('webrtc:signal', { roomId: activeRoom._id, targetSocketId: from, signal: { sdp: pc.localDescription } });
        }
      } else if (signal.candidate) {
        await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
      }
    });

    s.on('gd:new_message', (msg: { speakerName: string; isAI: boolean; message: string; timestamp: string }) => {
      setActiveRoom((prev) => (prev ? { ...prev, transcript: [...prev.transcript, msg] } : prev));
    });

    return () => {
      s.emit('gd:leave', activeRoom._id);
      s.disconnect();
      cleanupMediaAndPeers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRoom?._id, activeRoom?.mode]);

  const createRoom = async () => {
    setEvaluation(null);
    const res = await apiRequest<{ room: GDRoom; participants: GDParticipant[] }>('/gd/rooms', {
      method: 'POST',
      body: JSON.stringify({ title: `${mode.toUpperCase()} GD Session`, topic, mode }),
    });
    setActiveRoom(res.data.room);
    setParticipants(res.data.participants);
    setSecondsLeft((res.data.room.durationMinutes || 15) * 60);
  };

  const joinRoom = async (roomId: string) => {
    setEvaluation(null);
    const res = await apiRequest<{ room: GDRoom; participants: GDParticipant[] }>(`/gd/rooms/${roomId}/join`, {
      method: 'POST',
    });
    setActiveRoom(res.data.room);
    setParticipants(res.data.participants);
    setSecondsLeft((res.data.room.durationMinutes || 15) * 60);
  };

  const sendSpeak = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom || !messageInput.trim()) return;
    const msg = messageInput.trim();
    setMessageInput('');

    if (activeRoom.mode === 'human' && socket) {
      socket.emit('gd:message', { roomId: activeRoom._id, speakerName: user?.fullName || 'Student', message: msg });
    } else {
      const res = await apiRequest<GDRoom>(`/gd/rooms/${activeRoom._id}/speak`, {
        method: 'POST',
        body: JSON.stringify({ message: msg }),
      });
      setActiveRoom(res.data);
    }
  };

  const endRoom = async () => {
    if (!activeRoom) return;
    cleanupMediaAndPeers();
    const res = await apiRequest<{ room: GDRoom; evaluation: Record<string, number | string> }>(`/gd/rooms/${activeRoom._id}/end`, {
      method: 'POST',
    });
    setActiveRoom(res.data.room);
    setEvaluation(res.data.evaluation);
  };

  const leaveRoom = () => {
    cleanupMediaAndPeers();
    setActiveRoom(null);
    setEvaluation(null);
  };

  if (activeRoom) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-5 py-3.5">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold uppercase text-[#06B6D4]">{activeRoom.mode} Group Discussion</span>
              {activeRoom.mode === 'human' && (
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${socketConnected ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                  <Wifi className="h-3 w-3" /> {socketConnected ? `Socket Connected • WebRTC: ${webrtcState}` : 'Connecting...'}
                </span>
              )}
            </div>
            <h1 className="font-display text-base font-bold">{activeRoom.topic}</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#6366F1]/10 px-2.5 py-1.5 text-xs font-bold text-[#6366F1]">
              <Clock className="h-3.5 w-3.5" /> {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
            </span>
            <button
              onClick={() => setHandRaised((h) => !h)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                handRaised ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]' : 'border-slate-300 dark:border-slate-700'
              }`}
            >
              <Hand className="h-3.5 w-3.5" /> {handRaised ? 'Hand Raised' : 'Raise Hand'}
            </button>
            {activeRoom.status !== 'completed' ? (
              <button onClick={endRoom} className="rounded-lg bg-[#EF4444] px-3.5 py-1.5 text-xs font-semibold text-white">
                End & Evaluate
              </button>
            ) : null}
            <button onClick={leaveRoom} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs">
              <LogOut className="h-3.5 w-3.5" /> Leave
            </button>
          </div>
        </div>

        {activeRoom.mode === 'human' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">Your Camera / Mic</span>
                <div className="flex gap-1.5">
                  <button onClick={enableRoomMedia} className="rounded bg-[#6366F1] px-2.5 py-1 text-[11px] font-semibold text-white">
                    {camOn ? 'Restart AV' : 'Enable AV'}
                  </button>
                  {localStreamRef.current && (
                    <>
                      <button
                        onClick={() => {
                          localStreamRef.current?.getVideoTracks().forEach((t) => { t.enabled = !t.enabled; setCamOn(t.enabled); });
                        }}
                        className="rounded border border-slate-700 p-1"
                      >
                        {camOn ? <Camera className="h-3.5 w-3.5" /> : <CameraOff className="h-3.5 w-3.5 text-rose-400" />}
                      </button>
                      <button
                        onClick={() => {
                          localStreamRef.current?.getAudioTracks().forEach((t) => { t.enabled = !t.enabled; setMicOn(t.enabled); });
                        }}
                        className="rounded border border-slate-700 p-1"
                      >
                        {micOn ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5 text-rose-400" />}
                      </button>
                    </>
                  )}
                </div>
              </div>
              <video ref={localVideoRef} autoPlay muted playsInline className="aspect-video w-full rounded-lg bg-black object-cover" />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold">Remote Peer Video/Audio ({webrtcState})</p>
              <video ref={remoteVideoRef} autoPlay playsInline className="aspect-video w-full rounded-lg bg-black object-cover" />
            </div>
          </div>
        )}

        {evaluation && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 space-y-2">
            <h3 className="font-display text-base font-bold">GD Evaluation Score: {evaluation.overallScore}%</h3>
            {activeRoom.summary && <p className="text-xs text-slate-600 dark:text-slate-300">{activeRoom.summary}</p>}
            <p className="text-xs font-medium">{evaluation.feedback}</p>
            <div className="flex flex-wrap gap-3 text-xs pt-1">
              <span>Topic Understanding: <b>{evaluation.topicUnderstanding}%</b></span>
              <span>Logical Reasoning: <b>{evaluation.logicalReasoning}%</b></span>
              <span>Listening: <b>{evaluation.listening}%</b></span>
              <span>Evidence Support: <b>{evaluation.evidenceSupport}%</b></span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Participants ({participants.length})</h3>
            {participants.map((p) => (
              <div key={p._id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{p.displayName}</span>
                  <span className={`rounded px-2 py-0.5 text-[10px] font-semibold ${p.isAI ? 'bg-[#6366F1]/10 text-[#6366F1]' : 'bg-emerald-500/10 text-emerald-500'}`}>
                    {p.isAI ? p.aiPersonaRole || 'AI' : 'Student'}
                  </span>
                </div>
                {p.aiStance && <p className="mt-1 text-[11px] text-slate-500">{p.aiStance}</p>}
              </div>
            ))}
          </div>

          <div className="lg:col-span-8 flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Live Discussion Transcript</h3>
            <div className="mt-3 flex-1 space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {activeRoom.transcript.map((t, idx) => (
                <div key={idx} className={`rounded-lg p-3 text-xs ${t.isAI ? 'bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800' : 'bg-[#6366F1]/10 border border-[#6366F1]/25'}`}>
                  <p className="font-bold text-[11px] text-[#6366F1]">{t.speakerName}</p>
                  <p className="mt-1">{t.message}</p>
                </div>
              ))}
            </div>

            {activeRoom.status !== 'completed' && (
              <form onSubmit={sendSpeak} className="mt-4 flex gap-2 border-t border-slate-200 dark:border-slate-800 pt-3">
                <input
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Present your point with reasoning and examples..."
                  className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs"
                />
                <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-[#6366F1] px-4 py-2 text-xs font-semibold text-white">
                  <Send className="h-3.5 w-3.5" /> Speak
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Group Discussion Arena (AI & Real Students)</h1>
        <p className="mt-1 text-sm text-slate-500">
          Practice structured GD with 4 AI participants + 1 AI moderator, or join real-time Socket.IO & WebRTC student rooms.
        </p>
      </div>

      <DemoModeBanner />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
          <h2 className="font-display text-base font-bold">Create Group Discussion Room</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setMode('ai')}
              className={`rounded-xl border p-3 text-left text-xs font-semibold ${mode === 'ai' ? 'border-[#6366F1] bg-[#6366F1]/10 text-[#6366F1]' : 'border-slate-200 dark:border-slate-800'}`}
            >
              Mode A: AI GD (4 AI + Moderator)
            </button>
            <button
              onClick={() => setMode('human')}
              className={`rounded-xl border p-3 text-left text-xs font-semibold ${mode === 'human' ? 'border-[#06B6D4] bg-[#06B6D4]/10 text-[#06B6D4]' : 'border-slate-200 dark:border-slate-800'}`}
            >
              Mode B: Real Human GD (WebRTC + Chat)
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500">Discussion Topic</label>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs"
            />
          </div>

          <button onClick={createRoom} className="w-full rounded-lg bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] py-2.5 text-xs font-semibold text-white hover:opacity-95">
            Launch Discussion Room
          </button>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-3">
          <h2 className="font-display text-base font-bold flex items-center gap-2">
            <Users className="h-4 w-4 text-[#06B6D4]" /> Active & Recent Rooms
          </h2>
          {rooms.length === 0 ? (
            <p className="text-xs text-slate-500">No rooms created yet. Start one on the left!</p>
          ) : (
            rooms.slice(0, 6).map((r) => (
              <div key={r._id} className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-[#0B1120] p-3 text-xs">
                <div>
                  <p className="font-semibold">{r.topic}</p>
                  <p className="text-[11px] text-slate-500 uppercase">{r.mode} • {r.status}</p>
                </div>
                <button onClick={() => joinRoom(r._id)} className="rounded-lg border border-[#6366F1] px-3 py-1 text-xs font-semibold text-[#6366F1]">
                  Join
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
