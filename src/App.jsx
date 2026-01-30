import { useState, useEffect, useRef } from 'react';

// Natural language date parser
function parseDeadline(text) {
  const now = new Date();
  let title = text;
  let date = null;

  // Common patterns
  const patterns = [
    // "Saturday at 11:59 PM"
    {
      regex: /(.+?)(?:\s+(?:due|by))?\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i,
      parse: (match) => {
        const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const targetDay = dayNames.indexOf(match[2].toLowerCase());
        const hours = parseInt(match[3]);
        const minutes = match[4] ? parseInt(match[4]) : 0;
        const isPM = match[5]?.toLowerCase() === 'pm';
        
        const d = new Date(now);
        const currentDay = d.getDay();
        let daysUntil = targetDay - currentDay;
        if (daysUntil <= 0) daysUntil += 7;
        d.setDate(d.getDate() + daysUntil);
        d.setHours(isPM && hours !== 12 ? hours + 12 : (!isPM && hours === 12 ? 0 : hours), minutes, 0, 0);
        
        return { title: match[1].trim(), date: d };
      }
    },
    // "tomorrow at 5pm"
    {
      regex: /(.+?)(?:\s+(?:due|by))?\s+tomorrow\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i,
      parse: (match) => {
        const d = new Date(now);
        d.setDate(d.getDate() + 1);
        const hours = parseInt(match[2]);
        const minutes = match[3] ? parseInt(match[3]) : 0;
        const isPM = match[4]?.toLowerCase() === 'pm';
        d.setHours(isPM && hours !== 12 ? hours + 12 : (!isPM && hours === 12 ? 0 : hours), minutes, 0, 0);
        return { title: match[1].trim(), date: d };
      }
    },
    // "in X days/hours"
    {
      regex: /(.+?)(?:\s+(?:due|by))?\s+in\s+(\d+)\s+(day|days|hour|hours|week|weeks)/i,
      parse: (match) => {
        const d = new Date(now);
        const amount = parseInt(match[2]);
        const unit = match[3].toLowerCase();
        if (unit.startsWith('day')) d.setDate(d.getDate() + amount);
        else if (unit.startsWith('hour')) d.setHours(d.getHours() + amount);
        else if (unit.startsWith('week')) d.setDate(d.getDate() + amount * 7);
        return { title: match[1].trim(), date: d };
      }
    },
    // "MM/DD at HH:MM"
    {
      regex: /(.+?)(?:\s+(?:due|by))?\s+(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i,
      parse: (match) => {
        const month = parseInt(match[2]) - 1;
        const day = parseInt(match[3]);
        let year = match[4] ? parseInt(match[4]) : now.getFullYear();
        if (year < 100) year += 2000;
        const hours = parseInt(match[5]);
        const minutes = match[6] ? parseInt(match[6]) : 0;
        const isPM = match[7]?.toLowerCase() === 'pm';
        
        const d = new Date(year, month, day);
        d.setHours(isPM && hours !== 12 ? hours + 12 : (!isPM && hours === 12 ? 0 : hours), minutes, 0, 0);
        return { title: match[1].trim(), date: d };
      }
    },
    // Just day of week without time
    {
      regex: /(.+?)(?:\s+(?:due|by))?\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/i,
      parse: (match) => {
        const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const targetDay = dayNames.indexOf(match[2].toLowerCase());
        const d = new Date(now);
        const currentDay = d.getDay();
        let daysUntil = targetDay - currentDay;
        if (daysUntil <= 0) daysUntil += 7;
        d.setDate(d.getDate() + daysUntil);
        d.setHours(23, 59, 0, 0);
        return { title: match[1].trim(), date: d };
      }
    },
    // "next week"
    {
      regex: /(.+?)(?:\s+(?:due|by))?\s+next\s+week/i,
      parse: (match) => {
        const d = new Date(now);
        d.setDate(d.getDate() + 7);
        d.setHours(23, 59, 0, 0);
        return { title: match[1].trim(), date: d };
      }
    },
    // "tonight"
    {
      regex: /(.+?)(?:\s+(?:due|by))?\s+tonight/i,
      parse: (match) => {
        const d = new Date(now);
        d.setHours(23, 59, 0, 0);
        return { title: match[1].trim(), date: d };
      }
    },
    // "today at HH:MM"
    {
      regex: /(.+?)(?:\s+(?:due|by))?\s+today\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i,
      parse: (match) => {
        const d = new Date(now);
        const hours = parseInt(match[2]);
        const minutes = match[3] ? parseInt(match[3]) : 0;
        const isPM = match[4]?.toLowerCase() === 'pm';
        d.setHours(isPM && hours !== 12 ? hours + 12 : (!isPM && hours === 12 ? 0 : hours), minutes, 0, 0);
        return { title: match[1].trim(), date: d };
      }
    }
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern.regex);
    if (match) {
      const result = pattern.parse(match);
      if (result.title && result.date) {
        return result;
      }
    }
  }

  // Fallback: use full text as title, set deadline to end of today
  const fallbackDate = new Date(now);
  fallbackDate.setHours(23, 59, 0, 0);
  return { title: text, date: fallbackDate };
}

function formatDate(date) {
  const d = new Date(date);
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const isToday = d.toDateString() === now.toDateString();
  const isTomorrow = d.toDateString() === tomorrow.toDateString();
  
  const timeStr = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  
  if (isToday) return `Today at ${timeStr}`;
  if (isTomorrow) return `Tomorrow at ${timeStr}`;
  
  const dateStr = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  return `${dateStr} at ${timeStr}`;
}

function getTimeRemaining(date) {
  const now = new Date();
  const d = new Date(date);
  const diff = d - now;
  
  if (diff < 0) return { text: 'Overdue', urgent: true };
  
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);
  
  if (hours < 1) return { text: 'Less than 1 hour', urgent: true };
  if (hours < 24) return { text: `${hours} hour${hours !== 1 ? 's' : ''} left`, urgent: hours < 6 };
  if (days < 7) return { text: `${days} day${days !== 1 ? 's' : ''} left`, urgent: days < 2 };
  return { text: `${days} days left`, urgent: false };
}

// Microphone Icon Component
function MicIcon({ isListening }) {
  return (
    <svg 
      width="28" 
      height="28" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      className={isListening ? 'animate-pulse' : ''}
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" x2="12" y1="19" y2="22" />
    </svg>
  );
}

// Trash Icon Component
function TrashIcon() {
  return (
    <svg 
      width="20" 
      height="20" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      <line x1="10" x2="10" y1="11" y2="17" />
      <line x1="14" x2="14" y1="11" y2="17" />
    </svg>
  );
}

// Check if speech recognition is supported
const SpeechRecognition = typeof window !== 'undefined' 
  ? (window.SpeechRecognition || window.webkitSpeechRecognition)
  : null;

export default function App() {
  const [deadlines, setDeadlines] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [showManual, setShowManual] = useState(false);
  const recognitionRef = useRef(null);

  // Load deadlines from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('deadlines');
    if (saved) {
      try {
        setDeadlines(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse saved deadlines');
      }
    }
  }, []);

  // Save deadlines to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('deadlines', JSON.stringify(deadlines));
  }, [deadlines]);

  // Initialize speech recognition
  useEffect(() => {
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const current = event.results[event.results.length - 1];
        const text = current[0].transcript;
        setTranscript(text);
        
        if (current.isFinal) {
          addDeadline(text);
          setTranscript('');
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setError(`Voice error: ${event.error}. Try the text input below.`);
        setIsListening(false);
        setShowManual(true);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  const addDeadline = (text) => {
    if (!text.trim()) return;
    
    const { title, date } = parseDeadline(text);
    const newDeadline = {
      id: Date.now(),
      title: title || text,
      date: date.toISOString(),
      createdAt: new Date().toISOString()
    };
    
    setDeadlines(prev => [...prev, newDeadline].sort((a, b) => new Date(a.date) - new Date(b.date)));
    setError('');
  };

  const deleteDeadline = (id) => {
    setDeadlines(prev => prev.filter(d => d.id !== id));
  };

  const toggleListening = () => {
    if (!SpeechRecognition) {
      setError('Voice input not supported in this browser. Use Chrome or Safari, or type below.');
      setShowManual(true);
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setError('');
      setTranscript('');
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (e) {
        setError('Could not start voice input. Please try again.');
      }
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualInput.trim()) {
      addDeadline(manualInput);
      setManualInput('');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Background pattern */}
      <div className="fixed inset-0 opacity-30">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 25% 25%, rgba(59, 130, 246, 0.1) 0%, transparent 50%),
                           radial-gradient(circle at 75% 75%, rgba(147, 51, 234, 0.1) 0%, transparent 50%)`
        }} />
      </div>

      <div className="relative max-w-lg mx-auto px-4 py-8 pb-32">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
            Deadline AI
          </h1>
          <p className="text-slate-400 text-sm">
            Speak your deadlines. Stay on track.
          </p>
        </header>

        {/* Deadlines List */}
        <div className="space-y-3">
          {deadlines.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-slate-800/50 flex items-center justify-center">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-slate-600">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <p className="text-slate-500 text-lg mb-2">No deadlines yet</p>
              <p className="text-slate-600 text-sm">
                Tap the button below and say something like<br />
                <span className="text-slate-400">"Essay due Friday at 5pm"</span>
              </p>
            </div>
          ) : (
            deadlines.map((deadline, index) => {
              const timeRemaining = getTimeRemaining(deadline.date);
              return (
                <div
                  key={deadline.id}
                  className="group bg-slate-800/60 backdrop-blur-sm rounded-2xl p-4 border border-slate-700/50 hover:border-slate-600/50 transition-all duration-200"
                  style={{ 
                    animationDelay: `${index * 50}ms`,
                    animation: 'fadeInUp 0.3s ease-out forwards'
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-medium text-lg truncate mb-1">
                        {deadline.title}
                      </h3>
                      <p className="text-slate-400 text-sm mb-2">
                        {formatDate(deadline.date)}
                      </p>
                      <span className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full ${
                        timeRemaining.urgent 
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      }`}>
                        {timeRemaining.text}
                      </span>
                    </div>
                    <button
                      onClick={() => deleteDeadline(deadline.id)}
                      className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-200 opacity-60 group-hover:opacity-100"
                      aria-label="Delete deadline"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Error message */}
        {error && (
          <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400 text-sm text-center">
            {error}
          </div>
        )}

        {/* Manual input toggle & form */}
        <div className="mt-6">
          {!showManual ? (
            <button
              onClick={() => setShowManual(true)}
              className="w-full text-slate-500 text-sm hover:text-slate-400 transition-colors py-2"
            >
              Or type your deadline →
            </button>
          ) : (
            <form onSubmit={handleManualSubmit} className="flex gap-2">
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="e.g., Math homework due tomorrow at 3pm"
                className="flex-1 bg-slate-800/60 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              />
              <button
                type="submit"
                className="px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition-colors"
              >
                Add
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Fixed bottom button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-slate-900 via-slate-900/95 to-transparent pt-16">
        <div className="max-w-lg mx-auto">
          {/* Transcript display */}
          {transcript && (
            <div className="mb-3 p-3 bg-slate-800/80 backdrop-blur rounded-xl border border-slate-700">
              <p className="text-slate-300 text-sm text-center">
                <span className="text-slate-500">Hearing: </span>
                {transcript}
              </p>
            </div>
          )}
          
          <button
            onClick={toggleListening}
            className={`w-full py-4 px-6 rounded-2xl font-semibold text-lg flex items-center justify-center gap-3 transition-all duration-300 shadow-lg ${
              isListening
                ? 'bg-red-500 hover:bg-red-400 text-white shadow-red-500/25 scale-[1.02]'
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/25 hover:shadow-blue-500/40 hover:scale-[1.02]'
            }`}
          >
            <MicIcon isListening={isListening} />
            {isListening ? 'Listening... Tap to stop' : 'Add Deadline'}
          </button>
        </div>
      </div>

      {/* CSS Animation */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
