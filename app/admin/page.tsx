"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
);

type Prestation = { id: number; nom: string; prix_gnf: number | null; visible: boolean };
type Infos = { telephone: string | null; whatsapp: string | null; email: string | null; horaires: string | null };
type Etat = "chargement" | "deconnecte" | "refuse" | "ok";

const champ = "min-h-12 w-full rounded-xl bg-[#FFFDF7] px-3 text-[#17211A]";
const bouton = "min-h-12 rounded-full bg-[#F5B800] px-4 font-bold text-[#17211A]";
const bloc = "flex flex-col gap-3 rounded-2xl bg-[#1C2A20] p-4";

export default function Admin() {
  const [etat, setEtat] = useState<Etat>("chargement");
  const [liste, setListe] = useState<Prestation[]>([]);
  const [message, setMessage] = useState("");
  const [infos, setInfos] = useState<Infos | null>(null);

  async function charger() {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return setEtat("deconnecte");

    const role = await supabase.from("proprietaires").select("user_id").maybeSingle();
    if (role.error || !role.data) return setEtat("refuse");

    const resultat = await supabase
      .from("prestations")
      .select("id,nom,prix_gnf,visible")
      .order("id");
    if (resultat.error) setMessage("Lecture impossible : " + resultat.error.message);
    else setListe(resultat.data);

    const contact = await supabase.from("infos").select("telephone,whatsapp,email,horaires").single();
    if (contact.error) setMessage("Contacts illisibles : " + contact.error.message);
    else setInfos(contact.data);
    setEtat("ok");
  }

  useEffect(() => {
    charger();
  }, []);

  async function connexion(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const saisie = new FormData(e.currentTarget);
    setMessage("");
    const { error } = await supabase.auth.signInWithPassword({
      email: String(saisie.get("email")),
      password: String(saisie.get("motdepasse")),
    });
    if (error) setMessage("Connexion refusée : vérifie l’e-mail et le mot de passe.");
    else await charger();
  }

  async function enregistrer(e: FormEvent<HTMLFormElement>, id?: number) {
    e.preventDefault();
    const formulaire = e.currentTarget;
    const saisie = new FormData(formulaire);
    const nom = String(saisie.get("nom")).trim();
    const prix = String(saisie.get("prix")).replace(/\s/g, "");
    if (!nom || (prix && !/^\d+$/.test(prix))) {
      return setMessage("Écris un nom, et le prix en chiffres seulement.");
    }
    const ligne = {
      nom,
      prix_gnf: prix ? Number(prix) : null,
      visible: saisie.get("visible") === "on",
    };
    const requete = id
      ? supabase.from("prestations").update(ligne).eq("id", id)
      : supabase.from("prestations").insert(ligne);
    const { data, error } = await requete.select();
    if (error || !data?.length) {
      return setMessage("Non enregistré : " + (error?.message ?? "accès refusé"));
    }
    setMessage(`« ${nom} » est enregistré.`);
    if (!id) formulaire.reset();
    await charger();
  }

  async function enregistrerInfos(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const saisie = new FormData(e.currentTarget);
    const lire = (nom: string) => String(saisie.get(nom)).trim() || null;
    const { data, error } = await supabase
      .from("infos")
      .update({
        telephone: lire("telephone"),
        whatsapp: lire("whatsapp"),
        email: lire("email"),
        horaires: lire("horaires"),
      })
      .eq("id", 1)
      .select();
    if (error || !data?.length) {
      return setMessage("Non enregistré : " + (error?.message ?? "accès refusé"));
    }
    setMessage("Les contacts sont enregistrés.");
    await charger();
  }

  async function deconnexion() {
    await supabase.auth.signOut();
    setMessage("");
    setListe([]);
    setEtat("deconnecte");
  }

  function fiche(p?: Prestation) {
    return (
      <form key={p?.id ?? "nouvelle"} onSubmit={(e) => enregistrer(e, p?.id)} className={bloc}>
        <label>Nom
          <input name="nom" defaultValue={p?.nom} required className={champ} />
        </label>
        <label>Prix (GNF)
          <input name="prix" inputMode="numeric" defaultValue={p?.prix_gnf ?? ""} className={champ} />
        </label>
        <label className="flex items-center gap-2">
          <input name="visible" type="checkbox" defaultChecked={p?.visible ?? true} className="h-5 w-5" />
          Visible sur le site
        </label>
        <button className={bouton}>{p ? "Enregistrer" : "Ajouter"}</button>
      </form>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F1A12] text-[#FFFDF7]">
      <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
        <h1 className="text-2xl font-bold text-[#F5B800]">MOBHY BS, espace privé</h1>
        {message && <p role="status" className="rounded-xl border border-[#F5B800] p-3">{message}</p>}

        {etat === "chargement" && <p>Chargement…</p>}

        {etat === "deconnecte" && (
          <form onSubmit={connexion} className={bloc}>
            <label>E-mail
              <input name="email" type="email" required className={champ} />
            </label>
            <label>Mot de passe
              <input name="motdepasse" type="password" required className={champ} />
            </label>
            <button className={bouton}>Se connecter</button>
          </form>
        )}

        {etat === "refuse" && <p>Ce compte n’a pas accès à cet espace.</p>}

        {etat === "ok" && (
          <>
            <Link href="/admin/photos" className={`${bouton} flex items-center justify-center`}>
              Gérer mes photos
            </Link>
            <h2 className="text-xl font-bold">Prestations et prix</h2>
            {liste.map((p) => fiche(p))}
            <h2 className="text-xl font-bold">Nouvelle prestation</h2>
            {fiche()}
            {infos && (
              <form onSubmit={enregistrerInfos} className={bloc}>
                <h2 className="text-xl font-bold">Contacts et horaires</h2>
                <label>Numéros à contacter (séparés par une virgule)
                  <input name="telephone" defaultValue={infos.telephone ?? ""} className={champ} />
                </label>
                <label>Numéro WhatsApp
                  <input name="whatsapp" inputMode="tel" defaultValue={infos.whatsapp ?? ""} className={champ} />
                </label>
                <label>E-mail de contact
                  <input name="email" type="email" defaultValue={infos.email ?? ""} className={champ} />
                </label>
                <label>Jours et heures d’ouverture
                  <input name="horaires" defaultValue={infos.horaires ?? ""} className={champ} />
                </label>
                <button className={bouton}>Enregistrer les contacts</button>
              </form>
            )}
          </>
        )}

        {(etat === "ok" || etat === "refuse") && (
          <button onClick={deconnexion} className="min-h-12 rounded-full border-2 border-white">
            Se déconnecter
          </button>
        )}
        <Link href="/" className="text-center underline">Voir le site</Link>
      </main>
    </div>
  );
}
