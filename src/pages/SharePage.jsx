import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

export default function SharePage() {
  const { id } = useParams();
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    const data = localStorage.getItem("shared_" + id);
    if (data) {
      setNotes(JSON.parse(data));
    }
  }, [id]);

  return (
    <div className="min-h-screen p-4 bg-gray-100">
      <h1 className="text-2xl font-bold text-center mb-4">Shared Notes</h1>

      {notes.length === 0 ? (
        <p className="text-center text-red-500">No data found</p>
      ) : (
        notes.map((note, i) => (
          <div key={i} className="bg-white p-4 rounded shadow mb-3">
            <h2 className="font-bold text-lg">{note.title}</h2>
            <p>{note.content}</p>
          </div>
        ))
      )}
    </div>
  );
}