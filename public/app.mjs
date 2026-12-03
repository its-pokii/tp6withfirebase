import { createApp } from 'https://cdn.jsdelivr.net/npm/vue@3.5.13/dist/vue.esm-browser.prod.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, signOut } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, collection, doc, onSnapshot, runTransaction, increment, serverTimestamp, query, orderBy } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const response = await fetch('/__/firebase/init.json');
if (!response.ok) {
  document.querySelector('#startup').textContent = 'Configuration introuvable. Ouvre cette application depuis Firebase Hosting.';
  throw new Error('Configuration Firebase indisponible');
}
const firebase = initializeApp(await response.json());
const auth = getAuth(firebase);
auth.languageCode = 'fr';
const db = getFirestore(firebase);

const EventCard = {
  props: ['event', 'uid'],
  template: '#card',
  data: () => ({ vote: '', busy: false, ready: false, error: '', stop: null }),
  computed: {
    dateLabel() {
      const value = this.event.date;
      const date = value?.toDate ? value.toDate() : new Date(value);
      return date.toLocaleString('fr-MA', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Africa/Casablanca' });
    }
  },
  mounted() {
    this.stop = onSnapshot(this.ballot(), snapshot => {
      this.vote = snapshot.data()?.vote || '';
      this.ready = true;
    }, () => { this.error = 'Lecture du vote impossible. Actualise la page.'; });
  },
  beforeUnmount() { this.stop?.(); },
  methods: {
    ballot() { return doc(db, 'Events', this.event.id, 'Votes', this.uid); },
    async cast(choice) {
      if (this.busy || this.vote) return;
      this.busy = true;
      this.error = '';
      try {
        const ballot = this.ballot();
        const event = doc(db, 'Events', this.event.id);
        // Une transaction concurrente relit le bulletin avant toute écriture.
        await runTransaction(db, async tx => {
          if ((await tx.get(ballot)).exists()) throw new Error('duplicate');
          tx.set(ballot, { vote: choice, createdAt: serverTimestamp() });
          tx.update(event, { [choice + 'Votes']: increment(1) });
        });
        this.vote = choice;
      } catch (e) {
        this.error = e.message === 'duplicate' ? 'Tu as déjà voté.' : 'Vote non confirmé. Vérifie ta connexion et réessaie.';
      } finally { this.busy = false; }
    }
  }
};

createApp({
  components: { EventCard },
  data: () => ({ ready: false, user: null, verified: false, register: false, email: '', password: '',
    busy: false, message: '', events: [], loading: false, stopEvents: null }),
  mounted() {
    onAuthStateChanged(auth, user => {
      this.stopEvents?.();
      this.events = [];
      this.user = user ? { uid: user.uid, email: user.email } : null;
      this.verified = !!user?.emailVerified;
      this.ready = true;
      if (!this.verified) return;
      this.loading = true;
      const events = query(collection(db, 'Events'), orderBy('date'));
      this.stopEvents = onSnapshot(events, snapshot => {
        this.events = snapshot.docs.map(item => ({ ...item.data(), id: item.id }));
        this.loading = false;
      }, () => { this.loading = false; this.message = 'Accès aux événements impossible. Vérifie ton compte et les règles Firestore.'; });
    });
  },
  methods: {
    async submit() {
      if (this.busy) return;
      const email = this.email.toLowerCase();
      if (!/^[^@\s]+@uca\.ac\.ma$/.test(email)) {
        this.message = 'Utilise ton adresse @uca.ac.ma.';
        return;
      }
      this.busy = true;
      this.message = '';
      try {
        if (this.register) {
          const credential = await createUserWithEmailAndPassword(auth, email, this.password);
          await sendEmailVerification(credential.user);
          this.message = 'Lien de vérification envoyé.';
        } else {
          await signInWithEmailAndPassword(auth, email, this.password);
        }
        this.password = '';
      } catch (e) {
        this.message = auth.currentUser ? 'Envoi du lien impossible. Utilise le bouton de renvoi.'
          : 'Opération impossible. Vérifie ton adresse, ton mot de passe et ta connexion (' + e.code + ').';
      } finally { this.busy = false; }
    },
    async resend() {
      this.busy = true;
      try { await sendEmailVerification(auth.currentUser); this.message = 'Nouveau lien envoyé.'; }
      catch { this.message = 'Envoi impossible. Patiente un instant avant de réessayer.'; }
      finally { this.busy = false; }
    },
    async logout() { await signOut(auth); this.password = ''; this.message = ''; }
  }
}).mount('#app');
