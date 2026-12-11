# Feuille de route V12–V16
État initial au 9 décembre 2026 : V12 en chantier. V13–16 non livrées. Ne pas renommer un build pour prétendre à une livraison. À chaque phase noter PR, commit, tests, captures, limitations.
## Phase 0 — stabilisation
Récupérer CI actuelle, corriger erreur TypeScript/PDF et toute régression, tester build local, identifier archive source et inventaire complet. Comparer captures PC/mobile réelles à V12 validée. Fixer la stratégie de migration et de distribution privée Warcraft.
### Reprise du 9 décembre 2026
- Base étudiée : `main` (`f7f10ee`). Le correctif TypeScript déjà présent compile localement ; le run [48189150424](https://github.com/woodymassart-ops/Dk-app/actions/runs/48189150424) a réussi sur le commit `0c84b65`.
- Tests locaux : 7 tests V2, 3 tests V3, reconstruction V3 à V7, 3 tests du pont V8 et builds V8/V9. Le grimoire combine 61 entrées historiques et 10 sorts Warcraft vérifiés. Les 11 chapitres originaux sont préservés. Smoke Chromium de 320 à 1 920 px avec captures PC et mobile, incluant la bibliothèque, la Forge et le menu compact.
- Bibliothèque : SRD français 5.2.1 compilé (380 pages), annexe Paladin (7 pages avec attribution), rendu PDF et rejet d'un import invalide testés. Le [run 48196386256](https://github.com/woodymassart-ops/Dk-app/actions/runs/48196386256) a généré un APK et des EXE pour le commit `dd5a7d6`. Le [run 48198630298](https://github.com/woodymassart-ops/Dk-app/actions/runs/48198630298) a produit les premiers packages 12.0.0-beta.1. Le lancement Windows empaqueté a atteint le test d'isolation du profil, qui a motivé un chemin de profil explicite pour la recette. Le [run 48199833259](https://github.com/woodymassart-ops/Dk-app/actions/runs/48199833259) a ensuite réussi le test Electron isolé et le rendu PDF hors ligne, et produit les deux packages. Cette exécution fournit [Windows](https://github.com/woodymassart-ops/Dk-app/actions/runs/48199833259/artifacts/16235317349), [Android](https://github.com/woodymassart-ops/Dk-app/actions/runs/48199833259/artifacts/16235746847) et une [capture Electron](https://github.com/woodymassart-ops/Dk-app/actions/runs/48199833259/artifacts/16236038402). Le premier test sur émulateur a installé et lancé l'APK (activité démarrée). La connexion ADB s'est ensuite interrompue pendant l'inspection de l'interface. La capture est désormais prise dès le démarrage. Le partage Android reste à tester sur appareil.
- Les valeurs des presets et le Point Buy sont tirés du code historique. Il reste à valider les règles de campagne, une illustration originale du souvenir d'Uther a été ajoutée avec l’accord du joueur. La référence visuelle fournie a permis d'ajuster puis de comparer le Codex bureau.
- La restauration React est testée, avec rejet d'un JSON invalide et copie de secours. Le transfert V2 importe la fiche et ses ressources, avec conservation du fichier source. Profils locaux, duplication et verrouillage de configuration réintroduits. Les exports V4 ajoutent les fiches et gardent l'archive source réexportable. Les collections compatibles sont reprises dans les fiches ; l'archive source conserve les portraits et les anciens points de restauration. Les versions V13 à V16 restent ouvertes.
## V12 — Runeforged
Menu rétractable sans doublon ; responsive ; neuf presets historiques Blood/Frost/Unholy niveaux 3/6/10 validés, Point Buy, profils, verrouillage, builds enregistrés et comparaison ; restaurer toutes fonctions historiques ; grimoire animé fidèle aux règles ; bibliothèque locale SRD/Paladin et Warcraft (assemblage privé) ; lore original complet, illustrations et exports. Priorité haute : compatibilité des sauvegardes.
## V13 — Runic Warfare
Moteur exact selon sources, tour, actions, réactions, maladies, runes, concentration, invocations, initiative, dégâts, critiques, sauvegardes, suggestions contextuelles ; dés animés et matériaux ; tests mécaniques déterministes. Toutes règles incertaines restent manuelles. Rune Strike et Runic Power sont suivis avec confirmation de touche, action bonus, emplacement ou utilisation gratuite, upcast et critique. Vampiric Blood applique le plafond temporaire et le bonus de soin. Death Coil suit la réserve de d8, les choix de sauvegarde et de soin et le repos long. Les soins de groupe passent par une exception explicite du MJ. Les PV temporaires, les sauvegardes de concentration et l'ordre d'initiative ont un suivi séparé. Les dégâts peuvent être ajustés et la stabilisation à 0 PV est suivie. Death Grip, Chains of Ice et Death and Decay consignent leurs effets sur une cible et les dégâts calculés.
Le résultat du jet est annoncé aux lecteurs d'écran. Les jets normaux, avec avantage et avec désavantage sont testés avec un générateur déterministe, ainsi que l'absence de double jet pour les autres dés.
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

## Changelog de la préversion 12.0.0-beta.2
- Codex adapté à la référence approuvée, grimoire de 71 entrées et bibliothèque PDF accessible hors ligne.
- Profils, verrouillage des configurations, Point Buy, neuf presets et imports historiques avec archive d'origine.
- Rune Strike, Death Coil, soins de provenance explicite et entraînement isolé.
- Sac, journal, listes de campagne et export de fiche PDF.
- Transfert chiffré par fichier avec validation et copie de secours avant remplacement. Les tests natifs et les critères restants décrits ci-dessus conditionnent la livraison.
- [Recette de l’APK sur l’émulateur Android en CI](https://github.com/reactivecircus/android-emulator-runner).

### Recette encore ouverte
- Comparaison finale de tous les écrans avec la référence approuvée.
- Effets de cible et de zone, règles de table restantes, compatibilité sur des sauvegardes historiques réelles et dispositifs d'accessibilité.
- Aller-retour chiffré sur Windows et Android installés, et installation sur tablette.
- La préversion Android utilise un identifiant séparé pour cohabiter avec l'application historique et protéger sa sauvegarde. Les builds d'essai sont des APK de débogage ; le canal de mise à jour avec signature persistante reste à valider avant la distribution finale.

### Vérification Android de la bêta 2
Le [run 48202375398](https://github.com/woodymassart-ops/Dk-app/actions/runs/48202375398) a fourni les packages Android et Windows. La capture Android de cette exécution est blanche : l'activité avait démarré sans preuve du chargement de Mordrim. Le smoke contrôle désormais le contenu de la WebView avant la capture et conserve les diagnostics en cas d'échec.
- La version active conserve des copies automatiques locales sur Windows et Android. La restauration garde les données précédentes, y compris si elles sont illisibles. Les copies locales restent dans le profil de l’appareil.
- La première sonde WebView a ouvert le canal DevTools, puis a expiré sur l’évaluation JavaScript. Le smoke donne davantage de temps au moteur, fixe un écran d’émulateur plus léger et récupère les journaux du processus applicatif.
- La fiche a été affichée sur le téléphone du joueur avec l'APK bêta 2. Le [run 48204378805](https://github.com/woodymassart-ops/Dk-app/actions/runs/48204378805) a confirmé la présence de la fiche dans la WebView. Sa capture système affiche encore l'écran d'ouverture. Le [run 48205574709](https://github.com/woodymassart-ops/Dk-app/actions/runs/48205574709) confirme le chargement du DOM, puis l'attente de trames expire dans l'émulateur. La recette tente la capture directe de la WebView avec une attente pilotée par le processus de test.

### Préversion 12.0.0-beta.3
- L’arsenal combat met à jour la CA, l’attaque et le DD à partir des objets équipés. Les valeurs de base historiques restent dans la fiche. Le catalogue hors ligne contient une première sélection du SRD. Le sac accepte toujours les objets libres et propose Auréombre avec des bonus réglables par le MJ.
- La Forge propose Sang, Givre et Impie à chaque niveau de 3 à 17. Les neuf presets historiques sont conservés. Les niveaux supplémentaires reprennent les emplacements et les utilisations du Conduit du Paladin 2024. Les choix de campagne restent à valider avec le MJ.
- Le grimoire et le repos permettent de dépenser et de restaurer un emplacement à l’unité, dans la limite du maximum.
- Le sac présente des résumés repliables avec la configuration détaillée à la demande. Les visuels du portrait et du bas de menu ont été renouvelés.

Données adaptées du *System Reference Document 5.2.1* de Wizards of the Coast LLC, disponible sur [D&D Beyond](https://www.dndbeyond.com/srd) sous [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/legalcode). Adaptations françaises, sélection et intégration des effets par le projet. Progression de référence dans le [tableau du Paladin 2024](https://www.dndbeyond.com/sources/dnd/br-2024/character-classes#Paladin).

### Préversion 12.0.0-beta.4
- Le Sanctuaire présente les ressources, le repos court et long, puis la préparation des sorts dans une liste filtrable. Le Liber Mortis garde la consultation, les favoris et le lancement. Les ajustements manuels d’emplacements restent dans le Grimoire.
- Sur l’application Windows empaquetée, la recette exporte le fichier chiffré, modifie la fiche, rejette une mauvaise phrase, restaure la fiche exportée et vérifie la création du fichier chiffré d’avant restauration. L’application sauvegarde la fiche restaurée à sa fermeture.
- La restauration croisée sur Android physique, la tablette et la distribution Android signée restent à valider.

### Préversion 12.0.0-beta.5
- Death and Decay, Frostscythe, Remorseless Winter et Bonestorm consomment un seul emplacement. Le moteur partage le jet de dégâts, applique chaque sauvegarde et consigne les effets par cible. Les positions et l’expiration des effets sur les créatures sont suivies à table.

- La [recette bêta 4](https://github.com/woodymassart-ops/Dk-app/actions/runs/48290267233) a produit les packages Windows et Android, validé le transfert chiffré natif Windows et lancé l’application Android sur émulateur. La recette croisée sur téléphone et tablette reste ouverte.

### Préversion 12.0.0-beta.6
- En combat avec initiative, un seul bouton avance dans l’ordre et renouvelle les ressources de tour au retour du personnage. Le panneau affiche le combattant actif et le suivant. L’initiative de la fiche sert de valeur par défaut si le personnage n’est pas saisi dans la liste.
- Le grimoire explique les blocages de lancement. Le catalogue d’équipement peut ajouter et équiper en un clic et montre l’effet sur la CA ou l’attaque avant application.

### Navigation de campagne et paramètres
- Accès directs au journal, aux quêtes, aux PNJ, aux factions et aux cartes. Les paramètres distinguent les préférences, les sauvegardes et les outils de campagne.

- La [recette Android bêta 6](https://github.com/woodymassart-ops/Dk-app/actions/runs/48292483403) a installé et lancé l’APK. La connexion à l’émulateur s’est interrompue pendant la sonde WebView. La recette conserve désormais le diagnostic de la sonde et vérifie chaque capture avant de l’ajouter aux artefacts.

- La confirmation du transfert affiche la fiche actuelle et celle du fichier, ainsi que le nombre de profils et de builds importés avant le remplacement.

- Le [run 48299268874](https://github.com/woodymassart-ops/Dk-app/actions/runs/48299268874) a validé Windows et détecté la fiche et le menu Android dans la WebView. La capture DevTools a expiré, puis le job a atteint sa limite pendant les diagnostics. La capture du framebuffer sert de repli et les commandes de diagnostic ont une durée bornée. La validation visuelle reste ouverte.

- Le [run 48304403153](https://github.com/woodymassart-ops/Dk-app/actions/runs/48304403153) a terminé le build et la recette Windows. L’émulateur Android s’est déconnecté après installation et lancement. La recette Android s’exécute désormais sur une machine CI distincte et installe l’APK téléchargé depuis les artefacts du même run.

- Leeching Strike attend la confirmation de la touche de mêlée, applique l’emplacement choisi, double seulement les dés de dégâts sur critique et consigne les PV effectivement récupérés.
- Le [run 48307048269](https://github.com/woodymassart-ops/Dk-app/actions/runs/48307048269) passe après isolation du test Android. La WebView contient la fiche mais l’image système montre encore l’ouverture : le rendu natif de ce build reste à confirmer visuellement.

- Scourge Strike gère le prérequis de touche, les dés par niveau d’emplacement et le critique. Le JS de Constitution détermine si l’empoisonnement est inscrit dans le journal. Le MJ confirme les jets suivants et la fin de l’effet.

- Scourge Strike et Frostscythe alimentent les effets actifs pour dix tours. L’empoisonnement peut être retiré après une sauvegarde réussie. Les notes d’effets manuelles restent conservées après expiration ou repos long.

- La chaîne Android prépare aussi un APK release non débogable et non signé. Pour une distribution directe, le script de signature locale aligne l’APK, vérifie sa signature et compare l’empreinte au certificat de distribution choisi. Le coffre de clés et ses mots de passe restent hors du dépôt et des exécutions publiques. Une mise à jour de l’application historique exige son certificat existant. Les packages d’essai gardent l’identifiant de préversion. [Signature Android](https://developer.android.com/tools/apksigner)

- Le [run 48321114100](https://github.com/woodymassart-ops/Dk-app/actions/runs/48321114100) a produit l’APK release non signé en plus des deux packages d’essai. La CI suivante vérifie la signature avec un certificat jetable et détruit cet APK signé après la vérification. La distribution conserve une clé distincte.

- Le [run 48324075745](https://github.com/woodymassart-ops/Dk-app/actions/runs/48324075745) a compilé les packages. La vérification stricte a rejeté des avertissements de métadonnées AndroidX sous la signature v1. Le script exige désormais la vérification sur les versions compatibles, la signature v2 et l’empreinte attendue du certificat.

- Le [run 48327193051](https://github.com/woodymassart-ops/Dk-app/actions/runs/48327193051) valide la signature Android avec un certificat jetable. Le [premier essai croisé](https://github.com/woodymassart-ops/Dk-app/actions/runs/48330325427) récupère bien le fichier Windows et détecte la fiche Android, puis la WebView cesse de répondre avant l’ouverture des paramètres. L’émulateur utilise désormais SwiftShader sans Vulkan pour cette recette. [Modes graphiques de l’émulateur](https://developer.android.com/studio/run/emulator-acceleration)

- Le [run 48333435878](https://github.com/woodymassart-ops/Dk-app/actions/runs/48333435878) atteint les paramètres Android. L’appel DevTools expire lors de la saisie de la phrase de test. La recette sépare désormais l’envoi des événements de son contrôle de l’état de l’interface.

- Le [run 48336592025](https://github.com/woodymassart-ops/Dk-app/actions/runs/48336592025) atteint le sélecteur. La sonde expire pendant l’injection du fichier. Le fichier synthétique est désormais copié dans le répertoire privé de l’APK de débogage émulé et sélectionné avec la commande DevTools dédiée.

- Le [run 48339766129](https://github.com/woodymassart-ops/Dk-app/actions/runs/48339766129) a lu le fichier généré par Windows et atteint la confirmation sur Android. La connexion à l’émulateur s’interrompt au rechargement. La recette ouvre une nouvelle connexion après confirmation et contrôle aussi le fichier de secours dans le stockage natif.

- Le [run 48342974588](https://github.com/woodymassart-ops/Dk-app/actions/runs/48342974588) a préparé l’APK. Le runner Windows ne disposait plus d’unzip. L’extraction des archives et le contrôle des illustrations passent désormais par Python sur les deux plateformes.

- Le [run 48346117781](https://github.com/woodymassart-ops/Dk-app/actions/runs/48346117781) confirme les packages Windows et Android après la correction d’extraction. L’émulateur se déconnecte après le choix du fichier. La recette vérifie son empreinte sur Android, consigne le refus du fichier s’il est affiché et alloue davantage de mémoire à l’émulateur.

### V13 Runic Warfare bêta 1
Le développement passe en `13.0.0-beta.1`. Le moteur de combat couvre déjà l’initiative et les tours, les dés, les dégâts et soins runiques, les sorts de zone à plusieurs cibles et le suivi de certains effets d’une minute. Cette étape ouvre la recette V13. Les durées dépendantes du tour des cibles et les règles laissées au MJ restent à confirmer.

Le numéro affiché dans l’application et celui des packages proviennent du même manifeste. Les clés des sauvegardes et l’identifiant Android de préversion restent compatibles. La recette croisée et la distribution Android signée restent des critères de livraison V16.

- Chains of Ice et Remorseless Winter suivent la fin du prochain tour de la cible lorsque son nom correspond à un participant unique. Death and Decay expire à la fin du prochain tour de Mordrim. Les effets des cibles hors initiative restent disponibles pour un retrait manuel.

- Death and Decay propose un jet de dégâts nécrotiques supplémentaires lorsque le joueur confirme qu’une attaque a blessé une cible encore maudite. Le jet reste visible dans l’historique, sans dépenser un deuxième emplacement.

- Préparation Soulforge : la Forge compare les CA et bonus d’attaque d’équipement réellement appliqués. La prévisualisation indique aussi l’évolution du DD et des emplacements maximum avant application.

- La Forge propose désormais les niveaux 18 à 20 dans chacune des trois spécialisations. La progression des emplacements et des sorts préparés suit le tableau Paladin 2024. Le don épique reste à choisir avec le MJ. [Progression du Paladin](https://www.dndbeyond.com/sources/dnd/br-2024/character-classes#Paladin)

- Préparation Chronicles : une recherche dans toute la campagne retrouve les notes, quêtes, PNJ, factions et lieux. Les résultats renvoient à leur rubrique et la recherche accepte les termes avec ou sans accents.

- Le [run 48368133522](https://github.com/woodymassart-ops/Dk-app/actions/runs/48368133522) produit les deux packages. Comme l’émulateur Google APIs se déconnecte à des étapes variables, la recette du transfert essaie une image Android 14 AOSP sans services Google. Le SDK de compilation Android reste au niveau 35.

- L’arsenal détaille la provenance de la CA, de l’attaque et du DD. Les objets personnalisés peuvent exiger une harmonisation avant d’appliquer leurs bonus. Le test Chromium vérifie la provenance du +2 du bouclier.

- L’export du journal pour le MJ accepte une campagne qui ne contient que des quêtes, PNJ, lieux ou factions. Android utilise son partage de fichiers natif. Le test Chromium vérifie la disponibilité de l’export dès la première entrée de campagne.

- Le catalogue hors ligne ajoute treize équipements courants du SRD. Les armures appliquent leur CA et leur règle de Dextérité. Les dés et propriétés des armes ajoutées servent de référence à la table. [Équipement D&D 2024](https://www.dndbeyond.com/sources/dnd/br-2024/equipment/)

- La recette Android garde une installation séparée de l’application historique. Le transfert s’effectue par fichier, avec sauvegarde de secours avant remplacement. L’export de fiche JSON utilise le partage natif sur Android et le téléchargement sur ordinateur.

- Le transfert distingue un format de fichier incorrect, un dépassement de taille et un échec d’authentification du fichier chiffré. L’application indique quel format sélectionner avant de recommencer.

### V14 Soulforge bêta 1

La branche passe en `14.0.0-beta.1` avec la progression jusqu’au niveau 20, l’équipement et l’harmonisation, les détails des bonus, la comparaison de builds, l’entraînement isolé et le suivi d’Auréombre. Ce jalon regroupe aussi le retour après export et la sélection d’une copie automatique antérieure.

Le parcours ciblé Chromium a restauré une fiche depuis une ancienne copie. La recette complète est relancée pour le jalon. Le transfert physique Windows–Android, les essais tablette et la signature de distribution restent ouverts.

### V15 Chronicles of Mordrim bêta 1

La branche passe en `15.0.0-beta.1`. Le journal et les collections de campagne disposent d’une recherche, de liens directs, d’illustrations locales et d’un export Markdown avec la progression, les relations, la réputation et les visites. Le bouton Discord copie ce même contenu. Le parcours ciblé Chromium a vérifié le téléchargement et le presse-papiers.

La recette V14 a produit Windows et Android. Le transfert via l’émulateur reste ouvert. Le jalon V15 relance les vérifications complètes. [CI V14](https://github.com/woodymassart-ops/Dk-app/actions/runs/48544379698)

### V16 Eternal Companion RC1

Le candidat `16.0.0-rc.1` regroupe le combat, la Forge, les chroniques, les sauvegardes chiffrées et les copies locales, la bibliothèque hors ligne et l’export PDF. La recette de ce commit génère Windows et Android ensemble. L’APK de recette garde l’identifiant Android de préversion pour que l’application historique puisse rester installée.

La livraison stable reste conditionnée à l’aller-retour chiffré sur appareils, au test sur tablette physique et au choix et à la validation du certificat de distribution. La recette V15 a produit les deux packages. Son test de transfert Android sur émulateur reste en échec. [CI V15](https://github.com/woodymassart-ops/Dk-app/actions/runs/48549584374)

### V17 en développement

Priorités : navigation mobile directe, commandes de combat regroupées, catalogue SRD hors ligne plus large, inventaire illustré et règles 2024 consultables depuis les actions. La recette vérifiera un tour complet sur téléphone, la consultation d’une règle et le retour à l’action en cours, ainsi que l’équipement et la provenance de la CA. La validation physique de V16 RC1 reste ouverte.

La barre mobile donne un accès direct à Personnage, Combat, Grimoire, Inventaire et Campagne. Le Repos reste accessible depuis la fiche, le combat et le menu Plus.

- Le catalogue V17 débute avec 86 entrées consultables hors ligne, des filtres par famille, rareté et harmonisation, et un chargement visuel par lots de douze. Les 52 nouvelles entrées indiquent leur page dans le [SRD français 5.2.1](https://media.dndbeyond.com/compendium-images/srd/5.2/FR_SRD_CC_v5.2.1.pdf).

- Les premières fiches magiques indiquent leur source 2024. Les capacités sans prise en charge par le moteur restent des références pour la table.

- Chaque famille du catalogue dispose d’un pictogramme accompagné d’un libellé. Les libellés rendent les types identifiables au clavier et au lecteur d’écran.

- Le combat et l’armurerie affichent des règles D&D 2024 repliables avec la page du SRD. Leur consultation conserve le contexte et distingue la règle de base du comportement actuel de l’application.

- Le combat regroupe les raccourcis d’attaque, de sort, de blessure et de soin. Le raccourci de sort ouvre les sorts préparés et offre un retour direct au combat.

- La fiche garde les champs manuels repliés au démarrage. Le panneau Modifier la fiche reste accessible au clavier et respecte le verrouillage du profil.

- Le catalogue passe à 105 entrées avec 19 anneaux du SRD 2024, leurs raretés, leur harmonisation et les pages de référence.

- Le sac affiche les propriétés et la commande Équiper avant les champs de modification. Les armures et le bouclier donnent la page du SRD. Les exigences de Force et les désavantages oubliés ont été renseignés.

- Le Grimoire explique les emplacements et l’écran Repos explique les conditions de récupération de D&D 2024. Les panneaux indiquent les pages du SRD.

### V17 bêta 1

La recette produit le ZIP Windows et l’APK Android. Le test Windows natif et la recette Chromium passent. Les captures mobiles montrent les commandes de combat en deux colonnes, l’illustration de l’arsenal centrée et les ressources du Sanctuaire visibles dès l’entrée. L’émulateur Android a affiché la fiche, puis la connexion de test est devenue indisponible avant la validation du transfert chiffré. Les essais physiques et la signature de distribution restent ouverts. [Recette bêta 1](https://github.com/woodymassart-ops/Dk-app/actions/runs/48593618965)

- Le catalogue passe à 144 entrées avec 36 variantes d’armures +1, +2 et +3 et trois armures magiques supplémentaires du SRD. La CA physique d’une armure magique reste active avant harmonisation.

### V17 bêta 3

Le retour du Grimoire replace le focus clavier sur le raccourci de sort en combat. La confirmation d’import précise la portée du remplacement et la création de la copie de secours. Les deux packages bêta 2 ont été générés et la recette Windows native est passée. L’émulateur Android a perdu la connexion ADB, laissant la restauration chiffrée et les essais physiques ouverts. [Recette bêta 2](https://github.com/woodymassart-ops/Dk-app/actions/runs/48602840037)

### V18 en développement

Priorités : correction des PV depuis la barre d’état, commandes de combat plus rapprochées sur téléphone, accès direct au sac avec aperçu de CA et reprise du contexte au retour au Grimoire et au catalogue.

- La barre de PV ouvre une correction manuelle des PV actuels depuis toutes les rubriques. La saisie respecte le maximum actif et conserve les PV temporaires.

- En combat, les boutons de dégâts et de soin sont regroupés avec leurs champs. Sur téléphone, les emplacements de l’arsenal précèdent le portrait.

- Le Grimoire reprend ses filtres et sa page. Le catalogue rouvre sa recherche, ses filtres et sa liste au même endroit. Le raccourci de combat garde une vue distincte sur les sorts préparés. Ces parcours ont été vérifiés dans Chromium.

- Le sac affiche la variation de CA avant d’équiper un objet, calculée avec les mêmes règles que la fiche.

### V18 bêta 1

La compilation, la recette Chromium, le test Windows natif et la restauration chiffrée sur l’émulateur Android 35 passent après relance. Les deux packages sont disponibles. Les essais sur téléphone et tablette physiques et la signature de distribution restent ouverts. [Recette V18](https://github.com/woodymassart-ops/Dk-app/actions/runs/48674373567)

### V19 Liber Mortis bêta 1

Le Grimoire conserve la double page sur PC et propose une liste compacte sur téléphone. Le raccourci de combat affiche directement les sorts préparés en liste sur mobile. La fiche de sort reprend les commandes habituelles. Le retour retrouve le sort et la position. Un bandeau original illustre le Liber Mortis. Le fondu de rubrique dure 130 ms et respecte la réduction des animations. Le retour en combat reste immédiat.
