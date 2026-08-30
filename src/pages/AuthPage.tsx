import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { AuthPanel } from "@/components/auth/AuthPanel";

const AuthPage = () => {
  const nextPath = (() => {
    const n = new URLSearchParams(window.location.search).get("next");
    return n && n.startsWith("/") && !n.startsWith("//") ? n : "/";
  })();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-md px-4">
          <AuthPanel nextPath={nextPath} />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AuthPage;
