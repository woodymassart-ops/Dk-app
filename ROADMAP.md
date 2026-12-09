# Feuille de route V12–V16
État initial au 9 décembre 2026 : V12 en chantier. V13–16 non livrées. Ne pas renommer un build pour prétendre à une livraison. À chaque phase noter PR, commit, tests, captures, limitations.
## Phase 0 — stabilisation
Récupérer CI actuelle, corriger erreur TypeScript/PDF et toute régression, tester build local, identifier archive source et inventaire complet. Comparer captures PC/mobile réelles à V12 validée. Fixer la stratégie de migration et de distribution privée Warcraft.
### Reprise du 9 décembre 2026
- Base étudiée : `main` (`f7f10ee`). Le correctif TypeScript déjà présent compile localement ; le run [48189150424](https://github.com/woodymassart-ops/Dk-app/actions/runs/48189150424) a réussi sur le commit `0c84b65`.
- Tests locaux : 7 tests V2, 3 tests V3, reconstruction V3 à V7, 3 tests du pont V8 et builds V8/V9. Le grimoire combine 61 entrées historiques et 10 sorts Warcraft vérifiés. Les 11 chapitres originaux sont préservés. Smoke Chromium de 320 à 1 920 px avec captures PC et mobile, incluant la bibliothèque, la Forge et le menu compact.
- Bibliothèque : SRD français 5.2.1 compilé (380 pages), annexe Paladin (7 pages avec attribution), rendu PDF et rejet d'un import invalide testés. Le [run 48196386256](https://github.com/woodymassart-ops/Dk-app/actions/runs/48196386256) a généré un APK et des EXE pour le commit `dd5a7d6`. Le [run 48198630298](https://github.com/woodymassart-ops/Dk-app/actions/runs/48198630298) a produit les premiers packages 12.0.0-beta.1. Le lancement Windows empaqueté a atteint le test d'isolation du profil, qui a motivé un chemin de profil explicite pour la recette. Le [run 48199833259](https://github.com/woodymassart-ops/Dk-app/actions/runs/48199833259) a ensuite réussi le test Electron isolé et le rendu PDF hors ligne, et produit les deux packages. Le partage Android reste à tester sur appareil.
- Les valeurs des presets et le Point Buy sont tirés du code historique. Il reste à valider les règles de campagne, retrouver le fichier d'illustration d'Uther. La référence visuelle fournie a permis d'ajuster puis de comparer le Codex bureau.
- La restauration React est testée, avec rejet d'un JSON invalide et copie de secours. Le transfert V2 importe la fiche et ses ressources, avec conservation du fichier source. Profils locaux, duplication et verrouillage de configuration réintroduits. Les exports V4 ajoutent les fiches et gardent l'archive source réexportable. Les collections compatibles sont reprises dans les fiches ; l'archive source conserve les portraits et les anciens points de restauration. Les versions V13 à V16 restent ouvertes.
## V12 — Runeforged
Menu rétractable sans doublon ; responsive ; neuf presets historiques Blood/Frost/Unholy niveaux 3/6/10 validés, Point Buy, profils, verrouillage, builds enregistrés et comparaison ; restaurer toutes fonctions historiques ; grimoire animé fidèle aux règles ; bibliothèque locale SRD/Paladin et Warcraft (assemblage privé) ; lore original complet, illustrations et exports. Priorité haute : compatibilité des sauvegardes.
## V13 — Runic Warfare
Moteur exact selon sources, tour, actions, réactions, maladies, runes, concentration, invocations, initiative, dégâts, critiques, sauvegardes, suggestions contextuelles ; dés animés et matériaux ; tests mécaniques déterministes. Toutes règles incertaines restent manuelles. Rune Strike est suivi avec confirmation de touche, action bonus, emplacement ou utilisation gratuite, upcast et critique. Death Coil suit la réserve de d8, les choix de sauvegarde et de soin et le repos long. Les soins de groupe passent par une exception explicite du MJ. Les PV temporaires, les sauvegardes de concentration et l'ordre d'initiative ont un suivi séparé.
## V14 — Soulforge
Paper doll d'équipement, rareté, bonus, harmonisation, inventaire et objets personnalisés ; comparateur builds/DPS/survie ; progression niveau 20 ; mode entraînement isolé ; relique Auréombre (fragments, évolutions, pouvoirs MJ). Le comparateur affiche les hypothèses et les estimations de dégâts et de survie. Auréombre dispose de champs d'apparence, de fragments et de pouvoirs validés au cas par cas. Le sac accepte quantités, raretés, harmonisation, notes et bonus manuels ; l'arsenal affiche les emplacements existants autour du portrait. Le mode entraînement fonctionne sur une copie de la fiche en mémoire. Le test vérifie l’isolation de la sauvegarde après dégâts, changement de tour et rechargement.
## V15 — Chronicles of Mordrim
Journal sessions, PNJ, factions, relations, quêtes, cartes et lieux, souvenirs, illustrations, recherche et édition, export MJ/Discord. Séparer canon et événements de campagne. Le journal retrouve l'édition et expose recherche et export Markdown ; les quêtes, PNJ, factions et lieux ont des collections éditables dans Campagne, avec illustrations locales pour les PNJ et cartes. L'export inclut les listes et notes de campagne.
## V16 — Eternal Companion
Sauvegardes automatiques, migration, import/export/restauration, synchronisation sécurisée PC/Android avec choix de fournisseur et stratégie conflits à valider (aucun serveur imposé ni secrets en dépôt), export fiche PDF, hors ligne, accessibilité, performances et finitions. Tests sur packages Windows/Android, vérifier les tablettes. Version cohérente dans UI, package, workflow et release. Transport validé : un fichier chiffré en local, avec support de transfert au choix. Le format authentifié transporte fiches, profils et builds, demande confirmation en cas de remplacement et exporte l'état précédent. Le flux Windows télécharge le fichier ; Android ouvre son menu natif de partage et garde une copie de secours interne avant restauration. L'export PDF produit hors ligne a été ouvert et inspecté dans la recette Chromium. Le partage natif Android reste à vérifier sur appareil. La validation de bout en bout sur appareil reste ouverte.
## Définition de fini
Tous critères ACCEPTANCE_TESTS.md, preuves de CI et packages non expirés ou release stable, documentation limitations et changelog. Aucune tâche de surveillance n'est un agent de développement automatique.

Sources techniques du chiffrement : [paramètres AES-GCM](https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams) et [paramètres PBKDF2](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#pbkdf2).
- [Partage de fichiers Android avec Capacitor](https://capacitorjs.com/docs/apis/share).
- [Génération de PDF avec PDF-LIB](https://pdf-lib.js.org/docs/api/classes/pdfdocument).

## Changelog de la préversion 12.0.0-beta.1
- Codex adapté à la référence approuvée, grimoire de 71 entrées et bibliothèque PDF accessible hors ligne.
- Profils, verrouillage des configurations, Point Buy, neuf presets et imports historiques avec archive d'origine.
- Rune Strike, Death Coil, soins de provenance explicite et entraînement isolé.
- Sac, journal, listes de campagne et export de fiche PDF.
- Transfert chiffré par fichier avec validation et copie de secours avant remplacement. Les tests natifs et les critères restants décrits ci-dessus conditionnent la livraison.
- [Recette de l’APK sur l’émulateur Android en CI](https://github.com/reactivecircus/android-emulator-runner).

### Recette encore ouverte
- Illustration source du souvenir d'Uther et comparaison de tous les écrans avec la référence approuvée.
- Effets de cible et de zone, règles de table restantes, compatibilité sur des sauvegardes historiques réelles et dispositifs d'accessibilité.
- Aller-retour chiffré sur Windows et Android installés, et installation sur tablette.
