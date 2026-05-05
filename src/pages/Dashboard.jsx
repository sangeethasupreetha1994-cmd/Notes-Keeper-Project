import { useState, useEffect, useRef } from "react";
import Sidebar from "../components/Sidebar";
import NoteCard from "../components/NoteCard";
import Chatbot from "../components/Chatbot";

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

  const types = ["study", "idea", "todo", "journal", "code", "link", "goal"];

  const typeColors = {
    study: "bg-blue-400 text-black",
    idea: "bg-yellow-400 text-black",
    todo: "bg-green-400 text-black",
    journal: "bg-pink-400 text-black",
    code: "bg-purple-400 text-white",
    link: "bg-indigo-400 text-white",
    goal: "bg-red-400 text-white",
  };

  // ✅ LOAD NOTES
  useEffect(() => {
    const loadNotes = async () => {
      try {
        const res = await fetch("http://localhost:3000/notes");
        const data = await res.json();

        const formatted = data.map((note) => ({
          type: note.type || "study",
          category: note.category || "work",
          pinned: note.pinned || false,
          favorite: note.favorite || false,
          ...note,
        }));

        setNotes(formatted);
      } catch (err) {
        console.error("Fetch error:", err);
      }
    };

    loadNotes();
  }, []);

  // ✅ DELETE (FINAL FIXED)
  const deleteNote = async (realIndex) => {
    const noteToDelete = notes[realIndex];

    console.log("Deleting:", noteToDelete); // debug

    if (!noteToDelete || !noteToDelete.id) {
      console.error("Note not found or ID missing");
      return;
    }

    try {
      // ✅ ADD TO TRASH
      const trashRes = await fetch("http://localhost:3000/trash", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...noteToDelete,
          deletedAt: new Date().toISOString(),
        }),
      });

      if (!trashRes.ok) {
        throw new Error("Failed to add to trash");
      }

      // ✅ DELETE FROM NOTES
      const deleteRes = await fetch(
        `http://localhost:3000/notes/${noteToDelete.id}`,
        { method: "DELETE" }
      );

      if (!deleteRes.ok) {
        throw new Error("Failed to delete note");
      }

      // ✅ UPDATE UI (SAFE FILTER)
      setNotes((prev) =>
        prev.filter((note) => String(note.id) !== String(noteToDelete.id))
      );

    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  // ✅ UPDATE
  const updateNote = async (realIndex, newData) => {
    try {
      await fetch(`http://localhost:3000/notes/${newData.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newData),
      });

      const updated = [...notes];
      updated[realIndex] = {
        ...newData,
        updatedAt: new Date().toISOString(),
      };

      setNotes(updated);
    } catch (err) {
      console.error("Update error:", err);
    }
  };

  // FILTER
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
        note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.content.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const pinnedNotes = filteredNotes.filter((n) => n.pinned);
  const normalNotes = filteredNotes.filter((n) => !n.pinned);

  const stats = {
    total: notes.length,
    work: notes.filter((n) => n.category === "work").length,
    personal: notes.filter((n) => n.category === "personal").length,
    pinned: notes.filter((n) => n.pinned).length,
  };

  const handleDragStart = (index) => setDragIndex(index);

  const handleDrop = (index) => {
    const updated = [...notes];
    const dragged = updated[dragIndex];

    updated.splice(dragIndex, 1);
    updated.splice(index, 0, dragged);

    setNotes(updated);
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-100 text-gray-800">

      <Sidebar />

      <div className="flex-1 p-4 md:p-6 w-full max-w-7xl mx-auto">

        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-4">
          My Notes ({filteredNotes.length})
        </h1>

        {/* STATS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-white border p-3 rounded-lg shadow text-sm">Total: {stats.total}</div>
          <div className="bg-white border p-3 rounded-lg shadow text-sm">Work: {stats.work}</div>
          <div className="bg-white border p-3 rounded-lg shadow text-sm">Personal: {stats.personal}</div>
          <div className="bg-white border p-3 rounded-lg shadow text-sm">Pinned: {stats.pinned}</div>
        </div>

        {/* CATEGORY */}
        <div className="flex gap-2 mb-4 flex-wrap">
          {["all", "work", "personal"].map((c) => (
            <button
              key={c}
              onClick={() => {
                setCategory(c);
                setShowFavorites(false);
              }}
              className={`px-3 py-1 text-sm rounded ${
                !showFavorites && category === c
                  ? "bg-yellow-400 text-black"
                  : "border border-gray-300 text-gray-700"
              }`}
            >
              {c}
            </button>
          ))}

          <button
            onClick={() => {
              setShowFavorites(!showFavorites);
              setCategory("all");
            }}
            className={`px-3 py-1 text-sm rounded ${
              showFavorites ? "bg-purple-400 text-black" : "bg-purple-500 text-white"
            }`}
          >
            ⭐ Favorites
          </button>
        </div>

        {/* SEARCH */}
        <div className="relative mb-6">
          <span className="absolute left-3 top-3 text-gray-500">🔍</span>

          <input
            placeholder="Search notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-3 py-3 w-full rounded-lg bg-white shadow outline-none text-sm"
          />
        </div>

        {/* PINNED */}
        {pinnedNotes.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-bold mb-3 text-yellow-400">
              📌 Pinned Notes
            </h2>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {pinnedNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  index={notes.findIndex(n => String(n.id) === String(note.id))}
                  deleteNote={deleteNote}
                  updateNote={updateNote}
                />
              ))}
            </div>
          </div>
        )}

        {/* TYPES */}
        {types.map((type) => {
          const notesOfType = normalNotes
            .map((n) => ({
              ...n,
              realIndex: notes.findIndex(x => String(x.id) === String(n.id))
            }))
            .filter((n) => n.type === type);

          if (notesOfType.length === 0) return null;

          return (
            <div key={type} ref={sectionRefs[type]} className="mb-10">

              <h2 className={`text-sm sm:text-lg font-bold mb-4 px-3 py-1 rounded inline-block ${typeColors[type]}`}>
                {type.toUpperCase()}
              </h2>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

                {notesOfType.map((noteObj, index) => (
                  <div
                    key={index}
                    draggable
                    onDragStart={() => handleDragStart(noteObj.realIndex)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDrop(noteObj.realIndex)}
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