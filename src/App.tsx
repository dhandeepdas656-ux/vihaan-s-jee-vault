import { useEffect, useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import {
  Atom, BookOpen, Bookmark, Check, ChevronLeft, FileText, FlaskConical,
  FolderPlus, Heart, Image as ImageIcon, Import, Library, Moon, Plus, BookMarked,
  Search, Sun, Trash2, Upload, X, Calculator, MoreHorizontal, Pencil, Hand
} from "lucide-react";
import { db, type Chapter, type ChapterStatus, type StudyFile, type Subject } from "./db";
import PDFReader from "./PDFReader";
import RobotCompanion from "./RobotCompanion";
import QuickAccess from "./QuickAccess";
import StudyMusic from "./StudyMusic";
import PYQVault from "./PYQVault";
import MockPractice from "./MockPractice";
import ShortNotesPage from "./ShortNotesPage";
import DailyWisdom from "./DailyWisdom";
import HourlyQuoteNotifications from "./HourlyQuoteNotifications";

const subjects: Subject[] = ["Physics", "Physical Chemistry", "Organic Chemistry", "Inorganic Chemistry", "Mathematics"];
const statuses: ChapterStatus[] = ["Not Started", "Learning", "Completed", "Needs Revision"];
const subjectIcons = [Atom, FlaskConical, FlaskConical, FlaskConical, Calculator];

function isImageFile(file: Pick<StudyFile, "type" | "name">) {
  return (file.type || "").startsWith("image/") || /\.(jpe?g|png|webp)$/i.test(file.name || "");
}

export default function App() {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [files, setFiles] = useState<StudyFile[]>([]);
  const [subject, setSubject] = useState<Subject>("Physics");
  const [selected, setSelected] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"library" | "favorites" | "progress" | "shortnotes" | "pyq" | "mock" | "wisdom">("library");
  const [viewer, setViewer] = useState<StudyFile | null>(null);
  const viewerRef = useRef<StudyFile | null>(null);
  const [oneHandMode, setOneHandMode] = useState(() => localStorage.getItem("jee-vault-one-hand") === "true");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [robotMood, setRobotMood] = useState<"happy" | "thinking" | "celebrate" | "sleepy" | "sad" | "surprised" | "concerned" | "confident">("happy");
  const [theme, setTheme] = useState<"dark" | "light">(
    () => (localStorage.getItem("jee-vault-theme") as "dark" | "light") || "light"
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("jee-vault-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("jee-vault-one-hand", String(oneHandMode));
  }, [oneHandMode]);

  // Keep the active file in a ref so Android/browser Back is handled
  // immediately, without waiting for React to mount a viewer-only effect.
  function openViewer(file: StudyFile) {
    if (!viewerRef.current) {
      window.history.pushState({ ...(window.history.state ?? {}), jeeVaultViewer: true }, "");
    }
    viewerRef.current = file;
    setViewer(file);
  }

  function closeViewer() {
    if (!viewerRef.current) return;
    if (window.history.state?.jeeVaultViewer) {
      window.history.back();
    } else {
      viewerRef.current = null;
      setViewer(null);
    }
  }

  useEffect(() => {
    const handleBack = () => {
      if (viewerRef.current) {
        viewerRef.current = null;
        setViewer(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && viewerRef.current) closeViewer();
    };
    window.addEventListener("popstate", handleBack);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("popstate", handleBack);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  async function refresh() {
    const [c, f] = await Promise.all([
      db.chapters.orderBy("updatedAt").reverse().toArray(),
      db.files.orderBy("addedAt").reverse().toArray()
    ]);
    setChapters(c);
    setFiles(f);
  }
  useEffect(() => { void refresh(); }, []);

  const activeChapter = chapters.find(ch => ch.id === selected) ?? null;
  const visibleChapters = useMemo(() => chapters.filter(ch => {
    const searchText = query.toLowerCase();
    const chapterMatch = `${ch.name} ${ch.subject} ${ch.description}`.toLowerCase().includes(searchText);
    const photoMatch = files.some(file => file.chapterId === ch.id && `${file.displayName ?? ""} ${file.name} ${file.sequence ?? ""}`.toLowerCase().includes(searchText));
    const match = !searchText || chapterMatch || photoMatch;
    if (!match) return false;
    if (tab === "favorites") return ch.favorite;
    if (tab === "progress") return true;
    return ch.subject === subject;
  }), [chapters, files, query, tab, subject]);
  const matchingPhotoExists = files.some(file => file.chapterId === selected && `${file.displayName ?? ""} ${file.name} ${file.sequence ?? ""}`.toLowerCase().includes(query.toLowerCase()));
  const activeFiles = files.filter(file => file.chapterId === selected && (!query.trim() || !matchingPhotoExists || `${file.displayName ?? ""} ${file.name} ${file.sequence ?? ""}`.toLowerCase().includes(query.toLowerCase())));

  async function addChapter() {
    const name = prompt("Chapter name (example: GOC)");
    if (!name?.trim()) return;
    await db.chapters.add({
      subject, name: name.trim(), description: "", status: "Not Started",
      favorite: false, createdAt: Date.now(), updatedAt: Date.now()
    });
    await refresh();
    setRobotMood("celebrate");
  }
  async function renameChapter(ch: Chapter) {
    if (!ch.id) return;
    const name = prompt("Rename chapter", ch.name);
    if (!name?.trim()) return;
    await db.chapters.update(ch.id, { name: name.trim(), updatedAt: Date.now() });
    await refresh();
  }
  async function deleteChapter(ch: Chapter) {
    if (!ch.id || !confirm(`Delete "${ch.name}" and all files inside it? Export a backup first if you need them.`)) return;
    await db.transaction("rw", db.chapters, db.files, async () => {
      await db.files.where("chapterId").equals(ch.id!).delete();
      await db.chapters.delete(ch.id!);
    });
    setSelected(null);
    await refresh();
  }
  async function updateStatus(ch: Chapter, status: ChapterStatus) {
    if (!ch.id) return;
    await db.chapters.update(ch.id, { status, updatedAt: Date.now() });
    await refresh();
    setRobotMood(status === "Completed" ? "celebrate" : status === "Needs Revision" ? "thinking" : "happy");
  }
  async function toggleChapterFavorite(ch: Chapter) {
    if (!ch.id) return;
    await db.chapters.update(ch.id, { favorite: !ch.favorite, updatedAt: Date.now() });
    await refresh();
  }
  async function uploadFiles(list: FileList | null) {
    if (!list || !selected) return;
    setBusy(true);
    setMessage("");
    let saved = 0;
    let skipped = 0;
    try {
      const existingImages = await db.files.where("chapterId").equals(selected).toArray();
      let nextPhotoNumber = existingImages.reduce((max, item) => isImageFile(item) ? Math.max(max, item.sequence ?? 0) : max, 0);
      for (const file of Array.from(list)) {
        const isPdf = file.name.toLowerCase().endsWith(".pdf") || file.type === "application/pdf";
        const isImage = ["image/jpeg", "image/png", "image/webp"].includes(file.type) || [".jpg", ".jpeg", ".png", ".webp"].some(ext => file.name.toLowerCase().endsWith(ext));
        if (!isPdf && !isImage) { skipped++; continue; }
        if (file.size === 0) { skipped++; continue; }
        if (isPdf) {
          const header = new Uint8Array(await file.slice(0, 5).arrayBuffer());
          if (header.length !== 5 || String.fromCharCode(...header) !== "%PDF-") { skipped++; continue; }
        }
        const sequence = isImage ? ++nextPhotoNumber : undefined;
        const suggestedName = file.name.replace(/\.[^.]+$/, "");
        const displayName = isImage ? (prompt(`Name for Photo ${sequence} (optional)`, suggestedName) ?? "").trim() : undefined;
        await db.files.add({ chapterId: selected, name: file.name, type: isPdf ? "application/pdf" : (file.type || "application/octet-stream"), size: file.size, blob: isPdf && file.type !== "application/pdf" ? new Blob([file], { type: "application/pdf" }) : file, addedAt: Date.now(), favorite: false, ...(isImage ? { sequence, displayName } : {}) });
        saved++;
      }
      await refresh();
      setMessage(saved + " file(s) saved." + (skipped ? " " + skipped + " invalid or unsupported file(s) skipped." : ""));
      if (saved) setRobotMood("celebrate");
    } catch (cause) {
      console.error("File upload failed:", cause);
      setMessage("Upload stopped after " + saved + " file(s). Device storage may be full. Existing files were not deleted.");
      await refresh();
    } finally { setBusy(false); }
  }
  async function deleteFile(file: StudyFile) {
    if (!file.id || !confirm(`Delete "${file.name}"?`)) return;
    await db.files.delete(file.id);
    if (viewer?.id === file.id) setViewer(null);
    await refresh();
  }
  async function toggleFileFavorite(file: StudyFile) {
    if (!file.id) return;
    await db.files.update(file.id, { favorite: !file.favorite });
    await refresh();
  }
  async function renamePhoto(file: StudyFile) {
    if (!file.id || !isImageFile(file)) return;
    const name = prompt(`Rename Photo ${file.sequence ?? ""}`, file.displayName ?? "");
    if (name === null) return;
    await db.files.update(file.id, { displayName: name.trim() });
    await refresh();
  }
  function downloadBlob(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = name;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 3000);
  }
  async function exportBackup() {
    setBusy(true);
    try {
      const zip = new JSZip();
      const allChapters = await db.chapters.toArray();
      const allFiles = await db.files.toArray();
      zip.file("chapters.json", JSON.stringify(allChapters));
      zip.file("files.json", JSON.stringify(allFiles.map(({ blob, ...metadata }) => metadata)));
      const materials = zip.folder("materials")!;
      for (const file of allFiles) materials.file(`${file.id}_${file.name}`, file.blob);
      const backup = await zip.generateAsync({ type: "blob" });
      downloadBlob(backup, `jee-vault-backup-${new Date().toISOString().slice(0, 10)}.zip`);
      setMessage("Backup exported. Keep this ZIP somewhere safe.");
    } catch {
      setMessage("Backup failed. Check free storage and try again.");
    } finally { setBusy(false); }
  }
  async function importBackup(file: File) {
    if (!confirm("Import this backup? Existing data will be kept and imported chapters will be added.")) return;
    setBusy(true);
    try {
      const zip = await JSZip.loadAsync(file);
      const chapterText = await zip.file("chapters.json")?.async("string");
      const fileText = await zip.file("files.json")?.async("string");
      if (!chapterText || !fileText) throw new Error("Invalid backup");
      const oldChapters = JSON.parse(chapterText) as Chapter[];
      const oldFiles = JSON.parse(fileText) as Omit<StudyFile, "blob">[];
      const ids = new Map<number, number>();
      for (const chapter of oldChapters) {
        const oldId = chapter.id;
        const { id, ...data } = chapter;
        const newId = await db.chapters.add({ ...data, createdAt: Date.now(), updatedAt: Date.now() });
        if (oldId !== undefined) ids.set(oldId, newId);
      }
      for (const fileInfo of oldFiles) {
        const newChapterId = ids.get(fileInfo.chapterId);
        if (!newChapterId) continue;
        const { id: oldFileId, ...fileData } = fileInfo as StudyFile;
        const entryName = Object.keys(zip.files).find(name => name.startsWith(`materials/${oldFileId}_`));
        const entry = entryName ? zip.file(entryName) : null;
        if (!entry) continue;
        const blob = await entry.async("blob");
        await db.files.add({ ...fileData, chapterId: newChapterId, blob });
      }
      await refresh();
      setMessage("Backup imported successfully.");
    } catch {
      setMessage("Could not import this ZIP. Check that it is a Vihaan's JEE Vault backup.");
    } finally { setBusy(false); }
  }
  const viewerUrl = useMemo(() => viewer ? URL.createObjectURL(viewer.blob) : null, [viewer]);
  useEffect(() => () => { if (viewerUrl) URL.revokeObjectURL(viewerUrl); }, [viewerUrl]);

  return <main className={`app ${oneHandMode ? "one-hand-mode" : ""}`}>
    <header className="topbar">
      <div className="brand">
        <QuickAccess onSelectSubject={(nextSubject) => { setSubject(nextSubject); setTab("library"); setSelected(null); setQuery(""); }} onOpenShortNotes={() => { setTab("shortnotes"); setSelected(null); setQuery(""); }} onOpenWisdom={() => { setTab("wisdom"); setSelected(null); setQuery(""); }} />
        <div><b>Vihaan's JEE Vault</b><small>YOUR PERSONAL REVISION LIBRARY</small></div>
      </div>
      <div className="topbarActions"><HourlyQuoteNotifications/><StudyMusic/><button className={`iconBtn ${oneHandMode ? "active" : ""}`} aria-label={oneHandMode ? "Turn off one-hand mode" : "Turn on one-hand mode"} aria-pressed={oneHandMode} title="One-hand mode" onClick={() => setOneHandMode(value => !value)}><Hand size={19}/></button><button className="iconBtn" aria-label="Switch theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
        {theme === "dark" ? <Sun size={19}/> : <Moon size={19}/>}
      </button></div>
    </header>

    <section className="hero">
      <span className="eyebrow">STUDY SMARTER</span>
      <h1>Your notes.<br/><em>One place.</em></h1>
      <p>Chapter-wise PDFs, formula sheets and quick revision — stored on this device.</p>
      <div className="stats">
        <div><b>{chapters.length}</b><span>Chapters</span></div>
        <div><b>{files.length}</b><span>Materials</span></div>
        <div><b>{chapters.filter(ch => ch.status === "Completed").length}</b><span>Completed</span></div>
      </div>
    </section>

    <div className="search">
      <Search size={18}/>
      <input value={query} onChange={event => setQuery(event.target.value)} placeholder={tab === "pyq" ? "Search PYQ sources, solutions or practice..." : tab === "mock" ? "Search is paused during mock practice" : "Search chapters and photo names..."}/>
      {query && <button onClick={() => setQuery("")} aria-label="Clear search"><X size={16}/></button>}
    </div>

    <nav className="tabs">
      <button className={tab === "library" ? "active" : ""} onClick={() => { setTab("library"); setSelected(null); }}><Library size={16}/> Library</button>
      <button className={tab === "favorites" ? "active" : ""} onClick={() => { setTab("favorites"); setSelected(null); }}><Heart size={16}/> Favourites</button>
      <button className={tab === "progress" ? "active" : ""} onClick={() => { setTab("progress"); setSelected(null); }}><Check size={16}/> Progress</button>
      <button className={tab === "shortnotes" ? "active" : ""} type="button" onClick={() => { setTab("shortnotes"); setSelected(null); setQuery(""); }}><BookMarked size={16}/> Short Notes</button>
      <button className={tab === "pyq" ? "active" : ""} onClick={() => { setTab("pyq"); setSelected(null); }}><BookOpen size={16}/> PYQ Vault</button>
      <button className={tab === "mock" ? "active" : ""} onClick={() => { setTab("mock"); setSelected(null); setQuery(""); }}><Check size={16}/> Mock Test</button>
    </nav>

    {tab === "wisdom" ? <DailyWisdom/> : tab === "pyq" ? <PYQVault query={query}/> : tab === "mock" ? <MockPractice/> : tab === "shortnotes" ? <ShortNotesPage/> : selected && activeChapter ? <section className="content">
      <button className="back" onClick={() => setSelected(null)}><ChevronLeft size={18}/> All chapters</button>
      <div className="chapterHeading">
        <div><span className="eyebrow">{activeChapter.subject.toUpperCase()}</span><h2>{activeChapter.name}</h2><p>{activeFiles.length} study materials</p></div>
        <button className="iconBtn" onClick={() => toggleChapterFavorite(activeChapter)} aria-label="Favourite chapter">
          <Heart fill={activeChapter.favorite ? "currentColor" : "none"} size={20}/>
        </button>
      </div>
      <label className="statusLabel">REVISION STATUS</label>
      <select value={activeChapter.status} onChange={event => updateStatus(activeChapter, event.target.value as ChapterStatus)}>
        {statuses.map(status => <option key={status}>{status}</option>)}
      </select>
      <label className="uploadBox">
        <Upload size={22}/><b>Add PDFs or formula images</b>
        <span>Choose multiple files from your phone</span>
        <input type="file" multiple accept=".pdf,image/jpeg,image/png,image/webp" onChange={event => { void uploadFiles(event.target.files); event.currentTarget.value = ""; }}/>
      </label>
      <div className="sectionTitle"><h3>Study materials</h3><span>{activeFiles.length} files</span></div>
      {activeFiles.length === 0 ? <div className="empty"><FileText size={28}/><b>No materials yet</b><span>Upload your first formula sheet or chapter PDF.</span></div> :
        <div className="fileList">{activeFiles.map(file => <article className="fileRow" key={file.id}>
          <div className="fileIcon">{file.name.toLowerCase().endsWith(".pdf") ? <FileText/> : <ImageIcon/>}</div>
          <button className="fileName" onClick={() => openViewer(file)}><b>{isImageFile(file) ? <><span className="photoNumber">{file.sequence ?? "–"}</span> · {file.displayName?.trim() || file.name}</> : file.name}</b><span>{(file.size / 1024 / 1024).toFixed(2)} MB · {isImageFile(file) ? "Image" : "PDF"}</span></button>
          {isImageFile(file) && <button className="iconBtn small" onClick={() => renamePhoto(file)} aria-label={`Rename Photo ${file.sequence ?? ""}`} title="Rename photo"><Pencil size={16}/></button>}
          <button className="iconBtn small" onClick={() => toggleFileFavorite(file)} aria-label="Favourite file"><Heart size={17} fill={file.favorite ? "currentColor" : "none"}/></button>
          <button className="iconBtn small danger" onClick={() => deleteFile(file)} aria-label="Delete file"><Trash2 size={17}/></button>
        </article>)}</div>}
      <div className="actions">
        <button className="secondary" onClick={() => renameChapter(activeChapter)}>Rename chapter</button>
        <button className="secondary dangerText" onClick={() => deleteChapter(activeChapter)}>Delete chapter</button>
      </div>
    </section> : <section className="content">
      {tab === "library" && <>
        <div className="sectionTitle"><div><span className="eyebrow">YOUR SUBJECTS</span><h2>Choose a subject</h2></div></div>
        <div className="subjectGrid">{subjects.map((name, index) => {
          const Icon = subjectIcons[index];
          return <button key={name} className={`subjectCard c${index} ${subject === name ? "chosen" : ""}`} onClick={() => setSubject(name)}>
            <Icon size={21}/><b>{name}</b><small>{chapters.filter(ch => ch.subject === name).length} chapters</small>
          </button>;
        })}</div>
      </>}
      <div className="sectionTitle">
        <div><span className="eyebrow">{tab === "favorites" ? "SAVED FOR LATER" : tab === "progress" ? "YOUR LEARNING" : "CHAPTER COLLECTION"}</span>
          <h2>{tab === "favorites" ? "Favourites" : tab === "progress" ? "All chapters" : "Chapters"}</h2></div>
        {tab === "library" && <button className="primary compact" onClick={addChapter}><Plus size={17}/> Add</button>}
      </div>
      {visibleChapters.length === 0 ? <div className="empty"><FolderPlus size={28}/><b>No chapters found</b>
        <span>{tab === "library" ? "Add a chapter to start your library." : "Your saved chapters will appear here."}</span></div> :
        <div className="chapterList">{visibleChapters.map(ch => <article className="chapterCard" key={ch.id}>
          <button className="chapterOpen" onClick={() => { setSelected(ch.id!); setRobotMood("happy"); }}>
            <div className="chapterSymbol"><BookOpen size={19}/></div>
            <div className="chapterText"><b>{ch.name}</b><span>{ch.subject} · {files.filter(file => file.chapterId === ch.id).length} files</span>
              <small className={`status status-${ch.status.replace(/ /g, "").toLowerCase()}`}>{ch.status}</small></div>
          </button>
          <button className="iconBtn small" onClick={() => toggleChapterFavorite(ch)} aria-label="Favourite chapter"><Heart size={18} fill={ch.favorite ? "currentColor" : "none"}/></button>
          {tab === "progress" && <select className="miniSelect" value={ch.status} onChange={event => updateStatus(ch, event.target.value as ChapterStatus)}>
            {statuses.map(status => <option key={status}>{status}</option>)}</select>}
        </article>)}</div>}
    </section>}

    <footer>
      <button onClick={() => void exportBackup()} disabled={busy}><FileText size={16}/> {busy ? "Working..." : "Export backup"}</button>
      <label className="importBtn"><Import size={16}/> Import backup
        <input type="file" accept=".zip" onChange={event => { const file = event.target.files?.[0]; if (file) void importBackup(file); event.currentTarget.value = ""; }}/>
      </label>
    </footer>

    {oneHandMode && !viewer && <nav className="oneHandDock" aria-label="One-hand navigation">
      <button className={tab === "library" ? "active" : ""} onClick={() => { setTab("library"); setSelected(null); }}><Library size={18}/><span>Library</span></button>
      <button className={tab === "favorites" ? "active" : ""} onClick={() => { setTab("favorites"); setSelected(null); }}><Heart size={18}/><span>Saved</span></button>
      <button className={tab === "progress" ? "active" : ""} onClick={() => { setTab("progress"); setSelected(null); }}><Check size={18}/><span>Progress</span></button>
      <button className={tab === "shortnotes" ? "active" : ""} onClick={() => { setTab("shortnotes"); setSelected(null); setQuery(""); }}><BookMarked size={18}/><span>Notes</span></button>
      <button className={tab === "pyq" ? "active" : ""} onClick={() => { setTab("pyq"); setSelected(null); }}><BookOpen size={18}/><span>PYQs</span></button>
      <button className={tab === "mock" ? "active" : ""} onClick={() => { setTab("mock"); setSelected(null); setQuery(""); }}><FileText size={18}/><span>Mock</span></button>
    </nav>}
    <RobotCompanion mood={robotMood} onMoodChange={setRobotMood} studyProgress={chapters.slice(0, 40).map(ch => `${ch.subject}: ${ch.name} — ${ch.status}`).join("; ")}/>
    {message && <div className="toast" role="status" onClick={() => setMessage("")}>{message}<X size={15}/></div>}
    {viewer && viewer.name.toLowerCase().endsWith(".pdf")
      ? <PDFReader file={viewer} onClose={closeViewer} />
      : viewer && viewerUrl && <div className="viewer">
          <div className="viewerBar"><button onClick={closeViewer} aria-label="Close viewer"><X/></button><b>{viewer.name}</b><span/>IMAGE</div>
          <div className="imageStage"><img src={viewerUrl} alt={viewer.name}/></div>
        </div>}
  </main>;
}
