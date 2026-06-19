import { useState, useEffect, useRef } from "react";
import { sendMessageToGemini } from "../api-gemini";
import { FaMicrophone, FaSearch, FaSun, FaMoon } from "react-icons/fa";
import api from "../api/apiInstance";

export default function Chatbot() {
  const token = localStorage.getItem("token");

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("chatbot-theme") === "dark"
  );

  const chatEndRef = useRef(null);

  // SAVE THEME
  useEffect(() => {
    localStorage.setItem(
      "chatbot-theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  // LOAD CHAT HISTORY
  useEffect(() => {
    loadChats();
  }, []);

  const loadChats = async () => {
    try {
      const res = await api.get("/chats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const safeData = Array.isArray(res.data) ? res.data : [];

      const formatted = safeData.flatMap((chat) => [
        {
          sender: "user",
          text: chat.userMessage,
        },
        {
          sender: "bot",
          text: chat.botMessage,
        },
      ]);

      setMessages(formatted);
    } catch (err) {
      console.error("Chat load error:", err);
    }
  };

  // AUTO SCROLL
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // SEND MESSAGE
  const handleSend = async () => {
    if (!input.trim()) return;

    const userText = input;

    setMessages((prev) => [
      ...prev,
      {
        sender: "user",
        text: userText,
      },
    ]);

    setInput("");
    setLoading(true);

    try {
      const reply = await sendMessageToGemini(userText);

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: reply,
        },
      ]);

      await api.post(
        "/chats",
        {
          userMessage: userText,
          botMessage: reply,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    } catch (err) {
      console.error("Chat error:", err);

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "⚠️ Error / Limit reached",
        },
      ]);
    }

    setLoading(false);
  };

  // VOICE INPUT
  const startVoice = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice not supported");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.onresult = (e) => {
      setInput(e.results[0][0].transcript);
    };

    recognition.start();
  };

  // CLEAR CHATS
  const clearChats = async () => {
    if (!window.confirm("Clear all chats?")) {
      return;
    }

    try {
      await api.delete("/chats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setMessages([]);
    } catch (err) {
      console.error("Clear error:", err);
      alert("Failed to clear chats");
    }
  };

  // SEARCH
  const filteredMessages = messages.filter((msg) =>
    msg.text?.toLowerCase().includes(search.toLowerCase())
  );

  // SUMMARIZE CHAT
  const summarizeChat = async () => {
    if (messages.length === 0) {
      alert("No messages to summarize");
      return;
    }

    setLoading(true);

    try {
      const fullText = messages.map((m) => m.text).join("\n");

      const summary = await sendMessageToGemini(
        `Summarize this conversation clearly in 3-4 lines:\n${fullText}`
      );

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "📌 Summary:\n" + summary,
        },
      ]);
    } catch (err) {
      console.error("Summary error:", err);
      alert("Limit reached. Try again later.");
    }

    setLoading(false);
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
          className={`fixed z-50 bottom-4 right-4
          w-[95%] sm:w-[500px] md:w-[650px]
          h-[80vh] max-h-[800px]
          rounded-2xl shadow-2xl flex flex-col p-4 border ${
            darkMode
              ? "bg-slate-900 text-white border-slate-700"
              : "bg-white text-black border-gray-200"
          }`}
        >
          {/* HEADER */}
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-semibold">AI Chatbot</h3>

            <div className="flex gap-1 sm:gap-2 items-center flex-wrap">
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

          {/* SEARCH */}
          <div className="flex items-center gap-2 mb-2">
            <FaSearch />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className={`flex-1 p-2 rounded-lg ${
                darkMode ? "bg-slate-700 text-white" : "bg-gray-200 text-black"
              }`}
            />
          </div>

          {/* MESSAGES */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-2">
            {filteredMessages.map((msg, index) => (
              <div
                key={index}
                className={`p-3 rounded-xl text-sm leading-relaxed shadow-sm
                w-fit max-w-full
                whitespace-pre-wrap
                break-all
                overflow-auto
                max-h-60
                ${
                  msg.sender === "user"
                    ? "bg-green-500 ml-auto text-white"
                    : darkMode
                    ? "bg-slate-700 text-white"
                    : "bg-gray-200 text-black"
                }`}
              >
                {msg.text}
              </div>
            ))}

            {loading && (
              <div
                className={`text-sm ${
                  darkMode ? "text-gray-300" : "text-gray-500"
                }`}
              >
                Typing...
              </div>
            )}

            <div ref={chatEndRef}></div>
          </div>

          {/* INPUT */}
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
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSend();
                }
              }}
              className={`flex-1 p-3 rounded-lg ${
                darkMode ? "bg-slate-700 text-white" : "bg-gray-200 text-black"
              }`}
            />

            <button
              onClick={handleSend}
              disabled={loading}
              className="bg-green-500 px-3 py-2 rounded text-white disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}