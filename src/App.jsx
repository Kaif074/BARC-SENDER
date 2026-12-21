import { useEffect, useRef, useState } from "react";
import { ref, push, onValue, remove } from "firebase/database";
import { db } from "./firebase";
import "./App.css";

const SENDER_ID = "sender-app";

export default function App() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const bottomRef = useRef(null);

  // Live-load only the messages sent by this app
  useEffect(() => {
    const unsubscribe = onValue(ref(db, "messages"), (snapshot) => {
      const data = snapshot.val() || {};
      const list = Object.entries(data)
        .map(([id, m]) => ({ id, ...m }))
        .filter((m) => m.sender === SENDER_ID)
        .sort((a, b) => a.timestamp - b.timestamp);
      setMessages(list);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    setText("");
    await push(ref(db, "messages"), {
      text: value,
      sender: SENDER_ID,
      timestamp: Date.now(),
    });
  };

  const deleteMessage = async (id) => {
    await remove(ref(db, `messages/${id}`));
  };

  const formatTime = (ts) =>
    new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="app">
      <div className="chat">
        <header className="chat-header">
          <img src="/logo.svg" alt="BARC" className="avatar" />
          <div>
            <div className="chat-title">BARC</div>
            <div className="chat-sub">online</div>
          </div>
        </header>

        <main className="messages">
          {messages.length === 0 && (
            <div className="empty">No messages yet. Say something!</div>
          )}
          {messages.map((m) => (
            <div key={m.id} className="bubble-row">
              <div className="bubble">
                <span className="text">{m.text}</span>
                <div className="meta">
                  <span className="time">
                    {formatTime(m.timestamp)} <span className="ticks">✓✓</span>
                  </span>
                  <button
                    className="delete-btn"
                    onClick={() => deleteMessage(m.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </main>

        <form className="composer" onSubmit={sendMessage}>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message"
          />
          <button type="submit" className="send" disabled={!text.trim()}>
            ➤
          </button>
        </form>
      </div>
    </div>
  );
}