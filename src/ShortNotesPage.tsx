import { useMemo, useState } from "react";
import { Atom, BookMarked, Calculator, ExternalLink, FlaskConical, Heart, Search, X } from "lucide-react";
import { shortNoteResources, type NotesSubject } from "./shortNotes";

const subjects: { id: NotesSubject; label: string; icon: typeof Atom }[] = [
  { id: "Physics", label: "Physics", icon: Atom },
  { id: "Chemistry", label: "Chemistry", icon: FlaskConical },
  { id: "Mathematics", label: "Maths", icon: Calculator }
];
const favoriteKey = "jee-vault-short-note-favorites-v1";

export default function ShortNotesPage() {
  const [activeSubject, setActiveSubject] = useState<NotesSubject>("Physics");
  const [query, setQuery] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(favoriteKey) || "[]");
      return Array.isArray(saved) ? saved.filter((value): value is string => typeof value === "string") : [];
    } catch { return []; }
  });

  const visibleNotes = useMemo(() => shortNoteResources.filter(item =>
    item.subject === activeSubject &&
    item.chapter.toLowerCase().includes(query.trim().toLowerCase()) &&
    (!favoritesOnly || favorites.includes(item.chapter))
  ), [activeSubject, query, favoritesOnly, favorites]);

  function toggleFavorite(chapter: string) {
    setFavorites(current => {
      const next = current.includes(chapter) ? current.filter(item => item !== chapter) : [...current, chapter];
      try { localStorage.setItem(favoriteKey, JSON.stringify(next)); } catch { /* Keep favourites available for this session. */ }
      return next;
    });
  }

  return <section className="content shortNotesPage">
    <div className="quickNotesHeading">
      <span className="eyebrow">CHAPTER-WISE REVISION</span>
      <h2>JEE Short Notes</h2>
      <p>Choose a subject, find a chapter, then open its revision notes or formula sheet.</p>
    </div>
    <div className="quickSubjectTabs" role="tablist" aria-label="Short notes subject">
      {subjects.map(item => <button type="button" role="tab" aria-selected={activeSubject === item.id} className={activeSubject === item.id ? "active" : ""} key={item.id} onClick={() => { setActiveSubject(item.id); setFavoritesOnly(false); }}>
        <item.icon size={15}/>{item.label}
      </button>)}
    </div>
    <label className="quickNotesSearch"><Search size={17}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a chapter..."/>{query && <button type="button" aria-label="Clear chapter search" onClick={() => setQuery("")}><X size={15}/></button>}</label>
    <button className={favoritesOnly ? "quickFavoritesFilter active" : "quickFavoritesFilter"} type="button" onClick={() => setFavoritesOnly(value => !value)}>
      <Heart size={15} fill={favoritesOnly ? "currentColor" : "none"}/>{favoritesOnly ? "Showing favourites" : "Show favourites"}<span>{favorites.length}</span>
    </button>
    <div className="quickNotesList">
      {visibleNotes.map(item => <article className="quickNoteCard" key={item.chapter}>
        <div className="quickNoteName"><b>{item.chapter}</b><button type="button" aria-label={favorites.includes(item.chapter) ? `Remove ${item.chapter} from favourites` : `Save ${item.chapter} to favourites`} onClick={() => toggleFavorite(item.chapter)}>
          <Heart size={17} fill={favorites.includes(item.chapter) ? "currentColor" : "none"}/>
        </button></div>
        <div className="quickNoteActions">
          <a href={item.notesUrl} target="_blank" rel="noopener noreferrer"><BookMarked size={14}/>Revision notes<ExternalLink size={12}/></a>
          <a href={item.formulaUrl} target="_blank" rel="noopener noreferrer"><Calculator size={14}/>Formula sheet<ExternalLink size={12}/></a>
        </div>
      </article>)}
      {visibleNotes.length === 0 && <div className="quickNotesEmpty">No chapters match this search{favoritesOnly ? " in your favourites" : ""}.</div>}
    </div>
    <p className="quickNotesFootnote">Revision resources open on PrepWiser. Some full notes may ask you to sign in with a free Google account.</p>
  </section>;
}
