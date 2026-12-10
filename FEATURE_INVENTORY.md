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

## Constats de la reprise
- Archive V2 : la variable `catalog` fournit 61 lignes, et l'extracteur restitue les 61. Les dix sorts propres au Serment de la Lame d'ébène complètent le grimoire et portent son total à 71 entrées distinctes. Les 11 sections canoniques et les 8 faits sont présents ; l'archive graphique fournit 8 WebP historiques. Une illustration spécifique du souvenir d'Uther les complète.
- Forge : les valeurs historiques de `applyPreset` et les coûts et bonus de `applyPointBuyV11` sont repris dans la V12. Le smoke vérifie l'annulation, la copie préalable et la conservation des PV et emplacements. L'origine, les compétences et les dons ne sont pas encore des champs structurés.
- Sauvegardes historiques : `dk-sheet-v1`, `mordrim-builds`, `ebon-v4-vault`. Sauvegardes actives : `ebon-runeforged-v9`, `mordrim-builds-v1`. Le wrapper V2 ne collectait que les deux premiers champs historiques. Le wrapper actuel inclut aussi la fiche React et ses archives, les builds, le coffre V4 existant et la préférence de menu. La recette de restauration sur Windows est ouverte.
- Bibliothèque : l'ouvrage précédent est conservé si la lecture ou l'enregistrement de son remplaçant échoue. Le smoke couvre les changements d'ouvrage, le rendu et le rejet d'un PDF invalide.
- La fiche React peut importer ses exports V11/V12. Le transfert V2 lit le JSON historique et la sauvegarde Electron contenant la fiche historique. Il conserve le JSON source et transfère les PV, les charges et les emplacements déjà dépensés. Les profils V4, les inventaires historiques et les données propres au moteur ancien restent à migrer.
- Combat : Rune Strike traite le lancement gratuit ou par emplacement, le bonus contre un Céleste et le critique. Vampiric Blood gère aussi le plafond et le bonus de soin. Les autres sorts propres au serment restent manuels pour leurs effets. Les soins manuels distinguent une source personnelle et une exception du MJ pour les soins apportés par un membre du groupe.
- Profils : création, duplication, changement, verrou de configuration et reprise après rechargement. Les profils V4 peuvent être ajoutés sans écraser les profils existants. L'original réexportable préserve les données sans équivalent structuré.
- Entraînement : copie isolée en mémoire. Les changements de combat restent sans effet sur la sauvegarde de la campagne. Les actions de gestion d’archives ou de profils sont indisponibles dans ce mode.
- Campagne : édition, recherche et export du journal de Sigil, sans migration du schéma ni modification du canon. Les quêtes, PNJ, factions et lieux ont leurs listes éditables.
- Inventaire : équipement par emplacement avec portrait, sac éditable, rareté, harmonisation et bonus validés manuellement. Les anciennes fiches gardent leur format d'objet.
- La sauvegarde portable propose un export/restauration chiffré avec AES-GCM et PBKDF2, ou JSON de la fiche, des profils, des builds, des préférences et des archives locales. Les PDF privés sont conservés dans le lecteur local de chaque appareil.
- Grimoire : favoris par fiche et dépense de l'emplacement choisi pour les sorts pris en charge. La résolution et les effets d'augmentation non automatisés restent manuels.
- Les imports V3/V4 reprennent les données structurées compatibles : journal et catégories, invocations, cases d'équipement, préférences, effets, combattants, objets, aptitudes et quêtes. Les historiques d'origine restent réexportables.
- Guide, session zéro et références : rappels de session, formulaire MJ et export Markdown réintégrés dans Campagne, avec transfert des champs correspondants des anciens exports.
- La Forge valide les builds sauvegardés et limite leur application aux champs de configuration. Un fichier corrompu ou un quota insuffisant empêche l'écrasement de la configuration active.

### V17

- Navigation tactile : accès direct à la fiche, au combat, au Grimoire, à l’inventaire et à la campagne. Le raccourci de sort ouvre les sorts préparés et offre un retour au combat.
- Inventaire : catalogue hors ligne de 144 entrées, filtres, pictogrammes et références SRD 5.2.1. L’équipement depuis le sac actualise la fiche et le détail de CA.
- Règles 2024 : panneaux de consultation en contexte pour la CA, les tours, les emplacements et les repos. L’édition de la fiche et du sac est repliée dans des panneaux distincts.
