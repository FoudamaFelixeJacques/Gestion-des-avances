const NOM_CACHE ="Samuel-shopping-v1";

const FICHIERS_A_METTRE_EN_CACHE = [
    "index.html",
    "style.css",
    "app.js",
    "manifest.json",
    "icone-192.png",
    "icone-512.png"
];
//Etape d'installation : on met en cache tout les fichier necessaires
self.addEventListener("install", function(evenement){
    self.skipWaiting();
    evenement.waitUntil(
        caches.open(NOM_CACHE).then(function(cache){
            return cache.addAll(FICHIERS_A_METTRE_EN_CACHE);
        })
    );
});

//Etape d'activation: on netoie les anciens caches sila version change
self.addEventListener("activate", function(evenement){
    evenement.waitUntil(
        caches.keys().then(function(nomsExistants){
            return Promise.all(
                nomsExistants
                    .filter(function(nom){
                        return nom != NOM_CACHE;
                    })
                    .map(function(nom){
                        return caches.delete(nom);
                    })
            );
        }) .then(function(nom){
            return self.clients.claim();
        })
    );
});

//Interception des requetes: on sert depuis le cahchesi possible , sinon depuis le reseau 
self.addEventListener("fetch", function(evenement){
    evenement.respondWith(
        caches.match(evenement.request).then(function(reponseEnCache){
            return reponseEnCache || fetch(evenement.request);
        })
    );
});