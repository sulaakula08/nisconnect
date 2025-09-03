import { useState, useRef } from "react";
import { useAppStore } from "../../store/useAppStore";
import "./Admin.css";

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
            createdAt: editingId ? Date.now() : Date.now(),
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
    };

    const startEdit = (ann) => {
        setTitle(ann.title);
        setBody(ann.body);
        setImageUrl(ann.imageUrl || "");
        setLabel(ann.label || "General");
        setAccent(ann.accent || "#7c5cff");
        setEditingId(ann.id);
    };

    const cancelEdit = () => {
        setTitle("");
        setBody("");
        setImageUrl("");
        setLabel("General");
        setAccent("#7c5cff");
        setEditingId(null);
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

                    <label>
                        Accent color
                        <input
                            type="color"
                            value={accent}
                            onChange={(e) => setAccent(e.target.value)}
                        />
                    </label>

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
            </div>
        </main>
    );
}
