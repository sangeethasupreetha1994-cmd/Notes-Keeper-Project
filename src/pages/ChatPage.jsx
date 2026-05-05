import { useState, useEffect, useRef } from "react";
import { sendMessageToGemini } from "../api-gemini";
import {
  FaMicrophone,
  FaSearch,
  FaTrash,
  FaMagic,
} from "react-icons/fa";

export default function ChatPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);

  // 🌗 Theme from Navbar
  const dark = localStorage.getItem("theme") === "dark";

  // ✅ Load chats (FIXED)
  useEffect(() => {
    const loadChats = async () => {
      try {
        const res = await fetch("http://localhost:3000/chats");
        const data = await res.json();

        const safeData = Array.isArray(data) ? data : [];

        const formatted = safeData.flatMap((chat) => [
          { sender: "user", text: chat.user },
          { sender: "bot", text: chat.bot },
        ]);

        setMessages(formatted);
      } catch (err) {
        console.error("Load chat error:", err);
        setMessages([]);
      }
    };

    loadChats();
  }, []);

  // 🔽 Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 🤖 Send
  const handleSend = async () => {
    if (!input.trim()) return;

    const userText = input;

    setMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setLoading(true);

    try {
      const reply = await sendMessageToGemini(userText);

      setMessages((prev) => [...prev, { sender: "bot", text: reply }]);

      // ✅ SAVE CHAT (FIXED)
      await fetch("http://localhost:3000/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user: userText,
          bot: reply,
          time: new Date().toLocaleString(),
        }),
      });

    } catch (err) {
      console.error("Chat send error:", err);

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "⚠️ API limit reached. Try again later.",
        },
      ]);
    }

    setInput("");
    setLoading(false);
  };

  // 🎤 Voice
  const startVoice = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) return alert("Voice not supported");

    const recognition = new SpeechRecognition();
    recognition.onresult = (e) =>
      setInput(e.results[0][0].transcript);

    recognition.start();
  };

  // 🗑️ Clear (FIXED)
  const clearChats = async () => {
    if (!window.confirm("Clear all chats?")) return;

    try {
      const res = await fetch("http://localhost:3000/chats");
      const data = await res.json();

      for (let chat of data) {
        await fetch(`http://localhost:3000/chats/${chat.id}`, {
          method: "DELETE",
        });
      }

      setMessages([]);
    } catch (err) {
      console.error("Clear chat error:", err);
    }
  };

  // 🔍 Search
  const filteredMessages = messages.filter((msg) =>
    msg.text.toLowerCase().includes(search.toLowerCase())
  );

  // ✨ Summarize
  const summarizeChat = async () => {
    if (messages.length === 0) return;

    const fullText = messages.map((m) => m.text).join("\n");

    try {
      const summary = await sendMessageToGemini(
        `Summarize this conversation:\n${fullText}`
      );

      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "📌 Summary:\n" + summary },
      ]);
    } catch (err) {
      console.error("Summary error:", err);
      alert("⚠️ Cannot summarize now (API limit)");
    }
  };

  return (
    <div
      className={`min-h-screen flex justify-center items-center p-4 ${
        dark
          ? "bg-gradient-to-br from-[#020617] via-[#0f172a] to-[#1e293b] text-white"
          : "bg-gradient-to-br from-[#e0f2fe] via-[#f8fafc] to-[#dbeafe] text-black"
      }`}
    >
      {/* 💬 CHAT BOX */}
      <div
        className={`w-full max-w-2xl h-[80vh] flex flex-col rounded-xl backdrop-blur-md ${
          dark
            ? "bg-slate-900/80 border border-slate-700 shadow-2xl shadow-black/50"
            : "bg-white/80 border border-gray-300 shadow-2xl shadow-gray-400/40"
        }`}
      >
        {/* HEADER */}
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="font-bold text-lg">Chatbot 💬</h2>

          <div className="flex gap-2">
            <button
              onClick={summarizeChat}
              className="bg-purple-500 px-3 py-1 rounded text-white text-sm"
            >
              <FaMagic />
            </button>

            <button
              onClick={clearChats}
              className="bg-red-500 px-3 py-1 rounded text-white text-sm"
            >
              <FaTrash />
            </button>
          </div>
        </div>

        {/* SEARCH */}
        <div className="flex items-center gap-2 p-3">
          <FaSearch />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className={`flex-1 p-2 rounded ${
              dark
                ? "bg-slate-700 text-white"
                : "bg-gray-200 text-black"
            }`}
          />
        </div>

        {/* CHAT */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">

          {filteredMessages.length === 0 && (
            <p className="text-center opacity-60">
              Start chatting 👇
            </p>
          )}

          {filteredMessages.map((msg, i) => (
            <div
              key={i}
              className={`p-2 rounded max-w-[70%] ${
                msg.sender === "user"
                  ? "bg-green-500 text-white ml-auto"
                  : dark
                  ? "bg-slate-700"
                  : "bg-gray-300"
              }`}
            >
              {msg.text}
            </div>
          ))}

          {loading && <div>Typing...</div>}

          <div ref={chatEndRef}></div>
        </div>

        {/* INPUT */}
        <div className="p-3 flex gap-2">
          <button
            onClick={startVoice}
            className="bg-blue-500 px-3 rounded text-white"
          >
            <FaMicrophone />
          </button>

          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type message..."
            className={`flex-1 p-2 rounded ${
              dark
                ? "bg-slate-700 text-white"
                : "bg-gray-200 text-black"
            }`}
          />

          <button
            onClick={handleSend}
            className="bg-green-500 px-4 rounded text-white"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}