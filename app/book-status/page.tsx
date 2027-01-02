import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BookStatusClient from "./BookStatusClient";

export default function BookStatusPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header />
      <BookStatusClient />
      <Footer />
    </div>
  );
}
