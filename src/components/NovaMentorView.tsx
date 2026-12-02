import { useEffect, useRef, useState } from 'react';
import { Loader2, Send, Trash2 } from 'lucide-react';
import { api } from '../lib/api.ts';
import type { StudentAccount } from '../types.ts';

interface NovaMentorViewProps {
  student: StudentAccount;
  onStudentUpdate: (student: StudentAccount) => void;
}

const STARTER_PROMPTS = [
  'I am interested in computers, but I am not good at mathematics.',
  'Which stream after Class 10 keeps my options most flexible?',
  'Suggest what I should learn next based on my current progress.',
  'I feel confused and stressed about choosing the right career.',
];

export function NovaMentorView({ student, onStudentUpdate }: NovaMentorViewProps) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const selectedCareer = student.recommendations.find((c) => c.id === student.selectedCareerId);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [student.chatHistory.length, sending]);

  async function handleSend(textToSend?: string) {
    const content = (textToSend ?? input).trim();
    if (!content || sending) return;

    setError(null);
    if (!textToSend) setInput('');
    setSending(true);
    try {
      const res = await api.sendNovaMessage(content);
      onStudentUpdate(res.student);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nova could not reply right now.');
      if (!textToSend) setInput(content);
    } finally {
      setSending(false);
    }
  }

  async function handleClear() {
    setError(null);
    try {
      const res = await api.clearNovaChat();
      onStudentUpdate(res.student);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not clear chat history.');
    }
  }

  return (
    <div className="flex h-[calc(100vh-8.5rem)] min-h-[540px] flex-col rounded-2xl border border-indigo-950/10 bg-white overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 border-b border-indigo-950/10 bg-[#F6F5FC] px-6 py-4">
        <div className="flex items-center gap-3.5">
          <img
            src="/src/assets/images/mentor_nova_avatar_1796227759706.jpg"
            alt="Nova AI Career Mentor"
            referrerPolicy="no-referrer"
            className="h-11 w-11 rounded-xl border border-indigo-950/10 object-cover shrink-0"
          />
          <div>
            <h1 className="font-display text-lg font-bold text-indigo-950">Nova · AI Career Mentor</h1>
            <p className="text-xs text-slate-600">
              {selectedCareer
                ? `Context loaded: ${student.board} · Exploring ${selectedCareer.title}`
                : `Context loaded: ${student.name} · ${student.board}`}
            </p>
          </div>
        </div>

        {student.chatHistory.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-950/15 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-600 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Chat</span>
          </button>
        )}
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
        {student.chatHistory.length === 0 ? (
          <div className="mx-auto max-w-2xl py-6">
            <div className="rounded-2xl border border-indigo-950/10 bg-[#F6F5FC] p-6">
              <p className="font-display text-base font-bold text-indigo-950">
                Hi {student.name.split(' ')[0]}, I&apos;m Nova.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                I remember your 10 discovery answers{selectedCareer ? ` and your interest in ${selectedCareer.title}` : ''}. Ask me anything—about streams after Class 10, entrance exams, subject doubts, or feeling unsure. No question is too small.
              </p>
            </div>

            <div className="mt-6">
              <p className="text-xs font-semibold text-slate-500">Try asking Nova:</p>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="rounded-xl border border-indigo-950/10 bg-white p-3.5 text-left text-sm text-indigo-950 hover:border-indigo-400 hover:bg-[#F6F5FC] transition-colors cursor-pointer"
                  >
                    &ldquo;{prompt}&rdquo;
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          student.chatHistory.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-2xl rounded-2xl px-4 py-3.5 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white'
                    : 'border border-indigo-950/10 bg-[#F6F5FC] text-slate-800'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))
        )}

        {sending && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-indigo-950/10 bg-[#F6F5FC] px-4 py-3 text-sm text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin text-indigo-600" aria-hidden="true" />
              <span>Nova is thinking...</span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input Footer */}
      <div className="border-t border-indigo-950/10 bg-white px-6 py-4">
        {error && (
          <p role="alert" className="mb-2 text-xs font-medium text-red-600">
            {error}
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Nova about careers, streams, subjects, or next steps..."
            className="flex-1 rounded-xl border border-indigo-950/15 bg-[#F6F5FC]/50 px-4 py-3 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 transition-all shrink-0 cursor-pointer"
          >
            <span>Send</span>
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
