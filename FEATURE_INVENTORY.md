# Inventaire des fonctions — état initial à auditer
Les éléments ci-dessous sont une liste de contrôle, pas une certification d'exhaustivité. Comparer archive V2, scripts V3–V7, shell V8, version actuelle. Pour chaque fonction ancienne, noter source, équivalent, état et test ; documenter toute suppression proposée.
| Domaine | État observé dans v9 | À récupérer / compléter |
|---|---|---|
| Fiche | Nom, niveau, spécialisation, 6 caractéristiques, PV, CA, HUD | race, classe, maîtrise, compétences, sauvegardes, dons, progression, Point Buy |
| Forge | 9 propositions niveaux 3/6/10, aperçu, builds locaux, copie avant application | retrouver presets historiques exacts Blood/Frost/UH, profils multiples, verrouillage, optimisation, équipement/dons, import |
| Combat | round, actions, mouvement, PV, concentration, charges, attaques, effets, initiative, invocations | exactitude des règles, ciblage, maladies, expiration, réactions, critiques, suivi des sources de soins, suggestions |
| Dés | d4/6/8/10/12/20/100, quantité, modificateur, avantage/désavantage d20, matériaux et historique | tester animations réelles, équité, résultat, jets de compétences/sauvegardes/dégâts |
| Grimoire | catalogue extrait de V2, filtres, préparation, pages animées, 7 entrées de moteur | retrouver les 71 sorts attendus (vérifier le compte), champs complets, règles exactes, liens PDF, upcast, favoris, coûts ; distinguer manuel/automatisé |
| Repos | court/long, dé de vie, slots, préparation | règles 2024 et Warcraft, exceptions MJ, restauration exacte |
| Inventaire | champs d'équipement, objets génériques | paper doll, sac, forge, rareté, quantités, harmonisation, bonus, armes alternatives |
| Lore | 8 chapitres illustrés + 11 chapitres originaux extraits, 8 faits, export texte, nom de relique | vérifier totalité, images manquantes dont uther.webp, chronologie, souvenirs, références, progression Auréombre |
| Campagne | quêtes, journal titre/texte/date | sessions, PNJ, factions, relations, cartes, lieux, édition/recherche/illustrations |
| Bibliothèque | PDF.js, navigation, zoom, import local, annexes au build | preuve hors ligne, signets exacts, scan, recherche, intégration privée Warcraft, passage direct depuis sort |
| Paramètres | animations, sons, vibrations, réglages manuels, export JSON, reset | import sécurisé, profils, verrouillage, migrations, archives, backups, mode entraînement |
| Distribution | Electron + Capacitor, CI | installateurs testés, version cohérente, tests réels tablette/Android |
| Guide/MJ/Références | rubriques historiques V3 | auditer chaque panneau et réintégrer sans menus doubles |
## Pistes sources
v3/v3.js : applyPreset, restoreBuild, applyPointBuyV11 et onglets. v4/v4.js : comparaison, verrouillage, profils, archivage avant preset, entraînement. v5/dice.js : dés historiques ; v6–7 : panneaux et navigation ; v8/src/main.tsx : accès classique aux profils et presets, import JSON, inventaire. Archive V2 : contenu de référence, inspecter sans l'écraser.
