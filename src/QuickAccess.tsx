import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Atom, BookMarked, Calculator, ChevronRight, ExternalLink, FlaskConical, Heart, Menu, Search, X, Sparkles } from "lucide-react";
import { shortNoteResources, type NotesSubject } from "./shortNotes";
import type { Subject } from "./db";

type QuickAccessProps = {
  onSelectSubject: (subject: Subject) => void;
  onOpenShortNotes: () => void;
  onOpenWisdom: () => void;
  openNotesRequest?: number;
};

const subjects: { id: NotesSubject; label: string; hint: string; icon: typeof Atom }[] = [
  { id: "Physics", label: "Physics", hint: "37 chapters", icon: Atom },
  { id: "Chemistry", label: "Chemistry", hint: "29 chapters", icon: FlaskConical },
  { id: "Mathematics", label: "Mathematics", hint: "31 chapters", icon: Calculator }
];

const favoriteKey = "jee-vault-short-note-favorites-v1";

export default function QuickAccess({ onSelectSubject, onOpenShortNotes, onOpenWisdom, openNotesRequest = 0 }: QuickAccessProps) {
  const [open, setOpen] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [activeSubject, setActiveSubject] = useState<NotesSubject>("Physics");
  const [query, setQuery] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  useEffect(() => {
    if (openNotesRequest > 0) {
      setOpen(true);
      setShowNotes(true);
      setActiveSubject("Physics");
      setQuery("");
      setFavoritesOnly(false);
    }
  }, [openNotesRequest]);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(favoriteKey) || "[]");
      return Array.isArray(saved) ? saved.filter((value): value is string => typeof value === "string") : [];
    } catch { return []; }
  });

  const visibleNotes = useMemo(() => shortNoteResources.filter((item) =>
    item.subject === activeSubject &&
    item.chapter.toLowerCase().includes(query.trim().toLowerCase()) &&
    (!favoritesOnly || favorites.includes(item.chapter))
  ), [activeSubject, query, favoritesOnly, favorites]);

  function toggleFavorite(chapter: string) {
    setFavorites((current) => {
      const next = current.includes(chapter) ? current.filter((item) => item !== chapter) : [...current, chapter];
      try { localStorage.setItem(favoriteKey, JSON.stringify(next)); } catch { /* Favorites remain usable for this session. */ }
      return next;
    });
  }

  function closeMenu() {
    setOpen(false);
    setShowNotes(false);
    setQuery("");
    setFavoritesOnly(false);
  }

  return <>
    <button className="brandIcon quickAccessTrigger" type="button" aria-label="Open Quick Access menu" aria-expanded={open} onClick={() => setOpen(true)}>
      <Menu size={23} />
    </button>
    {open && createPortal(<div className="quickAccessBackdrop" onClick={closeMenu}>
      <aside className="quickAccessDrawer" role="dialog" aria-modal="true" aria-label="Quick Access" onClick={(event) => event.stopPropagation()}>
        <div className="quickAccessHeader">
          <div className="quickAccessTitle"><span className="quickAccessLogo"><BookMarked size={19}/></span><div><b>Quick Access</b><small>YOUR JEE REVISION SPACE</small></div></div>
          <button className="iconBtn" type="button" aria-label="Close Quick Access" onClick={closeMenu}><X size={19}/></button>
        </div>

        {showNotes ? <>
          <button className="quickAccessBack" type="button" onClick={() => { setShowNotes(false); setQuery(""); setFavoritesOnly(false); }}><ArrowLeft size={16}/> All quick links</button>
          <div className="quickNotesHeading"><span className="eyebrow">CHAPTER-WISE REVISION</span><h2>JEE Short Notes</h2><p>Revision notes and formula sheets for quick recall.</p></div>
          <div className="quickSubjectTabs" role="tablist" aria-label="Short notes subject">
            {subjects.map((item) => <button type="button" role="tab" aria-selected={activeSubject === item.id} className={activeSubject === item.id ? "active" : ""} key={item.id} onClick={() => { setActiveSubject(item.id); setFavoritesOnly(false); }}><item.icon size={15}/>{item.label === "Mathematics" ? "Maths" : item.label}</button>)}
          </div>
          <label className="quickNotesSearch"><Search size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a chapter..."/>{query && <button type="button" aria-label="Clear chapter search" onClick={() => setQuery("")}><X size={15}/></button>}</label>
          <button className={favoritesOnly ? "quickFavoritesFilter active" : "quickFavoritesFilter"} type="button" onClick={() => setFavoritesOnly((value) => !value)}><Heart size={15} fill={favoritesOnly ? "currentColor" : "none"}/> {favoritesOnly ? "Showing favourites" : "Show favourites"} <span>{favorites.length}</span></button>
          <div className="quickNotesList">
            {visibleNotes.map((item) => <article className="quickNoteCard" key={item.chapter}>
              <div className="quickNoteName"><b>{item.chapter}</b><button type="button" aria-label={favorites.includes(item.chapter) ? `Remove ${item.chapter} from favourites` : `Save ${item.chapter} to favourites`} onClick={() => toggleFavorite(item.chapter)}><Heart size={17} fill={favorites.includes(item.chapter) ? "currentColor" : "none"}/></button></div>
              <div className="quickNoteActions">
                <a href={item.notesUrl} target="_blank" rel="noopener noreferrer"><BookMarked size={14}/> Revision notes <ExternalLink size={12}/></a>
                <a href={item.formulaUrl} target="_blank" rel="noopener noreferrer"><Calculator size={14}/> Formula sheet <ExternalLink size={12}/></a>
              </div>
            </article>)}
            {visibleNotes.length === 0 && <div className="quickNotesEmpty">No chapters match this search{favoritesOnly ? " in your favourites" : ""}.</div>}
          </div>
          <p className="quickNotesFootnote">Resources open on PrepWiser. Full sheets and PDF downloads may require a free Google sign-in.</p>
        </> : <>
          <div className="quickMenuIntro"><span className="eyebrow">JUMP BACK INTO STUDYING</span><h2>Your subjects</h2><p>Open your own chapter library or jump to chapter-wise revision notes.</p></div>
          <div className="quickMenuLinks">
            <button type="button" onClick={() => { onSelectSubject("Physics"); closeMenu(); }}><span className="quickMenuIcon"><Atom size={19}/></span><span><b>Physics</b><small>Open your Physics library</small></span><ChevronRight size={18}/></button>
            <div className="quickChemGroup">
              <div className="quickChemTitle"><span className="quickMenuIcon"><FlaskConical size={19}/></span><span><b>Chemistry</b><small>Choose a chemistry branch</small></span></div>
              <div className="quickChemChoices">
                {(["Physical Chemistry", "Organic Chemistry", "Inorganic Chemistry"] as Subject[]).map((name) => <button type="button" key={name} onClick={() => { onSelectSubject(name); closeMenu(); }}>{name}<ChevronRight size={15}/></button>)}
              </div>
            </div>
            <button type="button" onClick={() => { onSelectSubject("Mathematics"); closeMenu(); }}><span className="quickMenuIcon"><Calculator size={19}/></span><span><b>Mathematics</b><small>Open your Maths library</small></span><ChevronRight size={18}/></button>
          </div>
          <button className="quickShortNotesCta" type="button" onClick={() => { closeMenu(); onOpenShortNotes(); }}><span className="quickMenuIcon"><BookMarked size={20}/></span><span><b>JEE Short Notes</b><small>97 chapter notes + formula sheets</small></span><ChevronRight size={19}/></button>
          <button className="quickShortNotesCta" type="button" onClick={() => { closeMenu(); onOpenWisdom(); }}><span className="quickMenuIcon"><Sparkles size={20}/></span><span><b>Daily Wisdom</b><small>Neuroscience, psychology, money and more</small></span><ChevronRight size={19}/></button>
          <div className="quickMenuFooter">Your uploaded PDFs and saved library materials stay on this device.</div>
        </>}
      </aside>
    </div>, document.body)}
  </>;
}
