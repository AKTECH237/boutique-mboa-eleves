// Boutique Mboa — catalogue, panier et commande
const produits = [
  { id: 1, nom: "Poivre blanc de Penja", categorie: "alimentation", prix: 2500, icone: "🌶️", couleur: "#fbe4d0" },
  { id: 2, nom: "Miel d'Oku", categorie: "alimentation", prix: 5000, icone: "🍯", couleur: "#fff0b8" },
  { id: 3, nom: "Café arabica de l'Ouest", categorie: "alimentation", prix: 3500, icone: "☕", couleur: "#ead8c8" },
  { id: 4, nom: "Chocolat noir de cacao", categorie: "alimentation", prix: 2000, icone: "🍫", couleur: "#e8d4cc" },
  { id: 5, nom: "Huile de palme rouge", categorie: "alimentation", prix: 1500, icone: "🌴", couleur: "#d9ecd6" },
  { id: 6, nom: "Sac en raphia", categorie: "artisanat", prix: 6500, icone: "👜", couleur: "#f2e4bf" },
  { id: 7, nom: "Tabouret bamoun sculpté", categorie: "artisanat", prix: 18000, icone: "🪑", couleur: "#e6d8c4" },
  { id: 8, nom: "Masque sculpté", categorie: "artisanat", prix: 12000, icone: "🎭", couleur: "#dde8d2" },
  { id: 9, nom: "Pagne Ankara (6 yards)", categorie: "artisanat", prix: 8000, icone: "🧵", couleur: "#cfe8e0" },
  { id: 10, nom: "Bracelet en perles", categorie: "artisanat", prix: 1500, icone: "📿", couleur: "#e2dcf4" },
  { id: 11, nom: "Beurre de karité", categorie: "beaute", prix: 2500, icone: "🧴", couleur: "#f4ecd8" },
  { id: 12, nom: "Savon noir", categorie: "beaute", prix: 1000, icone: "🧼", couleur: "#dce4ea" }
];
const nomsCategories = { alimentation: "Alimentation", artisanat: "Artisanat", beaute: "Beauté" };
const $ = id => document.getElementById(id);
let panier = JSON.parse(localStorage.getItem("boutique-mboa-panier") || "[]");
let categorieActive = "toutes";
let recherche = "";
let promotion = null;
const formaterPrix = n => Math.round(n).toLocaleString("fr-FR") + " FCFA";
const trouverProduit = id => produits.find(p => p.id === Number(id));
function sauvegarderPanier() {
  localStorage.setItem("boutique-mboa-panier", JSON.stringify(panier));
}
function compterArticles() {
  return panier.reduce((s, l) => s + l.quantite, 0);
}
function sousTotal() {
  return panier.reduce((s, l) => s + trouverProduit(l.id).prix * l.quantite, 0);
}
function montantReduction() {
  return promotion ? Math.round(sousTotal() * promotion.taux) : 0;
}
function calculerTotal() {
  return Math.max(0, sousTotal() - montantReduction());
}
function afficherCompteursFiltres() {
  $("filtres").querySelectorAll(".filtre").forEach(b => {
    const c = b.dataset.categorie;
    b.querySelector(".filtre__nombre").textContent =
      c === "toutes" ? produits.length : produits.filter(p => p.categorie === c).length;
  });
}
function afficherProduits() {
  const liste = produits.filter(p =>
    (categorieActive === "toutes" || p.categorie === categorieActive) &&
    (p.nom + " " + nomsCategories[p.categorie]).toLocaleLowerCase("fr").includes(recherche)
  );
  $("grille-produits").innerHTML = liste.length ? liste.map(p => `
    <article class="carte">
      <div class="carte__visuel" aria-hidden="true" style="background:${p.couleur}"><span class="carte__icone">${p.icone}</span></div>
      <div class="carte__corps"><p class="carte__categorie">${nomsCategories[p.categorie]}</p>
      <h3 class="carte__nom">${p.nom}</h3><div class="carte__bas">
      <span class="carte__prix">${formaterPrix(p.prix)}</span>
      <button class="bouton bouton--ajout" type="button" data-id="${p.id}"><span class="bouton__texte">Ajouter</span></button>
      </div></div></article>`).join("") : '<p class="message">Aucun produit ne correspond à votre recherche.</p>';
}
function afficherPanier() {
  $("liste-panier").innerHTML = panier.map(l => {
    const p = trouverProduit(l.id);
    return `<li class="ligne">
      <div class="ligne__vignette" style="background:${p.couleur}">${p.icone}</div>
      <div class="ligne__infos"><p class="ligne__nom">${p.nom}</p>
      <p class="ligne__detail">${formaterPrix(p.prix)} / unité</p>
      <div class="quantite"><button type="button" data-diminuer="${p.id}" aria-label="Diminuer">−</button>
      <strong>${l.quantite}</strong><button type="button" data-augmenter="${p.id}" aria-label="Augmenter">+</button></div></div>
      <div class="ligne__droite"><span class="ligne__total">${formaterPrix(p.prix * l.quantite)}</span>
      <button class="lien" type="button" data-retirer="${p.id}">Retirer</button></div></li>`;
  }).join("");
  $("panier-vide").hidden = panier.length > 0;
  $("bouton-vider").disabled = panier.length === 0;
  $("ouvrir-commande").disabled = panier.length === 0;
  $("total-panier").textContent = formaterPrix(calculerTotal());
  $("compteur-panier").textContent = compterArticles();
  $("ligne-reduction").hidden = !promotion || !panier.length;
  $("montant-reduction").textContent = "− " + formaterPrix(montantReduction());
}
function mettreAJourPanier() { sauvegarderPanier(); afficherPanier(); }
function ajouterAuPanier(id) {
  const ligne = panier.find(l => l.id === Number(id));
  ligne ? ligne.quantite++ : panier.push({ id: Number(id), quantite: 1 });
  mettreAJourPanier();
}
function modifierQuantite(id, delta) {
  const ligne = panier.find(l => l.id === Number(id));
  if (!ligne) return;
  ligne.quantite += delta;
  if (ligne.quantite <= 0) panier = panier.filter(l => l.id !== Number(id));
  if (!panier.length) annulerPromotion();
  mettreAJourPanier();
}
function retirerDuPanier(id) {
  panier = panier.filter(l => l.id !== Number(id));
  if (!panier.length) annulerPromotion();
  mettreAJourPanier();
}
function viderPanier() {
  panier = []; annulerPromotion(); mettreAJourPanier();
}
function annulerPromotion() {
  promotion = null;
  $("code-promo").value = "";
  $("message-promo").textContent = "";
}
function appliquerPromotion() {
  const code = $("code-promo").value.trim().toUpperCase();
  const codes = { MBOA10: 0.10, WELCOME15: 0.15 };
  if (!panier.length) {
    $("message-promo").textContent = "Ajoutez des produits avant d'appliquer un code.";
    return;
  }
  if (!codes[code]) {
    promotion = null;
    $("message-promo").textContent = "Code invalide. Essayez MBOA10 ou WELCOME15.";
  } else {
    promotion = { code, taux: codes[code] };
    $("message-promo").textContent = `Code ${code} appliqué : ${codes[code] * 100}% de réduction.`;
  }
  afficherPanier();
}
function ouvrirCommande() {
  $("section-commande").hidden = false;
  $("resume-commande").textContent = ` ${compterArticles()} article(s) — Total à payer : ${formaterPrix(calculerTotal())}`;
  $("section-commande").scrollIntoView({ behavior: "smooth", block: "center" });
}
$("filtres").addEventListener("click", e => {
  const b = e.target.closest("[data-categorie]");
  if (!b) return;
  categorieActive = b.dataset.categorie;
  $("filtres").querySelectorAll(".filtre").forEach(x => {
    x.classList.toggle("filtre--actif", x === b);
    x.setAttribute("aria-pressed", x === b ? "true" : "false");
  });
  afficherProduits();
});
$("recherche-produits").addEventListener("input", e => {
  recherche = e.target.value.trim().toLocaleLowerCase("fr");
  afficherProduits();
});
$("grille-produits").addEventListener("click", e => {
  const b = e.target.closest("[data-id]");
  if (!b) return;
  ajouterAuPanier(b.dataset.id);
  b.classList.add("bouton--ajoute");
  b.querySelector(".bouton__texte").textContent = "Ajouté";
  setTimeout(() => { if (b.isConnected) { b.classList.remove("bouton--ajoute"); b.querySelector(".bouton__texte").textContent = "Ajouter"; } }, 800);
});
$("liste-panier").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.augmenter) modifierQuantite(b.dataset.augmenter, 1);
  if (b.dataset.diminuer) modifierQuantite(b.dataset.diminuer, -1);
  if (b.dataset.retirer) retirerDuPanier(b.dataset.retirer);
});
$("bouton-vider").addEventListener("click", viderPanier);
$("appliquer-promo").addEventListener("click", appliquerPromotion);
$("ouvrir-commande").addEventListener("click", ouvrirCommande);
$("fermer-commande").addEventListener("click", () => { $("section-commande").hidden = true; });
$("form-commande").addEventListener("submit", e => {
  e.preventDefault();
  if (!panier.length) return;
  const donnees = new FormData(e.currentTarget);
  const numero = "MB-" + Date.now().toString().slice(-8);
  const details = [...donnees.entries()].map(([k,v]) => `${k}: ${v}`).join(" | ");
  $("confirmation-commande").textContent =
    `Commande ${numero} confirmée ! ${details}. Total : ${formaterPrix(calculerTotal())}. Ceci est une démonstration : aucun paiement réel n'a été effectué.`;
  viderPanier();
  e.currentTarget.reset();
});
afficherCompteursFiltres();
afficherProduits();
afficherPanier();
