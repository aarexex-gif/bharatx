"use client";
import { useEffect, useRef, useState } from "react";
import { profile as seed } from "@/lib/data";
import {
  type BharatProfile, PROFILE_EVENT, loadLocalProfile, fetchOwnProfile,
  saveProfile, checkUsernameAvailable, usernameError, normalizeUsername, imageToDataUrl,
} from "@/lib/profile";

const FALLBACK: BharatProfile = {
  name: seed.name, username: normalizeUsername(seed.handle), bio: seed.bio,
  location: seed.location, avatarUrl: null, bannerUrl: null,
};

export default function EditProfile() {
  const [p, setP] = useState<BharatProfile>(FALLBACK);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<BharatProfile>(FALLBACK);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [usernameState, setUsernameState] = useState<"" | "checking" | "free" | "taken">("");
  const avatarInput = useRef<HTMLInputElement>(null);
  const bannerInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const local = loadLocalProfile();
    if (local) setP(local);
    fetchOwnProfile().then((db) => { if (db) setP(db); }).catch(() => {});
    const onUpdate = (e: Event) => setP((e as CustomEvent<BharatProfile>).detail);
    window.addEventListener(PROFILE_EVENT, onUpdate);
    return () => window.removeEventListener(PROFILE_EVENT, onUpdate);
  }, []);

  // Live username availability (debounced) while editing.
  useEffect(() => {
    if (!open) return;
    const u = normalizeUsername(draft.username);
    if (u === p.username || usernameError(u)) { setUsernameState(""); return; }
    setUsernameState("checking");
    const t = setTimeout(() => {
      checkUsernameAvailable(u).then((free) =>
        setUsernameState(free === null ? "" : free ? "free" : "taken")).catch(() => setUsernameState(""));
    }, 450);
    return () => clearTimeout(t);
  }, [draft.username, open, p.username]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open]);

  async function pickImage(kind: "avatarUrl" | "bannerUrl", file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setError("Please choose an image file."); return; }
    if (file.size > 10 * 1024 * 1024) { setError("Image must be under 10 MB."); return; }
    try {
      const dataUrl = await imageToDataUrl(file, kind === "avatarUrl" ? 512 : 1500);
      setDraft((d) => ({ ...d, [kind]: dataUrl }));
      setError("");
    } catch { setError("Could not read that image. Try another."); }
  }

  async function save() {
    const uErr = usernameError(normalizeUsername(draft.username));
    if (!draft.name.trim()) { setError("Name cannot be empty."); return; }
    if (uErr) { setError(uErr); return; }
    if (usernameState === "taken") { setError("That username is already taken. Try another."); return; }
    setStatus("saving"); setError(""); setNote("");
    try {
      const result = await saveProfile(draft);
      setP(result.profile); // instant UI everywhere via PROFILE_EVENT too
      setNote(result.note || "Profile saved ✓");
      setStatus("saved");
      setTimeout(() => { setOpen(false); setStatus("idle"); }, 650);
    } catch (e) {
      setStatus("idle");
      setError(e instanceof Error ? e.message : "Could not save. Try again.");
    }
  }

  const initial = (p.name || "B").slice(0, 1).toUpperCase();

  return (
    <>
      <div className="banner profile-banner"
        style={p.bannerUrl ? { backgroundImage: `url(${p.bannerUrl})` } : undefined} />
      <div className="profile-body">
        <div className="profile-top-row">
          {p.avatarUrl
            ? <img className="avatar profile-avatar-img" src={p.avatarUrl} alt={p.name} referrerPolicy="no-referrer" />
            : <div className="avatar" aria-hidden="true">{initial}</div>}
          <button type="button" className="btn2 edit-profile-btn"
            onClick={() => { setDraft(p); setError(""); setNote(""); setOpen(true); }}>
            Edit profile
          </button>
        </div>
        <h1 className="profile-name">{p.name} <span className="badge">✓</span></h1>
        <p className="muted profile-handle">@{p.username}</p>
        {p.bio && <p className="profile-bio">{p.bio}</p>}
        <p className="muted profile-meta">{p.location ? `📍 ${p.location} · ` : ""}{seed.joined}</p>
        <p className="profile-counts">
          <span><b>{seed.following}</b> <span className="muted">Following</span></span>
          <span><b>{seed.followers}</b> <span className="muted">Followers</span></span>
        </p>
        <div className="profile-badges">
          <span className="pill">⭐ Bharat Premium</span>
          <span className="pill">🤖 BharatAI Pro</span>
        </div>
        <nav className="profile-tabs" aria-label="Profile sections">
          {["Posts", "Articles", "Highlights", "Bookmarks"].map((t, i) => (
            <span key={t} className={"profile-tab" + (i === 0 ? " active" : "")}>{t}</span>
          ))}
        </nav>
      </div>

      {open && (
        <div className="edit-layer" role="dialog" aria-modal="true" aria-label="Edit profile">
          <button className="edit-backdrop" aria-label="Close edit profile" onClick={() => setOpen(false)} />
          <div className="edit-card">
            <div className="edit-head">
              <button type="button" className="edit-close" aria-label="Close" onClick={() => setOpen(false)}>✕</button>
              <h2>Edit profile</h2>
              <button type="button" className="btn btn-sm" onClick={save} disabled={status === "saving"}>
                {status === "saving" ? "Saving…" : status === "saved" ? "Saved ✓" : "Save"}
              </button>
            </div>

            <button type="button" className="edit-banner" aria-label="Change header photo"
              style={draft.bannerUrl ? { backgroundImage: `url(${draft.bannerUrl})` } : undefined}
              onClick={() => bannerInput.current?.click()}>
              <span className="edit-cam">📷 Header</span>
            </button>
            <input ref={bannerInput} type="file" accept="image/*" hidden
              onChange={(e) => pickImage("bannerUrl", e.target.files?.[0])} />

            <div className="edit-avatar-row">
              <button type="button" className="edit-avatar" aria-label="Change profile photo"
                onClick={() => avatarInput.current?.click()}>
                {draft.avatarUrl
                  ? <img src={draft.avatarUrl} alt="" referrerPolicy="no-referrer" />
                  : <span>{(draft.name || "B").slice(0, 1).toUpperCase()}</span>}
                <span className="edit-cam edit-cam-sm">📷</span>
              </button>
              <input ref={avatarInput} type="file" accept="image/*" hidden
                onChange={(e) => pickImage("avatarUrl", e.target.files?.[0])} />
            </div>

            <label className="edit-field">
              <span>Name</span>
              <input value={draft.name} maxLength={50} autoComplete="name"
                onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </label>
            <label className="edit-field">
              <span>Username</span>
              <span className="edit-username">
                <span aria-hidden="true">@</span>
                <input value={draft.username} maxLength={20} autoCapitalize="none" autoCorrect="off"
                  onChange={(e) => setDraft({ ...draft, username: normalizeUsername(e.target.value) })} />
              </span>
              {usernameState === "checking" && <small className="muted">Checking availability…</small>}
              {usernameState === "free" && <small className="edit-ok">@{normalizeUsername(draft.username)} is available ✓</small>}
              {usernameState === "taken" && <small className="edit-err">That username is already taken.</small>}
            </label>
            <label className="edit-field">
              <span>Bio <small className="muted">{draft.bio.length}/160</small></span>
              <textarea rows={3} maxLength={160} value={draft.bio}
                onChange={(e) => setDraft({ ...draft, bio: e.target.value })} />
            </label>
            <label className="edit-field">
              <span>Location</span>
              <input value={draft.location} maxLength={60}
                onChange={(e) => setDraft({ ...draft, location: e.target.value })} />
            </label>

            {error && <p className="edit-err" role="alert">{error}</p>}
            {note && <p className="edit-ok" role="status">{note}</p>}
          </div>
        </div>
      )}
    </>
  );
}
