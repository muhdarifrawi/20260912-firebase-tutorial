// Import stylesheets
import './style.css';
// Firebase App (the core Firebase SDK) is always required
import { initializeApp } from 'firebase/app';

// Add the Firebase products and methods that you want to use
import {
    getAuth,
    EmailAuthProvider,
    signOut,
    onAuthStateChanged,
} from 'firebase/auth';
import {
    getFirestore, 
    addDoc, 
    collection, 
    query,
    orderBy,
    onSnapshot
} from 'firebase/firestore';

import * as firebaseui from 'firebaseui';

// Document elements
const startRsvpButton = document.getElementById('startRsvp');
const guestbookContainer = document.getElementById('guestbook-container');

const form = document.getElementById('leave-message');
const input = document.getElementById('message');
const guestbook = document.getElementById('guestbook');
const numberAttending = document.getElementById('number-attending');
const rsvpYes = document.getElementById('rsvp-yes');
const rsvpNo = document.getElementById('rsvp-no');

let rsvpListener = null;
let guestbookListener = null;

let db, auth;

async function main() {
    // Add Firebase project configuration object here
    const firebaseConfig = {
        apiKey: 'AIzaSyCiFXJ3pjL8gvKdbjCXzCSKY7XTS3c1wOw',
        authDomain: 'fir-web-codelab-77c20.firebaseapp.com',
        projectId: 'fir-web-codelab-77c20',
        storageBucket: 'fir-web-codelab-77c20.firebasestorage.app',
        messagingSenderId: '912379154737',
        appId: '1:912379154737:web:43e4d7186a13ff3f6b2010',
        measurementId: 'G-7F6PCYEB14',
    };

    initializeApp(firebaseConfig);
    auth = getAuth();
    db = getFirestore();

    // FirebaseUI config
    const uiConfig = {
        credentialHelper: firebaseui.auth.CredentialHelper.NONE,
        signInOptions: [
            // Email / Password Provider.
            EmailAuthProvider.PROVIDER_ID,
        ],
        callbacks: {
            signInSuccessWithAuthResult: function (authResult, redirectUrl) {
                // Handle sign-in.
                // Return false to avoid redirect.
                return false;
            },
        },
    };

    // Initialize the FirebaseUI widget using Firebase
    const ui = new firebaseui.auth.AuthUI(auth);

    // Listen to RSVP clicks on RSVP button
    startRsvpButton.addEventListener('click', () => {
        if (auth.currentUser) {
            // user is signed in. allows to log out.
            signOut(auth);
        } else {
            ui.start('#firebaseui-auth-container', uiConfig);
        }
    });

    // Listen to current Auth state
    onAuthStateChanged(auth, (user) => {
        if (user) {
            startRsvpButton.textContent = 'Log Out';
            // Show guestbook when logged in
            guestbookContainer.style.display = 'block';
        } else {
            startRsvpButton.textContent = 'RSVP';
            // Hide guestbook when logged out
            guestbookContainer.style.display = 'none';
        }
    });

    // Listen to form submission (messages form)
    form.addEventListener('submit', async (e) => {
        // Prevent form default action (refreshes/redirects page after submission)
        e.preventDefault();
        console.log("MESSAGE SEND CLICKED");
        console.log("db >>>", db);
        console.log("addDoc >>> ", {
            text: input.value,
            timestamp: Date.now(),
            name: auth.currentUser.displayName,
            userId: auth.currentUser.uid,
        });
        // Write new message to the database collection (in firebase) "guestbook"
        addDoc(collection(db, "guestbook"), {
            text: input.value,
            timestamp: Date.now(),
            name: auth.currentUser.displayName,
            userId: auth.currentUser.uid,
        });

        // Clear message input field
        input.value = '';
        // Return false to avoid redirect
        return false;
    });

    // Query for messages
    const q = query(collection(db, 'guestbook'), orderBy('timestamp', 'desc'));
    onSnapshot(q, snaps => {
        // Reset page
        guestbook.innerHTML = '';
        // Loop through documents in database
        snaps.forEach(doc => {
            // Create an HTML entry for each document and add it to the chat
            const entry = document.createElement('p');
            entry.textContent = doc.data().name + ': ' + doc.data().text;
            guestbook.appendChild(entry);
        });
    });
}
main();
