import Image from "next/image";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "MOBHY BS | Coiffure et barbier pour hommes",
  description: "Mobhy Beauty and Shop : style, élégance et confiance.",
};

const prestations = ["Coupe simple", "Barbe", "Coupe et barbe"];
const bloc = "rounded-2xl bg-[#1C2A20] p-5";
const titre = "mb-3 text-2xl font-bold text-[#F5B800]";
const bouton =
  "flex min-h-12 items-center justify-center rounded-full px-4 font-bold";
const photo =
  "flex items-center justify-center rounded-2xl bg-[#2A3B2F] text-sm text-[#C5CFC4]";

export default function Accueil() {
  return (
    <div className="min-h-screen bg-[#0F1A12] text-[#FFFDF7]">
      <main className="mx-auto flex max-w-2xl flex-col gap-3 p-4">
        <header className="flex justify-center rounded-2xl bg-white p-2">
          <Image src="/logo.png" alt="MOBHY beauty and shop" width={2000} height={900}
            className="h-auto w-56" priority />
        </header>

        <section className="flex flex-col gap-4 py-5 text-center">
          <h1 className="text-4xl font-bold leading-tight text-[#F5B800]">
            Style, Élégance et Confiance
          </h1>
          <p>Coiffure et barbier pour hommes à MOBHY BS.</p>
          <div className={`${photo} aspect-4/3`}>Photo du salon</div>
          <a href="#contact" className={`${bouton} bg-[#F5B800] text-[#17211A]`}>
            Réserver ma coupe
          </a>
          <a href="#prestations" className={`${bouton} border-2 border-[#FFFDF7]`}>
            Voir les prestations
          </a>
        </section>

        <section id="prestations" className={bloc}>
          <h2 className={titre}>Nos prestations</h2>
          {prestations.map((nom) => (
            <div key={nom} className="flex justify-between gap-3 border-b border-[#35493A] py-4">
              <span className="font-bold">{nom}</span>
              <span className="text-[#C5CFC4]">Prix à venir</span>
            </div>
          ))}
        </section>

        <section className={bloc}>
          <h2 className={titre}>Nos réalisations</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className={`${photo} aspect-3/4`}>Coupe</div>
            <div className={`${photo} aspect-3/4`}>Barbe</div>
          </div>
        </section>

        <section className={bloc}>
          <h2 className={titre}>La boutique arrive bientôt</h2>
          <p>Produits cosmétiques et accessoires de beauté.</p>
        </section>

        <footer id="contact" className={`${bloc} flex flex-col gap-3`}>
          <h2 className={titre}>Nous trouver</h2>
          <a href="https://maps.app.goo.gl/QaFaYiLtnwp3Ap1B9" className={`${bouton} bg-[#F5B800] text-[#17211A]`}>
            Voir l’itinéraire sur Maps
          </a>
          <a href="https://www.facebook.com/share/1ANJu1jEEx/" className={`${bouton} border-2 border-white`}>
            Suivre sur Facebook
          </a>
          <p>Téléphone et WhatsApp : bientôt</p>
          <p>Horaires : bientôt</p>
        </footer>
      </main>
    </div>
  );
}
