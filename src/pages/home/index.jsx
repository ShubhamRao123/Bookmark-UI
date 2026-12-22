import { useEffect, useState } from "react";
import Sidebar from "../../component/sidebar";
import Header from "../../component/header";
import { getUserAnalytics } from "../../services/dashboardServices";

function Home() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const data = await getUserAnalytics();
        setAnalytics(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) return <div className="grid min-h-screen place-items-center bg-slate-50 text-slate-500 dark:bg-slate-950 dark:text-slate-400">Loading dashboard…</div>;
  if (error) return <div role="alert" className="m-8 rounded-xl bg-red-50 p-4 text-red-700 dark:bg-red-950/40 dark:text-red-300">Error: {error}</div>;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header />
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">Overview</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Dashboard</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">A quick look at how your links are performing.</p>
          </div>
          <section className="rounded-2xl bg-indigo-600 p-6 text-white shadow-sm sm:p-8">
            <p className="text-sm font-medium text-indigo-100">Total clicks</p>
            <p className="mt-3 text-4xl font-semibold tracking-tight">{analytics.totalClicks}</p>
            <p className="mt-2 text-sm text-indigo-100">Across all your shortened links</p>
          </section>
          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-lg font-semibold">Clicks over time</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Daily link activity</p>
              <div className="mt-6 space-y-4">
                {analytics.dailyClicks.slice().reverse().map((day, index) => {
                  const peak = Math.max(1, ...analytics.dailyClicks.map((entry) => entry.count));
                  return (
                    <div className="grid grid-cols-[5rem_1fr_2rem] items-center gap-3 text-sm" key={`${day.date}-${index}`}>
                      <span className="truncate text-slate-500 dark:text-slate-400">{day.date}</span>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div className="h-full rounded-full bg-indigo-500" style={{ width: `${(day.count / peak) * 100}%` }} />
                      </div>
                      <span className="text-right font-medium">{day.count}</span>
                    </div>
                  );
                })}
                {analytics.dailyClicks.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No click activity yet.</p>}
              </div>
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-lg font-semibold">Devices</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Where your visitors are clicking from</p>
              <div className="mt-6 space-y-4">
                {analytics.devices.map((device, index) => {
                  const peak = Math.max(1, ...analytics.devices.map((entry) => entry.count));
                  const label = device.deviceType === "Phone" ? "Mobile" : `${device.deviceType.charAt(0).toUpperCase()}${device.deviceType.slice(1)}`;
                  return (
                    <div className="grid grid-cols-[5rem_1fr_2rem] items-center gap-3 text-sm" key={`${device.deviceType}-${index}`}>
                      <span className="truncate text-slate-500 dark:text-slate-400">{label}</span>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div className="h-full rounded-full bg-indigo-500" style={{ width: `${(device.count / peak) * 100}%` }} />
                      </div>
                      <span className="text-right font-medium">{device.count}</span>
                    </div>
                  );
                })}
                {analytics.devices.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No device data yet.</p>}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Home;
