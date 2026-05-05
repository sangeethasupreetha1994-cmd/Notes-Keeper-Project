import { useEffect, useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

export default function CalendarPage() {

  const [notes, setNotes] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dayNotes, setDayNotes] = useState([]);
  const [draggedNote, setDraggedNote] = useState(null);
  const [remindersToday, setRemindersToday] = useState([]);

  // ⭐ NEW STATE (IMPORTANT MARK + INPUT)
  const [markImportant, setMarkImportant] = useState(false);
  const [newNoteText, setNewNoteText] = useState("");

  const typeColors = {
    study: "bg-blue-400",
    idea: "bg-yellow-400",
    todo: "bg-green-400",
    journal: "bg-pink-400",
    code: "bg-purple-400",
    link: "bg-indigo-400",
    goal: "bg-red-400",
  };

  // ✅ LOAD NOTES FROM API
  useEffect(() => {
    const loadNotes = async () => {
      try {
        const res = await fetch("http://localhost:3000/notes");
        const data = await res.json();

        setNotes(Array.isArray(data) ? data : []);
      } catch {
        setNotes([]);
      }
    };

    loadNotes();
  }, []);

  // 🔔 REMINDER
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];

    const todayNotes = notes.filter(
      (note) => note.reminder === today
    );

    if (todayNotes.length > 0) {
      setRemindersToday(todayNotes);
    }
  }, [notes]);

  // 📅 FILTER NOTES
  useEffect(() => {
    const selected = selectedDate.toISOString().split("T")[0];

    const filtered = notes.filter((note) => {
      const date = note.reminder || note.date || note.updatedAt;
      if (!date) return false;

      const d = new Date(date);
      if (isNaN(d)) return false;

      return d.toISOString().split("T")[0] === selected;
    });

    setDayNotes(filtered);
  }, [selectedDate, notes]);

  // 📌 DOTS (IMPROVED)
  const tileContent = ({ date }) => {
    const day = date.toISOString().split("T")[0];

    const note = notes.find((n) => {
      const d = new Date(n.reminder || n.date || n.updatedAt);
      if (isNaN(d)) return false;
      return d.toISOString().split("T")[0] === day;
    });

    if (!note) return null;

    return (
      <div className="flex justify-center gap-1 mt-1">
        <div className={`w-2 h-2 rounded-full ${typeColors[note.type] || "bg-gray-400"}`} />
        {note.important && (
          <div className="w-2 h-2 bg-red-500 rounded-full" />
        )}
      </div>
    );
  };

  // 🖱 DRAG START
  const handleDragStart = (note) => {
    setDraggedNote(note);
  };

  // 📥 DROP DATE (API FIXED)
  const handleDateClick = async (date) => {
    setSelectedDate(date);

    if (!draggedNote) return;

    const newDate = date.toISOString().split("T")[0];

    const updatedNote = {
      ...draggedNote,
      reminder: newDate,
    };

    try {
      await fetch(`http://localhost:3000/notes/${draggedNote.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedNote),
      });

      setNotes((prev) =>
        prev.map((n) =>
          n.id === draggedNote.id ? updatedNote : n
        )
      );

    } catch (err) {
      console.error("Drag update error:", err);
    }

    setDraggedNote(null);
  };

  // ➕ ADD NOTE TO SELECTED DATE
  const addReminderNote = async () => {
    if (!newNoteText.trim()) return;

    const newNote = {
      title: newNoteText,
      content: newNoteText,
      type: "todo",
      category: "personal",
      reminder: selectedDate.toISOString().split("T")[0],
      important: markImportant,
      date: new Date().toISOString(),
    };

    try {
      const res = await fetch("http://localhost:3000/notes", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify(newNote),
      });

      const saved = await res.json();
      setNotes((prev) => [saved, ...prev]);

      setNewNoteText("");
      setMarkImportant(false);

    } catch (err) {
      console.error("Add note error:", err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-purple-900 text-white p-4 md:p-6">

      <h2 className="text-2xl md:text-3xl font-bold mb-6">📅 Calendar</h2>

      {/* 🔔 REMINDER POPUP */}
      {remindersToday.length > 0 && (
        <div className="fixed top-5 right-5 bg-white text-black p-4 rounded-xl shadow-xl w-72 z-50">
          <h3 className="font-bold mb-2">🔔 Today</h3>

          {remindersToday.map((note) => (
            <p key={note.id} className="text-sm">• {note.title}</p>
          ))}

          <button
            onClick={() => setRemindersToday([])}
            className="mt-2 bg-blue-500 text-white px-2 py-1 rounded"
          >
            Close
          </button>
        </div>
      )}

      {/* CALENDAR */}
      <div className="bg-white/10 p-4 rounded-xl backdrop-blur-lg">
        <Calendar
          onChange={handleDateClick}
          value={selectedDate}
          tileContent={tileContent}
          className="text-black rounded-lg w-full"
        />
      </div>

      {/* ➕ ADD NOTE */}
      <div className="mt-6 flex flex-col md:flex-row gap-3">
        <input
          value={newNoteText}
          onChange={(e) => setNewNoteText(e.target.value)}
          placeholder="Add note for selected date..."
          className="p-2 rounded text-black flex-1"
        />

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={markImportant}
            onChange={() => setMarkImportant(!markImportant)}
          />
          Important ⭐
        </label>

        <button
          onClick={addReminderNote}
          className="bg-green-500 px-3 py-2 rounded"
        >
          Add
        </button>
      </div>

      {/* NOTES */}
      <h3 className="mt-6 text-lg font-semibold">
        Notes on {selectedDate.toDateString()}
      </h3>

      {dayNotes.length === 0 ? (
        <p className="text-gray-300 mt-2">No notes</p>
      ) : (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
          {dayNotes.map((note) => (
            <div
              key={note.id}
              draggable
              onDragStart={() => handleDragStart(note)}
              className="bg-white/10 p-4 rounded-xl shadow-lg hover:scale-105 transition"
            >
              <h3 className="font-bold">
                {note.title} {note.important && "⭐"}
              </h3>

              <p className="text-sm mt-2">{note.content}</p>

              <p className="text-xs mt-2">🏷 {note.type}</p>
              <p className="text-xs text-blue-300">📂 {note.category}</p>

              {note.reminder && (
                <p className="text-xs text-green-300 mt-1">
                  🔔 {note.reminder}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

    </div>
  );
}