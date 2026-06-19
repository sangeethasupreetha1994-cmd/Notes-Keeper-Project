import { useState } from "react";
import api from "../api/apiInstance";

export default function NoteCard({
  note,
  index,
  deleteNote,
  updateNote,
}) {
  const token = localStorage.getItem("token");

  const [edit, setEdit] = useState(false);
  const [data, setData] = useState({
    ...note,
  });

  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);

  const MAX_LENGTH = 120;

  // SAVE EDIT
  const saveEdit = async () => {
    try {
      const updated = {
        ...note,
        ...data,
        updatedAt: new Date().toISOString(),
      };

      const response = await api.put(
        `/notes/${note._id}`,
        updated,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      updateNote(index, response.data.note);

      setEdit(false);
    } catch (err) {
      console.error("Update error:", err);
      alert("Failed to update note");
    }
  };

  // GEMINI SUMMARY
  const summarize = async () => {
    try {
      setLoading(true);

        const response = await api.post(
        `/notes/${note._id}/summarize`,
        {},
        {
          headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    updateNote(index, {
      ...note,
      summary: response.data.summary,
    });

  } catch (err) {
    console.error("Summarize error:", err);
    alert("Summarize failed");
  } finally {
    setLoading(false);
  }
};

  // PIN / UNPIN
  const togglePin = async () => {
    try {
      const response = await api.put(
        `/notes/${note._id}`,
        {
          ...note,
          pinned: !note.pinned,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      updateNote(index, response.data.note);
    } catch (err) {
      console.error("Pin error:", err);
      alert("Failed to update pin");
    }
  };

  // DELETE
  const handleDelete = async () => {
  try {
   
    await api.post(
      `/trash/${note._id}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    deleteNote();
  } catch (err) {
    console.error("Delete error:", err);
    alert("Failed to move note to trash");
  }
};
  // COPY
  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(note.content);
      alert("Copied!");
    } catch (err) {
      console.error(err);
    }
  };

  const displayText =
    expanded || !note.content
      ? note.content
      : note.content.slice(0, MAX_LENGTH);

  return (
    <div className="bg-white text-gray-800 p-3 sm:p-5 rounded-xl shadow border w-full flex flex-col justify-between relative transition duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-blue-400">

      {/* PIN */}
      <button
        onClick={togglePin}
        className="absolute top-2 right-2 text-base"
      >
        {note.pinned ? "📌" : "📍"}
      </button>

      {/* CATEGORY */}
      <div className="text-xs text-gray-500 mb-1">
        {note.category}
      </div>

      {edit ? (
        <>
          <input
            value={data.title}
            onChange={(e) =>
              setData({
                ...data,
                title: e.target.value,
              })
            }
            className="w-full p-2 mt-2 rounded border text-sm"
          />

          <textarea
            value={data.content}
            onChange={(e) =>
              setData({
                ...data,
                content: e.target.value,
              })
            }
            rows={10}
            className="w-full p-3 mt-2 rounded border resize-y overflow-y-auto text-sm leading-relaxed min-h-[150px] max-h-[300px]"
          />

          <button
            onClick={saveEdit}
            className="border border-green-500 text-green-600 mt-2 px-3 py-1 rounded hover:bg-green-100 text-sm"
          >
            Save
          </button>
        </>
      ) : (
        <>
          <h2 className="font-semibold mt-2 text-sm sm:text-lg break-words">
            {note.title}
          </h2>

          <p className="mt-2 text-gray-700 text-sm break-words">
            {displayText}

            {note.content?.length > MAX_LENGTH && (
              <span
                onClick={() => setExpanded(!expanded)}
                className="text-blue-600 ml-2 cursor-pointer"
              >
                {expanded
                  ? " Show Less"
                  : " Show More"}
              </span>
            )}
          </p>

          <div className="text-yellow-600 text-xs mt-2 flex flex-wrap">
            {note.tags?.map((tag, i) => (
              <span
                key={i}
                className="mr-1"
              >
                #{tag}
              </span>
            ))}
          </div>

          {note.summary && (
            <div className="bg-gray-100 p-2 mt-2 rounded text-xs border break-words">
              📌 {note.summary}
            </div>
          )}
        </>
      )}

      {/* BUTTONS */}
      <div className="flex gap-2 mt-4 flex-wrap">

        <button
          onClick={summarize}
          disabled={loading}
          className="border border-purple-500 text-purple-600 px-2 py-1 rounded hover:bg-purple-100 text-xs disabled:opacity-50"
        >
          {loading
            ? "Summarizing..."
            : "✨ Summarize"}
        </button>

        {!edit && (
          <button
            onClick={() => setEdit(true)}
            className="border border-yellow-500 text-yellow-600 px-2 py-1 rounded hover:bg-yellow-100 text-xs"
          >
            Edit
          </button>
        )}

        <button
          onClick={handleDelete}
          className="border border-red-500 text-red-600 px-2 py-1 rounded hover:bg-red-100 text-xs"
        >
          Delete
        </button>

        <button
          onClick={copyText}
          className="border border-blue-500 text-blue-600 px-2 py-1 rounded hover:bg-blue-100 text-xs"
        >
          Copy
        </button>

      </div>
    </div>
  );
}