import { useState, useMemo, useEffect, useCallback } from "react";
import { useAppStore } from "../store/useAppStore";
import "./Home.css";

function Card({ ann }) {
    return (
        <article className="card" id={`ann-${ann.id}`}>
            <div className="card-header">
                <h3>{ann.title}</h3>
                <div className="meta">
                    {ann.label && (
                        <span
                            className="badge"
                            style={{
                                background: ann.accent || "var(--accent)",
                            }}
                        >
                            {ann.label}
                        </span>
                    )}
                    <time>{new Date(ann.createdAt).toLocaleString()}</time>
                </div>
            </div>
            {ann.imageUrl && (
                <div className="card-media">
                    <img src={ann.imageUrl} alt={ann.title} />
                </div>
            )}
            <p className="card-body">{ann.body}</p>
        </article>
    );
}

/* ---------- Utilities ---------- */
function dayKey(d) {
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

/* ---------- Modal ---------- */
function Modal({ open, onClose, children }) {
    const onEsc = useCallback(
        (e) => {
            if (e.key === "Escape") onClose?.();
        },
        [onClose]
    );
    useEffect(() => {
        if (!open) return;
        document.addEventListener("keydown", onEsc);
        return () => document.removeEventListener("keydown", onEsc);
    }, [open, onEsc]);

    if (!open) return null;
    return (
        <div className="modal-backdrop" onClick={onClose} aria-hidden="true">
            <div
                className="modal"
                role="dialog"
                aria-modal="true"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    className="modal-close btn ghost"
                    onClick={onClose}
                    aria-label="Close"
                >
                    ✕
                </button>
                {children}
            </div>
        </div>
    );
}

/* ---------- Calendar ---------- */
function MiniCalendar({ items = [], selected, onSelect, onOpenDay }) {
    const [cursor, setCursor] = useState(() => {
        const d = new Date();
        return new Date(d.getFullYear(), d.getMonth(), 1);
    });

    const todayKey = dayKey(new Date());

    // index: key -> array of items
    const index = useMemo(() => {
        const m = new Map();
        for (const it of items) {
            const d = new Date(it.createdAt);
            const k = dayKey(d);
            if (!m.has(k)) m.set(k, []);
            m.get(k).push(it);
        }
        return m;
    }, [items]);

    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstDay = new Date(year, month, 1);
    const startWeekday = (firstDay.getDay() + 6) % 7; // Mon=0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysPrevMonth = new Date(year, month, 0).getDate();

    const cells = [];
    for (let i = startWeekday - 1; i >= 0; i--) {
        const d = new Date(year, month - 1, daysPrevMonth - i);
        cells.push({ date: d, key: dayKey(d), outside: true });
    }
    for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(year, month, d);
        cells.push({ date, key: dayKey(date), outside: false });
    }
    while (cells.length % 7 !== 0 || cells.length < 42) {
        const n = cells.length - (startWeekday + daysInMonth) + 1;
        const d = new Date(year, month + 1, n);
        cells.push({ date: d, key: dayKey(d), outside: true });
    }

    const monthFmt = new Intl.DateTimeFormat(undefined, {
        month: "long",
        year: "numeric",
    }).format(new Date(year, month, 1));

    return (
        <section className="calendar container" aria-label="Calendar">
            <div className="cal-header">
                <button
                    className="btn ghost"
                    onClick={() => setCursor(new Date(year, month - 1, 1))}
                    aria-label="Previous month"
                >
                    ‹
                </button>
                <h2>{monthFmt}</h2>
                <button
                    className="btn ghost"
                    onClick={() => setCursor(new Date(year, month + 1, 1))}
                    aria-label="Next month"
                >
                    ›
                </button>
                <button
                    className="btn tiny"
                    onClick={() => {
                        const now = new Date();
                        setCursor(
                            new Date(now.getFullYear(), now.getMonth(), 1)
                        );
                        onSelect?.(
                            new Date(
                                now.getFullYear(),
                                now.getMonth(),
                                now.getDate()
                            )
                        );
                    }}
                >
                    Today
                </button>
            </div>

            <div className="cal-grid">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                    <div key={d} className="cal-dow">
                        {d}
                    </div>
                ))}

                {cells.map(({ date, key, outside }) => {
                    const isToday = key === todayKey;
                    const isSelected = selected && key === dayKey(selected);
                    const events = index.get(key) || [];
                    const c = events.length;

                    const handleClick = () => {
                        if (c > 0) {
                            onOpenDay?.(date, events); // ⟵ открываем попап
                        } else {
                            onSelect?.(new Date(date)); // без событий — просто выбираем день (опционально)
                        }
                    };

                    return (
                        <button
                            key={key}
                            type="button"
                            className={
                                "cal-day" +
                                (outside ? " outside" : "") +
                                (isToday ? " today" : "") +
                                (isSelected ? " selected" : "") +
                                (c > 0 ? " has-events" : "")
                            }
                            onClick={handleClick}
                            title={
                                c
                                    ? `${date.toDateString()} — ${c} post${
                                          c > 1 ? "s" : ""
                                      }`
                                    : date.toDateString()
                            }
                        >
                            <span className="cal-num">{date.getDate()}</span>
                            {c > 0 && (
                                <div className="cal-dots">
                                    {Array.from({ length: Math.min(3, c) }).map(
                                        (_, i) => (
                                            <span key={i} className="dot" />
                                        )
                                    )}
                                    {c > 3 && (
                                        <span className="more">+{c - 3}</span>
                                    )}
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>
        </section>
    );
}

/* ---------- Home ---------- */
export default function Home() {
    const announcements = useAppStore((s) => s.announcements);

    const [selectedDay, setSelectedDay] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalDate, setModalDate] = useState(null);
    const [modalItems, setModalItems] = useState([]);

    const filtered = useMemo(() => {
        if (!selectedDay) return announcements;
        const k = dayKey(selectedDay);
        return announcements.filter((a) => dayKey(new Date(a.createdAt)) === k);
    }, [announcements, selectedDay]);

    const handleOpenDay = (date, items) => {
        setModalDate(date);
        setModalItems(items.sort((a, b) => a.createdAt - b.createdAt));
        setModalOpen(true);
        setSelectedDay(date); // синхронизируем с фильтром (по желанию можно убрать)
    };

    return (
        <>
            <section className="hero">
                <div className="hero-inner">
                    <h1>School life, beautifully organized.</h1>
                    <p>
                        Admin-curated announcements, social connections, and
                        weekly menus — all in one modern space.
                    </p>
                    <div className="hero-actions">
                        <a className="btn primary" href="/auth">
                            Get started
                        </a>
                        <a className="btn" href="#news">
                            See what’s new
                        </a>
                    </div>
                    <div className="hero-glow" />
                </div>
            </section>

            <MiniCalendar
                items={announcements}
                selected={selectedDay}
                onSelect={setSelectedDay}
                onOpenDay={handleOpenDay}
            />

            <div className="container filterbar">
                {selectedDay ? (
                    <div className="filter-chip">
                        Showing posts on{" "}
                        <b>
                            {selectedDay.toLocaleDateString(undefined, {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                            })}
                        </b>
                        <button
                            className="btn tiny"
                            onClick={() => setSelectedDay(null)}
                        >
                            Clear
                        </button>
                    </div>
                ) : (
                    <div className="filter-chip muted">Showing all posts</div>
                )}
            </div>

            <main id="news" className="container">
                <div className="feed">
                    {filtered.map((a) => (
                        <Card key={a.id} ann={a} />
                    ))}
                </div>
                {filtered.length === 0 && (
                    <p
                        className="muted"
                        style={{ textAlign: "center", margin: "18px 0 36px" }}
                    >
                        No announcements for this date.
                    </p>
                )}
            </main>

            {/* ---------- Modal with day details ---------- */}
            <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
                <header className="modal-header">
                    <h3>
                        {modalDate
                            ? modalDate.toLocaleDateString(undefined, {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                              })
                            : "Day details"}
                    </h3>
                </header>

                <div className="modal-list">
                    {modalItems.length === 0 ? (
                        <p className="muted">No announcements.</p>
                    ) : (
                        modalItems.map((ann) => (
                            <a
                                key={ann.id}
                                className="modal-item"
                                href={`#ann-${ann.id}`}
                                onClick={() => setModalOpen(false)}
                            >
                                <div className="mi-left">
                                    <span
                                        className="mi-badge"
                                        style={{
                                            background:
                                                ann.accent || "var(--accent)",
                                        }}
                                    >
                                        {ann.label || "General"}
                                    </span>
                                    <div className="mi-title">{ann.title}</div>
                                    <div className="mi-time">
                                        {new Date(
                                            ann.createdAt
                                        ).toLocaleTimeString([], {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })}
                                    </div>
                                </div>
                                {ann.imageUrl && (
                                    <img
                                        className="mi-thumb"
                                        src={ann.imageUrl}
                                        alt=""
                                    />
                                )}
                            </a>
                        ))
                    )}
                </div>
            </Modal>
        </>
    );
}
