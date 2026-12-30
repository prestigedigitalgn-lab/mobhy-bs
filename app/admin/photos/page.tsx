"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
);
const stock = supabase.storage.from("photos");

const sections = [
  { dossier: "salon", titre: "Grande photo du salon (la plus récente s’affiche)" },
  { dossier: "galerie", titre: "Nos réalisations" },
];

// Réduit la photo avant l'envoi : plus rapide et sans données de localisation.
async function reduire(fichier: File): Promise<Blob> {
  const image = await createImageBitmap(fichier);
  const echelle = Math.min(1, 1600 / Math.max(image.width, image.height));
  const toile = document.createElement("canvas");
  toile.width = Math.round(image.width * echelle);
  toile.height = Math.round(image.height * echelle);
  toile.getContext("2d")!.drawImage(image, 0, 0, toile.width, toile.height);
  return new Promise((ok, echec) =>
    toile.toBlob((b) => (b ? ok(b) : echec(new Error("image illisible"))), "image/jpeg", 0.8),
  );
}

export default function Photos() {
  const [autorise, setAutorise] = useState<boolean | null>(null);
  const [photos, setPhotos] = useState<Record<string, string[]>>({});
  const [message, setMessage] = useState("");

  async function charger() {
    const role = await supabase.from("proprietaires").select("user_id").maybeSingle();
    if (role.error || !role.data) return setAutorise(false);

    const resultat: Record<string, string[]> = {};
    for (const { dossier } of sections) {
      const { data, error } = await stock.list(dossier, {
        sortBy: { column: "name", order: "desc" },
      });
      if (error) setMessage("Lecture impossible : " + error.message);
      resultat[dossier] = (data ?? []).filter((f) => f.id).map((f) => `${dossier}/${f.name}`);
    }
    setPhotos(resultat);
    setAutorise(true);
  }

  useEffect(() => {
    charger();
  }, []);

  async function ajouter(e: ChangeEvent<HTMLInputElement>, dossier: string) {
    const champ = e.target;
    const fichier = champ.files?.[0];
    if (!fichier) return;
    setMessage("Envoi en cours…");
    try {
      const image = await reduire(fichier);
      const { error } = await stock.upload(`${dossier}/${Date.now()}.jpg`, image, {
        contentType: "image/jpeg",
      });
      if (error) throw error;
      setMessage("Photo ajoutée.");
      await charger();
    } catch (erreur) {
      setMessage("Photo non envoyée : " + (erreur as Error).message);
    }
    champ.value = "";
  }

  async function supprimer(chemin: string) {
    if (!window.confirm("Supprimer cette photo ?")) return;
    const { data, error } = await stock.remove([chemin]);
    if (error || !data?.length) return setMessage("Suppression impossible.");
    setMessage("Photo supprimée.");
    await charger();
  }

  return (
    <div className="min-h-screen bg-[#0F1A12] text-[#FFFDF7]">
      <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
        <h1 className="text-2xl font-bold text-[#F5B800]">Mes photos</h1>
        {message && <p role="status" className="rounded-xl border border-[#F5B800] p-3">{message}</p>}
        {autorise === null && <p>Chargement…</p>}
        {autorise === false && <p>Connecte-toi d’abord dans l’espace privé.</p>}
        {autorise &&
          sections.map(({ dossier, titre }) => (
            <section key={dossier} className="flex flex-col gap-3 rounded-2xl bg-[#1C2A20] p-4">
              <h2 className="font-bold">{titre}</h2>
              <label className="flex flex-col gap-2">
                Ajouter une photo
                <input type="file" accept="image/*" onChange={(e) => ajouter(e, dossier)} />
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(photos[dossier] ?? []).map((chemin) => (
                  <div key={chemin} className="flex flex-col gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={stock.getPublicUrl(chemin).data.publicUrl} alt="" className="aspect-3/4 w-full rounded-xl object-cover" />
                    <button onClick={() => supprimer(chemin)} className="min-h-12 rounded-full border-2 border-white">
                      Supprimer
                    </button>
                  </div>
                ))}
              </div>
            </section>
          ))}
        <Link href="/admin" className="text-center underline">Retour à l’espace privé</Link>
        <Link href="/" className="text-center underline">Voir le site</Link>
      </main>
    </div>
  );
}
