# Critères de recette
## Commandes de départ
Suivre .github/workflows/v9.yml : extraire archive V2 dans project/, images webp dans v9/public/lore, node v9/extract-catalog.cjs et node v9/extract-biography.cjs depuis racine, python v9/bundle-books.py (pypdf), puis cd v9 ; npm install --no-audit --no-fund ; npm test ; npm run build ; npm install --no-save playwright ; npx playwright install chromium ; node smoke.cjs. Adapter aux plateformes. Ne pas réécrire les tests uniquement pour masquer un bug.
## Recette fonctionnelle à étendre
- Navigation à 320/390/768/1024/1440/1920 px, aucun débordement, chaque rubrique accessible, menu PC rétractable persistant et sans doublon ; vérifier Bibliothèque sur mobile et desktop.
- Lore : 8 chapitres visuels, 11 originaux, 8 faits, images réellement décodées ; comparer texte au JSON original, vérifier citations et exports ; Uther seulement souvenir.
- Forge : 9 combinaisons exactes validées ; aperçu annuler sans mutation ; application sauvegarde configuration précédente sans effacer journal/inventaire ni recharger PV/slots ; profils, verrouillage, import/migration et Point Buy.
- Grimoire : catalogue intégral comparé à la source, recherche, filtres, animation suivante/précédente, préparation, disponibilité, coût et upcast, références de pages vérifiées, règles manuelles clairement distinguées.
- Combat : dégâts/soins selon source, actions et réactions, déplacement, rounds, durée effets, concentration, invocations, repos, slots/runes, critiques et sauvegardes. Tests unitaires déterministes. Aucun effet gratuit par changement de build.
- Dés : chaque type/matériau, avantage/désavantage, total cohérent, résultat aléatoire testé par injection RNG, reduced-motion et historique.
- Bibliothèque : PDFs SRD et Paladin embarqués, attribution, ouverture/zoom/navigation sans réseau, imports privés persistants, changement d'ouvrage rapide sans fuite ni erreur, scan lisible. Vérifier que PDF Warcraft privé n'est pas dans une release publique sans droits.
- Inventaire, entraînement, progression, journal et relique : toutes opérations CRUD, sauvegardes, séparation entraînement/réel. Aucun changement de données sur annulation.
- Sauvegardes : test migration depuis formats anciens et actuels sur copies, données invalides rejetées sans perte, restauration/export round-trip, conflits sync et hors ligne. Aucun secret en code.
## Validation visuelle et native
Captures réelles de chaque page PC et mobile + menu compact, grimoire, dés, lore, forge, bibliothèque. Pas de mockup comme preuve. Vérifier lisibilité, focus clavier, touch, absence de fenêtre blanche et régressions par rapport à V12. 
CI doit réussir pour le commit livré, avec APK et EXE générés. Installer et lancer sur plateformes réelles quand possible ; distinguer test émulateur/smoke/build d'un test réel. Fournir liens exacts vers release ou artefacts, version, résultat et limites. 

- Grimoire et Repos : vérifier que les deux écrans se distinguent à 390 et 1 440 px et que les changements de préparation restent visibles à la consultation.
- Windows natif : exporter la fiche chiffrée, modifier le nom, rejeter une mauvaise phrase, restaurer avec la bonne phrase, vérifier la copie de secours et la sauvegarde native à la fermeture.

- Tablette tactile émulée : vérifier le menu compact en portrait (820 × 1 180), le menu latéral en paysage et les raccourcis Campagne/Sauvegardes avec le focus, le feuilletage du Grimoire et l’accès au Sanctuaire. La recette sur appareil reste distincte.

- Recette croisée Android émulé : restaurer le fichier Windows synthétique produit par Electron, confirmer le nom de la fiche et vérifier la copie Android interne. Le sélecteur système et le partage sur téléphone restent à valider sur appareil physique.
