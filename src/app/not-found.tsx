import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { GameOver } from "@/components/game-over";

// Root-level: menangkap URL yang sama sekali tidak cocok rute manapun.
// app/(site)/not-found.tsx hanya aktif untuk notFound() yang dipanggil
// dari dalam pohon route group (site) -- keduanya perlu ada.
export default function NotFound() {
  return (
    <>
      <Navbar />
      <GameOver />
      <Footer />
    </>
  );
}
