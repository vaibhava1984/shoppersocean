import Header from "@/components/Header";
import Footer from "@/components/Footer";
import QuizWorldActivity from "@/components/QuizWorldActivity";
import { getCurrentUser } from "@/utils/auth/session";

export const metadata = {
  title: "Quiz World | Shoppers Ocean",
  description: "Explore the General Knowledge Quiz, Riddle Corner and Mystery Quiz on Shoppers Ocean.",
  alternates: { canonical: "https://shoppersocean.com/quiz-world" },
  openGraph: { type: "website", images: [{ url: "/api/share-preview/quizzes", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", images: ["/api/share-preview/quizzes"] },
};

export default async function QuizWorldPage() {
  const user = await getCurrentUser();
  return (
    <>
      <Header user={user} />
      <QuizWorldActivity userId={user?.id ?? null} />
      <Footer />
    </>
  );
}
