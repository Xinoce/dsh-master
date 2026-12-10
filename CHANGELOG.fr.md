# Journal des modifications

## 1.0.1 — Adaptation française des instructions

- Réécriture en français du cadrage des outils transmis par DSH.
- Ajout d'une règle de décision : réponse directe si aucun outil n'est nécessaire.
- Distinction explicite entre DSH, le plugin relais et les outils réellement disponibles.
- Suppression de la formulation qui minimisait les permissions et de l'exemple d'outil codé en dur.
- Ajout de règles de prudence pour les opérations sur les fichiers et les commandes.
- Traduction en français des descriptions des outils locaux du moteur.
- Mise à jour du prompt de l'agent et synchronisation de sa copie d'exécution dans `resources/runtime/driver.js`.
- Réécriture du README principal en français.

Les consignes de prompt orientent le modèle mais ne remplacent pas des contrôles de permission techniques. Les appels d'outils de DeepSeek Web restent simulés par génération de texte et parsing ; ils ne deviennent pas du function calling natif.
