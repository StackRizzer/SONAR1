import React, { useState, useRef, useEffect } from "react";
import { Bell, CheckCheck, Clock, Sparkles, Tag, Heart } from "lucide-react";

export default function NotificationBell({ notifications, onMarkAllRead }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  useEffect(() => {
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const getIcon = (type) => {
    switch (type) {
      case "EXPIRING_SOON":
        return <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />;
      case "WISHLIST_MATCH":
        return <Heart className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />;
      case "NEW_FREE":
        return <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />;
      default:
        return <Tag className="w-4 h-4 text-zinc-600 dark:text-zinc-300 shrink-0 mt-0.5" />;
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
        aria-label="Notifications"
      >
        <Bell className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-mono font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 rounded-full">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
            <span className="font-display font-semibold text-xs uppercase tracking-wider text-zinc-800 dark:text-zinc-200">
              Alerts ({unreadCount} unread)
            </span>
            {unreadCount > 0 && (
              <button
                onClick={onMarkAllRead}
                className="flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/70">
            {notifications.length === 0 ? (
              <p className="p-5 text-xs text-zinc-500 text-center">No alerts yet.</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3.5 flex gap-3 text-xs transition ${
                    n.is_read ? "opacity-60" : "bg-zinc-50 dark:bg-zinc-800/40"
                  }`}
                >
                  {getIcon(n.notif_type)}
                  <div>
                    <p className="font-medium text-zinc-900 dark:text-zinc-100">{n.title}</p>
                    <p className="text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                      {n.message}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}