import { useNavigate, useLocation } from "react-router-dom";
import {
  FaHome,
  FaUser,
  FaTimes,
  FaPlus,
  FaTrash,
  FaChartBar,
  FaCalendar,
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
    { name: "Settings", icon: <FaUser />, path: "/settings" },
  ];

  return (
    <>
      {/* OVERLAY */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={() => setOpen(false)}
        ></div>
      )}

      {/* SIDEBAR */}
      <div
        className={`fixed md:static z-50 top-0 left-0 h-screen w-64 bg-white border-r shadow-sm
        ${open ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0 transition duration-300 flex flex-col`}
      >

        {/* HEADER */}
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h1 className="text-lg font-semibold text-gray-800 tracking-wide">Notes AI</h1>

          <FaTimes
            className="md:hidden cursor-pointer text-gray-600"
            onClick={() => setOpen(false)}
          />
        </div>

        {/* MENU */}
        <div className="flex-1 overflow-y-auto py-3">

          {menu.map((item, i) => {
            const active = location.pathname === item.path;

            return (
              <div
                key={i}
                onClick={() => go(item.path)}
                className={`flex items-center gap-4 px-6 py-3 cursor-pointer transition group
                ${active
                  ? "bg-gray-100 border-l-4 border-blue-500 text-blue-600"
                  : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <span className={`text-lg ${active ? "text-blue-600" : "text-gray-500 group-hover:text-gray-700"}`}>
                  {item.icon}
                </span>

                <span className="font-medium text-sm tracking-wide">
                  {item.name}
                </span>
              </div>
            );
          })}

        </div>

        {/* FOOTER */}
        <div className="px-5 py-3 border-t text-xs text-gray-500">
          Notes App v1.0
        </div>

      </div>
    </>
  );
}
