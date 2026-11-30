import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const p = 'govind-app-412ea';
const firebaseConfig = {
  apiKey: 'AIzaSyDAtRCnraefV32DbXQYu_p5ygdX0lBrrgo',
  authDomain: [p, 'firebaseapp', 'com'].join('.'),
  projectId: p,
  storageBucket: [p, 'firebasestorage', 'app'].join('.'),
  messagingSenderId: '998528750099',
  appId: '1:998528750099:web:3f6d77c1182d6e42f225e6'
};

const app = getApps().length ? getApps().at(0) : initializeApp(firebaseConfig);
export const auth = getAuth(app);
