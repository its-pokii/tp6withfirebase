TP 6 DBJS — Vote étudiant avec Vue 3 et Firebase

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
4. Depuis le dossier contenant firebase.json, avec Node.js et npm installés, exécute les commandes suivantes. Remplace ID_DU_PROJET par l’identifiant Firebase du projet de TP.
   npx firebase-tools login
   npx firebase-tools deploy --only "firestore:rules,hosting" --project tp6-ensas
5. Ouvre l’adresse Hosting affichée. L’application lit sa configuration dans /__/firebase/init.json. Les bibliothèques Vue et Firebase sont chargées depuis leurs CDN.

Fonctionnement
L’étudiant crée son compte avec une adresse @uca.ac.ma, valide le lien reçu et actualise la page. Pour le modifier, adapte le contrôle dans public/app.mjs, les libellés dans public/index.html et le contrôle dans firestore.rules.

Chaque bulletin est un document Events/{eventId}/Votes/{uid}. L’identifiant Firebase de l’étudiant est unique dans la sous-collection de cet événement. Une transaction lit ce document, le crée s’il est absent et incrémente le compteur correspondant. Firestore applique les deux écritures ensemble. Les règles vérifient le domaine, la vérification de l’adresse, l’auteur, le choix et la variation exacte des compteurs. Seul l’étudiant peut lire son bulletin. Les abonnements onSnapshot actualisent les résultats et le choix personnel.

Vérification après publication
• Avant confirmation du courriel, le compte doit rester sur l’écran de vérification.
• Ouvre deux onglets avec le même compte et vote dans chacun pour le même événement. Un seul bulletin doit exister et un seul compteur doit augmenter de 1.
• Avec un second compte vérifié dans une autre session, vote No. Le compteur No doit augmenter aussi dans la première session.
• Recharge la page et vérifie que le choix est conservé. Le même étudiant doit encore pouvoir voter pour un autre événement.
