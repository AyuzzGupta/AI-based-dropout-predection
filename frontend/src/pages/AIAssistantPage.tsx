import React, { useState, useRef, useEffect } from 'react';
import { api } from '../services/api.js';
import { ChatMessage } from '../types.js';

const AIAssistantPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Suggestion Pills
  const suggestionPills = [
    "Behavioral intervention strategies",
    "Parent counseling outline",
    "Study tracker templates",
    "Attendance boost suggestions",
  ];

  useEffect(() => {
    setMessages([
      {
        role: 'model',
        text: "Hello! I am your AI Counseling Assistant. You can ask me about behavioral intervention strategies, communication plans, study trackers, or parent counseling techniques. How can I help you today?",
      },
    ]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: query };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const data = await api.post('/ai/counsel', { question: query });
      const modelMessage: ChatMessage = { role: 'model', text: data.response };
      setMessages((prev) => [...prev, modelMessage]);
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { role: 'model', text: 'Error: Failed to fetch counseling suggestions. Check your backend server.' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const formatMessage = (text: string) => {
    let html = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/```([\s\S]*?)```/g, '<pre class="bg-slate-950 p-3 rounded-lg my-2 text-xs font-mono border border-slate-800 overflow-x-auto"><code>$1</code></pre>');
    html = html.replace(/`(.*?)`/g, '<code class="bg-slate-900 px-1 rounded font-mono text-cyan-400">$1</code>');
    html = html.replace(/\n/g, '<br />');
    return { __html: html };
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col bg-slate-900 rounded-xl border border-slate-800/80 shadow-2xl overflow-hidden">
      <header className="p-4 border-b border-slate-800 bg-slate-950/20">
        <h2 className="text-base font-bold text-white uppercase tracking-wider">AI Counselor Advisor</h2>
        <p className="text-xs text-slate-400 mt-0.5">Empathetic, structured advice regarding educational interventions, behavioral tracking, and student counseling.</p>
      </header>

      {/* Suggestion Pills */}
      {messages.length === 1 && !isLoading && (
        <div className="px-6 pt-4">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Frequently Asked Topics</span>
          <div className="flex flex-wrap gap-2">
            {suggestionPills.map((pill, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(pill)}
                className="bg-slate-850 hover:bg-slate-800 border border-slate-850 hover:border-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              >
                {pill}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 p-6 overflow-y-auto space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex items-start gap-3.5 ${msg.role === 'user' ? 'justify-end' : ''}`}>
            {msg.role === 'model' && (
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-500 flex-shrink-0 flex items-center justify-center font-black text-[10px] text-white shadow shadow-violet-600/10">
                AI
              </div>
            )}
            <div className={`max-w-xl p-4 rounded-xl text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-cyan-600 text-white font-medium shadow' 
                : 'bg-slate-800 text-slate-200 border border-slate-750'
            }`}>
              <p dangerouslySetInnerHTML={formatMessage(msg.text)}></p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-start gap-3.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-500 flex-shrink-0 flex items-center justify-center font-black text-[10px] text-white shadow shadow-violet-600/10">
              AI
            </div>
            <div className="max-w-xl p-4 rounded-xl bg-slate-800 border border-slate-750 flex items-center">
              <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Footer input */}
      <footer className="p-4 border-t border-slate-800 bg-slate-950/20">
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask anything about behavioral interventions or classroom support..."
            className="flex-1 bg-slate-850 border border-slate-750 rounded-lg py-2.5 px-4 focus:outline-none focus:ring-1 focus:ring-cyan-500 text-sm text-white placeholder-slate-500"
            disabled={isLoading}
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
            className="bg-cyan-600 hover:bg-cyan-750 text-white font-bold py-2.5 px-5 rounded-lg transition-colors text-sm disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </footer>
    </div>
  );
};

export default AIAssistantPage;
