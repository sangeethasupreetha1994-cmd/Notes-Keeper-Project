import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import axios from "axios";

const WORDS_ARRAY = ["AI 🚀", "Smart Notes 📝", "Productivity ⚡"];
const BACKEND_URL = "http://localhost:8081"; 

export default function Home() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [user, setUser] = useState(null);

  // ✨ Typing Effect States
  const [text, setText] = useState("");
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);

  // 🔄 Backend auth check logic
  useEffect(() => {
  const getProfile = async () => {
    if (!token) return;

    try {
      const res = await axios.get(
        `${BACKEND_URL}/auth/profile`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUser(res.data);
    } catch (err) {
      console.error("Profile fetch error:", err);
      localStorage.removeItem("token");
      setUser(null);
    }
  };

  getProfile();
}, [token]);

  // ✨ Typewriter effect handler
  useEffect(() => {
    if (subIndex === WORDS_ARRAY[index].length) {
      const timeout = setTimeout(() => {
        setSubIndex(0);
        setIndex((prev) => (prev + 1) % WORDS_ARRAY.length);
      }, 1000);
      return () => clearTimeout(timeout);
    }

    const timeout = setTimeout(() => {
      setText(WORDS_ARRAY[index].substring(0, subIndex + 1));
      setSubIndex((prev) => prev + 1);
    }, 100);

    return () => clearTimeout(timeout);
  }, [subIndex, index]);

  // 🔥 Smooth Scroll Actions
  const goToFeatures = () => {
    const element = document.getElementById("features");
    if (element) element.scrollIntoView({ behavior: "smooth" });
  };

  const goToTestimonials = () => {
    const element = document.getElementById("testimonials");
    if (element) element.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-800 text-white overflow-hidden">

      {/* NAVBAR */}
      <div className="flex justify-between items-center px-10 py-6">
        <h1 className="text-2xl font-bold">Notes Keeper AI</h1>
        <div className="flex gap-4">
          {!token ? (
            <>
              <button
                onClick={() => navigate("/login")}
                className="border px-5 py-2 rounded-lg hover:bg-white/10 transition"
              >
                Login
              </button>
              <button
                onClick={() => navigate("/register")}
                className="bg-yellow-400 text-black px-5 py-2 rounded-lg font-semibold hover:bg-yellow-300 transition"
              >
                Register
              </button>
            </>
          ) : (
            <div className="flex items-center gap-4">
              {user && (<span className="text-sm text-gray-300">Hi, {user.username} 👋</span>)}
              <button
                onClick={() => navigate("/dashboard")}
                className="bg-green-500 px-5 py-2 rounded-lg hover:bg-green-400 transition"
              >
                Dashboard
              </button>
            </div>
          )}
        </div>
      </div>

      {/* HERO SECTION */}
      <div className="flex flex-col md:flex-row items-center justify-between px-10 py-20">

        {/* LEFT */}
        <motion.div
          initial={{ opacity: 0, x: -80 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1 }}
          className="max-w-xl"
        >
          <h1 className="text-5xl font-bold leading-tight mb-6">
            Build Smart Notes with{" "}
            <span className="text-yellow-400">
              {text}
              <span className="animate-pulse">|</span>
            </span>
          </h1>

          <p className="text-gray-300 mb-6">
            Create, organize and enhance your notes using AI-powered tools.
          </p>

          {/* BUTTONS */}
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => navigate(token ? "/dashboard" : "/login")}
              className="bg-yellow-400 text-black px-6 py-3 rounded-xl font-semibold hover:scale-105 transition"
            >
              Get Started
            </button>

            <button
              onClick={() => navigate(token ? "/addnote" : "/login")}
              className="border px-6 py-3 rounded-xl hover:bg-white hover:text-black transition"
            >
              Create Note
            </button>

            <button
              onClick={goToFeatures}
              className="bg-indigo-500 px-6 py-3 rounded-xl hover:bg-indigo-600 transition"
            >
              Features
            </button>

            <button
              onClick={goToTestimonials}
              className="bg-pink-500 px-6 py-3 rounded-xl hover:bg-pink-600 transition"
            >
              Reviews
            </button>
          </div>
        </motion.div>

        {/* RIGHT SVG - Square box moving lines framework */}
        <motion.div
          initial={{ opacity: 0, x: 80 }}
          animate={{
            opacity: 1,
            x: 0,
            y: [0, -20, 0]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="w-[420px] mt-10 md:mt-0"
        >
          <svg viewBox="0 0 400 300" className="w-full">
            <rect x="80" y="40" width="220" height="200" rx="20" fill="#4f46e5" />
            <rect x="100" y="60" width="180" height="160" rx="10" fill="white" />

            {/* MOVING LINES INSIDE BOX */}
            <motion.rect
              x="120" y="90" height="6" fill="#6366f1" rx="3"
              initial={{ width: 0 }}
              animate={{ width: [120, 80, 140, 100] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />

            <motion.rect
              x="120" y="120" height="6" fill="#6366f1" rx="3"
              initial={{ width: 0 }}
              animate={{ width: [100, 60, 120, 90] }}
              transition={{ duration: 3, delay: 0.5, repeat: Infinity, ease: "easeInOut" }}
            />

            <motion.rect
              x="120" y="150" height="6" fill="#6366f1" rx="3"
              initial={{ width: 0 }}
              animate={{ width: [140, 90, 130, 110] }}
              transition={{ duration: 3, delay: 1, repeat: Infinity, ease: "easeInOut" }}
            />

            <motion.circle
              cx="300" cy="70" r="20" fill="#22c55e"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
            <circle cx="300" cy="70" r="8" fill="white" />
          </svg>
        </motion.div>

      </div>

      {/* FEATURES SECTION */}
      <div id="features" className="px-10 py-20 bg-slate-900/40 relative">
        <h2 className="text-4xl font-bold text-center mb-4">Features ✨</h2>
        <p className="text-center text-gray-400 mb-16 max-w-md mx-auto">
          Explore powerful tools optimized to manage your workflow seamlessly.
        </p>
        
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {[
            { 
              title: "AI Notes", 
              desc: "Generate smart notes instantly using real-time generative models.", 
              icon: "🤖",
              bgGradient: "from-indigo-600/20 to-purple-600/5",
            },
            { 
              title: "Smart Search", 
              desc: "Query and pull targeted indices from MongoDB databases instantly.", 
              icon: "🔍",
              bgGradient: "from-emerald-600/20 to-teal-600/5",
            },
            { 
              title: "Drag & Drop", 
              desc: "Reorder layouts smoothly with zero lags and flawless reactivity.", 
              icon: "✨",
              bgGradient: "from-pink-600/20 to-rose-600/5",
            }
          ].map((item, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300 }}
              className={`group bg-gradient-to-br ${item.bgGradient} p-8 rounded-2xl border border-white/10 backdrop-blur-md shadow-xl hover:shadow-2xl transition-all duration-300 relative overflow-hidden`}
            >
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:via-white/40 transition-all duration-300" />
              
              <div className="text-4xl mb-4 bg-white/5 w-12 h-12 flex items-center justify-center rounded-xl border border-white/10 group-hover:scale-110 transition-transform duration-300">
                {item.icon}
              </div>
              
              <h3 className="text-2xl font-bold mb-3 tracking-wide text-white group-hover:text-yellow-400 transition-colors duration-300">
                {item.title}
              </h3>
              
              <p className="text-gray-400 text-sm leading-relaxed group-hover:text-gray-200 transition-colors duration-300">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* TESTIMONIALS SECTION */}
      <div id="testimonials" className="px-10 py-20 bg-slate-900/60 relative">
        <h2 className="text-4xl font-bold text-center mb-4">What Users Say 💬</h2>
        <p className="text-center text-gray-400 mb-16 max-w-md mx-auto">
          See how Notes Keeper AI is transforming productivity loops for developers and students worldwide.
        </p>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {[
            {
              text: "This app boosted my productivity 🚀",
              user: "Alex M.",
              role: "Software Engineer",
              bgGradient: "from-purple-600/20 to-indigo-600/5",
              avatar: "👨‍💻"
            },
            {
              text: "AI notes are amazing!",
              user: "Sarah K.",
              role: "Data Analyst",
              bgGradient: "from-teal-600/20 to-emerald-600/5",
              avatar: "👩‍🔬"
            },
            {
              text: "Clean UI and easy to use ❤️",
              user: "David L.",
              role: "UI/UX Designer",
              bgGradient: "from-rose-600/20 to-pink-600/5",
              avatar: "🎨"
            }
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300 }}
              className={`group bg-gradient-to-br ${item.bgGradient} p-8 rounded-2xl border border-white/10 backdrop-blur-md shadow-xl hover:shadow-2xl transition-all duration-300 relative overflow-hidden`}
            >
              {/* Card Accent Glow */}
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:via-white/40 transition-all duration-300" />
              
              {/* Card Header Profile Representation */}
              <div className="flex items-center gap-3 mb-4">
                <div className="text-2xl bg-white/5 w-10 h-10 flex items-center justify-center rounded-lg border border-white/10 group-hover:scale-110 transition-transform duration-300">
                  {item.avatar}
                </div>
                <div>
                  <h4 className="font-semibold text-white group-hover:text-yellow-400 transition-colors duration-300">{item.user}</h4>
                  <p className="text-xs text-gray-400">{item.role}</p>
                </div>
              </div>

              {/* Review Text Block */}
              <p className="text-gray-300 italic text-sm leading-relaxed group-hover:text-white transition-colors duration-300">
                "{item.text}"
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* FOOTER */}
      <div className="text-center py-6 text-gray-400 border-t border-white/5">
        © 2026 Notes AI 🚀
      </div>

    </div>
  );
}