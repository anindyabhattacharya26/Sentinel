import React, { useState, useRef, useEffect } from 'react';
import '../pages/sidebarChat.css';

export default function SidebarChat({ messages, setMessages }) {
  const [input, setInput] = useState('');
  const messagesRef = useRef(null);

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text) return;

    const userMsg = { role: "user", content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');

    try {
      // Show temporary "Thinking..." message
      setMessages(prev => [...prev, { role: "assistant", content: "Thinking..." }]);

      const response = await fetch('http://localhost:8000/mistral/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });

      // Create stream reader
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let aiText = "";
      let firstChunk = true;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        aiText += chunk;

        // If this is the first real chunk, replace "Thinking..." with empty string
        setMessages(prev => {
          const updated = [...prev];
          const lastMsg = updated[updated.length - 1];
          if (lastMsg.role === "assistant") {
            if (firstChunk) {
              updated[updated.length - 1] = { ...lastMsg, content: "" };
              firstChunk = false;
            }
            updated[updated.length - 1] = { ...updated[updated.length - 1], content: aiText };
          }
          return updated;
        });
      }
    } catch (err) {
      console.error('Mistral request failed', err);
      const errMsg = { role: "assistant", content: "⚠️ Error: assistant unavailable" };
      setMessages(prev => [...prev, errMsg]);
    }
  };

  const onKeyDown = (e) => { if (e.key === 'Enter') sendMessage(); };

  return (
    <div className="chat-container" style={{ height: '100%' }}>
      <div className="chat-messages" ref={messagesRef}>
        <h2>How can I help you today?</h2>
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'user' : 'ai'}>
            {m.content}
          </div>
        ))}
      </div>

      <div className="chat-input">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Type a message..."
        />
        <button className='send' onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}
