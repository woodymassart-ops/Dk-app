# Feuille de route V12–V16
État initial au 9 décembre 2026 : V12 en chantier. V13–16 non livrées. Ne pas renommer un build pour prétendre à une livraison. À chaque phase noter PR, commit, tests, captures, limitations.
## Phase 0 — stabilisation
Récupérer CI actuelle, corriger erreur TypeScript/PDF et toute régression, tester build local, identifier archive source et inventaire complet. Comparer captures PC/mobile réelles à V12 validée. Fixer la stratégie de migration et de distribution privée Warcraft.
### Reprise du 9 décembre 2026
- Base étudiée : `main` (`f7f10ee`). Le correctif TypeScript déjà présent compile localement ; le run [48189150424](https://github.com/woodymassart-ops/Dk-app/actions/runs/48189150424) a réussi sur le commit `0c84b65`.
- Tests locaux : 7 tests V2, 3 tests V3, reconstruction V3 à V7, 3 tests du pont V8 et builds V8/V9. Le grimoire combine 61 entrées historiques et 10 sorts Warcraft vérifiés. Les 11 chapitres originaux sont préservés. Smoke Chromium de 320 à 1 920 px avec captures PC et mobile, incluant la bibliothèque, la Forge et le menu compact.
- Bibliothèque : SRD français 5.2.1 compilé (380 pages), annexe Paladin (7 pages avec attribution), rendu PDF et rejet d'un import invalide testés. La recette native est en attente.
- Les valeurs des presets et le Point Buy sont tirés du code historique. Il reste à valider les règles de campagne, retrouver l'illustration d'Uther et comparer le rendu à la référence approuvée.
- La restauration React est testée, avec rejet d'un JSON invalide et copie de secours. Le transfert V2 importe la fiche et ses ressources, avec conservation du fichier source. Profils locaux, duplication et verrouillage de configuration réintroduits. Les exports V4 ajoutent les fiches et gardent l'archive source réexportable. Le transfert structuré des portraits, collections et points de restauration reste ouvert. Les versions V13 à V16 restent ouvertes.
## V12 — Runeforged
Menu rétractable sans doublon ; responsive ; neuf presets historiques Blood/Frost/Unholy niveaux 3/6/10 validés, Point Buy, profils, verrouillage, builds enregistrés et comparaison ; restaurer toutes fonctions historiques ; grimoire animé fidèle aux règles ; bibliothèque locale SRD/Paladin et Warcraft (assemblage privé) ; lore original complet, illustrations et exports. Priorité haute : compatibilité des sauvegardes.
## V13 — Runic Warfare
Moteur exact selon sources, tour, actions, réactions, maladies, runes, concentration, invocations, initiative, dégâts, critiques, sauvegardes, suggestions contextuelles ; dés animés et matériaux ; tests mécaniques déterministes. Toutes règles incertaines restent manuelles. Rune Strike est suivi avec confirmation de touche, action bonus, emplacement ou utilisation gratuite, upcast et critique. Les soins de groupe passent par une exception explicite du MJ.
## V14 — Soulforge
Paper doll d'équipement, rareté, bonus, harmonisation, inventaire et objets personnalisés ; comparateur builds/DPS/survie ; progression niveau 20 ; mode entraînement isolé ; relique Auréombre (fragments, évolutions, pouvoirs MJ). Le mode entraînement fonctionne sur une copie de la fiche en mémoire. Le test vérifie l’isolation de la sauvegarde après dégâts, changement de tour et rechargement. 
## V15 — Chronicles of Mordrim
Journal sessions, PNJ, factions, relations, quêtes, cartes et lieux, souvenirs, illustrations, recherche et édition, export MJ/Discord. Séparer canon et événements de campagne.
## V16 — Eternal Companion
Sauvegardes automatiques, migration, import/export/restauration, synchronisation sécurisée PC/Android avec choix de fournisseur et stratégie conflits à valider (aucun serveur imposé ni secrets en dépôt), export fiche PDF, hors ligne, accessibilité, performances et finitions. Tests sur packages Windows/Android, vérifier les tablettes. Version cohérente dans UI, package, workflow et release.
## Définition de fini
Tous critères ACCEPTANCE_TESTS.md, preuves de CI et packages non expirés ou release stable, documentation limitations et changelog. Aucune tâche de surveillance n'est un agent de développement automatique.
