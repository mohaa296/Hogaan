import React, { useState, useEffect, useRef } from 'react';
import { Student, ChatMessage } from '../types';

interface StudentChatProps {
  activeUser: { name: string; id: string; role: 'student' | 'admin' } | null;
  onBack?: () => void;
  onRegisterRedirect?: () => void;
  onLoginRedirect?: () => void;
}

interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  text: string;
  timestamp: string;
  action?: 'none' | 'open_register' | 'open_login';
}

interface VoiceTranscriptEntry {
  id: string;
  speaker: 'you' | 'bishaaro';
  text: string;
  finalized: boolean;
}

type VoiceStatus = 'idle' | 'requesting_mic' | 'connecting' | 'connected' | 'error';

const INITIAL_AI_MESSAGE: AssistantMessage = {
  id: 'ai-welcome',
  role: 'assistant',
  text: "Hello! My name is Bishaaro, your AI Assistant at HOGAAN Academy. Ask me anything about our English courses (A1–C2), instructors, campus location, Student Portal, or how to register — or tap Voice Chat to talk with me live! I speak English only.",
  timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
  action: 'none'
};

function float32ToPcm16Base64(float32: Float32Array): string {
  const pcm16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const bytes = new Uint8Array(pcm16.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunkSize)));
  }
  return btoa(binary);
}

function pcm16Base64ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const float32 = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    float32[i] = view.getInt16(i * 2, true) / 32768;
  }
  return float32;
}

const QUICK_PROMPTS = [
  'How do I register?',
  'What courses do you offer?',
  'Where is HOGAAN located?',
  'How do I log in?'
];

const StudentChat: React.FC<StudentChatProps> = ({
  activeUser,
  onBack,
  onRegisterRedirect,
  onLoginRedirect
}) => {
  const [chatMode, setChatMode] = useState<'group' | 'ai'>('group');

  // Community group chat state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);

  // AI Assistant state
  const [aiMessages, setAiMessages] = useState<AssistantMessage[]>([INITIAL_AI_MESSAGE]);
  const [aiInput, setAiInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [pendingRedirect, setPendingRedirect] = useState<'register' | 'login' | null>(null);
  const redirectTimerRef = useRef<number | null>(null);

  // Voice Chat (Bishaaro Live API) state & refs
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');
  const [voiceError, setVoiceError] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [isBishaaroSpeaking, setIsBishaaroSpeaking] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [voiceTranscripts, setVoiceTranscripts] = useState<VoiceTranscriptEntry[]>([]);

  const voiceWsRef = useRef<WebSocket | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const processorNodeRef = useRef<ScriptProcessorNode | null>(null);
  const micSourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const silentGainNodeRef = useRef<GainNode | null>(null);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const isMutedRef = useRef<boolean>(false);
  const isVoiceActiveRef = useRef<boolean>(false);
  const voiceTranscriptEndRef = useRef<HTMLDivElement>(null);

  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [lookupValue, setLookupValue] = useState(() => {
    return localStorage.getItem('hogaan_last_registered_email') || localStorage.getItem('hogaan_last_registered_phone') || '';
  });
  const [verifiedStudent, setVerifiedStudent] = useState<{ id: string; name: string; role: 'student' } | null>(null);
  const [lookupError, setLookupError] = useState('');

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [modalImageUrl, setModalImageUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const aiMessagesEndRef = useRef<HTMLDivElement>(null);

  const currentUser = activeUser || verifiedStudent;

  const stopPlaybackQueue = () => {
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    setIsBishaaroSpeaking(false);
  };

  const stopVoiceChat = (keepError = false) => {
    isVoiceActiveRef.current = false;

    if (voiceWsRef.current) {
      try {
        voiceWsRef.current.onopen = null;
        voiceWsRef.current.onmessage = null;
        voiceWsRef.current.onerror = null;
        voiceWsRef.current.onclose = null;
        if (voiceWsRef.current.readyState === WebSocket.OPEN || voiceWsRef.current.readyState === WebSocket.CONNECTING) {
          voiceWsRef.current.close();
        }
      } catch {}
      voiceWsRef.current = null;
    }

    if (processorNodeRef.current) {
      try {
        processorNodeRef.current.onaudioprocess = null;
        processorNodeRef.current.disconnect();
      } catch {}
      processorNodeRef.current = null;
    }

    if (micSourceNodeRef.current) {
      try {
        micSourceNodeRef.current.disconnect();
      } catch {}
      micSourceNodeRef.current = null;
    }

    if (silentGainNodeRef.current) {
      try {
        silentGainNodeRef.current.disconnect();
      } catch {}
      silentGainNodeRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {}
      });
      mediaStreamRef.current = null;
    }

    stopPlaybackQueue();

    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }

    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close().catch(() => {});
      outputAudioCtxRef.current = null;
    }

    setMicLevel(0);
    setIsMuted(false);
    isMutedRef.current = false;
    setIsBishaaroSpeaking(false);

    if (!keepError) {
      setVoiceStatus('idle');
      setVoiceError('');
    }
  };

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
      stopVoiceChat();
    };
  }, []);

  useEffect(() => {
    fetch('/api/chats')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setMessages(data);
        }
      })
      .catch(err => console.error('Error loading chats:', err));

    fetch('/api/students')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setAllStudents(data);

          const lastEmail = localStorage.getItem('hogaan_last_registered_email');
          const lastPhone = localStorage.getItem('hogaan_last_registered_phone');
          const savedVerified = localStorage.getItem('hogaan_chat_verified_student');

          if (!savedVerified && !activeUser) {
            const val = (lastEmail || lastPhone || '').trim().toLowerCase();
            if (val) {
              const found = data.find(
                (s: Student) => s.email.toLowerCase() === val || s.phone.trim().toLowerCase() === val
              );
              if (found) {
                const userObj = {
                  id: found.id,
                  name: found.fullName,
                  role: 'student' as const
                };
                setVerifiedStudent(userObj);
                localStorage.setItem('hogaan_chat_verified_student', JSON.stringify(userObj));
              }
            }
          }
        }
      })
      .catch(err => console.error('Error loading students list:', err));

    const savedVerified = localStorage.getItem('hogaan_chat_verified_student');
    if (savedVerified) {
      try {
        setVerifiedStudent(JSON.parse(savedVerified));
      } catch (e) {
        console.error('Error parsing saved verified student:', e);
      }
    }
  }, [activeUser]);

  useEffect(() => {
    const eventSource = new EventSource('/api/updates/stream');

    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === 'new_chat_message') {
          const newMsg: ChatMessage = payload.data;
          setMessages(prev => {
            if (prev.some(m => m.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });
        }
      } catch (err) {
        console.error('SSE Chat Update Error:', err);
      }
    };

    return () => {
      eventSource.close();
    };
  }, []);

  useEffect(() => {
    if (chatMode === 'group') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (voiceStatus !== 'idle') {
      voiceTranscriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else {
      aiMessagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, aiMessages, chatMode, isAiLoading, voiceTranscripts, voiceStatus]);

  const cancelPendingRedirect = () => {
    if (redirectTimerRef.current !== null) {
      window.clearTimeout(redirectTimerRef.current);
      redirectTimerRef.current = null;
    }
    setPendingRedirect(null);
  };

  const triggerRegisterNow = () => {
    cancelPendingRedirect();
    if (onRegisterRedirect) {
      onRegisterRedirect();
    } else {
      window.alert('Please register via the main registration page.');
    }
  };

  const triggerLoginNow = () => {
    cancelPendingRedirect();
    if (onLoginRedirect) {
      onLoginRedirect();
    } else {
      window.alert('Please log in through the Student Portal.');
    }
  };

  const sendAiMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isAiLoading) return;

    cancelPendingRedirect();

    const userMsg: AssistantMessage = {
      id: 'u-' + Date.now(),
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };

    const historyPayload = aiMessages
      .filter(m => m.role === 'user' || m.role === 'assistant')
      .map(m => ({ role: m.role as 'user' | 'assistant', text: m.text }));

    setAiMessages(prev => [...prev, userMsg]);
    setAiInput('');
    setIsAiLoading(true);

    try {
      const response = await fetch('/api/gemini/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload
        })
      });

      const rawResponse = await response.text();
      let data: any = null;
      try {
        data = rawResponse ? JSON.parse(rawResponse) : null;
      } catch {
        data = null;
      }

      if (!response.ok || !data) {
        const fallbackMsg =
          response.status === 504 || response.status === 502 || response.status === 503
            ? 'Bishaaro is temporarily busy or the request timed out. Please try sending your message again.'
            : 'Unable to reach Bishaaro right now. Please try again in a moment.';
        setAiMessages(prev => [
          ...prev,
          {
            id: 'e-' + Date.now(),
            role: 'error',
            text: data?.error || fallbackMsg,
            timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
          }
        ]);
        return;
      }

      const action: 'none' | 'open_register' | 'open_login' =
        data.action === 'open_register' || data.action === 'open_login' ? data.action : 'none';

      const assistantMsg: AssistantMessage = {
        id: 'a-' + Date.now(),
        role: 'assistant',
        text: data.reply || "I'm sorry, I couldn't generate a response. Please try again.",
        timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        action
      };

      setAiMessages(prev => [...prev, assistantMsg]);

      if (action === 'open_register' && onRegisterRedirect) {
        setPendingRedirect('register');
        redirectTimerRef.current = window.setTimeout(() => {
          redirectTimerRef.current = null;
          setPendingRedirect(null);
          onRegisterRedirect();
        }, 1800);
      }
    } catch (err) {
      console.error('AI Assistant network error:', err);
      setAiMessages(prev => [
        ...prev,
        {
          id: 'e-' + Date.now(),
          role: 'error',
          text: 'Network error while connecting to the AI Assistant. Please make sure the server is running.',
          timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleAiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendAiMessage(aiInput);
  };

  const appendTranscript = (speaker: 'you' | 'bishaaro', chunk: string) => {
    if (!chunk) return;
    setVoiceTranscripts((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.speaker === speaker && !last.finalized) {
        return [...prev.slice(0, -1), { ...last, text: last.text + chunk }];
      }
      return [
        ...prev,
        {
          id: `${speaker}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          speaker,
          text: chunk.trimStart(),
          finalized: false
        }
      ];
    });
  };

  const finalizeAllTranscripts = () => {
    setVoiceTranscripts((prev) => prev.map((entry) => (entry.finalized ? entry : { ...entry, finalized: true })));
  };

  const schedulePcmPlayback = (base64Audio: string) => {
    const outCtx = outputAudioCtxRef.current;
    if (!outCtx || outCtx.state === 'closed') return;
    if (outCtx.state === 'suspended') {
      outCtx.resume().catch(() => {});
    }

    try {
      const float32 = pcm16Base64ToFloat32(base64Audio);
      if (float32.length === 0) return;

      const audioBuffer = outCtx.createBuffer(1, float32.length, 24000);
      audioBuffer.copyToChannel(float32, 0);

      const source = outCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(outCtx.destination);

      const now = outCtx.currentTime;
      const startAt = Math.max(now + 0.02, nextStartTimeRef.current);
      source.start(startAt);
      nextStartTimeRef.current = startAt + audioBuffer.duration;

      activeSourcesRef.current.add(source);
      setIsBishaaroSpeaking(true);

      source.onended = () => {
        activeSourcesRef.current.delete(source);
        if (activeSourcesRef.current.size === 0) {
          setIsBishaaroSpeaking(false);
        }
      };
    } catch (err) {
      console.error('Failed to play Bishaaro audio chunk:', err);
    }
  };

  const toggleMute = () => {
    const next = !isMutedRef.current;
    isMutedRef.current = next;
    setIsMuted(next);
    if (next && voiceWsRef.current?.readyState === WebSocket.OPEN) {
      voiceWsRef.current.send(JSON.stringify({ audioStreamEnd: true }));
    }
  };

  const startVoiceChat = async () => {
    if (voiceStatus === 'requesting_mic' || voiceStatus === 'connecting' || voiceStatus === 'connected') {
      return;
    }

    cancelPendingRedirect();
    setChatMode('ai');
    setVoiceError('');
    setVoiceTranscripts([]);
    setIsMuted(false);
    isMutedRef.current = false;
    setVoiceStatus('requesting_mic');
    isVoiceActiveRef.current = true;

    if (!navigator.mediaDevices?.getUserMedia) {
      setVoiceError('Microphone access is not supported in this browser. Please use Chrome, Safari, or Edge.');
      setVoiceStatus('error');
      isVoiceActiveRef.current = false;
      return;
    }

    // Create & unlock AudioContexts directly in the user gesture
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    let inputCtx: AudioContext | null = null;
    let outputCtx: AudioContext | null = null;

    try {
      inputCtx = new AudioCtx({ sampleRate: 16000 });
      outputCtx = new AudioCtx({ sampleRate: 24000 });
      await Promise.all([inputCtx.resume().catch(() => {}), outputCtx.resume().catch(() => {})]);
      inputAudioCtxRef.current = inputCtx;
      outputAudioCtxRef.current = outputCtx;
    } catch {
      try {
        inputCtx = new AudioCtx();
        outputCtx = new AudioCtx();
        await Promise.all([inputCtx.resume().catch(() => {}), outputCtx.resume().catch(() => {})]);
        inputAudioCtxRef.current = inputCtx;
        outputAudioCtxRef.current = outputCtx;
      } catch (err) {
        console.error('AudioContext init error:', err);
        setVoiceError('Could not initialize audio on your device.');
        setVoiceStatus('error');
        stopVoiceChat(true);
        return;
      }
    }

    // Ask the user's device for microphone permission
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1
        }
      });
    } catch (err: any) {
      const isDenied =
        err?.name === 'NotAllowedError' ||
        err?.name === 'PermissionDeniedError' ||
        /permission denied/i.test(String(err?.message || ''));
      console.warn('Microphone access unavailable:', err?.name || err?.message || err);
      setVoiceError(
        isDenied
          ? 'Microphone access was blocked or denied. Please click the lock/site-settings icon in your browser address bar, set Microphone to "Allow", reload the page, and tap Voice Chat again.'
          : 'Unable to access your microphone. Please check your device audio settings and try again.'
      );
      setVoiceStatus('error');
      stopVoiceChat(true);
      return;
    }

    if (!isVoiceActiveRef.current) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }

    mediaStreamRef.current = stream;
    setVoiceStatus('connecting');

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/api/live/voice`);
    voiceWsRef.current = ws;

    ws.onopen = () => {
      if (!isVoiceActiveRef.current || !inputAudioCtxRef.current || !mediaStreamRef.current) return;

      const ctx = inputAudioCtxRef.current;
      const source = ctx.createMediaStreamSource(mediaStreamRef.current);
      const processor = ctx.createScriptProcessor(4096, 1, 1);
      const silentGain = ctx.createGain();
      silentGain.gain.value = 0;

      micSourceNodeRef.current = source;
      processorNodeRef.current = processor;
      silentGainNodeRef.current = silentGain;

      processor.onaudioprocess = (event) => {
        if (!isVoiceActiveRef.current || isMutedRef.current) {
          setMicLevel(0);
          return;
        }
        const socket = voiceWsRef.current;
        if (!socket || socket.readyState !== WebSocket.OPEN) return;

        const inputData = event.inputBuffer.getChannelData(0);

        // Compute subtle mic energy level for visual indicator
        let sum = 0;
        for (let i = 0; i < inputData.length; i += 8) {
          sum += inputData[i] * inputData[i];
        }
        const rms = Math.sqrt(sum / Math.max(1, inputData.length / 8));
        setMicLevel(Math.min(1, rms * 6));

        // Resample to 16kHz if device AudioContext refused 16000Hz
        let pcmSamples = inputData;
        if (ctx.sampleRate !== 16000) {
          const ratio = ctx.sampleRate / 16000;
          const outLen = Math.round(inputData.length / ratio);
          pcmSamples = new Float32Array(outLen);
          for (let i = 0; i < outLen; i++) {
            pcmSamples[i] = inputData[Math.min(inputData.length - 1, Math.floor(i * ratio))];
          }
        }

        const base64 = float32ToPcm16Base64(pcmSamples);
        socket.send(JSON.stringify({ audio: base64 }));
      };

      source.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(ctx.destination);
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);

        if (msg.status === 'ready') {
          setVoiceStatus('connected');
        }

        if (msg.audio) {
          schedulePcmPlayback(msg.audio);
        }

        if (msg.interrupted) {
          stopPlaybackQueue();
          finalizeAllTranscripts();
        }

        if (msg.inputTranscript) {
          appendTranscript('you', msg.inputTranscript);
        }

        if (msg.outputTranscript) {
          appendTranscript('bishaaro', msg.outputTranscript);
        }

        if (msg.turnComplete) {
          finalizeAllTranscripts();
        }

        if (msg.action === 'open_register' && onRegisterRedirect) {
          setPendingRedirect('register');
          redirectTimerRef.current = window.setTimeout(() => {
            redirectTimerRef.current = null;
            setPendingRedirect(null);
            stopVoiceChat();
            onRegisterRedirect();
          }, 2600);
        }

        if (msg.action === 'open_login' && onLoginRedirect) {
          setPendingRedirect('login');
          redirectTimerRef.current = window.setTimeout(() => {
            redirectTimerRef.current = null;
            setPendingRedirect(null);
            stopVoiceChat();
            onLoginRedirect();
          }, 2600);
        }

        if (msg.error) {
          setVoiceError(String(msg.error));
          setVoiceStatus('error');
          stopVoiceChat(true);
        }
      } catch (err) {
        console.error('Error parsing voice message:', err);
      }
    };

    ws.onerror = () => {
      if (isVoiceActiveRef.current) {
        setVoiceError('Connection to Bishaaro voice service failed. Please try again.');
        setVoiceStatus('error');
        stopVoiceChat(true);
      }
    };

    ws.onclose = () => {
      if (isVoiceActiveRef.current) {
        stopVoiceChat();
      }
    };
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && !selectedImage) || !currentUser) return;

    setIsSending(true);

    const messagePayload = {
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      text: inputText.trim(),
      imageUrl: selectedImage || undefined
    };

    fetch('/api/chats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(messagePayload)
    })
      .then(res => res.json())
      .then(savedMsg => {
        setMessages(prev => {
          if (prev.some(m => m.id === savedMsg.id)) return prev;
          return [...prev, savedMsg];
        });
        setInputText('');
        setSelectedImage(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        setIsSending(false);
      })
      .catch(err => {
        console.error('Error broadcasting chat message:', err);
        setIsSending(false);
      });
  };

  const handleVerifyJoin = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    const val = lookupValue.trim().toLowerCase();
    if (!val) return;

    const found = allStudents.find(
      s => s.email.toLowerCase() === val || s.phone.trim() === val
    );

    if (found) {
      const userObj = {
        id: found.id,
        name: found.fullName,
        role: 'student' as const
      };
      setVerifiedStudent(userObj);
      localStorage.setItem('hogaan_chat_verified_student', JSON.stringify(userObj));
      setLookupValue('');
    } else {
      setLookupError('Sorry, no registered student was found with this Email or Phone number. Please register first!');
    }
  };

  const handleLogoutVerified = () => {
    setVerifiedStudent(null);
    localStorage.removeItem('hogaan_chat_verified_student');
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        window.alert('Image is too large! Please select an image under 2MB.');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearSelectedImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div id="student-chat-root" className="max-w-4xl mx-auto h-[650px] flex flex-col bg-white rounded-[32px] border border-slate-200 shadow-xl overflow-hidden animate-in fade-in duration-300 relative">
      {/* Header */}
      <div className="px-6 py-4 bg-[#10223d] text-white flex items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          {onBack && (
            <button
              onClick={onBack}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all text-white active:scale-90"
              title="Back"
            >
              <i className="fas fa-arrow-left text-sm"></i>
            </button>
          )}
          <div className="text-left">
            <h2 className="text-base md:text-lg font-black tracking-tight flex items-center space-x-2">
              <span>{chatMode === 'ai' ? 'Bishaaro • HOGAAN AI' : 'HOGAAN Community Chat'}</span>
              <span className="inline-flex w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" title="Live"></span>
            </h2>
            <p className="text-[10px] text-white/70 font-semibold tracking-wider uppercase">
              {chatMode === 'ai'
                ? 'Talk or chat with Bishaaro about HOGAAN • English only'
                : 'Public group for verified students'}
            </p>
          </div>
        </div>

        {chatMode === 'group' && currentUser && (
          <div className="flex items-center space-x-2 text-xs bg-white/10 px-3 py-1.5 rounded-full border border-white/10">
            <span className="w-2 h-2 rounded-full bg-purple-400"></span>
            <span className="font-bold opacity-90 truncate max-w-[100px]" title={currentUser.name}>
              {currentUser.name}
            </span>
            <span className="bg-[#B932B8] text-[9.5px] px-2 py-0.5 rounded-md font-black uppercase">
              {currentUser.role === 'admin' ? 'ADMIN' : 'STUDENT'}
            </span>
            {!activeUser && verifiedStudent && (
              <button
                onClick={handleLogoutVerified}
                className="ml-1 text-slate-400 hover:text-white transition-all text-[10px]"
                title="Change student"
              >
                <i className="fas fa-sign-out-alt"></i>
              </button>
            )}
          </div>
        )}

        {chatMode === 'ai' && (
          <div className="flex items-center space-x-2">
            {voiceStatus === 'idle' || voiceStatus === 'error' ? (
              <button
                type="button"
                onClick={startVoiceChat}
                className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-[#B932B8] to-[#3084FB] hover:opacity-95 text-white px-3.5 py-2 rounded-full shadow-md transition-all active:scale-95 flex items-center space-x-1.5"
                title="Start live voice chat with Bishaaro"
              >
                <i className="fas fa-microphone text-[11px]"></i>
                <span>Voice Chat</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => stopVoiceChat()}
                className="text-[10px] font-black uppercase tracking-wider bg-red-500 hover:bg-red-600 text-white px-3.5 py-2 rounded-full shadow-md transition-all active:scale-95 flex items-center space-x-1.5"
                title="End voice chat"
              >
                <i className="fas fa-phone-slash text-[10px]"></i>
                <span>End Call</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                cancelPendingRedirect();
                stopVoiceChat();
                setAiMessages([
                  {
                    ...INITIAL_AI_MESSAGE,
                    id: 'ai-welcome-' + Date.now(),
                    timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                  }
                ]);
              }}
              className="text-[10px] font-black uppercase tracking-wider bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded-full transition-all flex items-center space-x-1.5"
              title="Start new conversation"
            >
              <i className="fas fa-redo text-[9px]"></i>
              <span className="hidden sm:inline">Clear</span>
            </button>
          </div>
        )}
      </div>

      {/* Mode Switcher Bar */}
      <div className="bg-slate-900/5 border-b border-slate-200 px-4 py-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            cancelPendingRedirect();
            stopVoiceChat();
            setChatMode('group');
          }}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center space-x-2 ${
            chatMode === 'group'
              ? 'bg-white text-[#10223d] shadow-sm border border-slate-200'
              : 'text-slate-500 hover:text-slate-800 hover:bg-white/60'
          }`}
        >
          <i className="fas fa-comments text-xs text-[#3084FB]"></i>
          <span>Group Chat</span>
        </button>
        <button
          type="button"
          onClick={() => setChatMode('ai')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center space-x-2 ${
            chatMode === 'ai'
              ? 'bg-gradient-to-r from-[#B932B8] to-[#3084FB] text-white shadow-md'
              : 'text-slate-600 hover:text-[#B932B8] hover:bg-white/60'
          }`}
        >
          <i className="fas fa-headset text-xs"></i>
          <span>Bishaaro AI</span>
        </button>
      </div>

      {/* GROUP CHAT VIEW */}
      {chatMode === 'group' ? (
        <>
          <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 space-y-4">
            {messages.length > 0 ? (
              messages.map((msg) => {
                const isMe = currentUser && msg.senderId === currentUser.id;
                const isAdmin = msg.senderRole === 'admin';

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[85%] ${isMe ? 'ml-auto items-end animate-in slide-in-from-right-3' : 'mr-auto items-start animate-in slide-in-from-left-3'}`}
                  >
                    {!isMe && (
                      <span className="text-[10px] text-slate-500 font-bold mb-1 ml-1.5 flex items-center space-x-1.5">
                        <span className="text-slate-800 font-black">{msg.senderName}</span>
                        <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded-sm ${isAdmin ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-purple-100 text-purple-750 border border-purple-150'}`}>
                          {isAdmin ? 'Admin' : 'Student'}
                        </span>
                      </span>
                    )}

                    <div className={`p-4 rounded-[22px] shadow-sm relative text-xs md:text-sm leading-relaxed text-left ${
                      isMe
                        ? 'bg-[#B932B8] text-white rounded-tr-sm font-medium'
                        : 'bg-white text-slate-800 border border-slate-200/60 rounded-tl-sm'
                    }`}>
                      {msg.imageUrl && (
                        <div className="mb-2 max-w-sm rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                          <img
                            src={msg.imageUrl}
                            alt="Shared image"
                            referrerPolicy="no-referrer"
                            className="max-h-60 object-contain mx-auto transition-transform hover:scale-102 cursor-pointer"
                            onClick={() => setModalImageUrl(msg.imageUrl || null)}
                          />
                        </div>
                      )}
                      {msg.text && <p className="whitespace-pre-wrap font-sans font-medium">{msg.text}</p>}
                    </div>

                    <span className="text-[9px] text-slate-400 mt-1 px-1.5 font-bold font-mono">
                      {msg.timestamp}
                    </span>
                  </div>
                );
              })
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-10">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-300">
                  <i className="fas fa-comments text-3xl"></i>
                </div>
                <h4 className="font-black text-slate-800 text-sm">No messages yet.</h4>
                <p className="text-slate-400 text-xs max-w-xs leading-relaxed font-semibold">
                  Be the first one to write a message or share a photo!
                </p>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-slate-200 bg-white relative">
            {!currentUser ? (
              <div className="p-2 text-center space-y-4">
                <div className="max-w-md mx-auto space-y-2">
                  <h3 className="text-xs md:text-sm font-black text-slate-900 uppercase tracking-wide">
                    Verify Registered Email / Phone
                  </h3>
                  <p className="text-[10px] text-slate-450 leading-relaxed font-semibold">
                    The chat is public but restricted to registered students of HOGAAN. Verify your registered details below to join.
                  </p>
                </div>

                <form onSubmit={handleVerifyJoin} className="max-w-md mx-auto flex gap-2">
                  <input
                    type="text"
                    required
                    value={lookupValue}
                    onChange={(e) => {
                      setLookupValue(e.target.value);
                      setLookupError('');
                    }}
                    placeholder="Enter your email or phone..."
                    className="flex-grow px-4 py-3 bg-slate-50 hover:bg-slate-100 focus:bg-white text-xs font-semibold border border-slate-200 focus:ring-1 focus:ring-[#B932B8] rounded-xl outline-none transition-all text-slate-900"
                  />
                  <button
                    type="submit"
                    className="bg-slate-950 hover:bg-[#B932B8] text-xs font-black text-white px-5 py-3 rounded-xl transition-all active:scale-95 shrink-0 uppercase tracking-widest"
                  >
                    Verify
                  </button>
                </form>

                {lookupError && (
                  <p className="text-[10px] text-red-500 font-extrabold max-w-sm mx-auto">{lookupError}</p>
                )}

                <div className="border-t border-slate-100 pt-3 flex flex-wrap items-center justify-center gap-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] text-slate-405 font-bold">
                      Not registered yet?
                    </span>
                    <button
                      onClick={triggerRegisterNow}
                      className="text-[#B932B8] hover:text-[#a120a0] text-[10px] font-black uppercase tracking-wide underline"
                    >
                      Register Here
                    </button>
                  </div>
                  <span className="text-slate-300 hidden sm:inline">•</span>
                  <button
                    type="button"
                    onClick={() => setChatMode('ai')}
                    className="text-[#3084FB] hover:text-[#B932B8] text-[10px] font-black uppercase tracking-wide flex items-center space-x-1"
                  >
                    <i className="fas fa-robot"></i>
                    <span>Ask AI Assistant Instead</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedImage && (
                  <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-2xl border border-slate-200/80 animate-in slide-in-from-bottom-2 duration-200 max-w-md">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-white border border-slate-300 relative">
                      <img src={selectedImage} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-[10px] font-black text-[#B932B8] uppercase">Image attachment ready</p>
                      <p className="text-[9px] text-slate-400 font-bold">Will be sent with your message</p>
                    </div>
                    <button
                      type="button"
                      onClick={clearSelectedImage}
                      className="w-7 h-7 rounded-full bg-red-100 hover:bg-red-200 text-red-600 flex items-center justify-center text-xs transition-all active:scale-90"
                      title="Remove image"
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                )}

                <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-all active:scale-95 shrink-0 ${
                      selectedImage ? 'bg-[#B932B8]/10 text-[#B932B8] border-[#B932B8]' : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-500'
                    }`}
                    title="Attach image"
                  >
                    <i className="fas fa-camera text-base"></i>
                  </button>

                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type here to chat or attach a photo..."
                    className="flex-grow px-5 py-3.5 bg-slate-50 hover:bg-slate-100 focus:bg-white text-xs md:text-sm font-medium border border-slate-200 focus:ring-1 focus:ring-[#B932B8] rounded-xl outline-none transition-all text-slate-900"
                  />

                  <button
                    type="submit"
                    disabled={isSending || (!inputText.trim() && !selectedImage)}
                    className="w-12 h-12 rounded-xl bg-[#B932B8] hover:bg-[#a120a0] active:scale-95 text-white flex items-center justify-center transition-all disabled:opacity-50 disabled:pointer-events-none shrink-0"
                  >
                    {isSending ? (
                      <i className="fas fa-spinner animate-spin text-sm"></i>
                    ) : (
                      <i className="fas fa-paper-plane text-sm"></i>
                    )}
                  </button>
                </form>
              </div>
            )}
          </div>
        </>
      ) : (
        /* BISHAARO AI ASSISTANT & VOICE CHAT VIEW */
        <>
          {voiceStatus !== 'idle' ? (
            <div className="flex-1 flex flex-col bg-gradient-to-b from-[#10223d] via-[#13294b] to-[#0b182b] text-white overflow-hidden">
              {/* Voice Status Stage */}
              <div className="px-6 pt-8 pb-5 flex flex-col items-center text-center shrink-0">
                <div className="relative flex items-center justify-center mb-4">
                  <div
                    className={`absolute w-28 h-28 rounded-full transition-all duration-300 ${
                      voiceStatus === 'error'
                        ? 'bg-red-500/20'
                        : isBishaaroSpeaking
                        ? 'bg-gradient-to-r from-[#B932B8]/50 to-[#3084FB]/50 animate-ping'
                        : voiceStatus === 'connected' && !isMuted
                        ? 'bg-[#3084FB]/25 animate-pulse'
                        : 'bg-white/10'
                    }`}
                  />
                  <div
                    className={`relative w-24 h-24 rounded-full flex items-center justify-center shadow-2xl border-2 transition-transform duration-200 ${
                      voiceStatus === 'error'
                        ? 'bg-red-500/20 border-red-400'
                        : isBishaaroSpeaking
                        ? 'bg-gradient-to-br from-[#B932B8] to-[#3084FB] border-white/80 scale-105'
                        : 'bg-gradient-to-br from-[#B932B8]/90 to-[#3084FB]/90 border-white/40'
                    }`}
                    style={
                      !isBishaaroSpeaking && voiceStatus === 'connected' && !isMuted && micLevel > 0.05
                        ? { transform: `scale(${1 + micLevel * 0.12})` }
                        : undefined
                    }
                  >
                    <i
                      className={`fas ${
                        voiceStatus === 'error'
                          ? 'fa-exclamation-triangle text-red-300'
                          : isBishaaroSpeaking
                          ? 'fa-wave-square'
                          : voiceStatus === 'connected'
                          ? isMuted
                            ? 'fa-microphone-slash'
                            : 'fa-microphone'
                          : 'fa-spinner animate-spin'
                      } text-3xl text-white`}
                    ></i>
                  </div>
                </div>

                <h3 className="text-xl font-black tracking-tight">Bishaaro</h3>
                <p className="text-xs font-bold uppercase tracking-widest mt-1 text-white/75">
                  {voiceStatus === 'requesting_mic' && 'Please allow microphone access...'}
                  {voiceStatus === 'connecting' && 'Connecting to Bishaaro...'}
                  {voiceStatus === 'connected' && isBishaaroSpeaking && 'Bishaaro is speaking...'}
                  {voiceStatus === 'connected' && !isBishaaroSpeaking && isMuted && 'Microphone muted'}
                  {voiceStatus === 'connected' && !isBishaaroSpeaking && !isMuted && 'Listening — speak in English'}
                  {voiceStatus === 'error' && 'Voice chat stopped'}
                </p>

                {pendingRedirect && (
                  <div className="mt-3 px-4 py-2 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold flex items-center space-x-2">
                    <i className="fas fa-spinner animate-spin text-[#e879f9]"></i>
                    <span>
                      {pendingRedirect === 'register'
                        ? 'Opening registration page...'
                        : 'Opening Student Login...'}
                    </span>
                    <button
                      type="button"
                      onClick={cancelPendingRedirect}
                      className="underline text-white/80 hover:text-white ml-1"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {/* Error Message or Live Transcripts */}
              <div className="flex-1 overflow-y-auto px-6 pb-4 space-y-3">
                {voiceError ? (
                  <div className="max-w-md mx-auto bg-red-500/15 border border-red-400/40 rounded-2xl p-4 text-center space-y-3">
                    <p className="text-xs md:text-sm font-semibold text-red-100 leading-relaxed">{voiceError}</p>
                    <div className="flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={startVoiceChat}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#B932B8] to-[#3084FB] text-white text-xs font-black uppercase tracking-wider active:scale-95 transition-all"
                      >
                        Try Again
                      </button>
                      <button
                        type="button"
                        onClick={() => stopVoiceChat()}
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-black uppercase tracking-wider transition-all"
                      >
                        Back to Chat
                      </button>
                    </div>
                  </div>
                ) : voiceTranscripts.length === 0 ? (
                  <p className="text-center text-xs text-white/60 font-medium max-w-sm mx-auto pt-4 leading-relaxed">
                    Bishaaro will greet you in English as soon as the call connects. Ask her about HOGAAN courses, campus location, or how to register!
                  </p>
                ) : (
                  voiceTranscripts.map((entry) => (
                    <div
                      key={entry.id}
                      className={`flex flex-col max-w-[85%] ${
                        entry.speaker === 'you' ? 'ml-auto items-end' : 'mr-auto items-start'
                      }`}
                    >
                      <span className="text-[10px] font-black uppercase tracking-wider text-white/60 mb-1 px-1">
                        {entry.speaker === 'you' ? 'You' : 'Bishaaro'}
                      </span>
                      <div
                        className={`px-4 py-2.5 rounded-2xl text-xs md:text-sm leading-relaxed text-left ${
                          entry.speaker === 'you'
                            ? 'bg-[#B932B8] text-white rounded-tr-sm font-medium'
                            : 'bg-white/10 text-white border border-white/15 rounded-tl-sm font-medium'
                        }`}
                      >
                        {entry.text}
                      </div>
                    </div>
                  ))
                )}
                <div ref={voiceTranscriptEndRef} />
              </div>

              {/* Call Controls */}
              <div className="p-4 border-t border-white/10 bg-[#0b182b]/90 flex items-center justify-center gap-4 shrink-0">
                <button
                  type="button"
                  disabled={voiceStatus !== 'connected'}
                  onClick={toggleMute}
                  className={`px-5 py-3 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center space-x-2 transition-all active:scale-95 disabled:opacity-40 ${
                    isMuted
                      ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                      : 'bg-white/10 text-white hover:bg-white/20 border border-white/15'
                  }`}
                >
                  <i className={`fas ${isMuted ? 'fa-microphone-slash' : 'fa-microphone'}`}></i>
                  <span>{isMuted ? 'Unmute' : 'Mute'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => stopVoiceChat()}
                  className="px-6 py-3 rounded-2xl bg-red-500 hover:bg-red-600 text-white text-xs font-black uppercase tracking-wider flex items-center space-x-2 shadow-lg transition-all active:scale-95"
                >
                  <i className="fas fa-phone-slash"></i>
                  <span>{voiceStatus === 'error' ? 'Close' : 'End Call'}</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 space-y-4">
                {aiMessages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const isError = msg.role === 'error';

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col max-w-[85%] ${
                        isUser ? 'ml-auto items-end animate-in slide-in-from-right-3' : 'mr-auto items-start animate-in slide-in-from-left-3'
                      }`}
                    >
                      {!isUser && (
                        <span className="text-[10px] text-slate-500 font-bold mb-1 ml-1.5 flex items-center space-x-1.5">
                          <span className="w-5 h-5 rounded-full bg-gradient-to-br from-[#B932B8] to-[#3084FB] text-white flex items-center justify-center text-[9px]">
                            <i className={`fas ${isError ? 'fa-exclamation' : 'fa-headset'}`}></i>
                          </span>
                          <span className="text-slate-800 font-black">
                            {isError ? 'Bishaaro Notice' : 'Bishaaro'}
                          </span>
                          {!isError && (
                            <span className="text-[8px] font-black uppercase px-1.5 py-0.5 rounded-sm bg-blue-100 text-[#3084FB] border border-blue-200">
                              HOGAAN AI
                            </span>
                          )}
                        </span>
                      )}

                      <div
                        className={`p-4 rounded-[22px] shadow-sm text-xs md:text-sm leading-relaxed text-left ${
                          isUser
                            ? 'bg-[#B932B8] text-white rounded-tr-sm font-medium'
                            : isError
                            ? 'bg-red-50 text-red-700 border border-red-200 rounded-tl-sm font-semibold'
                            : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-sm'
                        }`}
                      >
                        <p className="whitespace-pre-wrap font-sans font-medium">{msg.text}</p>

                        {msg.action === 'open_register' && (
                          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={triggerRegisterNow}
                              className="px-5 py-2.5 bg-gradient-to-r from-[#B932B8] to-[#e83ce7] hover:from-[#3084FB] hover:to-[#5ca0ff] text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-md transition-all active:scale-95 flex items-center space-x-2"
                            >
                              <i className="fas fa-user-plus text-xs"></i>
                              <span>Register Now</span>
                            </button>
                            {pendingRedirect === 'register' && (
                              <div className="flex items-center space-x-2 text-[10px] font-bold text-slate-500">
                                <i className="fas fa-spinner animate-spin text-[#B932B8]"></i>
                                <span>Opening registration page...</span>
                                <button
                                  type="button"
                                  onClick={cancelPendingRedirect}
                                  className="text-slate-400 hover:text-red-500 underline ml-1"
                                >
                                  Cancel
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        {msg.action === 'open_login' && (
                          <div className="mt-4 pt-3 border-t border-slate-100">
                            <button
                              type="button"
                              onClick={triggerLoginNow}
                              className="px-5 py-2.5 bg-[#10223d] hover:bg-[#3084FB] text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-md transition-all active:scale-95 flex items-center space-x-2"
                            >
                              <i className="fas fa-sign-in-alt text-xs"></i>
                              <span>Go to Student Login</span>
                            </button>
                          </div>
                        )}
                      </div>

                      <span className="text-[9px] text-slate-400 mt-1 px-1.5 font-bold font-mono">
                        {msg.timestamp}
                      </span>
                    </div>
                  );
                })}

                {isAiLoading && (
                  <div className="flex flex-col max-w-[75%] mr-auto items-start">
                    <span className="text-[10px] text-slate-500 font-bold mb-1 ml-1.5 flex items-center space-x-1.5">
                      <span className="w-5 h-5 rounded-full bg-gradient-to-br from-[#B932B8] to-[#3084FB] text-white flex items-center justify-center text-[9px]">
                        <i className="fas fa-headset"></i>
                      </span>
                      <span className="text-slate-800 font-black">Bishaaro</span>
                    </span>
                    <div className="px-5 py-3.5 rounded-[22px] rounded-tl-sm bg-white border border-slate-200/80 shadow-sm flex items-center space-x-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#B932B8] animate-bounce"></span>
                      <span className="w-2 h-2 rounded-full bg-[#3084FB] animate-bounce [animation-delay:150ms]"></span>
                      <span className="w-2 h-2 rounded-full bg-[#B932B8] animate-bounce [animation-delay:300ms]"></span>
                    </div>
                  </div>
                )}

                <div ref={aiMessagesEndRef} />
              </div>

              <div className="p-4 border-t border-slate-200 bg-white space-y-3">
                {aiMessages.length <= 2 && (
                  <div className="flex flex-wrap gap-2">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        disabled={isAiLoading}
                        onClick={() => sendAiMessage(prompt)}
                        className="px-3 py-1.5 bg-slate-50 hover:bg-purple-50 text-slate-700 hover:text-[#B932B8] border border-slate-200 hover:border-[#B932B8]/40 rounded-lg text-[11px] font-bold transition-all disabled:opacity-50"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                )}

                <form onSubmit={handleAiSubmit} className="flex items-center space-x-2.5">
                  <button
                    type="button"
                    onClick={startVoiceChat}
                    className="h-12 px-4 rounded-xl bg-[#10223d] hover:bg-[#3084FB] active:scale-95 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shrink-0 shadow-sm"
                    title="Start Voice Chat with Bishaaro"
                  >
                    <i className="fas fa-microphone text-sm"></i>
                    <span className="hidden sm:inline">Voice Chat</span>
                  </button>

                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    disabled={isAiLoading}
                    placeholder="Ask Bishaaro anything about HOGAAN Academy (in English)..."
                    className="flex-grow px-5 py-3.5 bg-slate-50 hover:bg-slate-100 focus:bg-white text-xs md:text-sm font-medium border border-slate-200 focus:ring-1 focus:ring-[#3084FB] rounded-xl outline-none transition-all text-slate-900 disabled:opacity-60"
                  />

                  <button
                    type="submit"
                    disabled={isAiLoading || !aiInput.trim()}
                    className="w-12 h-12 rounded-xl bg-gradient-to-r from-[#B932B8] to-[#3084FB] hover:opacity-95 active:scale-95 text-white flex items-center justify-center transition-all disabled:opacity-50 disabled:pointer-events-none shrink-0"
                  >
                    {isAiLoading ? (
                      <i className="fas fa-spinner animate-spin text-sm"></i>
                    ) : (
                      <i className="fas fa-paper-plane text-sm"></i>
                    )}
                  </button>
                </form>
              </div>
            </>
          )}
        </>
      )}

      {modalImageUrl && (
        <div
          className="fixed inset-0 z-[10000] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300"
          onClick={() => setModalImageUrl(null)}
        >
          <div className="absolute top-6 right-6 flex items-center space-x-3">
            <button
              onClick={() => {
                const link = document.createElement('a');
                link.href = modalImageUrl;
                link.download = 'hogaan-shared-image.png';
                link.click();
              }}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm transition-all"
              title="Download image"
            >
              <i className="fas fa-download"></i>
            </button>
            <button
              onClick={() => setModalImageUrl(null)}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm transition-all"
              title="Close"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
          <div className="max-w-4xl max-h-[85vh] overflow-hidden rounded-2xl relative" onClick={e => e.stopPropagation()}>
            <img
              src={modalImageUrl}
              alt="Magnified look"
              referrerPolicy="no-referrer"
              className="mx-auto max-w-full max-h-[85vh] object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentChat;
