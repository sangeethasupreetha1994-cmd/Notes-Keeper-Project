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

  // ✅ LOAD NOTIFICATIONS
  const loadNotifications = async () => {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch(
      "http://localhost:8081/notifications",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await res.json();

    const safe = Array.isArray(data) ? data : [];

    setNotifications(safe);
    setUnread(
      safe.filter((n) => !n.read).length
    );
  } catch (err) {
    console.error("Notification error:", err);
  }
};

  // PROFILE IMAGE LOAD
  useEffect(() => {
    const img = localStorage.getItem("profileImage");
    setProfileImage(img || defaultImage);
  }, []);

  // NOTIFICATION EVENT LISTENERS
  useEffect(() => {
    loadNotifications();
    window.addEventListener("notificationUpdate", loadNotifications);
    return () =>
      window.removeEventListener("notificationUpdate", loadNotifications);
  }, []);

  // DARK MODE & LIGHT MODE LOGIC
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
      document.body.style.backgroundColor = "#0f172a"; // slate-900 fallback
      document.body.style.color = "#f8fafc"; // slate-50 fallback
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      document.body.style.backgroundColor = "#f8fafc"; // slate-50 fallback
      document.body.style.color = "#0f172a"; // slate-900 fallback
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  // SEARCH TERMINOLOGY DISPATCH
  const handleSearch = (e) => {
    const value = e.target.value;
    setSearch(value);
    localStorage.setItem("search", value.toLowerCase());
    window.dispatchEvent(new Event("searchUpdate"));
    if (setSearchTerm) setSearchTerm(value);
    navigate("/dashboard");
  };

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <>
      {/* Dynamic Navbar Container with Reactive Theme Backdrops */}
      <nav 
        className={`sticky top-0 z-50 px-6 py-3 flex justify-between items-center border-b transition-colors duration-300 font-sans shadow-sm ${
          darkMode 
            ? "bg-slate-900 text-gray-100 border-slate-800" 
            : "bg-white text-slate-700 border-gray-100"
        }`}
      >
        
        {/* LEFT COMPONENT */}
        <div className="flex items-center gap-4">
          <button
            className="md:hidden text-xl focus:outline-none"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>

          <h1
            onClick={() => navigate("/")}
            className={`flex items-center gap-2 cursor-pointer font-bold tracking-wide transition text-base sm:text-lg hover:opacity-80 ${
              darkMode ? "text-white" : "text-slate-900"
            }`}
          >
            <FaHome className="text-indigo-500" /> Notes AI
          </h1>
        </div>

        {/* DESKTOP OPERATIONS BAR */}
        <div className="hidden md:flex items-center gap-6">
          <NavLink 
            to="/" 
            className={({ isActive }) => 
              `text-sm font-medium transition ${isActive ? "text-indigo-500 font-bold" : "hover:text-indigo-500"}`
            }
          >
            Home
          </NavLink>

          <NavLink 
            to="/dashboard" 
            className={({ isActive }) => 
              `text-sm font-medium transition ${isActive ? "text-indigo-500 font-bold" : "hover:text-indigo-500"}`
            }
          >
            Dashboard
          </NavLink>

          {/* CHAT BUBBLE TRIGGER */}
          <button 
            onClick={() => navigate("/chat")} 
            className="text-blue-500 text-lg hover:scale-110 transition"
            title="AI Chat"
          >
            <FaComments />
          </button>

          {/* ACTION EMERALD CONTROL */}
          <button
            onClick={() => navigate("/addnote")}
            className="flex items-center gap-1.5 text-sm font-bold text-emerald-600 dark:text-emerald-400 hover:opacity-80 transition"
          >
            <FaPlus className="text-xs" /> Add Note
          </button>

          {/* INTEGRATED RECTANGULAR SEARCH FIELD */}
          <div className="relative w-44 lg:w-56">
            <FaSearch className="absolute left-3 top-2.5 text-gray-400 text-xs" />
            <input
              type="text"
              value={search}
              onChange={handleSearch}
              placeholder="Search notes..."
              className={`w-full border rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none transition shadow-sm ${
                darkMode 
                  ? "bg-slate-800 border-slate-700 text-white focus:border-indigo-500" 
                  : "bg-gray-50 border-gray-300 text-slate-900 focus:border-indigo-500"
              }`}
            />
          </div>

          {/* RIGHT SIDE UTILITIES TERMINAL */}
          <div className={`flex items-center gap-4 border-l pl-4 ${darkMode ? "border-slate-700" : "border-gray-200"}`}>
            
            {/* NOTIFICATION DRAW ENGINE */}
            <div className="relative">
              <FaBell
                onClick={() => setNotificationOpen(!notificationOpen)}
                className="text-amber-500 cursor-pointer text-lg hover:opacity-80 transition"
              />
              {unread > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {unread}
                </span>
              )}

              {notificationOpen && (
                <div className={`absolute right-0 top-10 p-3 rounded-xl shadow-xl w-64 max-h-60 overflow-y-auto z-50 text-xs ${
                  darkMode ? "bg-slate-800 border border-slate-700" : "bg-white border border-gray-100"
                }`}>
                  <div className="flex justify-between items-center mb-2 pb-2 border-b border-gray-100 dark:border-slate-700 font-bold">
                    <span>Alert Feed Messages</span>
                    <button
                      onClick={async () => {
                        try {
                        const token = localStorage.getItem("token");

                          await Promise.all(
                            notifications.map((n) =>
                              fetch(`http://localhost:8081/notifications/${n._id}`, {
                              method: "DELETE",
                              headers: {
                              Authorization: `Bearer ${token}`,
                              },
                            })
                          )
                        );
                          setNotifications([]);
                          setUnread(0);
                        } catch (err) {
                          console.error(err);
                        }
                      }}
                      className="text-red-500 hover:underline font-normal text-[11px]"
                    >
                      Clear All
                    </button>
                  </div>

                  {notifications.length === 0 ? (
                    <p className="text-center text-gray-400 py-2">No updates available</p>
                  ) : (
                    notifications.map((n, i) => (
                      <div key={i} className="py-2 border-b last:border-0 border-gray-100 dark:border-slate-700/50">
                        {n.text || n.message || "System Alert Event"}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* LIGHT AND DARK THEME SWITCH ACTION BUTTON */}
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="text-lg hover:scale-110 transition focus:outline-none"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? <FaSun className="text-amber-400" /> : <FaMoon className="text-slate-600" />}
            </button>

            {/* GEAR COG ROUTE ACTION */}
            <FaCog
              onClick={() => navigate("/settings")}
              className="text-gray-400 hover:text-indigo-500 cursor-pointer text-lg transition"
              title="Settings"
            />

            {/* PROFILE DROP CONTAINER */}
            <div className="relative">
              <img
                src={profileImage}
                onClick={() => setProfileOpen(!profileOpen)}
                className="w-8 h-8 rounded-full cursor-pointer border object-cover shadow-sm hover:scale-105 transition border-gray-300 dark:border-slate-600"
                alt="User Profile"
              />

              {profileOpen && (
                <div className={`absolute right-0 top-10 p-2 rounded-xl shadow-xl w-44 z-50 text-xs flex flex-col gap-1 ${
                  darkMode ? "bg-slate-800 border border-slate-700 text-gray-200" : "bg-white border border-gray-100 text-slate-700"
                }`}>
                  <button className="text-left px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition" onClick={() => { navigate("/profile"); setProfileOpen(false); }}>
                    👤 Profile
                  </button>
                  <button className="text-left px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition" onClick={() => { navigate("/settings"); setProfileOpen(false); }}>
                    ⚙️ Settings
                  </button>
                  <hr className="my-1 border-gray-100 dark:border-slate-700" />
                  <button className="text-left px-3 py-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 font-medium transition" onClick={logout}>
                    ↪️ Sign Out
                  </button>
                </div>
              )}
            </div>

            {/* EXPLICIT STANDALONE NAVBAR LOGOUT BUTTON */}
            <button 
              onClick={logout} 
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold text-xs border border-red-500/30 text-red-500 bg-red-500/5 hover:bg-red-500 hover:text-white transition-all duration-200"
              title="Logout session"
            >
              <FaSignOutAlt />
              <span>Logout</span>
            </button>

          </div>
        </div>
      </nav>

      {/* COMPACT MOBILE ACCORDION COMPONENT LAYOUT */}
      {menuOpen && (
        <div className={`md:hidden w-full px-5 py-4 border-b text-sm font-medium space-y-3 shadow-inner transition-all duration-300 ${
          darkMode ? "bg-slate-900 text-gray-200 border-slate-800" : "bg-white text-slate-700 border-gray-100"
        }`}>
          
          <button onClick={() => { navigate("/"); setMenuOpen(false); }} className="flex items-center gap-3 w-full text-left py-1 hover:text-indigo-500 transition">
            <FaHome className="text-indigo-500" /> Home
          </button>

          <button onClick={() => { navigate("/dashboard"); setMenuOpen(false); }} className="flex items-center gap-3 w-full text-left py-1 hover:text-indigo-500 transition">
            <FaHome className="text-indigo-500" /> Dashboard
          </button>

          <button onClick={() => { navigate("/chat"); setMenuOpen(false); }} className="flex items-center gap-3 w-full text-left py-1 text-blue-500">
            <FaComments /> AI Chat
          </button>

          <button onClick={() => { navigate("/addnote"); setMenuOpen(false); }} className="flex items-center gap-3 w-full text-left py-1 text-emerald-600 font-bold">
            <FaPlus /> Add Note
          </button>

          {/* MOBILE SEARCH SEPARATE INPUT COMPONENT */}
          <div className="relative py-1">
            <FaSearch className="absolute left-3 top-3.5 text-gray-400 text-xs" />
            <input
              type="text"
              value={search}
              onChange={handleSearch}
              placeholder="Search..."
              className={`w-full border rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none ${
                darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-gray-50 border-gray-300 text-slate-900"
              }`}
            />
          </div>

          <hr className={darkMode ? "border-slate-800" : "border-gray-100"} />

          <button onClick={() => { navigate("/profile"); setMenuOpen(false); }} className="flex items-center gap-3 w-full text-left py-1 hover:text-indigo-500 transition">
            👤 Profile
          </button>

          <button onClick={() => { navigate("/settings"); setMenuOpen(false); }} className="flex items-center gap-3 w-full text-left py-1 hover:text-indigo-500 transition">
            <FaCog /> Settings
          </button>

          {/* LOGOUT TRIGGER */}
          <button onClick={() => { logout(); setMenuOpen(false); }} className="flex items-center gap-3 w-full text-left py-2 font-bold text-red-500">
            <FaSignOutAlt /> Logout Account
          </button>
        </div>
      )}
    </>
  );
}