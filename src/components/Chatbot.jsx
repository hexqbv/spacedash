// src/components/Chatbot.jsx
import { useState, useRef, useEffect } from 'react';
import { FaRobot, FaTimes, FaPaperPlane, FaTrash } from 'react-icons/fa';
import { OpenAI } from 'openai';
import { useToast } from './ToastContext';
import { buildDashboardContext } from '../utils/contextBuilder';

/**
 * Chatbot — floating AI assistant using dashboard context.
 */
export default function Chatbot({ dashboardData }) {
  const { showToast } = useToast();
  const LOCAL_STORAGE_KEY = 'spaceDashChatMessages';
  const [isOpen, setIsOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([
    { type: 'bot', text: 'Hello! I am your SpaceDash assistant. Ask me anything about the ISS or current news!' }
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef(null);

  useEffect(() => {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length) setMessages(parsed);
      } catch {}
    }
  }, []);

  useEffect(() => {
    const trimmed = messages.slice(-30);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(trimmed));
  }, [messages]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, typing]);

  const fetchHFResponse = async (userQuery) => {
    const token = import.meta.env.VITE_HF_TOKEN;
    if (!token) return null;

    try {
      const client = new OpenAI({
        baseURL: "https://router.huggingface.co/v1",
        apiKey: token,
        dangerouslyAllowBrowser: true
      });

      const context = buildDashboardContext(dashboardData);
      const systemPrompt = "You are a dashboard assistant. Answer only from the provided dashboard context. If the answer is not present, say you don’t have that information. Do not use general internet knowledge. Keep answers short and useful.";
      
      const chatCompletion = await client.chat.completions.create({
        model: "mistralai/Mistral-7B-Instruct-v0.2",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Context:\n${context}\n\nQuestion: ${userQuery}` },
        ],
        max_tokens: 150,
      });

      return chatCompletion.choices[0].message.content.trim();
    } catch (error) {
      console.error('AI Error:', error);
      return null;
    }
  };

  const deterministicResponse = (query) => {
    const q = query.toLowerCase().trim();
    const { iss, news, astronauts } = dashboardData || {};

    // Greetings
    if (/^(hi|hello|hey|howdy|sup|yo|greetings)\b/.test(q)) {
      return "Hello! 👋 I'm your SpaceDash assistant. I can help you with:\n• ISS location and speed\n• Latest space & tech news\n• Astronaut information\nJust ask me anything!";
    }

    // Help / what can you do
    if (q.includes('help') || q.includes('what can you') || q.includes('what do you')) {
      return "I can answer questions about:\n• ISS position (latitude, longitude, speed)\n• News headlines loaded on the dashboard\n• Astronauts currently in space\nTry asking: \"Where is the ISS?\" or \"Show me the news\"";
    }

    // Speed-specific query
    if (q.includes('speed') || q.includes('fast') || q.includes('velocity')) {
      if (!iss) return "ISS data hasn't loaded yet. Try again in a moment.";
      if (iss.speed) {
        return `The ISS is currently traveling at approximately ${iss.speed.toFixed(2)} km/h. That's about ${(iss.speed / 1.609).toFixed(0)} mph!`;
      }
      return "Speed is still being calculated. The dashboard needs at least two position readings to compute speed.";
    }

    // ISS location queries
    if (q.includes('iss') || q.includes('location') || q.includes('where') || q.includes('latitude') || q.includes('longitude') || q.includes('position') || q.includes('track')) {
      if (!iss) return "ISS data hasn't loaded yet. Try again in a moment.";
      const lat = iss.latitude?.toFixed(4) || 'unknown';
      const lon = iss.longitude?.toFixed(4) || 'unknown';
      const spd = iss.speed ? `${iss.speed.toFixed(2)} km/h` : 'calculating...';
      const loc = iss.locationName || 'Over Earth';
      return `🛰️ The ISS is currently at:\n• Latitude: ${lat}°\n• Longitude: ${lon}°\n• Speed: ${spd}\n• Region: ${loc}`;
    }

    // News queries
    if (q.includes('news') || q.includes('headline') || q.includes('article') || q.includes('tech') || q.includes('science')) {
      if (!news || news.length === 0) return "No news articles have been loaded yet. Try refreshing the news section.";
      const techCount = news.filter(n => n.category === 'technology').length;
      const sciCount = news.filter(n => n.category === 'science').length;
      const top3 = news.slice(0, 3).map((n, i) => `${i + 1}. "${n.title}" (${n.source})`).join('\n');
      return `📰 I have ${news.length} articles loaded (${techCount} tech, ${sciCount} science).\n\nTop headlines:\n${top3}`;
    }

    // Astronaut queries
    if (q.includes('astronaut') || q.includes('people') || q.includes('crew') || q.includes('space') || q.includes('human')) {
      if (!astronauts) return "Astronaut data hasn't loaded yet.";
      const demoNote = astronauts.isDemoData || astronauts.isDemo ? ' (Demo data — live API unavailable)' : '';
      const names = astronauts.people.slice(0, 5).map(p => `• ${p.name} — ${p.craft}`).join('\n');
      return `👨‍🚀 There are currently ${astronauts.count} people in space${demoNote}:\n${names}${astronauts.people.length > 5 ? `\n...and ${astronauts.people.length - 5} more` : ''}`;
    }

    // Dashboard / status overview
    if (q.includes('dashboard') || q.includes('status') || q.includes('overview') || q.includes('summary')) {
      const issStatus = iss ? `ISS at ${iss.latitude?.toFixed(2)}°, ${iss.longitude?.toFixed(2)}°` : 'ISS data loading';
      const newsStatus = news ? `${news.length} articles loaded` : 'No news';
      const astroStatus = astronauts ? `${astronauts.count} astronauts` : 'Astronaut data loading';
      return `📊 Dashboard Overview:\n• ${issStatus}\n• ${newsStatus}\n• ${astroStatus}`;
    }

    // Thank you
    if (q.includes('thank') || q.includes('thanks')) {
      return "You're welcome! Let me know if you need anything else about the dashboard. 🚀";
    }

    return "I don't have that information in the dashboard data. Try asking about the ISS location, speed, news headlines, or astronauts!";
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setMessages((prev) => [...prev, { type: 'user', text: userMsg }]);
    setInput('');
    setTyping(true);

    let response = await fetchHFResponse(userMsg);
    if (!response || response.length < 5) response = deterministicResponse(userMsg);
    
    setMessages((prev) => [...prev, { type: 'bot', text: response }]);
    setTyping(false);
  };

  const clearChat = () => {
    setMessages([{ type: 'bot', text: 'Hello! I am your SpaceDash assistant. Ask me anything about the ISS or current news!' }]);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    showToast('Chat history cleared', 'info');
  };

  return (
    <>
      <button className="chatbot-fab" onClick={() => setIsOpen(!isOpen)} aria-label="Chatbot toggle">
        {isOpen ? <FaTimes /> : <FaRobot />}
      </button>

      {isOpen && (
        <div className="chatbot-panel" role="dialog" aria-modal="true">
          <div className="chatbot-header">
            <h4>SpaceDash AI Assistant</h4>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={clearChat} title="Clear chat" aria-label="Clear chat">
                <FaTrash size={16} />
              </button>
              <button onClick={() => setIsOpen(false)} aria-label="Close chat">
                <FaTimes size={18} />
              </button>
            </div>
          </div>
          <div className="chatbot-messages" ref={scrollRef}>
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.type}`}>{m.text}</div>
            ))}
            {typing && (
              <div className="chat-msg bot typing-indicator">Thinking...</div>
            )}
          </div>
          <div className="chatbot-input">
            <input
              type="text"
              placeholder="Ask me about the dashboard..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={handleSend} 
              disabled={typing || !input.trim()} 
              className="chat-send-btn"
              aria-label="Send message"
            >
              <FaPaperPlane />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
