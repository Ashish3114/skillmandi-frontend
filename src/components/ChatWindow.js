import React, { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

// bookingId: the booking this chat belongs to
// otherUserId: the person you're chatting with
export default function ChatWindow({ bookingId, otherUserId }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('token');

    // Live backend on Render. For local testing, temporarily swap this
    // for 'http://localhost:5000' instead.
    socketRef.current = io('https://skillmandi-backend-y9r3.onrender.com', {
      auth: { token },
    });

    socketRef.current.on('connect', () => {
      console.log('Chat connected:', socketRef.current.id);
    });

    socketRef.current.on('connect_error', (err) => {
      console.error('Chat connection failed:', err.message);
    });

    socketRef.current.emit('join_room', bookingId);

    socketRef.current.on('new_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socketRef.current.on('message_error', (err) => {
      console.error(err);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [bookingId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function handleSend() {
    if (!text.trim()) return;
    socketRef.current.emit('send_message', {
      bookingId,
      receiverId: otherUserId,
      text,
    });
    setText('');
  }

  return (
    <div className="flex flex-col h-96 w-full max-w-sm rounded-2xl border border-gray-200 bg-gray-50">
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.map((m) => (
          <div key={m.id} className="text-sm text-gray-800 bg-white border border-gray-100 rounded-xl px-3 py-2 w-fit max-w-[80%] shadow-sm">
            {m.text}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="flex gap-2 p-3 border-t border-gray-200 bg-white rounded-b-2xl">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
          className="flex-1 bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          onClick={handleSend}
          className="bg-indigo-600 text-white font-semibold text-sm px-4 rounded-xl hover:bg-indigo-700 transition"
        >
          Send
        </button>
      </div>
    </div>
  );
}