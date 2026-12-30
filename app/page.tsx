import Image from "next/image";
import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";

export const metadata: Metadata = {
  title: "MOBHY BS | Coiffure et barbier pour hommes",
  description: "Mobhy Beauty and Shop : style, élégance et confiance.",
};

type Prestation = { id: number; nom: string; prix_gnf: number | null };

async function lirePrestations(): Promise<Prestation[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !cle) return [];
  try {
    const reponse = await fetch(
      `${url}/rest/v1/prestations?select=id,nom,prix_gnf&order=id`,
      { headers: { apikey: cle }, cache: "no-store" },
    );
    return reponse.ok ? await reponse.json() : [];
  } catch {
    return [];
  }
}
const bloc = "rounded-2xl bg-[#1C2A20] p-5";
const titre = "mb-3 text-2xl font-bold text-[#F5B800]";
const bouton =
  "flex min-h-12 items-center justify-center rounded-full px-4 font-bold";
const photo =
  "flex items-center justify-center rounded-2xl bg-[#2A3B2F] text-sm text-[#C5CFC4]";

type Infos = { telephone: string | null; whatsapp: string | null; email: string | null; horaires: string | null };

async function lireInfos(): Promise<Infos | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !cle) return null;
  try {
    const reponse = await fetch(
      `${url}/rest/v1/infos?select=telephone,whatsapp,email,horaires`,
      { headers: { apikey: cle }, cache: "no-store" },
    );
    return reponse.ok ? ((await reponse.json())[0] ?? null) : null;
  } catch {
    return null;
  }
}

function numeroWhatsapp(saisie: string) {
  const chiffres = saisie.replace(/\D/g, "").replace(/^00/, "");
  return chiffres.length === 9 ? "224" + chiffres : chiffres;
}

async function lirePhotos(dossier: string): Promise<string[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !cle) return [];
  const stock = createClient(url, cle).storage.from("photos");
  const { data } = await stock.list(dossier, { limit: 12, sortBy: { column: "name", order: "desc" } });
  return (data ?? [])
    .filter((f) => f.id)
    .map((f) => stock.getPublicUrl(`${dossier}/${f.name}`).data.publicUrl);
}

export default async function Accueil() {
  const [salon] = await lirePhotos("salon");
  const galerie = await lirePhotos("galerie");
  const prestations = await lirePrestations();
  const infos = await lireInfos();
  const numeros = (infos?.telephone ?? "").split(/[,;\/]/).map((n) => n.trim()).filter(Boolean);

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
          {salon ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={salon} alt="Le salon MOBHY BS" className="aspect-4/3 w-full rounded-2xl object-cover" />
          ) : (
            <div className={`${photo} aspect-4/3`}>Photo du salon</div>
          )}
          <a href="#contact" className={`${bouton} bg-[#F5B800] text-[#17211A]`}>
            Réserver ma coupe
          </a>
          <a href="#prestations" className={`${bouton} border-2 border-[#FFFDF7]`}>
            Voir les prestations
          </a>
        </section>

        <section id="prestations" className={bloc}>
          <h2 className={titre}>Nos prestations</h2>
          {prestations.length === 0 && <p>Tarifs bientôt disponibles.</p>}
          {prestations.map((p) => (
            <div key={p.id} className="flex justify-between gap-3 border-b border-[#35493A] py-4">
              <span className="font-bold">{p.nom}</span>
              <span className="text-[#C5CFC4]">
                {p.prix_gnf === null ? "Prix à venir" : `${p.prix_gnf.toLocaleString("fr-FR")} GNF`}
              </span>
            </div>
          ))}
        </section>

        <section className={bloc}>
          <h2 className={titre}>Nos réalisations</h2>
          {galerie.length === 0 && <p>Photos bientôt disponibles.</p>}
          <div className="grid grid-cols-2 gap-3">
            {galerie.map((adresse) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={adresse} src={adresse} alt="Réalisation MOBHY BS" className="aspect-3/4 w-full rounded-2xl object-cover" />
            ))}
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
          {infos?.whatsapp && (
            <a href={`https://wa.me/${numeroWhatsapp(infos.whatsapp)}`} className={`${bouton} bg-[#1B5E20] text-white`}>
              Écrire sur WhatsApp
            </a>
          )}
          {numeros.map((n) => (
            <a key={n} href={`tel:${n.replace(/\s/g, "")}`} className={`${bouton} border-2 border-white`}>
              Appeler le {n}
            </a>
          ))}
          {infos?.email && (
            <a href={`mailto:${infos.email}`} className="break-all text-center underline">
              {infos.email}
            </a>
          )}
          <p>Horaires : {infos?.horaires ?? "bientôt"}</p>
        </footer>
      </main>
    </div>
  );
}
