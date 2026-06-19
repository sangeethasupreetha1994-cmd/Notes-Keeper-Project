import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/apiInstance";

export default function AddNote() {
  const navigate = useNavigate();

  const [note, setNote] = useState({
    title: "",
    content: "",
    tags: "",
    type: "study",
    category: "work",
    reminder: "",
  });

  const [loading, setLoading] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();

    if (!note.title.trim() || !note.content.trim()) {
      alert("Title and Content are required");
      return;
    }

    let formattedTags = note.tags
      ? note.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag !== "")
      : [];

      const text = (
  note.title +
  " " +
  note.content
).toLowerCase();

if (
  text.includes("exam") ||
  text.includes("study") ||
  text.includes("assignment")
) {
  formattedTags.push("study");
}

if (
  text.includes("meeting") ||
  text.includes("client") ||
  text.includes("office")
) {
  formattedTags.push("work");
}

if (
  text.includes("shopping") ||
  text.includes("family") ||
  text.includes("home")
) {
  formattedTags.push("personal");
}

formattedTags = [...new Set(formattedTags)];

    const newNote = {
      title: note.title,
      content: note.content,
      tags: formattedTags,
      type: note.type,
      category: note.category,
      reminder: note.reminder,
      pinned: false,
      favorite: false,
    };

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      await api.post("/notes/create", newNote, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Note added successfully 🎉");

      navigate("/dashboard");
    } catch (err) {
      console.error("Add Note Error:", err);

      alert(
        err.response?.data?.message ||
          "Failed to add note"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 p-4">
      <div className="bg-white p-6 md:p-8 rounded-2xl w-full max-w-md shadow-xl border space-y-5">
        <h2 className="text-xl md:text-2xl font-bold text-center">
          Add Note 📝
        </h2>

        <form onSubmit={handleAdd} className="space-y-4">
          <input
            type="text"
            placeholder="Title"
            value={note.title}
            className="w-full p-2 rounded border"
            onChange={(e) =>
              setNote({
                ...note,
                title: e.target.value,
              })
            }
          />

          <textarea
            placeholder="Write your note..."
            rows="4"
            value={note.content}
            className="w-full p-2 rounded border"
            onChange={(e) =>
              setNote({
                ...note,
                content: e.target.value,
              })
            }
          />

          <input
            type="text"
            placeholder="Tags (react, exam, important)"
            value={note.tags}
            className="w-full p-2 rounded border"
            onChange={(e) =>
              setNote({
                ...note,
                tags: e.target.value,
              })
            }
          />

          {/* CATEGORY */}
          <div>
            <p className="text-sm mb-1">📂 Category</p>

            <div className="flex flex-wrap gap-2">
              {["work", "personal"].map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() =>
                    setNote({
                      ...note,
                      category: c,
                    })
                  }
                  className={`px-3 py-1 rounded border font-semibold transition ${
                    note.category === c
                      ? "border-yellow-500 text-yellow-600 bg-yellow-100"
                      : "border-gray-300 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {c === "work"
                    ? "💼 Work"
                    : "🏠 Personal"}
                </button>
              ))}
            </div>
          </div>

          {/* TYPE */}
          <div>
            <p className="text-sm mb-1">🏷 Type</p>

            <div className="flex flex-wrap gap-2">
              {[
                "study",
                "idea",
                "todo",
                "journal",
                "code",
                "link",
                "goal",
              ].map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() =>
                    setNote({
                      ...note,
                      type: t,
                    })
                  }
                  className={`px-2 py-1 rounded text-sm border font-semibold transition ${
                    note.type === t
                      ? "border-blue-500 text-blue-600 bg-blue-100"
                      : "border-gray-300 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <input
            type="date"
            value={note.reminder}
            className="w-full p-2 rounded border"
            onChange={(e) =>
              setNote({
                ...note,
                reminder: e.target.value,
              })
            }
          />

          <div className="bg-gray-50 p-3 rounded text-sm border">
            <p>
              📂 <b>{note.category}</b>
            </p>

            <p>
              🏷 <b>{note.type}</b>
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full border border-green-500 text-green-600 font-semibold py-2 rounded hover:bg-green-100 hover:text-green-700 transition disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Note"}
          </button>
        </form>
      </div>
    </div>
  );
}