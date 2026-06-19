import { useState, useEffect, useRef } from "react";
import Sidebar from "../components/Sidebar";
import NoteCard from "../components/NoteCard";
import Chatbot from "../components/Chatbot";
import api from "../api/apiInstance";

export default function Dashboard() {
  const [notes, setNotes] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [dragIndex, setDragIndex] = useState(null);

  const [category, setCategory] = useState("all");
  const [showFavorites, setShowFavorites] = useState(false);

  const sectionRefs = {
    study: useRef(null),
    idea: useRef(null),
    todo: useRef(null),
    journal: useRef(null),
    code: useRef(null),
    link: useRef(null),
    goal: useRef(null),
  };

  const types = [
    "study",
    "idea",
    "todo",
    "journal",
    "code",
    "link",
    "goal",
  ];

  // Structural tag theme matches home page buttons and filters
  const typeColors = {
    study: "bg-slate-900/90 border border-white/10 text-blue-400 shadow-md shadow-blue-500/5",
    idea: "bg-slate-900/90 border border-yellow-400/30 text-yellow-400 shadow-md shadow-yellow-400/5",
    todo: "bg-slate-900/90 border border-white/10 text-green-400 shadow-md shadow-green-500/5",
    journal: "bg-slate-900/90 border border-white/10 text-pink-400 shadow-md shadow-pink-500/5",
    code: "bg-slate-900/90 border border-white/10 text-purple-400 shadow-md shadow-purple-500/5",
    link: "bg-slate-900/90 border border-white/10 text-indigo-400 shadow-md shadow-indigo-500/5",
    goal: "bg-slate-900/90 border border-white/10 text-red-400 shadow-md shadow-red-500/5",
  };

  // FETCH NOTES
  const fetchNotes = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.get("/notes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const formatted = response.data.map((note) => ({
        ...note,
        type: note.type || "study",
        category: note.category || "work",
        pinned: note.pinned || false,
        favorite: note.favorite || false,
      }));

      setNotes(formatted);
    } catch (err) {
      console.log("Fetch Notes Error:", err);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  // DELETE NOTE → MOVE TO TRASH
  const deleteNote = () => {
    fetchNotes();
  };

  // UPDATE NOTE
  const updateNote = async (realIndex, newData) => {
    try {
      const token = localStorage.getItem("token");

      await api.put(`/notes/${newData._id}`, newData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchNotes();
    } catch (err) {
      console.log("Update Error:", err);
    }
  };

  // FILTER NOTES
  let filteredNotes = notes
    .filter((note) =>
      showFavorites
        ? note.favorite
        : category === "all"
        ? true
        : note.category === category
    )
    .filter(
      (note) =>
        note.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.content?.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const pinnedNotes = filteredNotes.filter((n) => n.pinned);
  const normalNotes = filteredNotes.filter((n) => !n.pinned);

  const stats = {
    total: notes.length,
    work: notes.filter((n) => n.category === "work").length,
    personal: notes.filter((n) => n.category === "personal").length,
    pinned: notes.filter((n) => n.pinned).length,
  };

  const handleDragStart = (index) => {
    setDragIndex(index);
  };

  const handleDrop = (index) => {
    const updated = [...notes];
    const dragged = updated[dragIndex];

    updated.splice(dragIndex, 1);
    updated.splice(index, 0, dragged);

    setNotes(updated);
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100 transition-all duration-300">
      <Sidebar />

      <div className="flex-1 p-4 md:p-6 w-full max-w-7xl mx-auto">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-4 tracking-tight text-white">
          My Notes <span className="text-slate-400 font-normal text-lg sm:text-xl">({filteredNotes.length})</span>
        </h1>

        {/* STATS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-slate-900/60 backdrop-blur-md border border-white/10 p-4 rounded-xl shadow-lg hover:scale-[1.03] hover:border-indigo-500/40 transition-all duration-300 group">
            <span className="text-slate-400 block text-xs uppercase tracking-wider mb-1 font-semibold">Total</span>
            <span className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors">{stats.total}</span>
          </div>

          <div className="bg-slate-900/60 backdrop-blur-md border border-white/10 p-4 rounded-xl shadow-lg hover:scale-[1.03] hover:border-indigo-400 transition-all duration-300 group">
            <span className="text-slate-400 block text-xs uppercase tracking-wider mb-1 font-semibold">Work</span>
            <span className="text-xl font-bold text-indigo-400">{stats.work}</span>
          </div>

          <div className="bg-slate-900/60 backdrop-blur-md border border-white/10 p-4 rounded-xl shadow-lg hover:scale-[1.03] hover:border-pink-500 transition-all duration-300 group">
            <span className="text-slate-400 block text-xs uppercase tracking-wider mb-1 font-semibold">Personal</span>
            <span className="text-xl font-bold text-pink-400">{stats.personal}</span>
          </div>

          <div className="bg-slate-900/60 backdrop-blur-md border border-white/10 p-4 rounded-xl shadow-lg hover:scale-[1.03] hover:border-yellow-400 transition-all duration-300 group">
            <span className="text-slate-400 block text-xs uppercase tracking-wider mb-1 font-semibold">Pinned</span>
            <span className="text-xl font-bold text-yellow-400">{stats.pinned}</span>
          </div>
        </div>

        {/* CATEGORY SELECTORS (All, Work, Personal, Favorites) */}
        <div className="flex gap-2 mb-5 flex-wrap items-center">
          {["all", "work", "personal"].map((c) => {
            const isActive = !showFavorites && category === c;
            return (
              <button
                key={c}
                onClick={() => {
                  setCategory(c);
                  setShowFavorites(false);
                }}
                className={`px-4 py-1.5 text-sm font-semibold rounded-lg capitalize transition-all duration-300 hover:scale-105 active:scale-95 border ${
                  isActive
                    ? "bg-yellow-400 text-slate-950 border-yellow-400 shadow-lg shadow-yellow-400/20"
                    : "bg-slate-900/80 border-white/10 text-slate-300 hover:bg-slate-800 hover:border-yellow-400/50 hover:text-yellow-400"
                }`}
              >
                {c}
              </button>
            );
          })}

          <button
            onClick={() => {
              setShowFavorites(!showFavorites);
              setCategory("all");
            }}
            className={`px-4 py-1.5 text-sm font-semibold rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 flex items-center gap-1.5 border ${
              showFavorites
                ? "bg-pink-500 text-white border-pink-500 shadow-lg shadow-pink-500/20"
                : "bg-slate-900/80 border-white/10 text-pink-400 hover:bg-slate-800 hover:border-pink-500/50 hover:text-pink-300"
            }`}
          >
            ⭐ Favorites
          </button>
        </div>

        {/* SEARCH BAR */}
        <div className="relative mb-6 group">
          <span className="absolute left-3.5 top-3.5 text-slate-500 transition-colors duration-200 group-focus-within:text-indigo-400">
            🔍
          </span>

          <input
            placeholder="Search notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-11 pr-4 py-3 w-full rounded-xl bg-slate-900/80 text-white placeholder-slate-500 shadow-inner border border-white/10 outline-none text-sm transition-all duration-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {/* PINNED NOTES */}
        {pinnedNotes.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-bold mb-3 text-yellow-400 flex items-center gap-1.5">
              📌 Pinned Notes
            </h2>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {pinnedNotes.map((note) => (
                <div 
                  key={note._id} 
                  className="hover:scale-[1.02] transition-transform duration-300 bg-slate-900/40 rounded-xl border border-white/5 hover:border-yellow-400/30 p-0.5 shadow-md"
                >
                  <NoteCard
                    note={note}
                    index={notes.findIndex((n) => n._id === note._id)}
                    deleteNote={deleteNote}
                    updateNote={updateNote}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* NOTES BY TYPE (Includes customized Idea container styles) */}
        {types.map((type) => {
          const notesOfType = normalNotes
            .map((n) => ({
              ...n,
              realIndex: notes.findIndex(
                (x) => x._id === n._id
              ),
            }))
            .filter((n) => n.type === type);

          if (notesOfType.length === 0) return null;

          // Interactive context outline highlights per type frame
          const hoverBorderMap = {
            study: "hover:border-blue-500/30",
            idea: "hover:border-yellow-400/40",
            todo: "hover:border-green-500/30",
            journal: "hover:border-pink-500/30",
            code: "hover:border-purple-500/30",
            link: "hover:border-indigo-500/30",
            goal: "hover:border-red-500/30"
          };

          return (
            <div
              key={type}
              ref={sectionRefs[type]}
              className="mb-10"
            >
              <h2
                className={`text-xs font-bold mb-4 px-3 py-1.5 rounded-lg tracking-wider uppercase inline-block font-sans ${typeColors[type]}`}
              >
                {type}
              </h2>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {notesOfType.map((noteObj) => (
                  <div
                    key={noteObj._id}
                    draggable
                    onDragStart={() =>
                      handleDragStart(noteObj.realIndex)
                    }
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() =>
                      handleDrop(noteObj.realIndex)
                    }
                    className={`cursor-grab active:cursor-grabbing hover:scale-[1.02] transition-transform duration-300 bg-slate-900/40 rounded-xl border border-white/5 p-0.5 shadow-md ${hoverBorderMap[type] || 'hover:border-indigo-500/30'}`}
                  >
                    <NoteCard
                      note={noteObj}
                      index={noteObj.realIndex}
                      deleteNote={deleteNote}
                      updateNote={updateNote}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        <Chatbot />
      </div>
    </div>
  );
}