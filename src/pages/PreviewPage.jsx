import { useEffect, useState } from "react";

export default function PreviewPage() {
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    const data = localStorage.getItem("preview_notes");
    if (data) {
      setNotes(JSON.parse(data));
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-4">

      <h1 className="text-2xl font-bold text-center mb-4">
        Preview Notes 👀
      </h1>

      {notes.length === 0 ? (
        <p className="text-center text-red-500">
          No preview data
        </p>
      ) : (
        notes.map((note, i) => (
          <div
            key={i}
            className="bg-white p-4 rounded-xl shadow mb-4"
          >
            <h2 className="font-bold text-lg text-blue-600">
              {note.title}
            </h2>

            <p className="mt-2 whitespace-pre-wrap">
              {note.content}
            </p>
          </div>
        ))
      )}

    </div>
  );
}