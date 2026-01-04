// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
    getAuth, 
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// Firebase Configuration (sama dengan app.js)
const firebaseConfig = {
  apiKey: "AIzaSyDKuzytqMYm88X69HobzX_upGRCP5U-cOE",
  authDomain: "login-app-84740.firebaseapp.com",
  projectId: "login-app-84740",
  storageBucket: "login-app-84740.firebasestorage.app",
  messagingSenderId: "477858308718",
  appId: "1:477858308718:web:b7cfffbf51d16a08a5bc7f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Handle Logout
window.handleLogout = async function() {
    try {
        await signOut(auth);
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout error:', error);
        alert('Gagal logout!');
    }
}

// Check auth state
onAuthStateChanged(auth, (user) => {
    if (user) {
        // User is logged in
        document.getElementById('user-name').textContent = user.displayName || 'User';
        document.getElementById('user-email').textContent = user.email;
        document.getElementById('last-login').textContent = new Date().toLocaleString('id-ID');
    } else {
        // User is not logged in, redirect to login page
        window.location.href = 'index.html';
    }
});