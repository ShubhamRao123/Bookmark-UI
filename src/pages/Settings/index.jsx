import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import {
  deleteUser,
  fetchUserProfile,
  updateUserProfile,
} from "../../services/userSetting";
import { useNavigate } from "react-router-dom";
import Header from "../../component/header";
import Sidebar from "../../component/sidebar";

function Settings() {
  const navigate = useNavigate();

  const [userDetails, setUserDetails] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(
    () => localStorage.getItem("theme") === "dark"
  );

  const handleThemeChange = (enabled) => {
    setIsDarkMode(enabled);
    localStorage.setItem("theme", enabled ? "dark" : "light");
    document.documentElement.classList.toggle("dark", enabled);
  };

  // Fetch user details on component mount
  useEffect(() => {
    const getUserDetails = async () => {
      try {
        const data = await fetchUserProfile();
        setUserDetails({
          fullName: data.name || "",
          email: data.email || "",
          phoneNumber: data.phone || "",
        });

        // Store fetched details in localStorage
        localStorage.setItem("username", data.name || "");
        localStorage.setItem("userEmail", data.email || "");
        localStorage.setItem("userPhone", data.phone || "");
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    getUserDetails();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserDetails((prev) => ({ ...prev, [name]: value }));
  };

  // Handle profile update
  const handleSaveClick = async () => {
    try {
      await updateUserProfile(userDetails);
      toast.success("Profile updated successfully");

      // Update localStorage
      localStorage.setItem("username", userDetails.fullName);
      localStorage.setItem("userEmail", userDetails.email);
      localStorage.setItem("userPhone", userDetails.phoneNumber);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteUser();
      toast.success("Account deleted successfully");

      // Clear user data from localStorage
      localStorage.removeItem("token");
      localStorage.removeItem("username");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("userPhone");

      // Navigate to the Register page
      navigate("/");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDeleteModal = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleConfirmDelete = async () => {
    await handleDeleteAccount();
    setShowModal(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header />
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
              Account
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Your profile</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Manage your personal details and preferences.
            </p>
          </div>
          {loading ? (
            <div
              role="status"
              aria-live="polite"
              className="grid min-h-[45vh] place-items-center"
            >
              <div className="flex flex-col items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                <span
                  aria-hidden="true"
                  className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600 dark:border-slate-700 dark:border-t-indigo-400"
                />
                <span>Loading your profile…</span>
              </div>
            </div>
          ) : error ? (
            <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>
          ) : (
            <div className="settings-content-enter space-y-6">
              <form
                onSubmit={(event) => event.preventDefault()}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 className="text-lg font-semibold">Personal information</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Update the details associated with your account.</p>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  {[
                    ["fullName", "Full name", "text"],
                    ["email", "Email address", "email"],
                    ["phoneNumber", "Phone number", "tel"],
                  ].map(([name, label, type]) => (
                    <label className="block" key={name}>
                      <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
                      <input
                        type={type}
                        name={name}
                        value={userDetails[name]}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </label>
                  ))}
                </div>
                <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                  <button type="button" onClick={handleDeleteModal} className="rounded-xl px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40">
                    Delete account
                  </button>
                  <button type="button" onClick={handleSaveClick} className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20">
                    Save changes
                  </button>
                </div>
              </form>
            </div>
          )}
          <section className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <div className="min-w-0">
              <h2 className="font-semibold">Dark mode</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Choose a comfortable look for your workspace.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isDarkMode}
              aria-label="Dark mode"
              onClick={() => handleThemeChange(!isDarkMode)}
              className={`relative h-7 w-12 shrink-0 rounded-full transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 ${
                isDarkMode ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-700"
              }`}
            >
              <span
                className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  isDarkMode ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </section>
        </main>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="delete-title">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900">
            <h2 id="delete-title" className="text-lg font-semibold">Delete your account?</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">This action is permanent and cannot be undone.</p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={handleCloseModal} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium dark:border-slate-700">Cancel</button>
              <button type="button" onClick={handleConfirmDelete} className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">Delete account</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;
