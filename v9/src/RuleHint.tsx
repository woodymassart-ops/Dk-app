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
