import { useNavigate, useLocation } from "react-router-dom";
import {
  FaHome,
  FaUser,
  FaTimes,
  FaPlus,
  FaTrash,
  FaChartBar,
  FaCalendar,
  FaCog,
} from "react-icons/fa";

export default function Sidebar({ open, setOpen }) {
  const navigate = useNavigate();
  const location = useLocation();

  const go = (path) => {
    navigate(path);
    if (setOpen) setOpen(false);
  };

  const menu = [
    { name: "Dashboard", icon: <FaHome />, path: "/dashboard" },
    { name: "Add Note", icon: <FaPlus />, path: "/addnote" },
    { name: "Trash", icon: <FaTrash />, path: "/trash" },
    { name: "Analytics", icon: <FaChartBar />, path: "/analytics" },
    { name: "Calendar", icon: <FaCalendar />, path: "/calendar" },
    { name: "Profile", icon: <FaUser />, path: "/profile" },
    { name: "Settings", icon: <FaCog />, path: "/settings" }, // Swapped FaUser to FaCog for Settings!
  ];

  return (
    <>
      {/* OVERLAY */}
      {open && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setOpen(false)}
        ></div>
      )}

      {/* SIDEBAR */}
      <div
        className={`fixed md:static z-50 top-0 left-0 h-screen w-64 bg-slate-900/60 backdrop-blur-xl border-r border-white/5 shadow-2xl
        ${open ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0 transition-transform duration-300 flex flex-col text-slate-200`}
      >

        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/5">
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            Notes AI <span className="text-yellow-400">🚀</span>
          </h1>

          <FaTimes
            className="md:hidden cursor-pointer text-slate-400 hover:text-white text-lg transition"
            onClick={() => setOpen(false)}
          />
        </div>

        {/* MENU */}
        <div className="flex-1 overflow-y-auto py-4 space-y-1 px-3">
          {menu.map((item, i) => {
            const active = location.pathname === item.path;

            return (
              <div
                key={i}
                onClick={() => go(item.path)}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 group
                ${active
                  ? "bg-white/10 text-yellow-400 shadow-lg border border-white/10 font-semibold"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                }`}
              >
                <span className={`text-lg transition-transform duration-200 group-hover:scale-110 ${active ? "text-yellow-400" : "text-slate-400 group-hover:text-slate-200"}`}>
                  {item.icon}
                </span>

                <span className="text-sm tracking-wide">
                  {item.name}
                </span>
              </div>
            );
          })}
        </div>

        {/* FOOTER */}
        <div className="px-6 py-4 border-t border-white/5 text-xs text-slate-500 tracking-wider">
          Notes App v1.0
        </div>

      </div>
    </>
  );
}