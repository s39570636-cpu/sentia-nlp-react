import { useState, useRef, useEffect } from 'react';
import './index.css';

function App() {
  const [messages, setMessages] = useState([
    { id: 1, text: "Customer Agent connected. How can we help you today?", isBot: true, nlp: null }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = { id: Date.now(), text: input, isBot: false, nlp: null };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      // Send to our Node.js NLP backend
      const response = await fetch('http://localhost:5000/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg.text })
      });
      
      const data = await response.json();
      
      // Update original message with NLP data
      setMessages(prev => prev.map(m => 
        m.id === userMsg.id ? { ...m, nlp: data } : m
      ));

      // Simulate Bot Response based on sentiment
      setTimeout(() => {
        let botText = "I understand. I'm routing your ticket to the standard support queue.";
        if (data.score < -2) {
          botText = "I detect you are frustrated. I am immediately escalating this to our Urgent Care human team. Please hold.";
        } else if (data.score > 2) {
          botText = "I'm glad you're happy! Let me pass this to our Customer Success team so they know we did a good job.";
        }

        setMessages(prev => [...prev, {
          id: Date.now(),
          text: botText,
          isBot: true,
          nlp: null
        }]);
        setIsTyping(false);
      }, 1500);

    } catch (err) {
      console.error(err);
      setIsTyping(false);
    }
  };

  return (
    <div className="container">
      <div className="header">
        <h1>Sentia <span>NLP Support</span></h1>
        <div className="firebase-status">🔥 Firebase DB: <strong>Connected</strong></div>
      </div>

      <div className="chat-interface">
        <div className="messages-area">
          {messages.map((msg) => (
            <div key={msg.id} className={`message-wrapper ${msg.isBot ? 'bot' : 'user'}`}>
              <div className="message-bubble">
                {msg.text}
              </div>
              
              {/* Display NLP metadata attached to user messages */}
              {msg.nlp && (
                <div className="nlp-data">
                  <div className="nlp-badge">Sentiment: <b>{msg.nlp.score}</b></div>
                  <div className={`nlp-badge ${msg.nlp.score < 0 ? 'red' : 'green'}`}>Tag: <b>{msg.nlp.status}</b></div>
                  <div className="nlp-route">↳ {msg.nlp.action}</div>
                </div>
              )}
            </div>
          ))}
          {isTyping && <div className="typing-indicator">Agent is typing...</div>}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-area">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your message to support..."
          />
          <button onClick={handleSend}>Send NLP</button>
        </div>
      </div>
      
      <div className="footer">Powered by React, Node.js, NLP & Firebase</div>
    </div>
  );
}

export default App;
