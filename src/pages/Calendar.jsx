import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar"; 
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

export default function CalendarPage() {
  const token = localStorage.getItem("token");

  const [notes, setNotes] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dayNotes, setDayNotes] = useState([]);
  const [draggedNote, setDraggedNote] = useState(null);
  const [remindersToday, setRemindersToday] = useState([]);

  const [markImportant, setMarkImportant] = useState(false);
  const [newNoteText, setNewNoteText] = useState("");

  const typeColors = {
    study: "bg-blue-400",
    idea: "bg-amber-400",
    todo: "bg-emerald-400",
    journal: "bg-pink-400",
    code: "bg-purple-400",
    link: "bg-indigo-400",
    goal: "bg-red-400",
  };

  // LOAD NOTES
  useEffect(() => {
    const loadNotes = async () => {
      try {
        const res = await fetch("http://localhost:8081/notes", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        setNotes(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Calendar fetch error:", err);
        setNotes([]);
      }
    };

    loadNotes();
  }, [token]);

  // TODAY REMINDERS
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const todayNotes = notes.filter((note) => note.reminder === today);
    setRemindersToday(todayNotes);
  }, [notes]);

  // FILTER NOTES FOR SELECTED DAY
  useEffect(() => {
    const selected = selectedDate.toISOString().split("T")[0];

    const filtered = notes.filter((note) => {
      const date =
        note.reminder ||
        note.date ||
        note.updatedAt ||
        note.createdAt;

      if (!date) return false;
      const d = new Date(date);
      if (isNaN(d)) return false;

      return d.toISOString().split("T")[0] === selected;
    });

    setDayNotes(filtered);
  }, [selectedDate, notes]);

  // CALENDAR DOTS
  const tileContent = ({ date }) => {
    const day = date.toISOString().split("T")[0];

    const note = notes.find((n) => {
      const d = new Date(
        n.reminder ||
          n.date ||
          n.updatedAt ||
          n.createdAt
      );

      if (isNaN(d)) return false;
      return d.toISOString().split("T")[0] === day;
    });

    if (!note) return null;

    return (
      <div className="flex justify-center gap-1 mt-1">
        <div
          className={`w-1.5 h-1.5 rounded-full ${
            typeColors[note.type] || "bg-slate-400"
          }`}
        />
        {note.important && (
          <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
        )}
      </div>
    );
  };

  // DRAG START
  const handleDragStart = (note) => {
    setDraggedNote(note);
  };

  // DROP TO NEW DATE
  const handleDateClick = async (date) => {
    setSelectedDate(date);

    if (!draggedNote) return;

    const newDate = date.toISOString().split("T")[0];
    const updatedNote = {
      ...draggedNote,
      reminder: newDate,
    };

    try {
      await fetch(`http://localhost:8081/notes/${draggedNote._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatedNote),
      });

      setNotes((prev) =>
        prev.map((n) => (n._id === draggedNote._id ? updatedNote : n))
      );
    } catch (err) {
      console.error("Drag update error:", err);
    }

    setDraggedNote(null);
  };

  // ADD NOTE
  const addReminderNote = async () => {
    if (!newNoteText.trim()) return;

    const newNote = {
      title: newNoteText,
      content: newNoteText,
      type: "todo",
      category: "personal",
      reminder: selectedDate.toISOString().split("T")[0],
      important: markImportant,
    };

    try {
      const res = await fetch("http://localhost:8081/notes/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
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
    <div className="flex flex-col md:flex-row min-h-screen bg-[#0b1329] text-white">
      {/* Sidebar component wrapper to match user layout navigation framework */}
      <Sidebar />

      <div className="flex-1 p-4 md:p-6 w-full max-w-7xl mx-auto">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-6 tracking-tight">
          📅 Calendar
        </h2>

        {/* TODAY REMINDERS TOAST OVERLAY */}
        {remindersToday.length > 0 && (
          <div className="fixed top-5 right-5 bg-slate-900 border border-white/10 p-4 rounded-xl shadow-2xl w-72 z-50 backdrop-blur-md">
            <h3 className="font-bold mb-2 text-amber-400 flex items-center gap-1.5 text-sm">
              <span>🔔</span> Today's Reminders
            </h3>
            <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
              {remindersToday.map((note) => (
                <p key={note._id} className="text-xs text-slate-300 truncate">
                  • {note.title}
                </p>
              ))}
            </div>
            <button
              onClick={() => setRemindersToday([])}
              className="mt-3 w-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold py-1.5 rounded-lg transition-colors active:scale-95"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* CALENDAR EMBED PLACEMENT CARD CONTAINER */}
        <div className="bg-[#111827]/40 backdrop-blur-md border border-white/10 p-5 rounded-2xl shadow-xl mb-6">
          <div className="custom-dark-calendar">
            <Calendar
              onChange={handleDateClick}
              value={selectedDate}
              tileContent={tileContent}
              className="rounded-xl w-full border-none p-2"
            />
          </div>
        </div>

        {/* ADD QUICK REMINDER SCHEDULER FIELD FORM */}
        <div className="bg-[#111827]/30 border border-white/5 p-4 rounded-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-8">
          <div className="relative flex-1">
            <input
              value={newNoteText}
              onChange={(e) => setNewNoteText(e.target.value)}
              placeholder="Add quick reminder note for selected date..."
              className="w-full py-2.5 pl-4 pr-4 rounded-xl bg-[#161f38]/60 text-white placeholder-slate-500 border border-white/5 outline-none text-sm transition-all focus:border-amber-400/50"
            />
          </div>

          <div className="flex items-center justify-between sm:justify-start gap-4">
            <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-300 select-none">
              <input
                type="checkbox"
                checked={markImportant}
                onChange={() => setMarkImportant(!markImportant)}
                className="w-4 h-4 rounded border-white/10 bg-slate-900 text-amber-400 focus:ring-0 focus:ring-offset-0 accent-amber-400"
              />
              <span className="font-medium">Important ⭐</span>
            </label>

            <button
              onClick={addReminderNote}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-5 py-2 text-xs rounded-xl transition-all shadow-md active:scale-95"
            >
              Create
            </button>
          </div>
        </div>

        {/* SELECTED DAY SUB-CONTENT NOTES SECTIONS CONTAINER */}
        <h3 className="text-base font-bold text-slate-400 tracking-wide uppercase mb-4">
          Notes on <span className="text-white normal-case font-semibold">{selectedDate.toDateString()}</span>
        </h3>

        {dayNotes.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-white/10 rounded-xl bg-[#111827]/10">
            <p className="text-slate-400 text-sm font-medium">No schedule reminders pinned to this day view.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {dayNotes.map((note) => (
              <div
                key={note._id}
                draggable
                onDragStart={() => handleDragStart(note)}
                className="cursor-grab active:cursor-grabbing bg-[#111827]/40 backdrop-blur-md border border-white/10 p-5 rounded-xl shadow-lg hover:scale-[1.01] hover:border-amber-400/30 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <h4 className="font-bold text-base text-white flex items-center justify-between gap-2">
                    <span className="truncate">{note.title || "Untitled Note"}</span>
                    {note.important && <span className="text-sm shrink-0">⭐</span>}
                  </h4>

                  <p className="text-xs text-slate-300 mt-2 line-clamp-3 whitespace-pre-wrap">
                    {note.content}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 space-y-1">
                  <div className="flex items-center gap-3 text-[11px] font-medium text-slate-400">
                    <span className="capitalize bg-slate-900/60 px-2 py-0.5 rounded border border-white/5">
                      🏷️ {note.type || "note"}
                    </span>
                    <span className="capitalize text-indigo-400">
                      📂 {note.category || "personal"}
                    </span>
                  </div>
                  {note.reminder && (
                    <p className="text-[10px] font-semibold text-emerald-400 flex items-center gap-1 pt-0.5">
                      <span>🔔</span> Reminder set: {note.reminder}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Embedded Global Styles block to cleanly inject native dark theme variables onto the imported calendar markup */}
      <style>{`
        .custom-dark-calendar .react-calendar {
          background: transparent !important;
          border: none !important;
          font-family: inherit !important;
          width: 100% !important;
        }
        .custom-dark-calendar .react-calendar__navigation button {
          color: white !important;
          min-width: 44px;
          background: transparent !important;
          font-size: 16px !important;
          font-weight: 700 !important;
        }
        .custom-dark-calendar .react-calendar__navigation button:enabled:hover,
        .custom-dark-calendar .react-calendar__navigation button:enabled:focus {
          background-color: rgba(255, 255, 255, 0.05) !important;
          border-radius: 8px;
        }
        .custom-dark-calendar .react-calendar__month-view__weekdays__weekday abbr {
          text-decoration: none !important;
          color: rgb(148, 163, 184) !important;
          font-size: 12px !important;
          font-weight: 700 !important;
          text-transform: uppercase;
        }
        .custom-dark-calendar .react-calendar__tile {
          color: white !important;
          background: transparent !important;
          padding: 12px 8px !important;
          font-size: 14px !important;
          font-weight: 500 !important;
          transition: all 0.2s ease;
        }
        .custom-dark-calendar .react-calendar__tile:enabled:hover,
        .custom-dark-calendar .react-calendar__tile:enabled:focus {
          background-color: rgba(255, 255, 255, 0.08) !important;
          border-radius: 10px !important;
        }
        .custom-dark-calendar .react-calendar__tile--now {
          background: rgba(99, 102, 241, 0.2) !important;
          border: 1px solid rgba(99, 102, 241, 0.4) !important;
          border-radius: 10px !important;
          color: #a5b4fc !important;
        }
        .custom-dark-calendar .react-calendar__tile--active {
          background: #fbbf24 !important;
          color: #0f172a !important;
          border-radius: 10px !important;
          font-weight: 700 !important;
          box-shadow: 0 4px 12px rgba(251, 191, 36, 0.2);
        }
        .custom-dark-calendar .react-calendar__tile--active:enabled:hover,
        .custom-dark-calendar .react-calendar__tile--active:enabled:focus {
          background: #f59e0b !important;
        }
        .custom-dark-calendar .react-calendar__tile--active {
          color: #0b1329 !important;
        }
        .custom-dark-calendar .react-calendar__month-view__days__day--neighboringMonth {
          color: rgb(71, 85, 105) !important;
        }
      `}</style>
    </div>
  );
}