import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { resetFilteredLinks, setSearchRemarks } from "../../store/linkSlice";

function Sidebar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeItem, setActiveItem] = useState(""); // Track active item
  const [isSidebarOpen, setSidebarOpen] = useState(false); // Toggle sidebar

  useEffect(() => {
    const path = location.pathname;
    const itemName =
      path === "/home"
        ? "dashboard"
        : path === "/link"
        ? "links"
        : path === "/analytics"
        ? "analytics"
        : "settings";
    setActiveItem(itemName);
  }, [location]);

  const handleNavigation = (path) => {
    dispatch(setSearchRemarks(""));
    dispatch(resetFilteredLinks());
    navigate(path);
    setSidebarOpen(false); // Close sidebar after navigation (mobile)
  };

  return (
    <aside className="w-full shrink-0 md:w-56">
      <button
        type="button"
        aria-expanded={isSidebarOpen}
        onClick={() => setSidebarOpen(!isSidebarOpen)}
        className="mb-3 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm md:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
      >
        Navigation <span aria-hidden="true">{isSidebarOpen ? "−" : "+"}</span>
      </button>
      <nav
        className={`${isSidebarOpen ? "flex" : "hidden"} flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm md:flex dark:border-slate-800 dark:bg-slate-900`}
        aria-label="Main navigation"
      >
        {[
          ["Dashboard", "/home", "dashboard"],
          ["Links", "/link", "links"],
          ["Analytics", "/analytics", "analytics"],
          ["Profile", "/settings", "settings"],
        ].map(([label, path, item]) => (
          <button
            type="button"
            key={item}
            onClick={() => handleNavigation(path)}
            aria-current={activeItem === item ? "page" : undefined}
            className={`rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
              activeItem === item
                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
