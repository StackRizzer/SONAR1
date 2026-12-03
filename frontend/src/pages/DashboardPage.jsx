import React, { useEffect, useState } from "react";
import { BookOpen, Heart, Bell, Plus, Trash2, ArrowUpRight } from "lucide-react";
import { apiRequest } from "../api/client";
import RevealOnScroll from "../components/RevealOnScroll";

export default function DashboardPage({ user, notifications, onMarkAllRead, onToast }) {
  const [courses, setCourses] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [freeOnly, setFreeOnly] = useState(false);

  const loadDashboard = async () => {
    const [c, w] = await Promise.all([
      apiRequest("/dashboard/courses"),
      apiRequest("/dashboard/wishlist"),
    ]);
    setCourses(c);
    setWishlist(w);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const addKeywordAlert = async (e) => {
    e.preventDefault();
    if (!keyword.trim()) return;
    await apiRequest("/dashboard/wishlist", {
      method: "POST",
      body: JSON.stringify({ keyword: keyword.trim(), notify_on_free_only: freeOnly }),
    });
    setKeyword("");
    await loadDashboard();
    onToast("Keyword radar alert created.");
  };

  const updateCourseStatus = async (id, status) => {
    await apiRequest(`/dashboard/courses/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    loadDashboard();
  };

  const removeCourse = async (id) => {
    await apiRequest(`/dashboard/courses/${id}`, { method: "DELETE" });
    loadDashboard();
  };

  const removeWishlist = async (id) => {
    await apiRequest(`/dashboard/wishlist/${id}`, { method: "DELETE" });
    loadDashboard();
  };

  const totalSavedByUser = courses.reduce((acc, c) => acc + (c.offer?.real_value_saved || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <RevealOnScroll>
        <div className="sonar-card border rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
          <div className="min-w-0">
            <p className="font-mono text-xs uppercase text-emerald-700 dark:text-emerald-400">
              Student Workspace
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white mt-0.5 break-words">
              {user.username}
            </h1>
            <p className="text-xs text-zinc-500 dark:text-emerald-100/70 mt-1">
              Track enrolled courses, tools, wishlist keywords, and real-time expiration alerts.
            </p>
          </div>

          <div className="bg-zinc-50 dark:bg-[#020a06]/90 border border-zinc-200 dark:border-emerald-900/50 rounded-xl px-5 py-3 sm:text-right shrink-0">
            <p className="font-mono text-[11px] uppercase text-zinc-500">Claimed Savings</p>
            <p className="font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              ${totalSavedByUser.toFixed(2)}
            </p>
          </div>
        </div>
      </RevealOnScroll>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevealOnScroll delay={80}>
          <section className="sonar-card border rounded-2xl p-5 h-full transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
                Tracked Courses &amp; Tools
              </h2>
            </div>

            {courses.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-emerald-100/60">
                No tracked items yet. Bookmark any offer from the Explore page.
              </p>
            ) : (
              <div className="space-y-2.5">
                {courses.map((item) => (
                  <div
                    key={item.id}
                    className="bg-zinc-50 dark:bg-[#020a06]/85 border border-zinc-200 dark:border-emerald-900/45 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="min-w-0">
                      <a
                        href={item.offer.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-display font-semibold text-sm text-zinc-900 dark:text-zinc-100 hover:underline inline-flex items-center gap-1 break-words"
                      >
                        {item.offer.title} <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                      </a>
                      <p className="font-mono text-[11px] text-zinc-500 dark:text-emerald-200/60 mt-0.5">
                        {item.offer.provider} · Saved ${item.offer.real_value_saved.toFixed(2)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={item.status}
                        onChange={(e) => updateCourseStatus(item.id, e.target.value)}
                        className="px-2.5 py-2 rounded-lg bg-white dark:bg-[#05180f] border border-zinc-200 dark:border-emerald-900/50 text-xs"
                      >
                        <option value="Saved">Saved</option>
                        <option value="Enrolled">Enrolled</option>
                        <option value="Completed">Completed</option>
                      </select>
                      <button
                        onClick={() => removeCourse(item.id)}
                        className="p-2 text-zinc-400 hover:text-rose-500 transition"
                        aria-label="Remove course"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </RevealOnScroll>

        <RevealOnScroll delay={140}>
          <section className="sonar-card border rounded-2xl p-5 h-full transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl">
            <div className="flex items-center gap-2 mb-4">
              <Heart className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
                Wishlist &amp; Keyword Alerts
              </h2>
            </div>

            <form onSubmit={addKeywordAlert} className="flex flex-col sm:flex-row gap-2 mb-4">
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Keyword (e.g. Python, AWS, Figma)"
                className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#020a06] border border-zinc-200 dark:border-emerald-900/50 text-base sm:text-sm focus:outline-none focus:border-emerald-500"
              />
              <label className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-emerald-100/70 px-1 shrink-0">
                <input
                  type="checkbox"
                  checked={freeOnly}
                  onChange={(e) => setFreeOnly(e.target.checked)}
                />
                Free only
              </label>
              <button
                type="submit"
                className="btn-slide-neon min-h-[40px] inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-emerald-700 dark:text-white border border-transparent dark:border-emerald-500/40 font-display font-bold text-xs shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> Watch
              </button>
            </form>

            {wishlist.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-emerald-100/60">
                No wishlist items or keyword alerts configured.
              </p>
            ) : (
              <div className="space-y-2.5">
                {wishlist.map((w) => (
                  <div
                    key={w.id}
                    className="bg-zinc-50 dark:bg-[#020a06]/85 border border-zinc-200 dark:border-emerald-900/45 rounded-xl p-3 flex items-center justify-between gap-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="min-w-0">
                      {w.keyword ? (
                        <>
                          <span className="font-mono text-[10px] uppercase text-emerald-700 dark:text-emerald-400">
                            Keyword Watcher
                          </span>
                          <p className="text-sm font-semibold text-zinc-900 dark:text-white break-words">
                            &ldquo;{w.keyword}&rdquo;{" "}
                            {w.notify_on_free_only && (
                              <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                                (Free only)
                              </span>
                            )}
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="text-sm font-semibold text-zinc-900 dark:text-white break-words">
                            {w.offer?.title}
                          </p>
                          <p className="font-mono text-[11px] text-zinc-500 dark:text-emerald-200/60">
                            {w.offer?.is_free ? "FREE" : `${w.offer?.discount_percent}% OFF`} ·{" "}
                            {w.offer?.provider}
                          </p>
                        </>
                      )}
                    </div>
                    <button
                      onClick={() => removeWishlist(w.id)}
                      className="p-2 text-zinc-400 hover:text-rose-500 transition shrink-0"
                      aria-label="Remove wishlist item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </RevealOnScroll>
      </div>

      <RevealOnScroll delay={200}>
        <section className="sonar-card border rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
                Alert Log
              </h2>
            </div>
            <button
              onClick={onMarkAllRead}
              className="btn-slide-neon px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-emerald-900/60 text-xs font-mono text-zinc-600 dark:text-emerald-200"
            >
              Mark all read
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`p-3.5 rounded-xl border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                  n.is_read
                    ? "bg-zinc-50/50 dark:bg-[#020a06]/50 border-zinc-200 dark:border-emerald-900/30 opacity-65"
                    : "bg-zinc-50 dark:bg-[#020a06]/90 border-zinc-300 dark:border-emerald-600/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-[10px] uppercase text-emerald-700 dark:text-emerald-400">
                    {n.notif_type}
                  </span>
                  <span className="font-mono text-[10px] text-zinc-400">
                    {new Date((n.created_at.endsWith("Z") ? n.created_at : n.created_at + "Z")).toLocaleString()}
                  </span>
                </div>
                <p className="font-display text-sm font-bold text-zinc-900 dark:text-white break-words">
                  {n.title}
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5 break-words">
                  {n.message}
                </p>
              </div>
            ))}
          </div>
        </section>
      </RevealOnScroll>
    </div>
  );
}