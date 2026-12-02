import { connection } from "next/server";
import "@fontsource/tiro-devanagari-hindi/400.css";
import BillEditor from "./bill-editor";

export const metadata = { title: "New bill · Indian Ply Center" };

export default async function InvoicePage() {
  await connection();
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
  return <BillEditor today={today} />;
}
