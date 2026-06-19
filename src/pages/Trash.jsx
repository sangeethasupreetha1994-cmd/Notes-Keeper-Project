import { useEffect, useState } from "react";
import api from "../api/apiInstance";

export default function Trash() {
  const [trash, setTrash] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    loadTrash();
  }, []);

  const loadTrash = async () => {
    try {
      setLoading(true);

      const res = await api.get("/trash", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTrash(res.data);
    } catch (err) {
      console.error("Trash load error:", err);
      alert("Failed to load trash");
    } finally {
      setLoading(false);
    }
  };

  const restore = async (id) => {
    try {
      await api.post(
        `/trash/restore/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setTrash((prev) =>
        prev.filter((item) => item._id !== id)
      );

      alert("Note restored successfully");
    } catch (err) {
      console.error("Restore error:", err);
      alert("Failed to restore note");
    }
  };

  const deleteForever = async (id) => {
    const confirmDelete = window.confirm(
      "Delete this note permanently?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/trash/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTrash((prev) =>
        prev.filter((item) => item._id !== id)
      );

      alert("Deleted permanently");
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete note");
    }
  };

  const clearAll = async () => {
    const confirmClear = window.confirm(
      "Delete all trash items permanently?"
    );

    if (!confirmClear) return;

    try {
      for (const item of trash) {
        await api.delete(`/trash/${item._id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }

      setTrash([]);

      alert("Trash cleared successfully");
    } catch (err) {
      console.error("Clear error:", err);
      alert("Failed to clear trash");
    }
  };

  const filtered = trash.filter(
    (note) =>
      note.title
        ?.toLowerCase()
        .includes(search.toLowerCase()) ||
      note.content
        ?.toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <div className="p-4 md:p-6 min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white transition-all duration-300">

      <h2 className="text-2xl font-bold mb-6 text-white flex items-center gap-2">
        <span>🗑</span> Trash
      </h2>

      {/* SEARCH BAR WITH HIGHLIGHT FOCUS OUTLINE */}
      <input
        type="text"
        placeholder="Search deleted notes..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full p-3 mb-4 rounded-xl bg-slate-900 text-white placeholder-slate-400 border border-white/10 outline-none transition-all duration-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-sm shadow-inner"
      />

      {trash.length > 0 && (
        <button
          onClick={clearAll}
          className="mb-6 bg-red-600 text-white font-semibold px-4 py-2 text-sm rounded-lg border border-red-600 transition-all duration-300 hover:bg-red-700 hover:scale-105 active:scale-95 shadow-md shadow-red-600/10"
        >
          Clear All
        </button>
      )}

      {loading ? (
        <p className="text-slate-400 font-medium animate-pulse">Loading...</p>
      ) : filtered.length === 0 ? (
        <p className="text-slate-400 font-medium">No deleted notes found.</p>
      ) : (
        filtered.map((note) => (
          /* OLD TRASH MODEL LIST LAYOUT RETAINED WITH NEW GLASSY OUTLINE AND HOVER EFFECTS */
          <div
            key={note._id}
            className="bg-slate-900/60 backdrop-blur-md border border-white/10 p-5 rounded-xl mb-4 shadow-lg hover:scale-[1.01] hover:border-yellow-400/40 transition-all duration-300"
          >
            <h3 className="font-bold text-lg text-white">
              {note.title || "Untitled Note"}
            </h3>

            <p className="mt-2 text-sm text-slate-300 whitespace-pre-wrap">
              {note.content}
            </p>

            <p className="text-xs text-slate-400 mt-3 pt-2 border-t border-white/5">
              Deleted:{" "}
              {note.createdAt
                ? new Date(note.createdAt).toLocaleDateString()
                : "Unknown"}
            </p>

            <div className="flex gap-3 mt-4 flex-wrap">

              {/* RESTORE BUTTON MATCHES THE NAVY/YELLOW THEME */}
              <button
                onClick={() => restore(note._id)}
                className="bg-yellow-400 text-slate-950 font-semibold px-4 py-1.5 text-xs rounded-lg border border-yellow-400 transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm shadow-yellow-400/10"
              >
                Restore
              </button>

              {/* DELETE FOREVER HOVER SKEW UPDATES */}
              <button
                onClick={() => deleteForever(note._id)}
                className="bg-slate-800 text-red-400 font-semibold px-4 py-1.5 text-xs rounded-lg border border-white/5 transition-all duration-200 hover:bg-red-950/40 hover:border-red-500/30 hover:text-red-300 hover:scale-105 active:scale-95"
              >
                Delete Forever
              </button>

            </div>
          </div>
        ))
      )}
    </div>
  );
}