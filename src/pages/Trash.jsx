import { useEffect, useState } from "react";

export default function Trash() {
  const [trash, setTrash] = useState([]);
  const [search, setSearch] = useState("");
  const [undoItem, setUndoItem] = useState(null);

  useEffect(() => {
    const loadTrash = async () => {
      try {
        const res = await fetch("http://localhost:3000/trash");
        const data = await res.json();

        const now = new Date();

        let updated = [];
        let deletedNotes = [];

        data.forEach((note) => {
          if (!note.deletedAt) {
            updated.push(note);
            return;
          }

          const d = new Date(note.deletedAt);
          const diff = (now - d) / (1000 * 60 * 60 * 24);

          if (diff > 7) {
            deletedNotes.push(note);
          } else {
            updated.push(note);
          }
        });

        // ✅ DELETE OLD NOTES FROM API
        for (let note of deletedNotes) {
          await fetch(`http://localhost:3000/trash/${note.id}`, {
            method: "DELETE",
          });
        }

        setTrash(updated);

        // ✅ NOTIFICATIONS (kept same logic)
        if (deletedNotes.length > 0) {
          try {
            const oldNotifyRes = await fetch("http://localhost:3000/notifications");
            const oldNotify = await oldNotifyRes.json();

            const newMessages = deletedNotes.map((note) => ({
              text: `Auto deleted: ${note.title || "Untitled"} 🗑`,
              time: new Date().toLocaleString(),
              read: false,
            }));

            for (let msg of newMessages) {
              await fetch("http://localhost:3000/notifications", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(msg),
              });
            }

          } catch (err) {
            console.error("Notification error:", err);
          }
        }

      } catch (err) {
        console.error("Trash load error:", err);
      }
    };

    loadTrash();
  }, []);

  const restore = async (index) => {
    const item = trash[index];

    try {
      // ✅ ADD BACK TO NOTES
      await fetch("http://localhost:3000/notes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(item),
      });

      // ✅ REMOVE FROM TRASH
      await fetch(`http://localhost:3000/trash/${item.id}`, {
        method: "DELETE",
      });

      const updated = trash.filter((_, i) => i !== index);
      setTrash(updated);

    } catch (err) {
      console.error("Restore error:", err);
    }
  };

  const deleteForever = async (index) => {
    const item = trash[index];

    setUndoItem(item);

    try {
      await fetch(`http://localhost:3000/trash/${item.id}`, {
        method: "DELETE",
      });

      const updated = trash.filter((_, i) => i !== index);
      setTrash(updated);

    } catch (err) {
      console.error("Delete forever error:", err);
    }

    setTimeout(() => {
      setUndoItem(null);
    }, 5000);
  };

  const undoDelete = async () => {
    if (!undoItem) return;

    try {
      await fetch("http://localhost:3000/trash", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(undoItem),
      });

      const updated = [undoItem, ...trash];
      setTrash(updated);

    } catch (err) {
      console.error("Undo error:", err);
    }

    setUndoItem(null);
  };

  const clearAll = async () => {
    try {
      for (let item of trash) {
        await fetch(`http://localhost:3000/trash/${item.id}`, {
          method: "DELETE",
        });
      }

      setTrash([]);

    } catch (err) {
      console.error("Clear error:", err);
    }
  };

  const filtered = trash.filter((note) =>
    note.title?.toLowerCase().includes(search.toLowerCase()) ||
    note.content?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 md:p-6 min-h-screen bg-gradient-to-br from-slate-950 via-indigo-900 to-purple-900 text-white">

      <h2 className="text-xl md:text-2xl mb-4">🗑 Trash</h2>

      <input
        placeholder="Search..."
        className="w-full p-2 mb-4 rounded text-black"
        onChange={(e) => setSearch(e.target.value)}
      />

      {trash.length > 0 && (
        <button
          onClick={clearAll}
          className="mb-4 bg-red-500 px-3 py-1 rounded"
        >
          Clear All
        </button>
      )}

      {filtered.length === 0 ? (
        <p>No deleted notes</p>
      ) : (
        filtered.map((note, i) => (
          <div key={i} className="bg-white/10 p-3 mb-3 rounded">

            <h3 className="font-bold">{note.title}</h3>

            <p className="text-sm mt-1">{note.content}</p>

            <p className="text-xs text-gray-300">
              Deleted: {note.deletedAt?.split("T")[0]}
            </p>

            <div className="flex gap-2 mt-2 flex-wrap">

              <button
                onClick={() => restore(i)}
                className="ml-3 bg-green-500 px-2 text-white rounded"
              >
                Restore
              </button>

              <button
                onClick={() => deleteForever(i)}
                className="bg-red-500 px-2 text-white rounded"
              >
                Delete
              </button>

            </div>

          </div>
        ))
      )}

      {undoItem && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 bg-black px-4 py-2 rounded flex gap-3 items-center">
          <span>Note deleted</span>
          <button
            onClick={undoDelete}
            className="bg-yellow-400 text-black px-2 py-1 rounded"
          >
            Undo
          </button>
        </div>
      )}

    </div>
  );
}