import { NavLink, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  FaHome,
  FaSearch,
  FaBell,
  FaBars,
  FaTimes,
  FaPlus,
  FaComments,
  FaCog,
  FaSignOutAlt,
  FaMoon,
  FaSun,
} from "react-icons/fa";

export default function Navbar({ setSearchTerm }) {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);

  const [profileImage, setProfileImage] = useState(null);
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") === "dark"
  );

  const defaultImage =
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvJylUn0CejyFlmTGgxTSXbXWge4DMBLJztg&s";

  // ✅ LOAD NOTIFICATIONS (FIXED)
  const loadNotifications = async () => {
    try {
      const res = await fetch("http://localhost:3000/notifications");
      const data = await res.json();

      const safe = Array.isArray(data) ? data : [];

      setNotifications(safe);
      setUnread(safe.filter((n) => !n.read).length);
    } catch (err) {
      console.error("Notification error:", err);
    }
  };

  // PROFILE IMAGE
  useEffect(() => {
    const img = localStorage.getItem("profileImage");
    setProfileImage(img || defaultImage);
  }, []);

  // NOTIFICATION LOAD
  useEffect(() => {
    loadNotifications();

    window.addEventListener("notificationUpdate", loadNotifications);

    return () =>
      window.removeEventListener("notificationUpdate", loadNotifications);
  }, []);

  // DARK MODE
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add("bg-gray-900", "text-white");
      document.body.classList.remove("bg-gray-100", "text-black");
      localStorage.setItem("theme", "dark");
    } else {
      document.body.classList.add("bg-gray-100", "text-black");
      document.body.classList.remove("bg-gray-900", "text-white");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  // SEARCH
  const handleSearch = (e) => {
    const value = e.target.value;
    setSearch(value);

    localStorage.setItem("search", value.toLowerCase());
    window.dispatchEvent(new Event("searchUpdate"));

    navigate("/dashboard");
  };

  const logout = () => {
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <>
      <nav
        className={`sticky top-0 z-50 px-3 sm:px-4 py-3 flex justify-between items-center shadow 
        ${darkMode ? "bg-gray-800 text-white" : "bg-white text-black"}`}
      >
        {/* LEFT */}
        <div className="flex items-center gap-3">
          <button
            className="md:hidden text-xl"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>

          <h1
            onClick={() => navigate("/")}
            className="flex items-center gap-2 cursor-pointer font-semibold hover:scale-105 transition text-sm sm:text-base"
          >
            <FaHome /> Notes AI
          </h1>
        </div>

        {/* DESKTOP */}
        <div className="hidden md:flex items-center gap-4 lg:gap-5">

          <NavLink to="/" className="hover:text-yellow-500 transition">
            Home
          </NavLink>

          <NavLink to="/dashboard" className="hover:text-yellow-500 transition">
            Dashboard
          </NavLink>

          <button onClick={() => navigate("/chat")} className="text-blue-500">
            <FaComments />
          </button>

          <button
            onClick={() => navigate("/addnote")}
            className="flex items-center gap-1 text-green-600 font-semibold hover:text-green-700"
          >
            <FaPlus /> Add Note
          </button>

          {/* SEARCH */}
          <div className="relative hidden lg:block">
            <FaSearch className="absolute left-2 top-2 text-gray-400" />
            <input
              value={search}
              onChange={handleSearch}
              placeholder="Search..."
              className={`pl-7 pr-3 py-2 rounded-lg border outline-none shadow-sm text-sm 
              ${darkMode ? "bg-gray-700 text-white" : "bg-gray-50 text-black"}`}
            />
          </div>

          {/* 🔔 NOTIFICATION */}
          <div className="relative">
            <FaBell
              onClick={() => setNotificationOpen(!notificationOpen)}
              className="text-yellow-500 cursor-pointer text-lg"
            />

            {unread > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-1 rounded-full">
                {unread}
              </span>
            )}

            {notificationOpen && (
              <div
                className={`absolute right-0 top-10 p-3 rounded shadow w-64 max-h-60 overflow-y-auto z-50 ${
                  darkMode ? "bg-gray-700" : "bg-white"
                }`}
              >
                <div className="flex justify-between mb-2">
                  <b>Notifications</b>

                  {/* ✅ FIXED CLEAR */}
                  <button
                    onClick={async () => {
                      try {
                        await Promise.all(
                          notifications.map((n) =>
                            fetch(`http://localhost:3000/notifications/${n.id}`, {
                              method: "DELETE",
                            })
                          )
                        );
                        setNotifications([]);
                        setUnread(0);
                      } catch (err) {
                        console.error(err);
                      }
                    }}
                    className="text-red-500 text-xs"
                  >
                    Clear All
                  </button>
                </div>

                {notifications.length === 0 ? (
                  <p className="text-sm">No notifications</p>
                ) : (
                  notifications.map((n, i) => (
                    <div key={i} className="text-sm border-b py-1">
                      {n.text || n.message || "No message"}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* DARK MODE */}
          <button onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? <FaSun /> : <FaMoon />}
          </button>

          {/* SETTINGS */}
          <FaCog
            onClick={() => navigate("/settings")}
            className="text-blue-500 cursor-pointer"
          />

          {/* PROFILE */}
          <div className="relative">
            <img
              src={profileImage}
              onClick={() => setProfileOpen(!profileOpen)}
              className="w-8 h-8 rounded-full cursor-pointer border hover:scale-110 transition"
            />

            {/* ✅ FIXED DROPDOWN */}
            {profileOpen && (
              <div className="absolute right-0 top-10 bg-white p-3 rounded shadow w-40 z-50 text-black flex flex-col gap-2">

                <button className="text-left hover:text-blue-500" onClick={() => navigate("/profile")}>
                  Profile
                </button>

                <button className="text-left hover:text-blue-500" onClick={() => navigate("/settings")}>
                  Settings
                </button>

                <button className="text-left hover:text-blue-500" onClick={() => navigate("/login")}>
                  Login
                </button>

                <button className="text-left text-red-500 hover:text-red-700" onClick={logout}>
                  Logout
                </button>

              </div>
            )}
          </div>

          <button onClick={logout} className="text-red-500">
            <FaSignOutAlt />
          </button>
        </div>
      </nav>

    {/* MOBILE */}
      {menuOpen && (
      <div
        className={`md:hidden px-4 py-4 space-y-3 shadow transition-all duration-300 ${
        darkMode ? "bg-gray-800 text-white" : "bg-white"
      }`}
      >

      <button
      onClick={() => {
        navigate("/");
        setMenuOpen(false);
      }}
      className="flex items-center gap-3 w-full text-left hover:text-yellow-500 transition"
      >
      <FaHome /> Home
      </button>

      <button
      onClick={() => {
        navigate("/dashboard");
        setMenuOpen(false);
      }}
      className="flex items-center gap-3 w-full text-left hover:text-yellow-500 transition"
      >
      <FaHome /> Dashboard
      </button>

      <button
      onClick={() => {
        navigate("/chat");
        setMenuOpen(false);
      }}
      className="flex items-center gap-3 w-full text-left text-blue-500"
      >
      <FaComments /> Chat
      </button>

      <button
      onClick={() => {
        navigate("/addnote");
        setMenuOpen(false);
      }}
      className="flex items-center gap-3 w-full text-left text-green-600"
      >
      <FaPlus /> Add Note
      </button>

      <button
      onClick={() => {
        navigate("/profile");
        setMenuOpen(false);
      }}
      className="flex items-center gap-3 w-full text-left hover:text-blue-500"
      >
      👤 Profile
      </button>

      <button
      onClick={() => {
        navigate("/settings");
        setMenuOpen(false);
      }}
      className="flex items-center gap-3 w-full text-left hover:text-blue-500"
      >
      <FaCog /> Settings
      </button>

      <button
      onClick={() => {
        navigate("/login");
        setMenuOpen(false);
      }}
      className="flex items-center gap-3 w-full text-left hover:text-blue-500"
      >
      🔑 Login
      </button>

      <button
      onClick={() => {
        logout();
        setMenuOpen(false);
      }}
      className="flex items-center gap-3 w-full text-left text-red-500 hover:text-red-700"
      >
      <FaSignOutAlt /> Logout
      </button>

    </div>
    
      )}
    </>
  );
}