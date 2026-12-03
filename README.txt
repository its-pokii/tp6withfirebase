TP 6 DBJS — Vote étudiant avec Vue 3 et Firebase

lien du siteweb : https://tp6-ensas.web.app/


Installation et publication
1. Dans la console Firebase, crée ou sélectionne le projet du TP et enregistre une application Web. Dans Authentication, active le fournisseur Adresse e-mail/Mot de passe.
2. Crée la base Cloud Firestore (édition Standard, base par défaut) en mode production.
3. Dans Firestore, crée la collection Events. Ajoute un document à identifiant automatique avec les champs suivants :
   title        (string)     Concert de fin d’année
   description  (string)     Un concert pour célébrer la fin de l’année universitaire.
   date         (timestamp)  Choisis la date et l’heure du concert.
   yesVotes     (number)     0
   noVotes      (number)     0
   Répète cette opération pour chaque événement. Utilise le même type de date partout pour conserver l’ordre chronologique.
4. exécute les commandes suivantes dans CMD du fichier :
   npx firebase-tools login
   npx firebase-tools deploy --only "firestore:rules,hosting" --project tp6-ensas
5. Ouvre l’adresse Hosting affichée.
