import { useState, useEffect } from "react";

export default function Profile() {

  const [user, setUser] = useState({});
  const [edit, setEdit] = useState(false);
  const [notesCount, setNotesCount] = useState(0);
  const [joinedDays, setJoinedDays] = useState(0);
  const [lastLoginText, setLastLoginText] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);

  const defaultImage =
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvJylUn0CejyFlmTGgxTSXbXWge4DMBLJztg&s";

  // ✅ LOAD FROM API
  useEffect(() => {
    const loadProfile = async () => {
      try {
        // 👉 GET USER (assume first user)
        const userRes = await fetch("http://localhost:3000/users");
        const users = await userRes.json();
        const storedUser = users[0] || {};

        // 👉 GET NOTES
        const notesRes = await fetch("http://localhost:3000/notes");
        const notes = await notesRes.json();

        setUser(storedUser);
        setNotesCount(notes.length);

        // ✅ NOTES CREATED
        setUser((prev) => ({
          ...prev,
          notesCreated: notes.length
        }));

        const img = localStorage.getItem("profileImage");
        if (img) setProfileImage(img);

        // ✅ JOINED DAYS
        if (storedUser.createdAt) {
          const created = new Date(storedUser.createdAt);
          const now = new Date();
          const diff = Math.floor((now - created) / (1000 * 60 * 60 * 24));
          setJoinedDays(diff);
        }

        // ✅ LAST LOGIN
        if (storedUser.lastLogin) {
          const last = new Date(storedUser.lastLogin);
          const now = new Date();
          const diffMs = now - last;
          const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
          const diffDays = Math.floor(diffHours / 24);

          let text = "";
          if (diffMs < 60000) text = "Just now";
          else if (diffHours < 1) text = "Less than 1 hour ago";
          else if (diffHours < 24) text = `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
          else text = `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;

          setLastLoginText(text);
        } else {
          setLastLoginText("First time login");
        }

      } catch (err) {
        console.error("Profile load error:", err);
      }
    };

    loadProfile();
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      const img = new Image();
      img.src = reader.result;

      img.onload = () => {
        const canvas = document.createElement("canvas");
        const size = Math.min(img.width, img.height);

        canvas.width = 300;
        canvas.height = 300;

        const ctx = canvas.getContext("2d");

        ctx.drawImage(
          img,
          (img.width - size) / 2,
          (img.height - size) / 2,
          size,
          size,
          0,
          0,
          300,
          300
        );

        const cropped = canvas.toDataURL("image/jpeg", 0.9);

        setProfileImage(cropped);
        localStorage.setItem("profileImage", cropped);
      };
    };

    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    localStorage.removeItem("profileImage");
    setProfileImage("");
  };

  // ✅ SAVE TO API
  const handleSave = async () => {
    try {
      await fetch(`http://localhost:3000/users/${user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(user),
      });

      setEdit(false);

    } catch (err) {
      console.error("Save error:", err);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 p-4">

      <div className="bg-white p-6 md:p-8 rounded-2xl w-full max-w-md shadow-xl border space-y-5">

        <h2 className="text-2xl md:text-3xl font-semibold text-center">
          My Profile 👤
        </h2>

        <div className="flex flex-col items-center mb-5">

          <img
            src={profileImage || defaultImage}
            onClick={() => setPreviewOpen(true)}
            className="w-28 h-28 md:w-32 md:h-32 rounded-full object-cover border-4 border-pink-400 shadow cursor-pointer"
          />

          <div className="flex flex-wrap gap-3 mt-3 justify-center">
            <label className="border border-blue-500 text-blue-600 font-semibold px-4 py-1 rounded cursor-pointer hover:bg-blue-100 hover:text-blue-700 transition text-sm">
              Change
              <input type="file" onChange={handleImageUpload} hidden />
            </label>

            <button
              onClick={removeImage}
              className="border border-red-500 text-red-600 font-semibold px-4 py-1 rounded text-sm hover:bg-red-100 hover:text-red-700 transition"
            >
              Remove
            </button>
          </div>

        </div>

        {previewOpen && (
          <div
            onClick={() => setPreviewOpen(false)}
            className="fixed inset-0 bg-black/80 flex justify-center items-center z-50"
          >
            <img
              src={profileImage || defaultImage}
              className="max-w-[90%] max-h-[90%] rounded-xl"
            />
          </div>
        )}

        <div className="space-y-4">

          <div>
            <label className="font-medium">Name</label>
            <input
              value={user.name || ""}
              disabled={!edit}
              onChange={(e) => setUser({ ...user, name: e.target.value })}
              className="w-full p-2 rounded border"
            />
          </div>

          <div>
            <label className="font-medium">Email</label>
            <input
              value={user.email || ""}
              disabled={!edit}
              onChange={(e) => setUser({ ...user, email: e.target.value })}
              className="w-full p-2 rounded border"
            />
          </div>

          <div>
            <label className="font-medium">Joined</label>
            <p className="bg-gray-50 p-2 rounded border">
              {joinedDays === 0 ? "Today" : `${joinedDays} days ago`}
            </p>
          </div>

          <div>
            <label className="font-medium">Last Login</label>
            <p className="bg-gray-50 p-2 rounded border">
              {lastLoginText}
            </p>
          </div>

          <div>
            <label className="font-medium">Total Notes</label>
            <p className="bg-gray-50 p-2 rounded border">
              {notesCount}
            </p>
          </div>

          <div>
            <label className="font-medium">Notes Created</label>
            <p className="bg-gray-50 p-2 rounded border">
              {user.notesCreated || 0}
            </p>
          </div>

          {!edit ? (
            <button
              onClick={() => setEdit(true)}
              className="w-full border border-yellow-500 text-yellow-600 font-semibold py-2 rounded hover:bg-yellow-100 hover:text-yellow-700 transition"
            >
              Edit Profile ✏️
            </button>
          ) : (
            <button
              onClick={handleSave}
              className="w-full border border-green-500 text-green-600 font-semibold py-2 rounded hover:bg-green-100 hover:text-green-700 transition"
            >
              Save Changes ✅
            </button>
          )}

        </div>

      </div>
    </div>
  );
}