"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, FileText, Plus, Printer, Trash2 } from "lucide-react";
import ShopHeader from "@/components/shop-header";
import InvoicePaper from "./invoice-paper";
import { billTotals, linePaise, money } from "./amounts";

const blankItem = (id) => ({ id, description: "", quantity: "1", unit: "Pcs", price: "" });

function Field({ label, ...props }) {
  return <label className="field"><span>{label}</span><input {...props} /></label>;
}

export default function BillEditor({ today }) {
  const [details, setDetails] = useState({
    invoiceDate: today, invoiceNumber: "", gstin: "09BIHPA4413K1ZE", clientName: "", clientInfo: "",
  });
  const [items, setItems] = useState([blankItem(0)]);
  const [review, setReview] = useState(false);
  const nextId = useRef(1);
  const heading = useRef(null);
  const previewFrame = useRef(null);
  const totals = billTotals(items);

  useEffect(() => {
    if (!review) return;
    heading.current.focus();
    const previousTitle = document.title;
    document.title = "Invoice " + details.invoiceNumber + " · Indian Ply Center";
    const frame = previewFrame.current;
    const resize = () => frame.style.setProperty("--paper-zoom", Math.min(1, frame.clientWidth / (210 * 96 / 25.4)));
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(frame);
    return () => {
      observer.disconnect();
      document.title = previousTitle;
    };
  }, [review, details.invoiceNumber]);

  function detail(key) {
    return { value: details[key], onChange: (event) => {
      const value = event.target.value;
      setDetails(current => ({ ...current, [key]: value }));
    } };
  }

  function itemField(id, key, value) {
    setItems(current => current.map(item => item.id === id ? { ...item, [key]: value } : item));
  }

  function addItem() {
    const item = blankItem(nextId.current++);
    flushSync(() => setItems(current => [...current, item]));
    document.getElementById("description-" + item.id)?.focus();
  }

  function openPreview(event) {
    event.preventDefault();
    setReview(true);
    window.scrollTo(0, 0);
  }

  function editBill() {
    flushSync(() => setReview(false));
    heading.current?.focus();
  }

  async function printBill() {
    await document.fonts.ready;
    window.print();
  }

  return (
    <div className="billing">
      <div className="screen-only"><ShopHeader /></div>
      <main className="shell bill-main">
        <div className="screen-only">
          {review ? <button className="back-link" onClick={editBill}><ArrowLeft size={15} />Edit bill</button>
            : <Link href="/" className="back-link"><ArrowLeft size={15} />Shop home</Link>}
          <div className="bill-title">
            <div><p className="eyebrow"><span />Billing desk</p>
              <h1 ref={heading} tabIndex={-1}>{review ? "Invoice preview" : "New bill"}</h1>
            </div>
            {review && <button className="action" onClick={printBill}><Printer size={17} />Print / Save PDF</button>}
          </div>
        </div>
        {review ? (
          <div className="preview-frame" ref={previewFrame}><InvoicePaper details={details} items={items} totals={totals} /></div>
        ) : (
          <form className="bill-grid" onSubmit={openPreview}>
            <div className="editor-panels">
              <section className="panel">
                <h2>Invoice details</h2>
                <div className="details-grid">
                  <Field label="Invoice number" placeholder="e.g. 1024" required pattern=".*\S.*" maxLength={24} {...detail("invoiceNumber")} />
                  <Field label="Invoice date" type="date" required {...detail("invoiceDate")} />
                  <Field label="Shop GSTIN" required pattern="[0-9A-Z]{15}" title="Enter the 15-character shop GSTIN" maxLength={15} {...detail("gstin")} />
                </div>
              </section>
              <section className="panel">
                <h2>Bill to</h2>
                <div className="customer-grid">
                  <Field label="Customer name" required pattern=".*\S.*" maxLength={75} placeholder="Customer or business name" {...detail("clientName")} />
                  <label className="field"><span>Address / mobile <small>(optional)</small></span><textarea rows="2" maxLength={180} {...detail("clientInfo")} /></label>
                </div>
              </section>
              <section className="panel">
                <h2>Line items</h2>
                <p className="panel-note">Enter rates inclusive of 18% GST.</p>
                {items.map((item, index) => (
                  <fieldset className="item" key={item.id}>
                    <legend className="sr-only">Item {index + 1}</legend>
                    <div className="item-head"><strong>Item {index + 1}</strong>
                      <button type="button" className="remove" aria-label={`Remove item ${index + 1}`} disabled={items.length === 1}
                        onClick={() => setItems(current => current.filter(row => row.id !== item.id))}><Trash2 size={16} /></button>
                    </div>
                    <Field id={`description-${item.id}`} label="Description" required pattern=".*\S.*" maxLength={85} placeholder="e.g. 18 mm waterproof plywood"
                      value={item.description} onChange={e => itemField(item.id, "description", e.target.value)} />
                    <div className="line-values">
                      <Field label="Quantity" type="number" required min="0.001" max="99999" step="0.001" value={item.quantity} onChange={e => itemField(item.id, "quantity", e.target.value)} />
                      <Field label="Unit" list="units" required pattern=".*\S.*" maxLength={8} value={item.unit} onChange={e => itemField(item.id, "unit", e.target.value)} />
                      <Field label="Rate (₹)" type="number" required min="0.01" max="999999" step="0.01" placeholder="0.00" value={item.price} onChange={e => itemField(item.id, "price", e.target.value)} />
                    </div>
                    <div className="line-total">Line amount <strong>₹{money(linePaise(item))}</strong></div>
                  </fieldset>
                ))}
                <datalist id="units">{["Pcs", "Sheet", "Sq ft", "Ft", "Box", "Kg"].map(unit => <option value={unit} key={unit} />)}</datalist>
                <button type="button" className="add-item" onClick={addItem}><Plus size={16} />Add item</button>
              </section>
            </div>
            <aside className="panel summary">
              <div className="summary-heading"><FileText size={20} /><h2>Bill summary</h2></div>
              <p className="summary-count">{items.length} line {items.length === 1 ? "item" : "items"}</p>
              <dl>
                {[["Taxable value", totals.taxable], ["CGST (9%)", totals.cgst], ["SGST (9%)", totals.sgst]].map(([label, value]) =>
                  <div key={label}><dt>{label}</dt><dd>₹{money(value)}</dd></div>)}
                <div className="grand-total"><dt>Total</dt><dd>₹{money(totals.total)}</dd></div>
              </dl>
              <button className="action" type="submit"><Eye size={18} />Review bill<ArrowRight size={16} /></button>
              <p className="summary-note">Review the A4 invoice before printing or saving a PDF.</p>
            </aside>
          </form>
        )}
      </main>
    </div>
  );
}
