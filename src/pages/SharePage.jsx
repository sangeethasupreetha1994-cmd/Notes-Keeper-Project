import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/apiInstance";

export default function SharePage() {
  const { id } = useParams();

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSharedNotes();
  }, [id]);

  const loadSharedNotes = async () => {
    try {
      const res = await api.get(`/shares/${id}`);

      setNotes(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setNotes([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 bg-gray-100">
      <h1 className="text-2xl font-bold text-center mb-6">
        Shared Notes
      </h1>

      {notes.length === 0 ? (
        <p className="text-center text-red-500">
          No shared notes found
        </p>
      ) : (
        notes.map((note, index) => (
          <div
            key={index}
            className="bg-white p-4 rounded shadow mb-4"
          >
            <h2 className="font-bold text-lg">
              {note.title}
            </h2>

            <p className="mt-2">
              {note.content}
            </p>

            {note.type && (
              <p className="text-sm text-blue-500 mt-2">
                Type: {note.type}
              </p>
            )}
          </div>
        ))
      )}
    </div>
  );
}