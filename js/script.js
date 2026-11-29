

function lirePanier() {
  var panier = [];
  var texte = localStorage.getItem("monPanier");
  if (texte == null || texte == "") {
    return panier;
  }
  var lignes = texte.split(";");
  for (var i = 0; i < lignes.length; i++) {
    var infos = lignes[i].split("|");
    var produit = {
      id: infos[0],
      nom: infos[1],
      prix: Number(infos[2]),
      image: infos[3],
      quantite: Number(infos[4])
    };
    panier.push(produit);
  }
  return panier;
}
function sauverPanier(panier) {
  var lignes = [];
  for (var i = 0; i < panier.length; i++) {
    var p = panier[i];
    lignes.push(p.id + "|" + p.nom + "|" + p.prix + "|" + p.image + "|" + p.quantite);
  }
  localStorage.setItem("monPanier", lignes.join(";"));
  afficherCompteur();
}
function calculerTotal(panier) {
  var total = 0;
  for (var i = 0; i < panier.length; i++) {
    total = total + panier[i].prix * panier[i].quantite;
  }
  return total;
}
function compterArticles(panier) {
  var nombre = 0;
  for (var i = 0; i < panier.length; i++) {
    nombre = nombre + panier[i].quantite;
  }
  return nombre;
}
function afficherCompteur() {
  document.getElementById("compteur").textContent = compterArticles(lirePanier());
}

var minuterie;
function afficherMessage(texte) {
  var message = document.getElementById("message");
  message.textContent = texte;
  message.classList.add("visible");
  clearTimeout(minuterie);
  minuterie = setTimeout(cacherMessage, 2000);
}
function cacherMessage() {
  document.getElementById("message").classList.remove("visible");
}



function ajouterAuPanier(bouton, quantite) {
  var panier = lirePanier();
  var id = bouton.getAttribute("data-id");
  var nom = bouton.getAttribute("data-nom");
  var trouve = false;
  for (var i = 0; i < panier.length; i++) {
    if (panier[i].id == id) {
      panier[i].quantite = panier[i].quantite + quantite;
      trouve = true;
    }
  }
  if (trouve == false) {
    var produit = {
      id: id,
      nom: nom,
      prix: Number(bouton.getAttribute("data-prix")),
      image: bouton.getAttribute("data-image"),
      quantite: quantite
    };
    panier.push(produit);
  }
  sauverPanier(panier);
  afficherMessage(nom + " ajouté au panier ✔");
  animerCompteur();
}
function animerCompteur() {
  var compteur = document.getElementById("compteur");
  compteur.classList.add("saut");
  setTimeout(function () {
    compteur.classList.remove("saut");
  }, 500);
}
function clicAjouter() {
  var quantite = 1;
  var parent = this.parentNode;

  if (parent.className == "achat") {
    quantite = Number(parent.getElementsByTagName("input")[0].value);
    if (quantite < 1 || quantite > 20 || quantite % 1 != 0) {
      afficherMessage("Choisissez une quantité entre 1 et 20");
      return;
    }
  }
  ajouterAuPanier(this, quantite);
}
var boutons = document.getElementsByClassName("ajouter");
for (var i = 0; i < boutons.length; i++) {
  boutons[i].addEventListener("click", clicAjouter);
}

var menuBouton = document.getElementById("menu-btn");
menuBouton.addEventListener("click", function () {
  var menu = document.getElementById("menu");
  menu.classList.toggle("ouvert");
});

function enleverAccents(texte) {
  texte = texte.toLowerCase();
  texte = texte.replace(/é/g, "e");
  texte = texte.replace(/è/g, "e");
  return texte;
}
function filtrer() {
  var mot = enleverAccents(document.getElementById("recherche").value);
  var categorie = document.getElementById("categorie").value;
  var cartes = document.getElementsByClassName("carte");
  var visibles = 0;
  for (var i = 0; i < cartes.length; i++) {
    var nom = enleverAccents(cartes[i].getAttribute("data-nom"));
    var cat = cartes[i].getAttribute("data-categorie");
    if (nom.indexOf(mot) != -1 && (categorie == "toutes" || categorie == cat)) {
      cartes[i].hidden = false;
      visibles++;
    } else {
      cartes[i].hidden = true;
    }
  }
  document.getElementById("aucun").hidden = visibles > 0;
  animerApparition();
}
var filtres = document.getElementById("filtres");
if (filtres != null) {
  document.getElementById("recherche").addEventListener("input", filtrer);
  document.getElementById("categorie").addEventListener("change", filtrer);
  filtres.addEventListener("submit", function (e) {
    e.preventDefault();
  });

  if (window.location.search.indexOf("?categorie=") == 0) {
    var choix = window.location.search.replace("?categorie=", "");
    document.getElementById("categorie").value = choix;
  }
}

var fiches = document.getElementsByClassName("fiche");
if (fiches.length > 0) {
  var numero = window.location.search.replace("?id=", "");
  var choisi = document.getElementById("produit-" + numero);
  if (choisi != null) {
    for (var i = 0; i < fiches.length; i++) {
      fiches[i].hidden = true;
    }
    choisi.hidden = false;
  }
}

function creerElement(balise, classe, texte) {
  var element = document.createElement(balise);
  element.className = classe;
  element.textContent = texte;
  return element;
}
function creerLigne(produit) {
  var ligne = creerElement("li", "ligne", "");
  ligne.setAttribute("data-id", produit.id);
  var image = document.createElement("img");
  image.src = produit.image;
  image.alt = produit.nom;
  ligne.appendChild(image);
  var infos = document.createElement("div");
  infos.appendChild(creerElement("h2", "ligne-nom", produit.nom));
  infos.appendChild(creerElement("p", "ligne-prix", produit.prix + " DT"));
  ligne.appendChild(infos);
  var zone = creerElement("div", "compteur", "");
  var moins = creerElement("button", "moins", "−");
  var quantite = creerElement("span", "ligne-quantite", produit.quantite);
  var plus = creerElement("button", "plus", "+");
  moins.addEventListener("click", clicMoins);
  plus.addEventListener("click", clicPlus);
  zone.appendChild(moins);
  zone.appendChild(quantite);
  zone.appendChild(plus);
  ligne.appendChild(zone);
  var sousTotal = produit.prix * produit.quantite;
  ligne.appendChild(creerElement("p", "ligne-sous-total", "Sous-total : " + sousTotal + " DT"));
  var supprimer = creerElement("button", "supprimer", "Supprimer");
  supprimer.addEventListener("click", clicSupprimer);
  ligne.appendChild(supprimer);
  return ligne;
}
function afficherPanier() {
  var liste = document.getElementById("liste-panier");
  var panier = lirePanier();
  // Vider la liste
  while (liste.firstChild) {
    liste.removeChild(liste.firstChild);
  }
  for (var i = 0; i < panier.length; i++) {
    liste.appendChild(creerLigne(panier[i]));
  }
  document.getElementById("panier-vide").hidden = panier.length > 0;
  document.getElementById("panier-contenu").hidden = panier.length == 0;
  document.getElementById("nb-articles").textContent = compterArticles(panier);
  document.getElementById("total").textContent = calculerTotal(panier) + " DT";
}
function changerQuantite(id, difference) {
  var panier = lirePanier();
  for (var i = 0; i < panier.length; i++) {
    if (panier[i].id == id && panier[i].quantite + difference >= 1) {
      panier[i].quantite = panier[i].quantite + difference;
    }
  }
  sauverPanier(panier);
  afficherPanier();
}

function clicPlus() {
  var ligne = this.parentNode.parentNode;
  changerQuantite(ligne.getAttribute("data-id"), 1);
}
function clicMoins() {
  var ligne = this.parentNode.parentNode;
  changerQuantite(ligne.getAttribute("data-id"), -1);
}
function clicSupprimer() {
  var ligne = this.parentNode;
  var id = ligne.getAttribute("data-id");
  ligne.classList.add("sortie");
  setTimeout(function () {
    supprimerProduit(id);
  }, 350);
}
function supprimerProduit(id) {
  var panier = lirePanier();
  var nouveau = [];
  for (var i = 0; i < panier.length; i++) {
    if (panier[i].id != id) {
      nouveau.push(panier[i]);
    }
  }
  sauverPanier(nouveau);
  afficherPanier();
}
if (document.getElementById("liste-panier") != null) {
  afficherPanier();
}
var champs = ["nom", "prenom", "email", "telephone", "adresse", "ville", "codepostal"];
function verifierChamp(id) {
  var champ = document.getElementById(id);
  var valeur = champ.value.trim();
  var message = "";
  if (id == "nom" || id == "prenom") {
    if (!/^[A-Za-zÀ-ÿ' -]{2,}$/.test(valeur)) {
      message = "Entrez au moins 2 lettres.";
    }
  } else if (id == "email") {
    if (valeur.indexOf("@") < 1 || valeur.lastIndexOf(".") < valeur.indexOf("@") + 2 || valeur.lastIndexOf(".") > valeur.length - 3 || valeur.indexOf(" ") != -1) {
      message = "Adresse e-mail invalide.";
    }
  } else if (id == "telephone") {
    if (!/^[0-9]{8}$/.test(valeur.replace(/ /g, ""))) {
      message = "Le téléphone doit contenir 8 chiffres.";
    }
  } else if (id == "adresse") {
    if (valeur.length < 8) {
      message = "Adresse trop courte (8 caractères minimum).";
    }
  } else if (id == "ville") {
    if (valeur.length < 2) {
      message = "Entrez votre ville.";
    }
  } else if (id == "codepostal") {
    if (!/^[0-9]{4}$/.test(valeur)) {
      message = "Le code postal doit contenir 4 chiffres.";
    }
  }

  champ.nextElementSibling.textContent = message;
  if (message == "") {
    champ.classList.add("valide");
    champ.classList.remove("invalide");
    return true;
  } else {
    champ.classList.add("invalide");
    champ.classList.remove("valide");
    return false;
  }
}

function lireChoix(nom) {
  var radios = document.getElementsByName(nom);
  for (var i = 0; i < radios.length; i++) {
    if (radios[i].checked) {
      return radios[i].value;
    }
  }
  return "";
}
function verifierChoix(nom) {
  var erreur = document.getElementById("erreur-" + nom);
  if (lireChoix(nom) == "") {
    erreur.textContent = "Choisissez une option.";
    return false;
  }
  erreur.textContent = "";
  return true;
}
function afficherMontants() {
  var sousTotal = calculerTotal(lirePanier());
  var frais = 0;
  if (sousTotal > 0) {
    frais = Number(lireChoix("livraison"));
  }
  document.getElementById("sous-total").textContent = sousTotal + " DT";
  document.getElementById("frais").textContent = frais + " DT";
  document.getElementById("total-commande").textContent = (sousTotal + frais) + " DT";
}
function validerFormulaire(e) {
  e.preventDefault(); 
  var correct = true;
  for (var i = 0; i < champs.length; i++) {
    if (verifierChamp(champs[i]) == false) {
      correct = false;
    }
  }
  if (verifierChoix("livraison") == false) {
    correct = false;
  }
  if (verifierChoix("paiement") == false) {
    correct = false;
  }
  if (lirePanier().length == 0) {
    document.getElementById("erreur-panier").textContent = "Votre panier est vide : ajoutez un produit avant de commander.";
    correct = false;
  } else {
    document.getElementById("erreur-panier").textContent = "";
  }
  if (correct) {
    document.getElementById("client").textContent = document.getElementById("prenom").value;
    document.getElementById("formulaire").hidden = true;
    document.getElementById("confirmation").hidden = false;
    sauverPanier([]);
  } else {
    afficherMessage("Veuillez corriger les erreurs");
  }
}
var formulaire = document.getElementById("formulaire");
if (formulaire != null) {
  formulaire.addEventListener("submit", validerFormulaire);
  formulaire.addEventListener("change", afficherMontants);
  for (var i = 0; i < champs.length; i++) {
    document.getElementById(champs[i]).addEventListener("blur", function () {
      verifierChamp(this.id);
    });
  }
  afficherMontants();
}

function animerApparition() {
  var elements = document.getElementsByClassName("apparition");
  for (var i = 0; i < elements.length; i++) {
    if (elements[i].getBoundingClientRect().top < window.innerHeight) {
      elements[i].classList.remove("cache");
    }
  }
}
var elements = document.getElementsByClassName("apparition");
for (var i = 0; i < elements.length; i++) {
  elements[i].classList.add("cache");
}
window.addEventListener("scroll", animerApparition);

if (filtres != null) {
  filtrer();
}
setTimeout(animerApparition, 100);
afficherCompteur();
