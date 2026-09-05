import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, setDoc, doc } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBS_VoNkxqNuxMMeJgMsVlroLIUjjQgBzw",
  authDomain: "eventor-gkdev.firebaseapp.com",
  projectId: "eventor-gkdev",
  storageBucket: "eventor-gkdev.firebasestorage.app",
  messagingSenderId: "717296698206",
  appId: "1:717296698206:web:7556f0e121323f426b05cf"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

async function run() {
  console.log('Testing unauthenticated getDocs:');
  try {
    const snap = await getDocs(collection(db, 'categories'));
    console.log('Success! Docs count:', snap.size);
  } catch (err) {
    console.log('Unauthenticated getDocs failed:', err.message);
  }

  console.log('\nTesting signInAnonymously:');
  try {
    const cred = await signInAnonymously(auth);
    console.log('Signed in anonymously! UID:', cred.user.uid);

    console.log('Testing authenticated getDocs:');
    const snap2 = await getDocs(collection(db, 'categories'));
    console.log('Authenticated getDocs success! Docs count:', snap2.size);

    console.log('Testing authenticated setDoc:');
    await setDoc(doc(db, 'test_col', 'test_doc'), { hello: 'world', timestamp: Date.now() });
    console.log('Authenticated setDoc success!');
  } catch (err) {
    console.log('Authenticated operation failed:', err.message);
  }

  process.exit(0);
}

run();
