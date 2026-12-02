import { useEffect, useMemo, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";

import { Bookmark, ChevronLeft, ChevronRight, Minus, Plus, Search, X } from "lucide-react";
import { db, type PageBookmark, type StudyFile } from "./db";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

type Props = { file: StudyFile; onClose: () => void };

export default function PDFReader({ file, onClose }: Props) {
  const [url, setUrl] = useState("");
  const [numPages, setNumPages] = useState(0);
  const [page, setPage] = useState(file.lastPage || 1);
  const [scale, setScale] = useState(1);
  const [bookmarks, setBookmarks] = useState<PageBookmark[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file.blob);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file.blob]);

  async function loadBookmarks() {
    if (!file.id) return;
    setBookmarks(await db.bookmarks.where("fileId").equals(file.id).sortBy("page"));
  }
  useEffect(() => { void loadBookmarks(); }, [file.id]);

  async function changePage(next: number) {
    const safe = Math.max(1, Math.min(numPages || 1, next));
    setPage(safe);
    if (file.id) await db.files.update(file.id, { lastPage: safe });
  }
  async function addBookmark() {
    if (!file.id) return;
    const exists = await db.bookmarks.where({ fileId: file.id, page }).first();
    if (exists?.id) {
      await db.bookmarks.delete(exists.id);
    } else {
      await db.bookmarks.add({
        chapterId: file.chapterId, fileId: file.id, page,
        label: `Page ${page}`, createdAt: Date.now()
      });
    }
    await loadBookmarks();
  }
  const isBookmarked = bookmarks.some(item => item.page === page);
  const width = useMemo(() => Math.min(900, Math.max(280, (typeof window !== "undefined" ? window.innerWidth : 390) - 28)), []);

  return <div className="pdfReader">
    <div className="pdfToolbar">
      <button className="pdfIcon" onClick={onClose} aria-label="Close PDF"><X/></button>
      <div className="pdfFileTitle">{file.name}</div>
      <button className="pdfIcon" onClick={addBookmark} aria-label="Bookmark this page">
        <Bookmark fill={isBookmarked ? "currentColor" : "none"}/>
      </button>
    </div>
    <div className="pdfControls">
      <button onClick={() => void changePage(page - 1)} disabled={page <= 1}><ChevronLeft size={18}/></button>
      <span>Page <b>{page}</b> / {numPages || "…"}</span>
      <button onClick={() => void changePage(page + 1)} disabled={!numPages || page >= numPages}><ChevronRight size={18}/></button>
      <i/>
      <button onClick={() => setScale(s => Math.max(.6, +(s - .15).toFixed(2)))}><Minus size={17}/></button>
      <span>{Math.round(scale * 100)}%</span>
      <button onClick={() => setScale(s => Math.min(2.2, +(s + .15).toFixed(2)))}><Plus size={17}/></button>
    </div>
    <div className="pdfBookmarks">
      {bookmarks.length > 0 ? <><small>BOOKMARKS</small>{bookmarks.map(item =>
        <button key={item.id} onClick={() => void changePage(item.page)}>{item.page}</button>
      )}</> : <small>Tap the bookmark icon to save a page</small>}
    </div>
    <div className="pdfCanvasArea">
      {url && <Document file={url} onLoadSuccess={({ numPages: total }) => {
        setNumPages(total); setLoading(false); setError("");
        if (file.lastPage && file.lastPage > 1) setPage(Math.min(file.lastPage, total));
      }} onLoadError={() => { setLoading(false); setError("This PDF could not be opened. Try re-uploading the original PDF."); }}>
        {loading && <p className="pdfHint">Opening PDF…</p>}
        {error ? <p className="pdfError">{error}</p> :
          <Page pageNumber={page} width={width * scale} renderTextLayer renderAnnotationLayer />}
      </Document>}
    </div>
    <div className="pdfBottom">
      <button onClick={() => void changePage(1)}>First page</button>
      <button onClick={() => void changePage(numPages)}>Last page</button>
      <span>Your last page is saved automatically</span>
    </div>
  </div>;
}
