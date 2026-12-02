import pdfMake from "pdfmake/build/pdfmake";
import { amountInWords, billTotals, linePaise, money } from "./amounts";

const ink = "#182d26";
const muted = "#53615a";
const grid = {
  hLineWidth: () => 0.6, vLineWidth: () => 0.6,
  hLineColor: () => "#64736b", vLineColor: () => "#64736b",
  paddingLeft: () => 6, paddingRight: () => 6,
  paddingTop: () => 3, paddingBottom: () => 3,
};
const label = text => ({ text, fontSize: 8, color: muted, bold: true });
const right = text => ({ text, alignment: "right" });

function invoiceDefinition(details, items) {
  const { invoiceNumber, invoiceDate, gstin, clientName, clientInfo } = details;
  const { total, taxable, cgst, sgst } = billTotals(items);
  const headers = ["Sr.", "Description", "Qty / unit", "Rate (₹)", "Amount (₹)"];
  const columns = ["6%", "47%", "15%", "14%", "18%"];
  const numericRow = (description, amount) => [description, right(money(amount))];
  return {
    info: { title: "Invoice " + invoiceNumber, author: "Indian Ply Center" },
    pageSize: "A4",
    pageMargins: [30, 31, 30, 37],
    defaultStyle: { font: "Shop", fontSize: 9, color: "#1c2620", lineHeight: 1.02 },
    footer: (page, count) => ({
      columns: [{ text: "Invoice " + invoiceNumber }, right("Page " + page + " of " + count)],
      margin: [30, 9, 30, 0], fontSize: 8, color: muted,
    }),
    content: [
      {
        columns: [
          { width: "*", stack: [
            { text: "इंडियन प्लाई सेन्टर", bold: true, fontSize: 24, color: ink },
            { text: "ग्लास एवं एल्युमिनियम", fontSize: 12 },
            { text: "निकट सोहनपार ढाला, रतसिया रोड, भाटपार रानी (देवरिया)", fontSize: 9 },
          ] },
          { width: 163, alignment: "right", stack: [
            { text: "TAX INVOICE", bold: true, fontSize: 16, color: ink },
            { text: "Original for recipient", fontSize: 8, color: muted },
            { text: "GSTIN  " + gstin, margin: [0, 6, 0, 0] },
            { text: "Mob.  9565246252" },
          ] },
        ], columnGap: 14, margin: [0, 0, 0, 12],
      },
      {
        table: { widths: ["70%", "30%"], body: [[
          { stack: [label("BILL TO"), { text: clientName.trim(), bold: true, fontSize: 11 }, { text: clientInfo.trim() }] },
          { stack: [label("INVOICE NUMBER"), { text: invoiceNumber.trim(), bold: true }, { text: "Date  " + invoiceDate, fontSize: 9 }] },
        ]] }, layout: grid, margin: [0, 0, 0, 10],
      },
      {
        table: {
          widths: columns, headerRows: 1, keepWithHeaderRows: 1, dontBreakRows: true,
          body: [
            headers.map((text, i) => ({ text, bold: true, color: ink, fillColor: "#e7ede9", alignment: i >= 3 ? "right" : "left" })),
            ...items.map((item, i) => [String(i + 1), item.description.trim(), item.quantity + " " + item.unit.trim(),
              right(money(Math.round(Number(item.price) * 100))), right(money(linePaise(item)))]),
          ],
        }, layout: grid,
      },
      { unbreakable: true, stack: [
        {
          margin: [0, 8, 0, 0],
          table: { widths: ["*", 170], body: [[
            { stack: [label("AMOUNT IN WORDS"), { text: amountInWords(total), bold: true, margin: [0, 1, 0, 5] },
              label("BANK DETAILS"), "HDFC Bank · Bhatpar Rani", "A/C  50200060495532", "IFSC  HDFC0007638"] },
            { table: { widths: ["auto", "*"], body: [
              numericRow("Taxable value", taxable), numericRow("CGST 9%", cgst), numericRow("SGST 9%", sgst),
              [{ text: "Total", bold: true, fillColor: "#e7ede9" }, { ...right("₹ " + money(total)), bold: true, fillColor: "#e7ede9" }],
            ] }, layout: "noBorders" },
          ]] }, layout: grid,
        },
        {
          margin: [0, 6, 0, 0], stack: [
            { text: "नोट: दरवाजा, प्लाई बोर्ड, सनमाईका, शीशा, एल्युमिनियम, किचन बास्केट, लॉक, कब्ज़ा, सिटकिनी, मुठिया, स्क्रू, पर्दा पाईप इत्यादि मिलता है।", fontSize: 8, color: muted },
            { columns: ["Customer signature", right("For Indian Ply Center · Authorized signatory")], margin: [0, 24, 0, 0], fontSize: 8 },
          ],
        },
      ] },
    ],
  };
}

export function invoicePdf(details, items) {
  const base = window.location.origin + "/fonts/NotoSansDevanagari-";
  pdfMake.setFonts({ Shop: { normal: base + "Regular.ttf", bold: base + "Bold.ttf" } });
  pdfMake.setUrlResourceCaching(true);
  return pdfMake.createPdf(invoiceDefinition(details, items));
}
