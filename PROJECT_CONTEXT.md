# Contexte de reprise
## Produit et intention
Mordrim — Ebon Blade Companion : compagnon de campagne D&D 2024 inspiré de World of Warcraft, spécialisé chevalier de la mort. Utilisateur : joueur de Mordrim ; interface française ; Windows, Android, tablette, hors ligne. Objectif V16 Eternal Companion, mélange de fiche D&D Beyond, interface RPG Warcraft, carnet de campagne et moteur d'assistance. L'utilisateur donne de la liberté créative mais exige conservation des fonctions et de la DA validée.
## Historique
- V2 : archive EbonBladeCompanion_V2_GitHub.zip, référence fonctionnelle et narrative originale.
- V3–V7 : transformations de l'ancienne interface (scripts apply.cjs, JS/CSS, tests), fonctionnalités avancées à réexaminer. V3 validée auparavant.
- V8 : shell React avec moteur historique en iframe et bridge ; pont vers profils/presets, fiche, inventaire et fonctions classiques.
- V9 : nouvelle architecture React native sans iframe. Des fonctionnalités ont été perdues à cette occasion. Ne pas revenir à une superposition de deux interfaces.
- V11 : restauration partielle des fonctionnalités, grimoire et lore original ; utilisateur a validé le socle fonctionnel. Commit 009253695da0a1ed9defcd9dbd62ff1757b3b06a (extraction biographie), run 48150617514 réussi.
- V12 : passes graphiques d1603d66c445b34b51eaa5a34a0e1f5efc5d2193 et 8a154fa78b22527e26d0534f8d6bb6fa02170422 ; run 48182583517 réussi, utilisateur satisfait du graphisme, souhaite suppression menus doubles. Menu rétractable : be2f6b43d5969860cfc2db1b8c1b4095287c6064 puis 93ef7adaa52e62893db7ebc0db420d44689d9a83. Bibliothèque PDF et Forge ajoutées ensuite, encore non validées ensemble.
- Dernier échec observé 48188298273 : TS2307 pour pdf.worker.min.mjs?url. Correction 0c84b65bc6812a1849bebc1cd70a1512293dee09 ajoute vite/client. Run 48189150424 en cours lors de la rédaction. Reconsulter CI.
## Structure
v9/src/main.tsx : navigation, état, combat, inventaire, journal, réglages. rules.ts : type Character et moteur partiel. Forge.tsx : 9 presets provisoires, builds sauvegardés. Spellbook.tsx : livre animé, catalogue historique extrait. DiceStage.tsx : dés. Biography.tsx/lore.ts : codex + chronique originale. Library.tsx : lecteur PDF.js. Collections.tsx : collections génériques. style.css : DA responsive. 
v9/extract-catalog.cjs et extract-biography.cjs génèrent les JSON depuis project/EbonBladeCompanionV2/src/index.html (archive V2 décompressée par CI). v9/bundle-books.py prépare SRD et annexe Paladin. v9/package.cjs copie dist vers le wrapper Electron/Capacitor extrait de V2. .github/workflows/v9.yml : build, tests, captures, APK, EXE. Attention package.cjs et workflow utilisent encore V11.
## Données
Clé actuelle ebon-runeforged-v9 ; builds mordrim-builds-v1 ; menu mordrim-rail ; PDF privés IndexedDB mordrim-library/books. Schémas anciens à analyser, pas de migration/import fiable aujourd'hui. Les anciens profils et builds ne sont pas automatiquement restaurés. 
## Sources non transmises
L'image de référence graphique exacte et le PDF personnel World of Warcraft-Dungeons & Dragons-1(1).pdf (150 pages, scan) restent à joindre à Codex. L'archive lore et l'archive V2 sont déjà au dépôt. Aucune invention pour les détails manquants.
