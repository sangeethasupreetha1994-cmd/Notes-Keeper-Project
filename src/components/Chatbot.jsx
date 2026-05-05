import { useState, useEffect, useRef } from "react";
import { sendMessageToGemini } from "../api-gemini";
import { FaMicrophone, FaSearch, FaSun, FaMoon } from "react-icons/fa";

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("chatbot-theme") === "dark"
  );

  const chatEndRef = useRef(null);

  // ✅ SAVE THEME
  useEffect(() => {
    localStorage.setItem(
      "chatbot-theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  // ✅ LOAD CHATS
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
        console.error("Chat load error:", err);
      }
    };

    loadChats();
  }, []);

  // 🔽 Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 🤖 SEND MESSAGE
  const handleSend = async () => {
    if (!input.trim()) return;

    const userText = input;

    setMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setLoading(true);

    try {
      const reply = await sendMessageToGemini(userText);

      setMessages((prev) => [...prev, { sender: "bot", text: reply }]);

      await fetch("http://localhost:3000/chats", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user: userText,
          bot: reply,
          time: new Date().toLocaleString(),
        }),
      });

    } catch (err) {
      console.error("Chat error:", err);

      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "⚠️ Error / Limit reached" },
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

  // 🗑️ CLEAR CHATS
  const clearChats = async () => {
    if (!window.confirm("Are you sure to clear all chats?")) return;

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
      console.error("Clear error:", err);
    }
  };

  // 🔍 SEARCH
  const filteredMessages = messages.filter((msg) =>
    msg.text.toLowerCase().includes(search.toLowerCase())
  );

  // ✨ SUMMARIZE (FIXED)
  const summarizeChat = async () => {
    if (messages.length === 0) {
      alert("No messages to summarize");
      return;
    }

    setLoading(true);

    const fullText = messages.map((m) => m.text).join("\n");

    try {
      const summary = await sendMessageToGemini(
        `Summarize this conversation clearly in 3-4 lines:\n${fullText}`
      );

      if (!summary || summary.includes("Error")) {
        alert("AI not responding. Check API.");
        return;
      }

      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "📌 Summarize:\n" + summary },
      ]);

    } catch (err) {
      console.error("Summarize error:", err);
      alert("Limit reached. Try later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-50 bg-green-500 text-white p-4 rounded-full shadow-lg"
        >
          💬
        </button>
      )}

      {open && (
        <div
          className={`fixed z-50 bottom-4 right-4 w-[90%] max-w-xs h-[65vh] max-h-[450px] rounded-xl shadow-lg flex flex-col p-3 ${
            darkMode ? "bg-slate-900 text-white" : "bg-white text-black"
          }`}
        >

          <div className="flex justify-between items-center mb-2">
            <h3>Chatbot</h3>

            <div className="flex gap-2 items-center">

              <button onClick={() => setDarkMode(!darkMode)}>
                {darkMode ? <FaSun /> : <FaMoon />}
              </button>

              <button
                onClick={summarizeChat}
                className="bg-purple-500 px-2 py-1 text-xs rounded text-white"
              >
                Summarize
              </button>

              <button
                onClick={clearChats}
                className="bg-red-500 px-2 py-1 text-xs rounded text-white"
              >
                Clear
              </button>

              <button onClick={() => setOpen(false)}>❌</button>
            </div>
          </div>

          <div className="flex items-center gap-2 mb-2">
            <FaSearch />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className={`flex-1 p-1 rounded ${
                darkMode
                  ? "bg-slate-700 text-white"
                  : "bg-gray-200 text-black"
              }`}
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2">
            {filteredMessages.map((msg, i) => (
              <div
                key={i}
                className={`p-2 rounded max-w-[75%] ${
                  msg.sender === "user"
                    ? "bg-green-500 ml-auto text-white"
                    : darkMode
                    ? "bg-slate-700 text-white"
                    : "bg-gray-300 text-black"
                }`}
              >
                {msg.text}
              </div>
            ))}

            {loading && <div>Typing...</div>}

            <div ref={chatEndRef}></div>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <button
              onClick={startVoice}
              className="bg-blue-500 p-2 rounded-full text-white"
            >
              <FaMicrophone />
            </button>

            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type..."
              className={`flex-1 p-2 rounded ${
                darkMode
                  ? "bg-slate-700 text-white"
                  : "bg-gray-200 text-black"
              }`}
            />

            <button
              onClick={handleSend}
              className="bg-green-500 px-3 rounded text-white"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}