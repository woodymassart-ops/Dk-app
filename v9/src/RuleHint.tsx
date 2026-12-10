import React from 'react';

const rules2024={
  armor:{
    title:'Comment la CA est calculée',
    page:98,
    text:'Une armure légère ajoute la Dextérité à sa CA de base. Une armure intermédiaire limite ce bonus à +2. Une armure lourde utilise sa valeur fixe. Un bouclier ajoute son bonus si le porteur est formé et l’utilise.',
    app:'Mordrim affiche la provenance du total. La formation, les contraintes de Force et les pénalités de Discrétion se vérifient à table.',
  },
  turn:{
    title:'Actions, déplacement et initiative',
    page:14,
    text:'Les combattants jouent par ordre d’initiative. Pendant ton tour, tu peux te déplacer jusqu’à ta Vitesse et prendre une action. Tu choisis l’ordre des deux et tu peux répartir le déplacement autour de l’action.',
    app:'Le bouton Tour suivant suit la liste d’initiative. Sans combattants renseignés, Nouveau tour fait avancer le tour personnel.',
  },
  spellSlots:{
    title:'Emplacements de sort en D&D 2024',
    page:111,
    text:'Pour lancer un sort de niveau 1 ou plus, on dépense normalement un emplacement du niveau du sort ou d’un niveau supérieur. Les sorts mineurs ne dépensent pas d’emplacement.',
    app:'Les runes de Mordrim indiquent leur coût propre sur leur fiche.',
  },
  shortRest:{
    title:'Règle du repos court',
    page:198,
    text:'Le repos dure au moins une heure et commence avec au moins 1 PV. Chaque dé de vie dépensé rend autant de PV que son jet plus le modificateur de Constitution, pour un minimum de 1 PV.',
    app:'Dépense les dés au besoin, puis termine le repos pour appliquer la récupération de classe.',
  },
  longRest:{
    title:'Règle du repos long',
    page:199,
    text:'Le repos dure au moins huit heures et commence avec au moins 1 PV. Une créature qui le termine récupère ses PV et tous ses dés de vie.',
    app:'Valide les conditions avec le MJ avant de lancer la récupération dans Mordrim.',
  },
} as const;

export default function RuleHint({rule}:{rule:keyof typeof rules2024}){
  const entry=rules2024[rule];
  return <details className="rule-hint">
    <summary>{entry.title}</summary>
    <p>{entry.text}</p>
    <p>{entry.app}</p>
    <small>D&D 2024 · SRD français 5.2.1, p. {entry.page}</small>
  </details>;
}
