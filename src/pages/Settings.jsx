import { useState, useEffect, useRef } from "react";
import jsPDF from "jspdf";
import { useNavigate } from "react-router-dom";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { saveAs } from "file-saver";

export default function Settings() {

  const navigate = useNavigate();
  const fileRef = useRef();

  const defaultImage =
    "https://images.unsplash.com/photo-1541167760496-1628856ab772";

  const [profileImage, setProfileImage] = useState("");
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedNotes, setSelectedNotes] = useState([]);
  const [zoom, setZoom] = useState(false);

  // ✅ NEW STATE (TYPE FILTER)
  const [typeFilter, setTypeFilter] = useState("all");

  useEffect(() => {
    const img = localStorage.getItem("profileImage");

    fetch("http://localhost:3000/notes")
      .then(res => res.json())
      .then(data => setNotes(Array.isArray(data) ? data : []))
      .catch(() => {
        const storedNotes = JSON.parse(localStorage.getItem("notes")) || [];
        setNotes(storedNotes);
      });

    if (img) setProfileImage(img);
  }, []);

  const uploadImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setProfileImage(reader.result);
      localStorage.setItem("profileImage", reader.result);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setProfileImage("");
    localStorage.removeItem("profileImage");
  };

  // ✅ UPDATED FILTER (SEARCH + TYPE)
  const filteredNotes = notes.filter(n =>
    (n.title || "").toLowerCase().includes(search.toLowerCase()) &&
    (typeFilter === "all"
      ? true
      : (n.type || "").toLowerCase() === typeFilter)
  );

  const toggleSelect = (i) => {
    setSelectedNotes(prev =>
      prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]
    );
  };

  const getSelected = () => {
    if (selectedNotes.length === 0) return filteredNotes;
    return selectedNotes.map(i => filteredNotes[i]);
  };

  const handlePreview = () => {
    localStorage.setItem("preview_notes", JSON.stringify(getSelected()));
    navigate("/preview");
  };

  const createPDF = () => {
    const doc = new jsPDF();
    let y = 20;

    getSelected().forEach(note => {
      const title = doc.splitTextToSize(note.title || "", 180);
      const content = doc.splitTextToSize(note.content || "", 180);

      if (y > 270) {
        doc.addPage();
        y = 20;
      }

      doc.text(title, 15, y);
      y += title.length * 6;

      doc.text(content, 15, y);
      y += content.length * 6 + 10;
    });

    return doc;
  };

  const savePDF = () => {
    createPDF().save("notes.pdf");
  };

  const sharePDF = async () => {
    const doc = createPDF();
    const blob = doc.output("blob");

    const file = new File([blob], "notes.pdf", {
      type: "application/pdf",
    });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file] });
    } else {
      alert("Sharing not supported");
    }
  };

  const exportDOCX = async () => {
    const doc = new Document({
      sections: [
        {
          children: getSelected().flatMap((n, i) => [
            new Paragraph({
              children: [
                new TextRun({
                  text: `${i + 1}. ${n.title}`,
                  bold: true,
                }),
              ],
            }),
            new Paragraph(n.content),
            new Paragraph(""),
          ]),
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, "notes.docx");
  };

  const shareEmail = () => {
    const text = getSelected()
      .map(n => `${n.title}\n${n.content}`)
      .join("\n\n");

    window.location.href =
      `mailto:?subject=My Notes&body=${encodeURIComponent(text)}`;
  };

  const openDrive = () => {
    window.open("https://drive.google.com/drive/my-drive", "_blank");
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 p-4">

      <div className="w-full max-w-5xl space-y-6">

        <h1 className="text-2xl md:text-3xl font-bold text-center">Settings</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div className="bg-white p-5 rounded-xl shadow flex flex-col items-center justify-center text-center">

      {/* IMAGE */}
      <div className="flex justify-center items-center w-full">
        <img
        src={profileImage || defaultImage}
        onClick={() => setZoom(true)}
        className="w-24 h-24 md:w-28 md:h-28 rounded-full object-cover border-4 border-pink-400 shadow cursor-pointer"
        />
      </div>

      {/* BUTTONS */}
      <div className="flex justify-center items-center gap-3 mt-4 flex-wrap w-full">
        <button
        onClick={() => fileRef.current.click()}
        className="border border-blue-500 text-blue-600 font-semibold px-4 py-1 rounded text-sm hover:bg-blue-100 hover:text-blue-700 transition"
        >
        Change
        </button>

        <button
        onClick={removeImage}
        className="border border-red-500 text-red-600 font-semibold px-4 py-1 rounded text-sm hover:bg-red-100 hover:text-red-700 transition"
        >
        Remove
        </button>
      </div>

      <input type="file" ref={fileRef} onChange={uploadImage} hidden />

      </div>
          {/* NOTES SECTION */}
          <div className="bg-white p-5 rounded-xl shadow space-y-4">

            <input
              placeholder="Search notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full p-2 border rounded"
            />

            {/* ✅ TYPE FILTER UI */}
            <div className="flex flex-wrap gap-2">
              {["all","goal","todo","journal","link","code","study"].map(type => (
                <button
                  key={type}
                  onClick={() => setTypeFilter(type)}
                  className={`border px-2 py-1 rounded text-xs transition
                    ${typeFilter === type
                      ? "bg-blue-500 text-white"
                      : "border-gray-300 text-gray-700 hover:bg-gray-100"
                    }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* SCROLL LIST */}
            <div className="max-h-52 overflow-y-auto border p-3 rounded space-y-1">
              {filteredNotes.map((n, i) => (
                <label key={i} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-gray-100 p-1 rounded">
                  <input
                    type="checkbox"
                    checked={selectedNotes.includes(i)}
                    onChange={() => toggleSelect(i)}
                  />
                  <span className="truncate">
                    {n.title || "Untitled"}
                  </span>
                </label>
              ))}
            </div>

          </div>

        </div>

        {/* BUTTONS (UNCHANGED) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">

          <button onClick={handlePreview} className="border border-blue-500 text-blue-600 font-semibold py-2 rounded hover:bg-blue-100 hover:text-blue-700 transition">
            Preview 👀
          </button>

          <button onClick={savePDF} className="border border-purple-500 text-purple-600 font-semibold py-2 rounded hover:bg-purple-100 hover:text-purple-700 transition">
            Save PDF 📄
          </button>

          <button onClick={sharePDF} className="border border-indigo-500 text-indigo-600 font-semibold py-2 rounded hover:bg-indigo-100 hover:text-indigo-700 transition">
            Share PDF 📤
          </button>

          <button onClick={exportDOCX} className="border border-green-500 text-green-600 font-semibold py-2 rounded hover:bg-green-100 hover:text-green-700 transition">
            Export DOCX 📦
          </button>

          <button onClick={shareEmail} className="border border-yellow-500 text-yellow-600 font-semibold py-2 rounded hover:bg-yellow-100 hover:text-yellow-700 transition">
            Email Share 📧
          </button>

          <button onClick={openDrive} className="border border-gray-700 text-gray-800 font-semibold py-2 rounded hover:bg-gray-200 hover:text-gray-900 transition">
            Open Google Drive ☁️
          </button>

        </div>

      </div>

      {zoom && (
        <div onClick={() => setZoom(false)} className="fixed inset-0 bg-black/80 flex justify-center items-center">
          <img src={profileImage || defaultImage} className="max-w-[90%] max-h-[90%]" />
        </div>
      )}
    </div>
  );
}