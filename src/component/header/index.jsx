// src/components/Header.js
import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import toast from "react-hot-toast";
import { createShortLink } from "../../services/linkService";
import { useNavigate, useLocation } from "react-router-dom";
import {
  setSearchRemarks,
  fetchLinksByRemarks,
  resetFilteredLinks,
} from "../../store/linkSlice";
import { useDispatch, useSelector } from "react-redux";

function Header({ fetchShortLinks }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [destinationUrl, setDestinationUrl] = useState("");
  const [remarks, setRemarks] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [reminderAt, setReminderAt] = useState("");
  const [hasExpiration, setHasExpiration] = useState(false);
  const [username, setUsername] = useState(""); // State to store the username
  const [initials, setInitials] = useState(""); // State to store user initials
  const [showLogout, setShowLogout] = useState(false); // State for logout dropdown
  const [urlError, setUrlError] = useState(""); // Error state for URL
  const [remarksError, setRemarksError] = useState(""); // Error state for Remarks

  const formatDateTimeLocal = (date) => {
    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 16);
  };

  const navigate = useNavigate();
  const location = useLocation();

  const dispatch = useDispatch();
  const { searchRemarks } = useSelector((state) => state.links);

  // Fetch username from localStorage on component mount
  useEffect(() => {
    const storedUsername = localStorage.getItem("username") || "";
    setUsername(storedUsername);

    // Extract initials
    const nameParts = storedUsername.trim().split(/\s+/).filter(Boolean);
    const initials = nameParts.length
      ? nameParts[0][0] + (nameParts.length > 1 ? nameParts.at(-1)[0] : "")
      : "U";
    setInitials(initials.toUpperCase());
  }, []);

  // Logout function
  const handleLogout = () => {
    localStorage.clear(); // Clear all stored data
    navigate("/login"); // Navigate to login page
  };

  // Format today's date
  const formatDate = () => {
    const date = new Date();
    const options = { weekday: "short", month: "short", day: "numeric" };
    return date.toLocaleDateString("en-US", options);
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    const value = e.target.value;
    dispatch(setSearchRemarks(value));

    // If the search input is cleared, reset the filteredLinks
    if (value.trim() === "") {
      dispatch(resetFilteredLinks()); // Reset filteredLinks to an empty array
      navigate("/link"); // Navigate to the default link page
    }
  };

  useEffect(() => {
    if (searchRemarks.trim().length < 3) return; // Require at least 3 characters

    const delayDebounceFn = setTimeout(() => {
      // Always update the URL with the search query, regardless of the current page
      navigate(`/link?search=${encodeURIComponent(searchRemarks)}`);

      // If on the /link page, fetch links based on the search query
      if (location.pathname === "/link") {
        dispatch(fetchLinksByRemarks(searchRemarks));
      }
    }, 500); // 500ms debounce delay

    return () => clearTimeout(delayDebounceFn);
  }, [searchRemarks, navigate, location, dispatch]);

  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);
  };

  const handleCreate = async () => {
    setUrlError(""); // Reset errors initially
    setRemarksError("");

    if (!destinationUrl.trim()) {
      setUrlError("This field is mandatory");
    }
    if (!remarks.trim()) {
      setRemarksError("This field is mandatory");
    }

    if (!destinationUrl.trim() || !remarks.trim()) {
      return; // Stop execution if validation fails
    }
    const reminderDate = reminderAt ? new Date(reminderAt) : null;
    if (
      reminderDate &&
      (!Number.isFinite(reminderDate.getTime()) || reminderDate <= new Date())
    ) {
      toast.error("Choose a future date and time for the reminder.");
      return;
    }
    const userId = localStorage.getItem("userId");

    if (!userId) {
      console.error("User ID is missing. Please log in.");
      return;
    }

    const formattedExpiresAt = hasExpiration
      ? new Date(expiresAt).toISOString()
      : null; // Convert to ISO format or set to null if expiration is disabled

    const data = {
      userId,
      destinationUrl,
      remarks,
      expiresAt: formattedExpiresAt,
      reminderAt: reminderDate ? reminderDate.toISOString() : null,
    };

    try {
      const response = await createShortLink(data);
      toast.success(response.message || "Link created successfully.");

      toggleModal();
      handleClear();

      // Call fetchShortLinks to refresh the list of links
      if (fetchShortLinks) {
        await fetchShortLinks();
      }
    } catch (error) {
      toast.error(error.message || "Unable to create link.");
    }
  };

  const handleClear = () => {
    setDestinationUrl("");
    setRemarks("");
    setExpiresAt("");
    setHasExpiration(false);
    setReminderAt("");
  };

  const date = new Date();
  const hours = date.getHours();

  let greeting;

  if (hours >= 3 && hours < 12) {
    greeting = "Good morning";
  } else if (hours >= 12 && hours < 16) {
    greeting = "Good afternoon";
  } else if (hours >= 16 && hours < 21) {
    greeting = "Good evening";
  } else {
    greeting = "Good night";
  }

  const firstName = username.trim().split(/\s+/)[0] || "there";
  const fieldClass = "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-white";

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <button type="button" onClick={() => navigate("/home")} className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-sm text-white">B</span>
            <span className="hidden sm:inline">Bookmark</span>
          </button>
          <div className="hidden min-w-0 flex-1 pl-4 sm:block">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{greeting}, {firstName}</p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{formatDate()}</p>
          </div>
          <div className="order-3 flex w-full gap-3 sm:order-none sm:w-auto sm:flex-1 sm:justify-end">
            <label className="relative min-w-0 flex-1 sm:max-w-xs">
              <span className="sr-only">Search by remarks</span>
              <input
                type="search"
                placeholder="Search your links"
                value={searchRemarks}
                onChange={handleSearchChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:bg-slate-900"
              />
            </label>
            <button type="button" onClick={toggleModal} className="shrink-0 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700">
              <span className="sm:hidden">Create</span><span className="hidden sm:inline">Create link</span>
            </button>
          </div>
          <div className="relative">
            <button type="button" aria-label="Open account menu" aria-expanded={showLogout} onClick={() => setShowLogout(!showLogout)} className="grid h-10 w-10 place-items-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 ring-2 ring-white transition hover:bg-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:ring-slate-950">
              {initials}
            </button>
            {showLogout && (
              <div className="absolute right-0 top-12 z-40 w-44 rounded-xl border border-slate-200 bg-white p-1 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                <button type="button" onClick={() => { setShowLogout(false); navigate("/settings"); }} className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800">Profile settings</button>
                <button type="button" onClick={handleLogout} className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40">Sign out</button>
              </div>
            )}
          </div>
        </div>
      </header>
      {isModalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="create-link-title">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="create-link-title" className="text-xl font-semibold">Create a new link</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Add a destination and a short note to remember it.</p>
              </div>
              <button type="button" onClick={toggleModal} aria-label="Close dialog" className="rounded-lg px-2 py-1 text-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">×</button>
            </div>
            <label className="mt-6 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Destination URL <span className="text-red-500">*</span>
              <input type="url" placeholder="https://example.com" value={destinationUrl} onChange={(e) => setDestinationUrl(e.target.value)} className={fieldClass} />
            </label>
            {urlError && <p role="alert" className="mt-1 text-sm text-red-600">{urlError}</p>}
            <label className="mt-5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Remarks <span className="text-red-500">*</span>
              <textarea placeholder="What is this link for?" value={remarks} onChange={(e) => setRemarks(e.target.value)} rows="3" className={fieldClass} />
            </label>
            {remarksError && <p role="alert" className="mt-1 text-sm text-red-600">{remarksError}</p>}
            <div className="mt-5 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <label className="flex items-center justify-between gap-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                Set an expiration date
                <input type="checkbox" checked={hasExpiration} onChange={() => setHasExpiration(!hasExpiration)} className="h-4 w-4 accent-indigo-600" />
              </label>
              {hasExpiration && <input type="datetime-local" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className={fieldClass} />}
            </div>
            <label className="mt-5 block rounded-xl bg-slate-50 p-4 text-sm font-medium text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
              Email me a reminder
              <span className="mt-1 block font-normal text-slate-500 dark:text-slate-400">We’ll send a reminder to your registered email address.</span>
              <input
                type="datetime-local"
                value={reminderAt}
                min={formatDateTimeLocal(new Date())}
                onChange={(e) => setReminderAt(e.target.value)}
                className={fieldClass}
              />
            </label>
            <div className="mt-7 flex justify-end gap-3">
              <button type="button" onClick={handleClear} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">Clear</button>
              <button type="button" onClick={handleCreate} className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Create link</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

Header.propTypes = {
  fetchShortLinks: PropTypes.func,
};

export default Header;
