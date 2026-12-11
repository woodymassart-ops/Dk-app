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

## Recette sur appareils du candidat V16

Utiliser une installation de recette avec uniquement des données synthétiques et deux packages issus du même commit. Sur une installation qui contient une campagne, exporter et conserver une sauvegarde complète avant tout essai. La restauration remplace les données de l’installation, y compris les autres profils. Relever le numéro de version dans les paramètres, le commit, les appareils et leur version système.

1. Installer le candidat Android à côté de l’application historique. Vérifier que l’ancienne application et sa fiche restent accessibles.
2. Sur Windows, créer une fiche de test identifiable, un profil secondaire et un build. Exporter une sauvegarde chiffrée.
3. Sur Android, ouvrir le fichier avec une phrase erronée. Vérifier que l’import est rejeté et que la fiche locale reste accessible.
4. Recommencer avec la bonne phrase. Contrôler le nom, les profils et les builds dans l’aperçu. Confirmer, redémarrer l’application et vérifier les données restaurées. Ouvrir le partage de la copie de secours Android.
5. Modifier le nom du profil de test sur Android, exporter une sauvegarde chiffrée par le menu de partage natif, puis restaurer sur Windows. Vérifier le nom modifié et conserver la copie qui précède le remplacement.
6. Sur tablette physique, essayer portrait et paysage en hors ligne. Vérifier la navigation tactile, le feuilletage du Grimoire et l’affichage d’un PDF local.
7. Avant distribution Android, vérifier le certificat attendu et installer deux builds successifs signés avec ce certificat sur le même identifiant. Contrôler que le profil de test survit à la mise à jour.

Conserver les résultats, captures et numéros de version. Utiliser uniquement des fichiers synthétiques dans les artefacts publics. Un build réussi confirme la production du package. La recette appareil se valide après les essais ci-dessus.

## Recette V17

- Sur téléphone, lancer un sort depuis Combat et revenir au tour. Vérifier les raccourcis d’attaque, de blessure et de soin.
- Ouvrir puis refermer une règle 2024 dans l’armurerie, le Grimoire et le Repos. Vérifier la lisibilité et la conservation des filtres et ressources.
- Hors ligne, rechercher un objet sans accent, filtrer par type et rareté, puis ajouter le bouclier au sac. L’équiper depuis le sac, vérifier le détail de CA et redémarrer.
- Ouvrir les champs de la fiche au clavier, vérifier le verrouillage du profil et tester l’accès aux sauvegardes sur un écran tactile.
- Rejouer la recette sur appareils avec les deux packages V17 et des données de test. Vérifier séparément le parcours sur tablette et la distribution signée.

## Recette V18

- Depuis l’inventaire sur téléphone, ouvrir les PV au clavier, vérifier le maximum, annuler une correction et contrôler la persistance après redémarrage.
- Vérifier les commandes de vitalité rapprochées et les emplacements du sac avant le portrait. Comparer l’aperçu et la CA réelle après équipement du bouclier.
- Quitter le Grimoire et le catalogue et y revenir. Contrôler la recherche, les filtres et la position. Le raccourci de combat ouvre les préparés sans écraser la consultation.
