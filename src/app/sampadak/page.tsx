import type { Metadata } from "next";
import { AdminApp } from "./AdminApp";
import "./admin.css";

export const metadata: Metadata = {
  title: "Wedding Site Editor",
  robots: { index: false, follow: false, nocache: true },
};

/** Local content editor. Static shell; all data comes from /api/admin/* in the browser. */
export default function AdminPage() {
  return <AdminApp />;
}
