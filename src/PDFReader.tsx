import { useEffect, useMemo, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { Bookmark, ChevronLeft, ChevronRight, Minus, Plus, X } from "lucide-react";
import { db, type PageBookmark, type StudyFile } from "./db";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

type Props = { file: StudyFile; onClose: () => void };

export default function PDFReader({ file, onClose }: Props) {
  const [pdfData, setPdfData] = useState<Uint8Array | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [page, setPage] = useState(Math.max(1, file.lastPage || 1));
  const [scale, setScale] = useState(1);
  const [bookmarks, setBookmarks] = useState<PageBookmark[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [useBrowserViewer, setUseBrowserViewer] = useState(false);
  const browserPdfUrl = useMemo(() => URL.createObjectURL(new Blob([file.blob], { type: "application/pdf" })), [file.blob]);
  useEffect(() => () => URL.revokeObjectURL(browserPdfUrl), [browserPdfUrl]);

  // Read the saved Blob directly into memory. This avoids mobile WebView/Chrome
  // failures when PDF.js is given a temporary blob: URL from IndexedDB.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    setUseBrowserViewer(false);
    setPdfData(null);
    setNumPages(0);
    file.blob.arrayBuffer().then(buffer => {
      if (cancelled) return;
      if (buffer.byteLength === 0) {
        setError("This saved PDF is empty (0 bytes). Please add the original PDF again.");
        setLoading(false);
        return;
      }
      setPdfData(new Uint8Array(buffer));
    }).catch(cause => {
      console.error("Could not read saved PDF Blob:", cause);
      if (!cancelled) {
        setUseBrowserViewer(true);
        setError("The built-in reader could not read this PDF. Trying your browser PDF viewer instead. The saved file has not been deleted.");
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [file.blob]);

  const pdfSource = useMemo(() => pdfData ? { data: pdfData } : null, [pdfData]);

  async function loadBookmarks() {
    if (!file.id) return;
    try {
      setBookmarks(await db.bookmarks.where("fileId").equals(file.id).sortBy("page"));
    } catch (cause) {
      console.error("Could not load PDF bookmarks:", cause);
    }
  }
  useEffect(() => { void loadBookmarks(); }, [file.id]);

  async function changePage(next: number) {
    const safe = Math.max(1, Math.min(numPages || 1, next));
    setPage(safe);
    if (file.id) {
      try { await db.files.update(file.id, { lastPage: safe }); }
      catch (cause) { console.error("Could not save PDF reading position:", cause); }
    }
  }

  async function addBookmark() {
    if (!file.id || !numPages) return;
    try {
      const exists = await db.bookmarks.where({ fileId: file.id, page }).first();
      if (exists?.id) await db.bookmarks.delete(exists.id);
      else await db.bookmarks.add({
        chapterId: file.chapterId, fileId: file.id, page,
        label: `Page ${page}`, createdAt: Date.now()
      });
      await loadBookmarks();
    } catch (cause) {
      console.error("Could not update PDF bookmark:", cause);
      setError("This page couldn't be bookmarked. Your PDF is still saved.");
    }
  }

  const isBookmarked = bookmarks.some(item => item.page === page);
  const width = Math.min(900, Math.max(280,
    (typeof window !== "undefined" ? window.innerWidth : 390) - 28
  ));

  return <div className="pdfReader">
    <div className="pdfToolbar">
      <button className="pdfIcon" onClick={onClose} aria-label="Close PDF"><X/></button>
      <div className="pdfFileTitle">{file.name}</div>
      <button className="pdfIcon" onClick={() => void addBookmark()} aria-label="Bookmark this page" disabled={!numPages}>
        <Bookmark fill={isBookmarked ? "currentColor" : "none"}/>
      </button>
    </div>
    <div className="pdfControls">
      <button onClick={() => void changePage(page - 1)} disabled={page <= 1}><ChevronLeft size={18}/></button>
      <span>Page <b>{page}</b> / {numPages || "…"}</span>
      <button onClick={() => void changePage(page + 1)} disabled={!numPages || page >= numPages}><ChevronRight size={18}/></button>
      <i/>
      <button onClick={() => setScale(s => Math.max(.6, +(s - .15).toFixed(2)))} aria-label="Zoom out"><Minus size={17}/></button>
      <span>{Math.round(scale * 100)}%</span>
      <button onClick={() => setScale(s => Math.min(2.2, +(s + .15).toFixed(2)))} aria-label="Zoom in"><Plus size={17}/></button>
    </div>
    <div className="pdfBookmarks">
      {bookmarks.length > 0 ? <><small>BOOKMARKS</small>{bookmarks.map(item =>
        <button key={item.id} onClick={() => void changePage(item.page)}>{item.page}</button>
      )}</> : <small>Tap the bookmark icon to save a page</small>}
    </div>
    <div className="pdfCanvasArea">
      {loading && <p className="pdfHint">Opening PDF…</p>}
      {error && <p className="pdfError" role="alert">{error}</p>}
      {useBrowserViewer && <div className="pdfBrowserFallback"><iframe title="PDF preview" src={browserPdfUrl} /><a href={browserPdfUrl} target="_blank" rel="noopener noreferrer">Open PDF in browser</a><a href={browserPdfUrl} download={file.name}>Download original PDF</a></div>}
      {pdfSource && !useBrowserViewer && <Document
        file={pdfSource}
        loading={null}
        onLoadSuccess={({ numPages: total }) => {
          setNumPages(total);
          setLoading(false);
          setError("");
          setPage(Math.max(1, Math.min(file.lastPage || 1, total)));
        }}
        onLoadError={(cause) => {
          console.error("PDF.js could not parse the saved file:", cause);
          setLoading(false);
          setUseBrowserViewer(true);
          setError("The built-in reader could not open this PDF. Trying your browser PDF viewer instead.");
        }}
        onSourceError={(cause) => {
          console.error("PDF source error:", cause);
          setLoading(false);
        setUseBrowserViewer(true);
        setError("The built-in reader could not read this PDF. Trying your browser PDF viewer instead.");
        }}
      >
        {numPages > 0 && !error && <Page
          key={`${file.id ?? file.name}-${page}-${scale}`}
          pageNumber={page}
          width={width * scale}
          renderTextLayer
          renderAnnotationLayer
          onRenderSuccess={() => { setLoading(false); setError(""); }}
          onRenderError={(cause) => {
            console.error("PDF page render failed:", cause);
            setLoading(false);
            setError(`The PDF loaded, but page ${page} couldn't render: ${cause instanceof Error ? cause.message : String(cause)}`);
          }}
        />}
      </Document>}
    </div>
    <div className="pdfBottom">
      <button onClick={() => void changePage(1)} disabled={!numPages}>First page</button>
      <button onClick={() => void changePage(numPages)} disabled={!numPages}>Last page</button>
      <span>Your last page is saved automatically</span>
    </div>
  </div>;
}
