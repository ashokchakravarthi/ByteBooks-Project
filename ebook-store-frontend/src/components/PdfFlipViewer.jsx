import React, { useEffect, useMemo, useRef, useState } from "react";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import HTMLFlipBook from "react-pageflip";

// Make sure public/pdf.worker.min.js exists (copy from node_modules/pdfjs-dist/build/)
GlobalWorkerOptions.workerSrc = `${process.env.PUBLIC_URL}/pdf.worker.min.js`;

// Tiny icon helpers (inline SVGs = no extra deps)
const Icon = {
  Prev: (p)=>(<svg viewBox="0 0 24 24" className={p.className}><path fill="currentColor" d="M15.5 5.5L9 12l6.5 6.5-1.4 1.4L6.2 12l7.9-7.9 1.4 1.4z"/></svg>),
  Next: (p)=>(<svg viewBox="0 0 24 24" className={p.className}><path fill="currentColor" d="M8.5 18.5L15 12 8.5 5.5l1.4-1.4L17.8 12l-7.9 7.9-1.4-1.4z"/></svg>),
  Play: (p)=>(<svg viewBox="0 0 24 24" className={p.className}><path fill="currentColor" d="M8 5v14l11-7z"/></svg>),
  Pause:(p)=>(<svg viewBox="0 0 24 24" className={p.className}><path fill="currentColor" d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>),
  Stop: (p)=>(<svg viewBox="0 0 24 24" className={p.className}><path fill="currentColor" d="M6 6h12v12H6z"/></svg>),
  Sun:  (p)=>(<svg viewBox="0 0 24 24" className={p.className}><path fill="currentColor" d="M6.76 4.84l-1.8-1.79L3.17 4.84l1.79 1.79 1.8-1.79zM1 13h3v-2H1v2zm10 10h2v-3h-2v3zm8.84-3.95l1.79 1.79 1.79-1.79-1.79-1.8-1.79 1.8zM20 13h3v-2h-3v2zM12 7a5 5 0 100 10 5 5 0 000-10zm6.24-2.16l1.8-1.79-1.79-1.79-1.8 1.79 1.79 1.79zM4.84 19.76l-1.79 1.79 1.79 1.79 1.79-1.79-1.79-1.79z"/></svg>),
  Moon: (p)=>(<svg viewBox="0 0 24 24" className={p.className}><path fill="currentColor" d="M12.74 2a9.99 9.99 0 1010.02 11.43A8 8 0 0112.74 2z"/></svg>),
  Full: (p)=>(<svg viewBox="0 0 24 24" className={p.className}><path fill="currentColor" d="M7 14H5v5h5v-2H7v-3zm0-4h3V7h2V5H7v5zm10 7h-3v2h5v-5h-2v3zm0-12h-5v2h3v3h2V5z"/></svg>),
  ExitFull:(p)=>(<svg viewBox="0 0 24 24" className={p.className}><path fill="currentColor" d="M9 7H7v5h5V10H9V7zm8 0h-5v3h3v2h2V7zm-8 7H7v5h5v-2H9v-3zm8 3h-3v-2h-2v5h5v-3z"/></svg>),
};

function ToolbarButton({ icon, label, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      className={`
        inline-flex items-center gap-2 rounded-xl
        border border-black/10 bg-white/70
        hover:bg-white/90 active:bg-white
        disabled:opacity-50 disabled:cursor-not-allowed
        px-3 py-2 text-sm font-medium text-gray-800
        shadow-sm transition
      `}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

// utility to compute best-fit page size for a 2-page spread (or fallback)
const PAGE_ASPECT = 3 / 4; // width : height per single page
function calcPageSizeForFullscreen(toolbarH) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const availableH = Math.max(200, vh - (toolbarH || 0) - 16); // 16px bottom spacing
  // pageWidth limited by: half of viewport width (since spread) AND height*aspect
  const maxByWidth = vw / 2;
  const maxByHeight = availableH * PAGE_ASPECT;
  let pageW = Math.floor(Math.min(maxByWidth, maxByHeight));
  let spread = true;

  // If too narrow, use single page portrait to maximize readability
  if (pageW < 320) {
    spread = false;
    // single page uses whole width, limited by height aspect
    const singleMaxByWidth = vw - 24; // a bit of side padding
    const singleMaxByHeight = availableH * PAGE_ASPECT;
    pageW = Math.floor(Math.min(singleMaxByWidth, singleMaxByHeight));
  }
  const pageH = Math.floor(pageW / PAGE_ASPECT);
  return { w: Math.max(260, pageW), h: Math.max(340, pageH), spread };
}

export default function PdfFlipViewer({ fileUrl }) {
  const [pdfDoc, setPdfDoc] = useState(null);
  const [pages, setPages] = useState([]); // [{ image, text }]
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  const [dark, setDark] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const [progress, setProgress] = useState(0); // loading progress (0..100)

  // dynamic page size for flipbook
  const [pageSize, setPageSize] = useState({ w: 600, h: 800 });
  const [forcePortrait, setForcePortrait] = useState(false);
  const [toolbarH, setToolbarH] = useState(0);

  const synth = typeof window !== "undefined" ? window.speechSynthesis : null;
  const flipRef = useRef();
  const shellRef = useRef();
  const toolbarRef = useRef();

  // Load & rasterize the PDF (with progress)
  useEffect(() => {
    if (!fileUrl) return;
    let cancelled = false;

    (async () => {
      setPages([]);
      setNumPages(0);
      setProgress(0);
      setCurrentPage(1);
      setPdfDoc(null);

      const task = getDocument(fileUrl);
      const pdf = await task.promise;
      if (cancelled) return;

      setPdfDoc(pdf);
      setNumPages(pdf.numPages);

      const rendered = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        if (cancelled) return;

        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({ canvasContext: ctx, viewport }).promise;
        const textContent = await page.getTextContent();
        const text = textContent.items.map((t) => t.str).join(" ");

        rendered.push({ image: canvas.toDataURL(), text });
        setPages([...rendered]); // progressively gather pages
        setProgress(Math.round((i / pdf.numPages) * 100));
      }
    })();

    return () => {
      cancelled = true;
      stopReading();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileUrl]);

  // Fullscreen listener
  useEffect(() => {
    const onFs = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  // Resize / layout observer to recompute page size
  useEffect(() => {
    const updateDims = () => {
      const tH = toolbarRef.current?.offsetHeight || 0;
      setToolbarH(tH);
      if (isFullscreen) {
        const { w, h, spread } = calcPageSizeForFullscreen(tH);
        setPageSize({ w, h });
        setForcePortrait(!spread);
      } else {
        // Normal mode — classic size
        setPageSize({ w: 600, h: 800 });
        setForcePortrait(false);
      }
    };

    updateDims();
    const ro = new ResizeObserver(updateDims);
    if (shellRef.current) ro.observe(shellRef.current);
    window.addEventListener("resize", updateDims);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateDims);
    };
  }, [isFullscreen]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      if (!shellRef.current) return;
      const isInside = document.activeElement === document.body || shellRef.current.contains(document.activeElement);
      if (!isInside) return;

      if (e.key === "ArrowRight") nextPage();
      if (e.key === "ArrowLeft") prevPage();
      if (e.key === " ") { // space toggles play/pause
        e.preventDefault();
        if (isSpeaking && !isPaused) pauseReading();
        else if (isPaused) resumeReading();
        else readCurrentPage();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSpeaking, isPaused, pages, currentPage]);

  const nextPage = () => flipRef.current?.pageFlip()?.flipNext();
  const prevPage = () => flipRef.current?.pageFlip()?.flipPrev();

  const goToPage = (p) => {
    const i = Math.min(Math.max(1, p), numPages) - 1;
    const api = flipRef.current?.pageFlip?.();
    if (!api) return;
    if (typeof api.turnToPage === "function") api.turnToPage(i);
    else if (typeof api.flip === "function") api.flip(i);
  };

  const onFlip = (e) => {
    setCurrentPage(e.data + 1);
    stopReading();
  };

  const toggleDark = () => setDark((d) => !d);
  const toggleFull = () => {
    // always request fullscreen on the shell so the toolbar is included
    if (!document.fullscreenElement) shellRef.current?.requestFullscreen();
    else document.exitFullscreen?.();
  };

  // TTS
  const readCurrentPage = () => {
    stopReading();
    const page = pages[currentPage - 1];
    if (!page || !synth) return;
    const u = new SpeechSynthesisUtterance(page.text || "");
    u.lang = "en-US";
    u.onstart = () => { setIsSpeaking(true); setIsPaused(false); };
    u.onend   = () => { setIsSpeaking(false); setIsPaused(false); };
    synth.speak(u);
  };
  const pauseReading = () => { if (synth?.speaking && !synth.paused) { synth.pause(); setIsPaused(true); } };
  const resumeReading = () => { if (synth?.paused) { synth.resume(); setIsPaused(false); } };
  const stopReading   = () => { synth?.cancel(); setIsPaused(false); setIsSpeaking(false); };

  // IMPORTANT: only render the book when ALL pages are ready
  const loading = useMemo(
    () => !pdfDoc || pages.length < numPages || numPages === 0,
    [pdfDoc, pages.length, numPages]
  );
  const ready = !loading;

  return (
    <div
      ref={shellRef}
      className={`
        relative rounded-3xl
        ${dark ? "bg-slate-900/70" : "bg-white/70"}
        backdrop-blur-xl
        ring-1 ${dark ? "ring-white/10" : "ring-black/10"}
        shadow-[0_20px_60px_rgba(0,0,0,0.15)]
        overflow-hidden
      `}
    >
      {/* Top toolbar */}
      <div
        ref={toolbarRef}
        className={`
          sticky top-0 z-20
          flex items-center justify-between gap-2
          px-3 sm:px-4 py-2
          ${dark ? "bg-slate-900/60 text-white" : "bg-white/60 text-gray-800"}
          backdrop-blur-xl
          border-b ${dark ? "border-white/10" : "border-black/10"}
        `}
      >
        <div className="flex items-center gap-2">
          <ToolbarButton
            label="Previous"
            onClick={prevPage}
            disabled={!ready || currentPage <= 1}
            icon={<Icon.Prev className="w-4 h-4" />}
          />
          <ToolbarButton
            label="Next"
            onClick={nextPage}
            disabled={!ready || currentPage >= numPages}
            icon={<Icon.Next className="w-4 h-4" />}
          />
        </div>

        <div className="hidden md:flex items-center gap-3">
          {/* Page slider */}
          <div className="flex items-center gap-2">
            <span className="text-xs opacity-70">{ready ? currentPage : "-"}</span>
            <input
              type="range"
              min={1}
              max={Math.max(1, numPages)}
              value={ready ? currentPage : 1}
              onChange={(e)=> goToPage(Number(e.target.value))}
              className="w-48 accent-indigo-600"
              disabled={!ready}
            />
            <span className="text-xs opacity-70">{ready ? numPages : "-"}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ToolbarButton
            label={dark ? "Light" : "Dark"}
            onClick={toggleDark}
            icon={dark ? <Icon.Sun className="w-4 h-4"/> : <Icon.Moon className="w-4 h-4"/>}
          />
          <ToolbarButton
            label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            onClick={toggleFull}
            icon={isFullscreen ? <Icon.ExitFull className="w-4 h-4" /> : <Icon.Full className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* Loading state with progress */}
      {!ready && (
        <div className={`px-6 py-10 text-center ${dark ? "text-white/90" : "text-gray-700"}`} aria-busy="true">
          <div className="mx-auto w-16 h-16 rounded-2xl border-4 border-indigo-200 border-t-indigo-600 animate-spin mb-4" />
          <div className="text-sm font-medium">Preparing pages…</div>
          <div className="mt-3 h-2 w-64 max-w-[70%] mx-auto bg-black/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2 text-xs opacity-70">{progress}%</div>
        </div>
      )}

      {/* Flipbook */}
      {ready && (
  <div className={`pb-4 ${isFullscreen ? "px-0 sm:px-0" : "px-2 sm:px-4"}`}>
    <div
      className={isFullscreen ? "w-screen max-w-none mx-auto" : "mx-auto max-w-[740px]"}
      style={isFullscreen ? { height: `calc(100vh - ${toolbarH}px - 16px)` } : undefined}
    >
      <HTMLFlipBook
        // 👉 Non-fullscreen: behave like original
        // 👉 Fullscreen: use dynamic sizing
        width={isFullscreen ? pageSize.w : 600}
        height={isFullscreen ? pageSize.h : 800}
        size={isFullscreen ? "fixed" : "stretch"}
        minWidth={260}
        minHeight={340}
        maxWidth={isFullscreen ? 3000 : 900}
        maxHeight={isFullscreen ? 3000 : 1200}
        usePortrait={isFullscreen ? forcePortrait : false} // old = false (always 2-page spread)
        maxShadowOpacity={0.5}
        showCover={false}
        mobileScrollSupport
        onFlip={onFlip}
        ref={flipRef}
        className="rounded-2xl"
        style={{
          margin: "auto",
          border: dark ? "1px solid rgba(255,255,255,.12)" : "1px solid rgba(0,0,0,.08)",
          borderRadius: 16,
          boxShadow: dark
            ? "0 12px 36px rgba(255,255,255,0.05)"
            : "0 12px 36px rgba(0,0,0,0.08)",
          backgroundColor: dark ? "#0f172a" : "#ffffff",
          transition: "all .25s",
          width: "100%",
          height: isFullscreen ? "100%" : "auto", // ← key: natural height in normal mode
        }}
      >
        {pages.map((p, idx) => (
          <div key={idx} className="page w-full h-full">
            <img
              src={p.image}
              alt={`Page ${idx + 1}`}
              className="w-full h-full object-contain select-none"
              draggable={false}
            />
          </div>
        ))}
      </HTMLFlipBook>
    </div>


          {/* Reader controls */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {!isSpeaking && !isPaused && (
              <ToolbarButton
                label="Read Page"
                onClick={readCurrentPage}
                icon={<Icon.Play className="w-4 h-4" />}
              />
            )}
            {isSpeaking && !isPaused && (
              <ToolbarButton
                label="Pause"
                onClick={pauseReading}
                icon={<Icon.Pause className="w-4 h-4" />}
              />
            )}
            {isPaused && (
              <ToolbarButton
                label="Resume"
                onClick={resumeReading}
                icon={<Icon.Play className="w-4 h-4" />}
              />
            )}
            {(isSpeaking || isPaused) && (
              <ToolbarButton
                label="Stop"
                onClick={stopReading}
                icon={<Icon.Stop className="w-4 h-4" />}
              />
            )}
          </div>

          {/* Mobile page slider */}
          <div className={`mt-3 mb-2 px-4 sm:hidden text-center ${dark ? "text-white/80" : "text-gray-700"}`}>
            <div className="text-xs mb-1">Page {currentPage} / {numPages || "-"}</div>
            <input
              type="range"
              min={1}
              max={Math.max(1, numPages)}
              value={currentPage}
              onChange={(e)=> goToPage(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
        </div>
      )}

      {/* Bottom subtle footer */}
      {ready && (
        <div className={`px-4 py-2 text-xs text-center border-t ${dark ? "border-white/10 text-white/60" : "border-black/10 text-gray-500"}`}>
          Tip: Use <b>←</b>/<b>→</b> to flip pages · <b>Space</b> to play/pause
        </div>
      )}
    </div>
  );
}
