import { useState, useRef, useMemo } from "react";
import { useAppStore } from "../../store/useAppStore";
import "./Admin.css";

function AdminCalendar({ value, onChange }) {
    // value is a JS Date object
    const [cursor, setCursor] = useState(
        () => new Date(value.getFullYear(), value.getMonth(), 1)
    );

    const year = cursor.getFullYear();
    const month = cursor.getMonth();

    const firstDay = new Date(year, month, 1);
    const startWeekday = (firstDay.getDay() + 6) % 7; // Monday=0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysPrevMonth = new Date(year, month, 0).getDate();

    const cells = [];
    for (let i = startWeekday - 1; i >= 0; i--) {
        const d = new Date(year, month - 1, daysPrevMonth - i);
        cells.push({ date: d, outside: true, key: d.toDateString() });
    }
    for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(year, month, d);
        cells.push({ date, outside: false, key: date.toDateString() });
    }
    while (cells.length % 7 !== 0 || cells.length < 42) {
        const n = cells.length - (startWeekday + daysInMonth) + 1;
        const d = new Date(year, month + 1, n);
        cells.push({ date: d, outside: true, key: d.toDateString() });
    }

    const isSameDay = (a, b) =>
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate();

    const monthLabel = new Intl.DateTimeFormat(undefined, {
        month: "long",
        year: "numeric",
    }).format(new Date(year, month, 1));

    return (
        <div className="admin-cal">
            <div className="admin-cal-header">
                <button
                    type="button"
                    className="btn ghost"
                    onClick={() => setCursor(new Date(year, month - 1, 1))}
                >
                    ‹
                </button>
                <div className="admin-cal-title">{monthLabel}</div>
                <button
                    type="button"
                    className="btn ghost"
                    onClick={() => setCursor(new Date(year, month + 1, 1))}
                >
                    ›
                </button>
                <button
                    type="button"
                    className="btn tiny"
                    onClick={() =>
                        setCursor(
                            new Date(
                                new Date().getFullYear(),
                                new Date().getMonth(),
                                1
                            )
                        )
                    }
                >
                    Today
                </button>
            </div>
            <div className="admin-cal-grid">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                    <div className="admin-cal-dow" key={d}>
                        {d}
                    </div>
                ))}
                {cells.map(({ date, outside, key }) => (
                    <button
                        type="button"
                        key={key}
                        className={
                            "admin-cal-day" +
                            (outside ? " outside" : "") +
                            (isSameDay(date, value) ? " selected" : "")
                        }
                        onClick={() => {
                            // preserve time from current value, set chosen day
                            const t = new Date(value);
                            t.setFullYear(
                                date.getFullYear(),
                                date.getMonth(),
                                date.getDate()
                            );
                            onChange(t);
                        }}
                        title={date.toDateString()}
                    >
                        <span className="num">{date.getDate()}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

export default function Admin() {
    const currentUserId = useAppStore((s) => s.currentUserId);
    const users = useAppStore((s) => s.users);
    const announcements = useAppStore((s) => s.announcements);
    const upsertAnnouncement = useAppStore((s) => s.upsertAnnouncement);
    const deleteAnnouncement = useAppStore((s) => s.deleteAnnouncement);
    const me = users.find((u) => u.id === currentUserId);

    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [label, setLabel] = useState("General");
    const [accent, setAccent] = useState("#7c5cff");
    const [editingId, setEditingId] = useState(null);

    // NEW: createdAt state (Date object). Defaults to now.
    const [createdAtDate, setCreatedAtDate] = useState(() => new Date());

    const pasteRef = useRef(null);

    const readFileAsDataUrl = (file) =>
        new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });

    const onDrop = async (e) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith("image/")) {
            const data = await readFileAsDataUrl(file);
            setImageUrl(String(data));
        }
    };

    const onPickImage = async (e) => {
        const file = e.target.files?.[0];
        if (file && file.type.startsWith("image/")) {
            const data = await readFileAsDataUrl(file);
            setImageUrl(String(data));
        }
    };

    const sanitizeGmailPaste = (htmlOrText) => {
        const div = document.createElement("div");
        div.innerHTML = htmlOrText;
        return div.textContent || div.innerText || "";
    };

    const onSubmit = (e) => {
        e.preventDefault();
        if (!me?.isAdmin) return;
        const id = editingId || "a_" + Math.random().toString(36).slice(2, 9);
        upsertAnnouncement({
            id,
            title,
            body,
            imageUrl,
            // USE chosen date/time, not just now:
            createdAt: createdAtDate.getTime(),
            authorId: me.id,
            label,
            accent,
        });
        setTitle("");
        setBody("");
        setImageUrl("");
        setLabel("General");
        setAccent("#7c5cff");
        setEditingId(null);
        setCreatedAtDate(new Date()); // reset to now
    };

    const startEdit = (ann) => {
        setTitle(ann.title);
        setBody(ann.body);
        setImageUrl(ann.imageUrl || "");
        setLabel(ann.label || "General");
        setAccent(ann.accent || "#7c5cff");
        setEditingId(ann.id);
        // load existing createdAt into picker:
        setCreatedAtDate(new Date(ann.createdAt || Date.now()));
    };

    const cancelEdit = () => {
        setTitle("");
        setBody("");
        setImageUrl("");
        setLabel("General");
        setAccent("#7c5cff");
        setEditingId(null);
        setCreatedAtDate(new Date());
    };

    // For the datetime-local input binding (keeps it in sync with createdAtDate)
    const datetimeLocalValue = useMemo(() => {
        const pad = (n) => String(n).padStart(2, "0");
        const d = createdAtDate;
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
            d.getDate()
        )}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }, [createdAtDate]);

    const onDatetimeLocalChange = (e) => {
        const v = e.target.value; // "YYYY-MM-DDTHH:MM"
        if (!v) return;
        const [datePart, timePart] = v.split("T");
        const [y, m, day] = datePart.split("-").map(Number);
        const [hh, mm] = timePart.split(":").map(Number);
        const next = new Date(createdAtDate);
        next.setFullYear(y, m - 1, day);
        next.setHours(hh, mm, 0, 0);
        setCreatedAtDate(next);
    };

    if (!me?.isAdmin) {
        return (
            <main className="container">
                <p>Admin access required.</p>
            </main>
        );
    }

    return (
        <main className="admin">
            <h2>Compose Announcement</h2>
            <div className="board composer">
                <form className="form" onSubmit={onSubmit}>
                    <div className="row two">
                        <label>
                            Title
                            <input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Event headline"
                                required
                            />
                        </label>
                        <label>
                            Label
                            <select
                                value={label}
                                onChange={(e) => setLabel(e.target.value)}
                            >
                                <option>General</option>
                                <option>Event</option>
                                <option>Deadline</option>
                                <option>Sports</option>
                                <option>Cafeteria</option>
                            </select>
                        </label>
                    </div>

                    <div className="row two">
                        <label>
                            Accent color
                            <input
                                type="color"
                                value={accent}
                                onChange={(e) => setAccent(e.target.value)}
                            />
                        </label>

                        {/* NEW: Date & time + inline calendar */}
                        <div className="date-block">
                            <span className="date-label">
                                Publish date & time
                            </span>
                            <input
                                type="datetime-local"
                                value={datetimeLocalValue}
                                onChange={onDatetimeLocalChange}
                            />
                            <AdminCalendar
                                value={createdAtDate}
                                onChange={(d) => setCreatedAtDate(d)}
                            />
                        </div>
                    </div>

                    <label>
                        Body
                        <textarea
                            rows={8}
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            placeholder="Details, time, location, and any notes…"
                            required
                        />
                    </label>

                    <div className="row two">
                        <label>
                            Paste from Gmail (HTML ok)
                            <textarea
                                ref={pasteRef}
                                rows={4}
                                placeholder="Paste email content here"
                                onPaste={(e) => {
                                    const pasted =
                                        e.clipboardData.getData("text/html") ||
                                        e.clipboardData.getData("text/plain");
                                    const clean = sanitizeGmailPaste(pasted);
                                    e.preventDefault();
                                    setBody(
                                        (prev) =>
                                            (prev ? prev + "\n\n" : "") + clean
                                    );
                                }}
                            />
                        </label>

                        <div
                            className="uploader"
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={onDrop}
                        >
                            <p>Drag & drop an image here</p>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={onPickImage}
                            />
                            {imageUrl && (
                                <div className="preview">
                                    <img src={imageUrl} alt="Preview" />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="row">
                        <button
                            className="btn"
                            type="button"
                            onClick={() => setImageUrl("")}
                        >
                            Remove image
                        </button>
                        {editingId && (
                            <button
                                className="btn"
                                type="button"
                                onClick={cancelEdit}
                            >
                                Cancel edit
                            </button>
                        )}
                        <div style={{ flex: 1 }} />
                        <button className="btn primary" type="submit">
                            {editingId ? "Update" : "Post"}
                        </button>
                    </div>
                </form>
            </div>

            <h2>Manage Announcements</h2>
            <div className="announcements-list">
                {announcements.map((ann) => (
                    <div key={ann.id} className="ann-item">
                        <div className="ann-content">
                            <h4>{ann.title}</h4>
                            <p>{ann.body}</p>
                            {ann.imageUrl && <img src={ann.imageUrl} alt="" />}
                            <small className="meta-date">
                                {new Date(ann.createdAt).toLocaleString()}
                            </small>
                        </div>
                        <div className="ann-actions">
                            <button
                                className="btn"
                                onClick={() => startEdit(ann)}
                            >
                                Edit
                            </button>
                            <button
                                className="btn danger"
                                onClick={() => deleteAnnouncement(ann.id)}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <div
                className="board preview-card"
                style={{ "--card-accent": accent }}
            >
                <div className="card-header">
                    <h3>{title || "Title"}</h3>
                    <span className="badge">{label}</span>
                </div>
                {imageUrl && (
                    <div className="card-media">
                        <img src={imageUrl} alt="preview" />
                    </div>
                )}
                <p className="card-body">{body || "Body text…"}</p>
                <div className="card-footer">
                    <small>Scheduled: {createdAtDate.toLocaleString()}</small>
                </div>
            </div>
        </main>
    );
}
