import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { useState, useEffect } from "react"

export default function Home() {

  const navigate = useNavigate()

  // ✨ Typing Effect
  const words = ["AI 🚀", "Smart Notes 📝", "Productivity ⚡"]
  const [text, setText] = useState("")
  const [index, setIndex] = useState(0)
  const [subIndex, setSubIndex] = useState(0)

  useEffect(() => {

    if (subIndex === words[index].length) {
      const timeout = setTimeout(() => {
        setSubIndex(0)
        setIndex((prev) => (prev + 1) % words.length)
      }, 1000)
      return () => clearTimeout(timeout)
    }

    const timeout = setTimeout(() => {
      setText(words[index].substring(0, subIndex + 1))
      setSubIndex((prev) => prev + 1)
    }, 100)

    return () => clearTimeout(timeout)

  }, [subIndex, index])

  // 🔥 Scroll Functions
  const goToFeatures = () => {
    document.getElementById("features").scrollIntoView({ behavior: "smooth" })
  }

  const goToTestimonials = () => {
    document.getElementById("testimonials").scrollIntoView({ behavior: "smooth" })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-800 text-white overflow-hidden">

      {/* HERO */}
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
              onClick={() => navigate("/dashboard")}
              className="bg-yellow-400 text-black px-6 py-3 rounded-xl font-semibold hover:scale-105 transition"
            >
              Get Started
            </button>

            <button
              onClick={() => navigate("/addnote")}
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

        {/* RIGHT SVG */}
        <motion.div
          initial={{ opacity: 0, x: 80 }}
          animate={{
            opacity: 1,
            x: 0,
            y: [0, -20, 0]
          }}
          transition={{
            duration: 4,
            repeat: Infinity
          }}
          className="w-[420px] mt-10 md:mt-0"
        >

          <svg viewBox="0 0 400 300" className="w-full">

            <rect x="80" y="40" width="220" height="200" rx="20" fill="#4f46e5" />
            <rect x="100" y="60" width="180" height="160" rx="10" fill="white" />

            {/* FIXED RECTANGLES */}
            <motion.rect
              x="120"
              y="90"
              height="6"
              fill="#6366f1"
              initial={{ width: 0 }}
              animate={{ width: [120, 80, 140, 100] }}
              transition={{ duration: 3, repeat: Infinity }}
            />

            <motion.rect
              x="120"
              y="120"
              height="6"
              fill="#6366f1"
              initial={{ width: 0 }}
              animate={{ width: [100, 60, 120, 90] }}
              transition={{ duration: 3, delay: 0.5, repeat: Infinity }}
            />

            <motion.rect
              x="120"
              y="150"
              height="6"
              fill="#6366f1"
              initial={{ width: 0 }}
              animate={{ width: [140, 90, 130, 110] }}
              transition={{ duration: 3, delay: 1, repeat: Infinity }}
            />

            <motion.circle
              cx="300"
              cy="70"
              r="20"
              fill="#22c55e"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />

            <circle cx="300" cy="70" r="8" fill="white" />

          </svg>

        </motion.div>

      </div>

      {/* FEATURES */}
      <div id="features" className="px-10 py-16">

        <h2 className="text-3xl font-bold text-center mb-12">
          Features ✨
        </h2>

        <div className="grid md:grid-cols-3 gap-8">

          {[
            { title: "AI Notes", desc: "Generate notes instantly with AI" },
            { title: "Smart Search", desc: "Find notes instantly" },
            { title: "Drag & Drop", desc: "Reorder easily" }
          ].map((item, i) => (

            <motion.div
              key={i}
              whileHover={{ scale: 1.05 }}
              className="bg-white/10 p-6 rounded-xl"
            >
              <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
              <p className="text-gray-300">{item.desc}</p>
            </motion.div>

          ))}

        </div>

      </div>

      {/* TESTIMONIALS */}
      <div id="testimonials" className="px-10 py-16 bg-slate-900/50">

        <h2 className="text-3xl font-bold text-center mb-12">
          What Users Say 💬
        </h2>

        <div className="grid md:grid-cols-3 gap-8">

          {[
            "This app boosted my productivity 🚀",
            "AI notes are amazing!",
            "Clean UI and easy to use ❤️"
          ].map((t, i) => (

            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="bg-white/10 p-6 rounded-xl"
            >
              <p>"{t}"</p>
            </motion.div>

          ))}

        </div>

      </div>

      {/* FOOTER */}
      <div className="text-center py-6 text-gray-400">
        © 2026 Notes AI 🚀
      </div>

    </div>
  )
}