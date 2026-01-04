// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
    getAuth, 
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
    updateProfile,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// Firebase Configuration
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

// Anti Spam Login System - seperti UTP
const loginAttempts = {
    count: 0,
    maxAttempts: 3,
    blockTime: 300000, // 5 menit dalam milliseconds
    blockedUntil: null
};

// Load login attempts from localStorage
function loadLoginAttempts() {
    const stored = localStorage.getItem('loginAttempts');
    if (stored) {
        const data = JSON.parse(stored);
        loginAttempts.count = data.count || 0;
        loginAttempts.blockedUntil = data.blockedUntil || null;
    }
}

// Save login attempts to localStorage
function saveLoginAttempts() {
    localStorage.setItem('loginAttempts', JSON.stringify({
        count: loginAttempts.count,
        blockedUntil: loginAttempts.blockedUntil
    }));
}

// Check if user is blocked
function isUserBlocked() {
    if (loginAttempts.blockedUntil) {
        const now = Date.now();
        if (now < loginAttempts.blockedUntil) {
            const remainingTime = Math.ceil((loginAttempts.blockedUntil - now) / 60000);
            return remainingTime;
        } else {
            // Reset if block time has passed
            loginAttempts.count = 0;
            loginAttempts.blockedUntil = null;
            saveLoginAttempts();
            return false;
        }
    }
    return false;
}

// Update login attempts display
function updateLoginAttemptsDisplay() {
    const attemptsDiv = document.getElementById('login-attempts');
    const blockedTime = isUserBlocked();
    
    if (blockedTime) {
        attemptsDiv.innerHTML = `⚠️ Terlalu banyak percobaan login gagal! Akun diblokir selama ${blockedTime} menit.`;
        attemptsDiv.classList.add('show');
    } else if (loginAttempts.count > 0) {
        const remaining = loginAttempts.maxAttempts - loginAttempts.count;
        attemptsDiv.innerHTML = `⚠️ Percobaan login gagal: ${loginAttempts.count}/${loginAttempts.maxAttempts}. Sisa kesempatan: ${remaining}`;
        attemptsDiv.classList.add('show');
    } else {
        attemptsDiv.classList.remove('show');
    }
}

// Tab switching - FUNGSI YANG BENAR
window.showTab = function(tabName, clickedButton) {
    // Hide all forms
    document.querySelectorAll('.form-container').forEach(form => {
        form.classList.remove('active');
    });
    
    // Remove active from all tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected form
    document.getElementById(`${tabName}-form`).classList.add('active');
    
    // Activate clicked tab
    if (clickedButton) {
        clickedButton.classList.add('active');
    }
    
    // Clear message
    hideMessage();
}

// Show message
function showMessage(message, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = message;
    messageDiv.className = `message show ${type}`;
    
    setTimeout(() => {
        hideMessage();
    }, 5000);
}

// Hide message
function hideMessage() {
    const messageDiv = document.getElementById('message');
    messageDiv.classList.remove('show');
}

// Handle Register
window.handleRegister = async function(event) {
    event.preventDefault();
    
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const confirm = document.getElementById('register-confirm').value;
    
    // Validate password match
    if (password !== confirm) {
        showMessage('Password tidak cocok!', 'error');
        return;
    }
    
    // Validate password strength
    if (password.length < 6) {
        showMessage('Password minimal 6 karakter!', 'error');
        return;
    }
    
    try {
        // Create user
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        
        // Update profile with name
        await updateProfile(userCredential.user, {
            displayName: name
        });
        
        showMessage('Registrasi berhasil! Silakan login.', 'success');
        
        // Reset form
        document.getElementById('register-name').value = '';
        document.getElementById('register-email').value = '';
        document.getElementById('register-password').value = '';
        document.getElementById('register-confirm').value = '';
        
        // Switch to login tab after 2 seconds
        setTimeout(() => {
            document.querySelector('.tab:first-child').click();
        }, 2000);
        
    } catch (error) {
        let errorMessage = 'Registrasi gagal!';
        
        switch(error.code) {
            case 'auth/email-already-in-use':
                errorMessage = 'Email sudah terdaftar!';
                break;
            case 'auth/invalid-email':
                errorMessage = 'Format email tidak valid!';
                break;
            case 'auth/weak-password':
                errorMessage = 'Password terlalu lemah!';
                break;
        }
        
        showMessage(errorMessage, 'error');
        console.error('Registration error:', error);
    }
}

// Handle Login
window.handleLogin = async function(event) {
    event.preventDefault();
    
    // Check if user is blocked
    const blockedTime = isUserBlocked();
    if (blockedTime) {
        showMessage(`Akun diblokir! Coba lagi dalam ${blockedTime} menit.`, 'error');
        updateLoginAttemptsDisplay();
        return;
    }
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    try {
        // Attempt login
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        
        // Reset login attempts on success
        loginAttempts.count = 0;
        loginAttempts.blockedUntil = null;
        saveLoginAttempts();
        
        showMessage('Login berhasil! Mengalihkan...', 'success');
        
        // Redirect to dashboard
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
        
    } catch (error) {
        // Increment failed attempts
        loginAttempts.count++;
        
        // Block user if max attempts reached
        if (loginAttempts.count >= loginAttempts.maxAttempts) {
            loginAttempts.blockedUntil = Date.now() + loginAttempts.blockTime;
            showMessage(`Terlalu banyak percobaan gagal! Akun diblokir selama 5 menit.`, 'error');
        } else {
            let errorMessage = 'Login gagal!';
            
            switch(error.code) {
                case 'auth/user-not-found':
                    errorMessage = 'Email tidak terdaftar!';
                    break;
                case 'auth/wrong-password':
                    errorMessage = 'Password salah!';
                    break;
                case 'auth/invalid-email':
                    errorMessage = 'Format email tidak valid!';
                    break;
                case 'auth/too-many-requests':
                    errorMessage = 'Terlalu banyak percobaan! Coba lagi nanti.';
                    loginAttempts.blockedUntil = Date.now() + loginAttempts.blockTime;
                    break;
                case 'auth/invalid-credential':
                    errorMessage = 'Email atau password salah!';
                    break;
            }
            
            showMessage(errorMessage, 'error');
        }
        
        saveLoginAttempts();
        updateLoginAttemptsDisplay();
        console.error('Login error:', error);
    }
}

// Handle Forgot Password
window.handleForgotPassword = async function(event) {
    event.preventDefault();
    
    const email = document.getElementById('forgot-email').value;
    
    try {
        await sendPasswordResetEmail(auth, email);
        showMessage('Link reset password telah dikirim ke email Anda!', 'success');
        document.getElementById('forgot-email').value = '';
    } catch (error) {
        let errorMessage = 'Gagal mengirim email reset!';
        
        switch(error.code) {
            case 'auth/user-not-found':
                errorMessage = 'Email tidak terdaftar!';
                break;
            case 'auth/invalid-email':
                errorMessage = 'Format email tidak valid!';
                break;
        }
        
        showMessage(errorMessage, 'error');
        console.error('Reset password error:', error);
    }
}

// Check auth state and redirect if logged in
onAuthStateChanged(auth, (user) => {
    if (user && window.location.pathname.endsWith('index.html')) {
        window.location.href = 'dashboard.html';
    }
});

// Initialize
loadLoginAttempts();
updateLoginAttemptsDisplay();