// ----- DONNEES----//
let clientEnCoursDedition = null;
let dernierClientCree = null; 
let articlesTemporaires = [];
let articlesEnEdition = [];

//Tableau qui contiendra tous les clients de la boutique
const donneesSauvegardees = localStorage.getItem("clientsSamuelShopping");
const clients= donneesSauvegardees
    ? JSON.parse(donneesSauvegardees)
    : [
    {
        id: "c1",
        nom: "Foudama Felixe Jacques",
        telephone: "+237 655552805",
        photo: null,
        avanceActive : {
            articles: [
                {nom: "Pantalon Jeans", prix: 8000},
                {nom: "Ceinture en cuire", prix: 4000}
            ],
            versements: [
                { date: "2026-07-05", montant: 12000}
            ]
        }
    }
];
//capture photo clients

let photoTemporaire = null;
const inputPhoto = document.getElementById("input-photo");
const apercuPhoto = document.getElementById("apercu-photo");


inputPhoto.addEventListener("change", function(){
    const fichier = inputPhoto.files[0];

    if(!fichier){
        return;
    }
    const lecteur = new FileReader();

    lecteur.onload = function(){
        photoTemporaire = lecteur.result;
        apercuPhoto.src = photoTemporaire;
        apercuPhoto.style.display = "block";
    };

    lecteur.readAsDataURL(fichier);
});


//--------- FONCTION DE CALCUL ---------

//Calcule le total d'une avance (somme des prix des articles)
function calculerTotalDu(avance){
    let total=0;
    for (const articles of avance.articles){
        total += articles.prix;
    }
    return total;
}

// calcule le total deja verse (somme des montants des versements)
function calculerTotalVerse(avance){
    let total= 0;
    for(const versements of avance.versements){
        total +=versements.montant;
    }
    return total;
}

//determiner le statut d'une avance :" solde", "en retard" ou "en cours"
function calculerStatut(avance){
    const totalDu = calculerTotalDu(avance);
    const totalVerse = calculerTotalVerse(avance);
    //si le montant verse couvre ou depasse le montant de du solde, c'est solde
    if (totalVerse  >= totalDu){
        return "solde";
    }
    //sinon, on regarde la datte du dernier versement pour savoir si c'est en retard
    const DELAI_RETARD_JOUR = 20;
    const dateDernierVersement = avance.versements.length > 0 
        ? new Date(avance.versements[avance.versements.length - 1].date) : null;

    if (dateDernierVersement){
        const aujourdhui= new Date();
        const joursEcoles = (aujourdhui - dateDernierVersement)/(1000 *60*60* 24);
        if(joursEcoles > DELAI_RETARD_JOUR){
            return "en_retard"
        }
    }

    return "en_cours"

}

//Ajouter un espacement  tous les deux chiffres 
function formaterTelephone(telephone){
    return telephone.replace(/(.{2})(?=.)/g, "$1 ");
}
//ajouter un separement des milliers sur le montants
function formaterPrix(prix){
    return prix.toLocaleString('fr-FR')
}

//compteur total des avances 
function compterAvancesTotal(clients){
    let compteur= 0;
    for(const client of clients){
        if(client.avanceActive != null){
            compteur ++;
        }
    }
    return compteur;
}

//comptte rle nombre d'avance ayant un statut precis
function compterParStatut(clients, statutRecherche){
    let compteur = 0;
    for(const client of clients){
        if(client.avanceActive != null) {
            const statutClient = calculerStatut(client.avanceActive);
            if(statutClient === statutRecherche){
                compteur ++; 
            }
        }
    }
    return compteur;
}

//afficher laliste des clients
function afficherClients(clients){
    const conteneur = document.getElementById("liste-clients");
    conteneur.innerHTML = ""; 

    for(const client of clients ) {
        const statut = client.avanceActive ? calculerStatut(client.avanceActive) : null;
        let texteStatut ="";
        if(statut === "solde") { texteStatut = "SOLDE";
        }else if(statut === "en_retard"){
            texteStatut= "EN RETARD";
        }else if(statut === "en_cours"){
            texteStatut= "EN COURS";
        }
        let reste = "";
        if(client.avanceActive){
            const totalDu = calculerTotalDu(client.avanceActive);
            const totalVerse = calculerTotalVerse(client.avanceActive);
            reste =`Reste ${formaterPrix( totalDu - totalVerse)} FCFA sur ${formaterPrix(totalDu)} FCFA`;
        }

        const ligne = document.createElement("div");
        ligne.className = "client-row";
        ligne.innerHTML =`
            <div class= "avatar">${client.photo ? `<img src="${client.photo}" style="width: 100%; heigth:100%; border-radius: 50%; objet-fit:cover;">` : client.nom.charAt(0)}</div>
            <div class= "client-info">
                <div class="name">${client.nom}</div>
                <div class="sub">${reste}</div>
            </div>
            <div class="stamp ${statut}">${texteStatut}</div>
        `;
        ligne.addEventListener("click", function(){
            ligne.addEventListener("click", function(){

                clientEnCoursDedition = client;
                const fichePhoto = document.getElementById("fiche-photo");
                if(client.photo){
                    fichePhoto.src = client.photo ;
                    fichePhoto.style.display ="block";
                }else{
                    fichePhoto.style.display = "none";
                }
                

                const overlayFiche = document.getElementById("overlay-fiche");

    document.getElementById("fiche-nom-client").textContent = client.nom;
    document.getElementById("fiche-telephone").textContent = formaterTelephone(client.telephone);

    const totalDu = calculerTotalDu(client.avanceActive);
    const totalVerse = calculerTotalVerse(client.avanceActive);
    const reste = totalDu - totalVerse;

    document.getElementById("fiche-total-du").textContent = formaterPrix(totalDu) + "FCFA";
    document.getElementById("fiche-reste").textContent = formaterPrix(reste) + "FCFA";

    const conteneurArticles = document.getElementById("fiche-articles");
    conteneurArticles.innerHTML="";
    for(const article of client.avanceActive.articles){
        const ligneArticle = document.createElement("p");
        ligneArticle.textContent = article.nom + " - " +  formaterPrix(article.prix) + " FCFA"; 
        conteneurArticles.appendChild(ligneArticle);
    }

    //affiche chaque article
    
    //affiche chaque versement
    const conteneurVersements = document.getElementById("fiche-versements");
    conteneurVersements.innerHTML ="";
    
    client.avanceActive.versements.forEach(function(versement, index){
        const ligneVersement = document.createElement("div");
        ligneVersement.className= "ligne-versement";
        ligneVersement.innerHTML = `
            <span> ${versement.date} - ${formaterPrix(versement.montant)} FCFA </span>
            <button class="btn-supprimer-versement" data-index="${index}" style="padding: 4px 10px; font-size: 11px;">X</button>
        `;
        conteneurVersements.appendChild(ligneVersement);
    });
    //suppresion du clic 
    const boutonSuprimerVersement = conteneurVersements.querySelectorAll(".btn-supprimer-versement");
    boutonSuprimerVersement.forEach(function(bouton){
            bouton.addEventListener("click", function(){
            const indexASuprimer = Number(bouton.dataset.index);

            const confirmation = confirm("Supprimer ce versement ?");
            if(!confirmation){
                return;            
            }

            client.avanceActive.versements.splice(indexASuprimer, 1);
            sauvegardeClient();
            afficherClients(clients);

            ligne.click(); 
        });
    });


    overlayFiche.style.display="flex";
            });
        });
        conteneur.appendChild(ligne);
    }
    
};

const btnFermerFiche = document.getElementById("btn-fermer-fiche");
btnFermerFiche.addEventListener("click", function(){
    const btnFermerFiche = document.getElementById("btn-fermer-fiche");
    btnFermerFiche.addEventListener("click", function(){
        document.getElementById("overlay-fiche").style.display="none";
    })
})

function afficherCompteur(clients){
    const conteneur = document.getElementById("compteur-avance");
    const total = compterAvancesTotal(clients);
    conteneur.textContent = `${total} avance(s) au total`;
}

afficherClients(clients);
afficherCompteur(clients);

const overlay = document.getElementById("overlay-formulaire");
const btnAjouter = document.getElementById("btn-ajouter-client");
const btnAnnuler = document.getElementById("btn-annuler");

btnAjouter.addEventListener("click", function(){
    overlay.style.display = "flex";
});

btnAnnuler.addEventListener("click", function(){
    overlay.style.display = "none";
});
const inputTelephone = document.getElementById("input-telephone");
    const inputArticlePrix = document.getElementById("input-article-prix");
    const inputMontantAvance = document.getElementById("input-montant-avance");

    inputTelephone.addEventListener("input", function(){
        const chiffresSeuls = inputTelephone.value.replace(/\D/g, "");
        inputTelephone.value = formaterTelephone(chiffresSeuls);
    });

    inputArticlePrix.addEventListener("input", function(){
        const chiffresSeuls= inputArticlePrix.value.replace(/\D/g, "");
        inputArticlePrix.value = chiffresSeuls == "" ? "" : formaterPrix(Number(chiffresSeuls));
    });

    inputMontantAvance.addEventListener("input", function(){
        const chiffresSeuls = inputMontantAvance.value.replace(/\D/g, "");
        inputMontantAvance.value = chiffresSeuls == "" ? "" : formaterPrix(Number(chiffresSeuls));
    });


const btnValider = document.getElementById("btn-valider");

btnValider.addEventListener("click", function (){
    const montantAvance = document.getElementById("input-montant-avance").value;
    const montantAvanceSansEspace = montantAvance.replace(/\s/g, "");
    const nom = document.getElementById("input-nom").value;
    const telephone = document.getElementById("input-telephone").value;
    const articleNom = document.getElementById("input-article-nom").value;
    const articlePrix = document.getElementById("input-article-prix").value;
   

    console.log("Nom tape:", nom);
    console.log("Telephone tape", telephone)
    console.log("Telephone tape", articleNom)
    console.log("Telephone tape", articlePrix)
    if(nom == "" || telephone == "" || articleNom.length == "" || articlePrix == ""){
    alert("Merci de remplir tous les champs.");
    return ;
    }

    const telephoneSansEspace = telephone.replace(/\s/g, "");
    const regexTelephone = /^[0-9]{9}$/;
    if(!regexTelephone.test(telephone.replace(/\s/g, ""))){
        alert("Le numero doit contenir exactement 9 chiffres.");
        return;
    }

    const clientExistant = clients.find(function (client){
        return client.telephone == telephone;
    });
    if(clientExistant){
        alert("Ce client existe deja :" +  clientExistant.nom);
        return;
    }

    const nouveauClient = {
        id: "c" + Date.now(),
        nom: nom,
        telephone: telephone.replace(/\s/g, ""),
        photo: photoTemporaire,
        avanceActive: {
            articles: articlesTemporaires,
            versements: montantAvanceSansEspace != "" && Number(montantAvanceSansEspace)>0
            ?[{ date: new Date().toISOString().slice(0, 10),montant: Number(montantAvanceSansEspace)}]
            :[]
        }
    };

    console.log("Nouveau client cree:", nouveauClient);
    clients.push(nouveauClient);
    sauvegardeClient();

    afficherClients(clients);
    afficherCompteur(clients);

    document.getElementById("input-nom").value = "";
    document.getElementById("input-telephone").value = "";
    document.getElementById("input-article-nom").value = "";
    document.getElementById("input-article-prix").value= "";
    document.getElementById("input-montant-avance").value="";
    photoTemporaire = null;
    apercuPhoto.src = "";
    apercuPhoto.style.display = "none";
    document.getElementById("input-photo").value ="";
    overlay.style.display = "none";

    dernierClientCree = nouveauClient;
    document.getElementById("overlay-confirmation").style.display = "flex";
});

const btnEnvoyerWhatsapp = document.getElementById("btn-envoyer-whatsapp");
const btnPasserConfirmation = document.getElementById("btn-passer-confirmation");

btnEnvoyerWhatsapp.addEventListener("click", function(){
    envoyerConfirmationWhatsapp(dernierClientCree);
    document.getElementById("overlay-confirmation").style.display = "none";
});

btnPasserConfirmation.addEventListener("click", function(){
    document.getElementById("overlay-confirmation").style.display = "none";
});



function sauvegardeClient(){
    localStorage.setItem("clientsSamuelShopping", JSON.stringify(clients));
}



//sessinon modification client
const btnModifierFiche = document.getElementById("btn-modifier-fiche");
const overlayEdition = document.getElementById("overlay-edition");
const editArticlePrix = document.getElementById("edit-article-prix");
const editNouveauVersement = document.getElementById("edit-nouveau-versement");
const editTelephone = document.getElementById("edit-telephone");

btnModifierFiche.addEventListener("click", function(){
    document.getElementById("edit-nom").value = clientEnCoursDedition.nom;
    document.getElementById("edit-telephone").value = formaterTelephone(clientEnCoursDedition.telephone);
    console.log("client en edition:", clientEnCoursDedition);
    articlesEnEdition = clientEnCoursDedition.avanceActive.articles.slice();
    document.getElementById("edit-article-nom").value ="";
    document.getElementById("edit-article-prix").value ="";
    afficherArticlesEdition();

    document.getElementById("edit-nouveau-versement").value = "";

    document.getElementById("overlay-fiche").style.display = "none";
    overlayEdition.style.display = "flex";

    nouvellePhotoTemporaire = undefined;
    if(clientEnCoursDedition.photo){
        editApercuPhoto.src = clientEnCoursDedition.photo;
        editApercuPhoto.style.display = "block";
    } else{
        editApercuPhoto.style.display="none";
    }
});

editTelephone.addEventListener("input", function(){
    const chiffresSeuls = editTelephone.value.replace(/\D/g, "");
    editTelephone.value = formaterTelephone(chiffresSeuls);
});

editArticlePrix.addEventListener("input", function(){
    const chiffresSeuls = editArticlePrix.value.replace(/\D/g, "");
    editArticlePrix.value = chiffresSeuls == ""  ?  "" : formaterPrix(Number(chiffresSeuls));
});

editNouveauVersement.addEventListener("input", function(){
    const chiffresSeuls = editNouveauVersement.value.replace(/\D/g, "");
    editNouveauVersement.value = chiffresSeuls == ""  ?  "" : formaterPrix(Number(chiffresSeuls));
});

//annuler la modification

const btnAnnulerEdition = document.getElementById("btn-annuler-edition");
btnAnnulerEdition.addEventListener("click", function(){
    document.getElementById("overlay-edition").style.display = "none";
})

//sauvegarder la modification
const btnSauvegarderEdition = document.getElementById("btn-sauvegarder-edition");
btnSauvegarderEdition.addEventListener("click", function(){
    const nouveauNom = document.getElementById("edit-nom").value;
    const nouveauTelephone = document.getElementById("edit-telephone").value.replace(/\s/g, "");
    const nouveauArticleNom = document.getElementById("edit-article-nom").value;
    const nouveauArticlePrix = document.getElementById("edit-article-prix").value.replace(/\s/g, "");
    const nouveauVersement = document.getElementById("edit-nouveau-versement").value.replace(/\s/g, "");

    if(nouvellePhotoTemporaire != undefined){
        clientEnCoursDedition.photo = nouvellePhotoTemporaire;
    }

    if(nouveauNom == "" || nouveauTelephone==""){
        alert("Merci de remplir tous les champs obligatoire.");
        return;
    }
    clientEnCoursDedition.nom = nouveauNom;
    clientEnCoursDedition.telephone = nouveauTelephone;
    if(articlesEnEdition.length == 0){
        alert("l'avance doit contenir au moins un article.");
        return;
    }
clientEnCoursDedition.avanceActive.articles =articlesEnEdition;

    if ( nouveauVersement != "" && Number(nouveauVersement)> 0){
        clientEnCoursDedition.avanceActive.versements.push({
            date: new Date().toISOString().slice(0, 10),
            montant: Number(nouveauVersement)
        });
    }

    afficherClients(clients);
    afficherCompteur(clients);

    document.getElementById("overlay-edition").style.display = "none";

});

//barre de recherche

const inputRecherche = document.getElementById("input-recherche");

inputRecherche.addEventListener("input", function(){
    const texteRecherche = inputRecherche.value.toLowerCase();

    const clientsFiltres = clients.filter(function(client){
        return client.nom.toLowerCase().includes(texteRecherche);
    });
    afficherClients(clientsFiltres);
})

//lien whatsapp
function envoyerConfirmationWhatsapp(client){
    const totalDu = calculerTotalDu(client.avanceActive);
    const totalVerse = calculerTotalVerse(client.avanceActive);
    const reste = totalDu-totalVerse;

    const message = `Bonjour ${client.nom}, votre avance chez Samuel Shopping est bien enregistree. Total: ${formaterPrix(totalDu)} FCFA, reste a payer: ${formaterPrix(reste)} FCFA. \nRejoignez notre groupe: \n Vous pouvez egalement faire un depot OM au 6 97 00 80 44 : MOUTSINA DJECKOULEF`;

    const messageEncode = encodeURIComponent(message);
    const lien = `https://wa.me/${client.telephone}?text=${messageEncode}`;

    window.open(lien, "_blank");
};

let nouvellePhotoTemporaire = undefined;

const editPhoto = document.getElementById("edit-photo");
const editApercuPhoto = document.getElementById("edit-apercu-photo");

editPhoto.addEventListener("change", function(){
    const fichier = editPhoto.files[0];
    if(!fichier){
        return;
    }
    const lecteur = new FileReader();

    lecteur.onload = function(){
        nouvellePhotoTemporaire = lecteur.result;
        editApercuPhoto.src = nouvellePhotoTemporaire;
        editApercuPhoto.style.display = "block";
    };

    lecteur.readAsDataURL(fichier);
});
const btnSupprimerFiche = document.getElementById("btn-supprimer-fiche");

btnSupprimerFiche.addEventListener("click", function(){
    const confirmation = confirm("Voulez-vous vraiment supprimer l'avance de " + clientEnCoursDedition.nom + " ? \n Cette action est irreversible.");

    if(!confirmation){
        return;
    }

    const index = clients.findIndex(function (client){
        return client.id == clientEnCoursDedition.id;
    });

    if(index != -1){
        clients.splice(index, 1);
    }

    sauvegardeClient();
    afficherClients(clients);
    afficherCompteur(clients);

    document.getElementById("overlay-fiche").style.display="none";
});

const btnAjouterArticle = document.getElementById("btn-ajouter-article");

btnAjouterArticle.addEventListener("click", function(){
    const nomArticle = document.getElementById("input-article-nom").value;
    const prixArticle = document.getElementById("input-article-prix").value.replace(/\s/g, "");

    if(nomArticle == "" || prixArticle == ""){
        alert("Merci de remplir le nom et le prix de l'article.");
        return;
    }

    articlesTemporaires.push({ nom: nomArticle, prix: Number(prixArticle) });

    document.getElementById("input-article-nom").value = "";
    document.getElementById("input-article-prix").value = "";

    afficherArticlesTemporaires();
});

function afficherArticlesTemporaires(){
    const conteneur = document.getElementById("liste-articles-temporaires");
    conteneur.innerHTML = "";

    articlesTemporaires.forEach(function (article, index){
        const ligne = document.createElement("div");
        ligne.className = "article-chip";
        ligne.innerHTML = `
            <span>${article.nom} - ${formaterPrix(article.prix)} FCFA </span>
            <button type="button" class="btn-retirer-article" data-index="${index}">X</button>
        `;
        conteneur.appendChild(ligne);
    });

    document.querySelectorAll(".btn-retirer-article").forEach(function (bouton){
        bouton.addEventListener("click", function (){
            const index = Number(bouton.dataset.index);
            articlesTemporaires.splice(index, 1);
            afficherArticlesTemporaires();
        });
    });
}

//modification articles deja enregistre

const btnAjouterArticleEdition =document.getElementById("btn-ajouter-article-edition");

btnAjouterArticleEdition.addEventListener("click", function(){
    const nomArticle = document.getElementById("edit-article-nom").value;
    const prixArticle = document.getElementById("edit-article-prix").value.replace(/\s/g, "");

    if(nomArticle == "" || prixArticle== ""){
        alert("Merci de remplir le nom et le prix de l'article.");
        return;
    }

    articlesEnEdition.push({ nom:  nomArticle, prix:  Number(prixArticle) });

    document.getElementById("edit-article-nom").value="";
    document.getElementById("edit-article-prix").value="";

    afficherArticlesEdition();
});

function afficherArticlesEdition(){
    const conteneur = document.getElementById("liste-articles-edition");
    conteneur.innerHTML= "";

    articlesEnEdition.forEach(function(article, index){
    const ligne = document.createElement("div");
    ligne.className = "article-chip";
    ligne.innerHTML = `
        <span>${article.nom} - ${formaterPrix(article.prix)} FCFA </span>
        <button type="button" class="btn-retirer-article-edition" data-index="${index}">X</button>
    `;
    conteneur.appendChild(ligne);
    });

    document.querySelectorAll(".btn-retirer-article-edition").forEach(function(bouton){
        bouton.addEventListener("click", function(){
            const index = Number(bouton.dataset.index);
            articlesEnEdition.splice(index, 1);
            afficherArticlesEdition();
        });
    });
}

//suppresion d'un client enregistre


//function de sauvegarde de donnees en localStorage

/* espace texte 
console.log("text");
console.log(" Le fichuer app.js est bien chargee");


const avanceClient = clients[0].avanceActive;
console.log("Total du:", calculerTotalDu(avanceClient));
console.log("Total versee :", calculerTotalVerse(avanceClient));
console.log("statut :", calculerStatut(avanceClient));*/
