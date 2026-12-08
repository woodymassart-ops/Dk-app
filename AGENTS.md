# Mordrim — instructions permanentes pour les agents
Lire avant toute modification : PROJECT_CONTEXT.md, DESIGN_GUIDELINES.md, FEATURE_INVENTORY.md, MORDRIM_LORE.md, DND_RULES.md, ROADMAP.md, ACCEPTANCE_TESTS.md. Ces documents constituent la passation du projet au 9 décembre 2026 ; ils ne certifient pas les fonctions non testées.

- Langue de l'interface et de la documentation utilisateur : français ; conserver les noms anglais officiels des sorts et spécialisations lorsque utiles.
- Dépôt public. Ne jamais committer le PDF Warcraft fourni personnellement, des sauvegardes personnelles, secrets ou données privées sans autorisation et droits de redistribution établis. Prévoir un assemblage privé hors ligne.
- Base active : v9/ (React 19, TypeScript, Vite), pas une nouvelle réécriture. Les noms de version historiques sont trompeurs. V11 est le dernier socle fonctionnel précédemment validé ; V12 est en chantier.
- Auditer les anciens fichiers ET l'archive V2 avant de remplacer une fonctionnalité. Préserver les données et le lore. Ne jamais supprimer une fonction seulement pour améliorer le design.
- Faire une branche, commits limités, tests unitaires et smoke, captures PC/mobile réelles, PR. Ne pas annoncer une version prête sur la seule foi d'un commit, d'un mockup ou d'un test de compilation.
- Toutes règles de jeu incertaines : marquer à vérifier avec le livre/MJ, ne pas inventer. Les presets actuels sont provisoires. Ne pas appliquer une dépense/guérison irréversible sans validation lorsque la règle est ambiguë.
- Conserver les préférences et la possibilité de désactiver animations, sons, vibrations. Protéger les sauvegardes par export, migration et validation avant toute écriture.
- Tenir à jour ROADMAP.md et FEATURE_INVENTORY.md avec preuves (commit, tests, captures, artefacts) et écarts. Priorité : régressions et V12 stable avant V13–16. 
- Demander une décision uniquement si elle est réellement nécessaire (règles MJ, contenu absent, permissions, synchronisation). Pour le reste, avancer par petites tâches vérifiables.
