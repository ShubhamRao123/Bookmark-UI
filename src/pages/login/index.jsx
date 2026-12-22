import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { login } from "../../services/user";

function Login() {
  const navigate = useNavigate();

  const [formdata, setFormdata] = useState({
    email: "",
    password: "",
  });

  const [formError, setFormError] = useState({
    email: null,
    password: null,
  });

  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    let errors = false;
    setFormError({ email: null, password: null });

    if (!formdata.email || !formdata.email.includes("@")) {
      setFormError((prev) => ({ ...prev, email: "Invalid email address" }));
      errors = true;
    }

    if (!formdata.password) {
      setFormError((prev) => ({ ...prev, password: "Password is required" }));
      errors = true;
    }

    if (errors) return;

    try {
      setLoading(true);
      const response = await login(formdata);
      toast.success(response.message);
      if (response.token) {
        localStorage.setItem("token", response.token);
        localStorage.setItem("userId", response.id);
        localStorage.setItem("username", response.name);
        localStorage.setItem("userEmail", response.email);
        localStorage.setItem("userPhone", response.phone || "");
        console.log(response.id);
        navigate("/home");
      }
    } catch (error) {
      console.error(error);
      alert(error);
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
          <h1 className="mt-5 text-5xl font-semibold leading-tight tracking-tight">Make every link worth keeping.</h1>
          <p className="mt-5 max-w-md text-lg leading-8 text-indigo-100">A calmer way to shorten, manage, and understand the links you share.</p>
        </div>
        <p className="relative text-sm text-indigo-200">Simple link management, made for you.</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center justify-between text-sm">
            <span className="font-semibold text-slate-900 lg:hidden dark:text-white">Bookmark</span>
            <button type="button" onClick={() => navigate("/")} className="ml-auto font-medium text-indigo-600 hover:text-indigo-700">Create an account</button>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">Welcome back</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">Sign in to your account</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Enter your details below to continue.</p>
            <form onSubmit={handleRegister} className="mt-8 space-y-5">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Email address</span>
                  <input
                    type="email"
                    value={formdata.email}
                    placeholder="you@example.com"
                    onChange={(e) =>
                      setFormdata({ ...formdata, email: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  {formError.email && (
                    <p className="mt-2 text-sm text-red-600">{formError.email}</p>
                  )}
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Password</span>
                  <input
                    type="password"
                    value={formdata.password}
                    placeholder="Password"
                    onChange={(e) =>
                      setFormdata({ ...formdata, password: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  {formError.password && (
                    <p className="mt-2 text-sm text-red-600">{formError.password}</p>
                  )}
              </label>
              <button type="submit" disabled={loading} className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? "Signing in…" : "Sign in"}
              </button>
            </form>
            <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Don’t have an account? <button type="button" onClick={() => navigate("/")} className="font-semibold text-indigo-600 hover:text-indigo-700">Sign up</button>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;
