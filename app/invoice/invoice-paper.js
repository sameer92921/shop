"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Printer, ZoomIn, ZoomOut } from "lucide-react";

function PaperViewer({ url }) {
  const [pdf, setPdf] = useState(null);
  const [number, setNumber] = useState(1);
  const [pageText, setPageText] = useState("");
  const [zoom, setZoom] = useState(false);
  const [failed, setFailed] = useState(false);
  const canvasRef = useRef(null);
  const frameRef = useRef(null);

  useEffect(() => {
    let active = true;
    let task;
    async function load() {
      const reader = await import("pdfjs-dist/legacy/build/pdf.mjs");
      if (!active) return;
      reader.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).href;
      task = reader.getDocument({ url });
      const doc = await task.promise;
      if (active) setPdf(doc);
    }
    load().catch(error => { if (active) { console.error("Invoice preview:", error); setFailed(true); } });
    return () => { active = false; task?.destroy(); };
  }, [url]);

  useEffect(() => {
    if (!pdf) return;
    let active = true;
    let render;
    async function draw() {
      const page = await pdf.getPage(number);
      if (!active) return;
      // One canvas keeps memory bounded even for long bills on a phone.
      const viewport = page.getViewport({ scale: 2.25 });
      const canvas = canvasRef.current;
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      frameRef.current.scrollLeft = 0;
      render = page.render({ canvas, viewport });
      await render.promise;
      if (!active) return;
      const content = await page.getTextContent();
      if (active) setPageText(content.items.map(item => item.str).join(" "));
      page.cleanup();
    }
    draw().catch(error => { if (active) { console.error("Invoice preview:", error); setFailed(true); } });
    return () => { active = false; render?.cancel(); };
  }, [pdf, number]);

  if (failed) return <p role="status">The preview could not load. Download the PDF to view the invoice.</p>;
  return <div className="pdf-viewer">
    {pdf ? <nav className="pdf-toolbar" aria-label="Invoice pages">
      <button aria-label="Previous page" disabled={number === 1} onClick={() => setNumber(number - 1)}><ChevronLeft size={18} /></button>
      <span aria-live="polite">Page {number} of {pdf.numPages}</span>
      <button aria-label="Next page" disabled={number === pdf.numPages} onClick={() => setNumber(number + 1)}><ChevronRight size={18} /></button>
      <button className="zoom" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
        {zoom ? <ZoomOut size={16} /> : <ZoomIn size={16} />}{zoom ? "Fit page" : "Zoom in"}
      </button>
    </nav> : <p role="status">Loading preview…</p>}
    <div className="pdf-scroll" ref={frameRef}>
      <canvas ref={canvasRef} className={zoom ? "zoomed" : ""} hidden={!pdf} role="img" aria-label={`Invoice page ${number}`} />
    </div>
    <p className="sr-only">{pageText}</p>
  </div>;
}

export default function InvoicePaper({ details, items, total }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const fileName = "Invoice-" + details.invoiceNumber.trim().replace(/[^\p{L}\p{N}._-]+/gu, "-") + ".pdf";

  useEffect(() => {
    let active = true;
    let objectUrl;
    async function prepare() {
      const { invoicePdf } = await import("./invoice-pdf");
      if (!active) return;
      const blob = await invoicePdf(details, items).getBlob();
      if (!active) return;
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    }
    prepare().catch(error => {
      if (active) {
        console.error("Preparing invoice:", error);
        setError("The PDF could not be prepared. Try again.");
      }
    });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [details, items, attempt]);

  async function print() {
    const tab = window.open("", "_blank");
    if (!tab) { setError("Allow the print window to open, or use Download PDF."); return; }
    try {
      const { invoicePdf } = await import("./invoice-pdf");
      await invoicePdf(details, items).print(tab);
    } catch {
      tab.close();
      setError("The print window could not open. You can still download the PDF.");
    }
  }

  return <section className="invoice-review" aria-label="Invoice document">
    <div className="review-bar">
      <div className="review-meta"><span>Invoice {details.invoiceNumber}</span><strong>₹{total}</strong></div>
      <div className="review-actions">
        {url ? <a className="action" href={url} download={fileName}><Download size={17} />Download PDF</a>
          : <button className="action" disabled><Download size={17} />Download PDF</button>}
        <button className="add-item" disabled={!url} onClick={print}><Printer size={17} />Print</button>
      </div>
    </div>
    {error && <div role="alert" className="pdf-status">{error} {!url &&
      <button onClick={() => { setError(""); setAttempt(attempt + 1); }}>Retry</button>}</div>}
    {url ? <PaperViewer url={url} /> : !error && <p className="pdf-status" role="status">Preparing your invoice…</p>}
  </section>;
}
