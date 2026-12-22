import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { register } from "../../services/user";

function Register() {
  const navigate = useNavigate();

  const [formdata, setFormdata] = useState({
    email: "",
    name: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [formError, setFormError] = useState({
    email: null,
    name: null,
    phone: null,
    password: null,
    confirmPassword: null,
  });

  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    let errors = false;
    setFormError({
      email: null,
      name: null,
      phone: null,
      password: null,
      confirmPassword: null,
    });

    if (!formdata.email || !formdata.email.includes("@")) {
      setFormError((prev) => ({ ...prev, email: "Invalid email address" }));
      errors = true;
    }
    if (!formdata.name) {
      setFormError((prev) => ({ ...prev, name: "Name is required" }));
      errors = true;
    }
    if (!formdata.phone || formdata.phone.length < 10) {
      setFormError((prev) => ({ ...prev, phone: "Invalid phone number" }));
      errors = true;
    }
    if (!formdata.password) {
      setFormError((prev) => ({ ...prev, password: "Password is required" }));
      errors = true;
    }
    if (!formdata.confirmPassword) {
      setFormError((prev) => ({
        ...prev,
        confirmPassword: "Please confirm your password",
      }));
      errors = true;
    } else if (formdata.password !== formdata.confirmPassword) {
      setFormError((prev) => ({
        ...prev,
        confirmPassword: "Passwords do not match",
      }));
      errors = true;
    }
    if (errors) return;

    try {
      setLoading(true);
      const response = await register(formdata);
      toast.success(response.message);
      navigate("/login");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-2 dark:bg-slate-950">
      <section className="relative hidden overflow-hidden bg-indigo-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-500/40 blur-3xl" />
        <div className="relative flex items-center gap-3 text-lg font-semibold">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15">B</span> Bookmark
        </div>
        <div className="relative max-w-lg pb-12">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-200">Your links, organized</p>
          <h1 className="mt-5 text-5xl font-semibold leading-tight tracking-tight">A little more focus. A lot less link clutter.</h1>
          <p className="mt-5 max-w-md text-lg leading-8 text-indigo-100">Create a free account and keep all your important links in one simple place.</p>
        </div>
        <p className="relative text-sm text-indigo-200">Simple link management, made for you.</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center justify-between text-sm">
            <span className="font-semibold text-slate-900 lg:hidden dark:text-white">Bookmark</span>
            <button type="button" onClick={() => navigate("/login")} className="ml-auto font-medium text-indigo-600 hover:text-indigo-700">Sign in</button>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">Get started</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">Create your account</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">It takes less than a minute to get started.</p>
            <form onSubmit={handleRegister} className="mt-8 space-y-4">
                {[
                  ["name", "Full name", "text", "Your name"],
                  ["email", "Email address", "email", "you@example.com"],
                  ["phone", "Mobile number", "tel", "Your phone number"],
                  ["password", "Password", "password", "Create a password"],
                  ["confirmPassword", "Confirm password", "password", "Repeat your password"],
                ].map(([name, label, type, placeholder]) => (
                  <label className="block" key={name}>
                    <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
                  <input
                    type={type}
                    value={formdata[name]}
                    placeholder={placeholder}
                    onChange={(e) =>
                      setFormdata({ ...formdata, [name]: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  {formError[name] && <p className="mt-2 text-sm text-red-600">{formError[name]}</p>}
                  </label>
                ))}
              <button type="submit" disabled={loading} className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? "Creating account…" : "Create account"}
              </button>
            </form>
            <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Already have an account? <button type="button" onClick={() => navigate("/login")} className="font-semibold text-indigo-600 hover:text-indigo-700">Sign in</button>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Register;
