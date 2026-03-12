import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-auth.js";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDTMvfWUQY0-GPqKgOj3hc91QMwEwPMA-I",
  authDomain: "e-commerce-krish.firebaseapp.com",
  projectId: "e-commerce-krish",
  storageBucket: "e-commerce-krish.firebasestorage.app",
  messagingSenderId: "777182216967",
  appId: "1:777182216967:web:5b8be53409be2fc137bba2",
  measurementId: "G-TE81MP5Q3F"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Auth State
let isLoggedIn = false;
let userEmail = "";
let userName = "";

function updateAuthHeader() {
  const authNav = document.getElementById("authHeaderNav");
  const cartCountElem = `<a href="cart.html" class="cart-icon">
                           🛍️ <span id="cartCount">0</span>
                         </a>`;

  if (authNav) {
    if (isLoggedIn) {
      authNav.innerHTML = `
        <span style="font-weight: 600; font-size: 15px; color: var(--clr-text-main);">Hello, ${userName || userEmail.split('@')[0]}</span>
        <button onclick="logout()" class="bento-btn" style="position: relative; opacity: 1; transform: none; margin-left:16px;">Logout</button>
        <span style="margin-left: 20px; display:inline-flex; align-items:center;">${cartCountElem}</span>
      `;
    } else {
      authNav.innerHTML = `
        <a href="javascript:void(0)" onclick="window.smoothNavigate('login.html')" style="font-weight: 600; color: var(--clr-text-main); text-decoration: none;">Log In</a>
        <span style="margin-left: 20px; display:inline-flex; align-items:center;">${cartCountElem}</span>
      `;
    }

    // Refresh the cart badge counter specifically after redefining the HTML
    if (typeof updateCartCount === 'function') {
      updateCartCount();
    } else {
      const cartBadge = document.getElementById("cartCount");
      if (cartBadge) {
        let cart = JSON.parse(localStorage.getItem("cart")) || [];
        let totalItems = 0;
        cart.forEach(item => {
          if (typeof item === 'object' && item !== null && item.quantity) {
            totalItems += item.quantity;
          } else {
            totalItems += 1;
          }
        });
        cartBadge.textContent = totalItems;
      }
    }
  }
}

onAuthStateChanged(auth, (user) => {
  if (user) {
    isLoggedIn = true;
    userEmail = user.email;
    userName = user.displayName || user.email.split('@')[0];
  } else {
    isLoggedIn = false;
    userEmail = "";
    userName = "";

    // Redirect if trying to access checkout while not logged in
    if (window.location.pathname.includes('checkout.html')) {
      sessionStorage.setItem('redirectAfterLogin', 'checkout.html');
      window.smoothNavigate('login.html');
      return;
    }
  }
  updateAuthHeader();
});

// Checkout navigation based on auth
window.goToCheckout = function () {
  if (isLoggedIn) {
    window.smoothNavigate('checkout.html');
  } else {
    sessionStorage.setItem('redirectAfterLogin', 'checkout.html');
    window.smoothNavigate('login.html');
  }
};

// Global Logout function
window.logout = function () {
  signOut(auth).then(() => {
    if (window.location.pathname.includes("checkout")) {
      window.smoothNavigate("index.html"); // boot checkout
    } else {
      window.location.reload();
    }
  }).catch((error) => {
    console.error("Logout error", error);
  });
};

// UI Toggling Logic for login.html
window.toggleAuth = function (type) {
  const highlight = document.getElementById('switcherHighlight');
  const wrapper = document.getElementById('formsWrapper');
  const btnLogin = document.getElementById('btnShowLogin');
  const btnSignup = document.getElementById('btnShowSignup');

  if (type === 'login') {
    highlight.style.transform = 'translateX(0)';
    wrapper.style.transform = 'translateX(0)';
    btnLogin.classList.add('active');
    btnSignup.classList.remove('active');
  } else {
    highlight.style.transform = 'translateX(100%)';
    wrapper.style.transform = 'translateX(-50%)'; // shift the 200% wide container
    btnSignup.classList.add('active');
    btnLogin.classList.remove('active');
  }
};

// Toggle Password Visibility
window.toggleVisibility = function (inputId, toggleElem) {
  const input = document.getElementById(inputId);
  if (input.type === "password") {
    input.type = "text";
    toggleElem.textContent = "Hide";
  } else {
    input.type = "password";
    toggleElem.textContent = "Show";
  }
};

// Password Strength Engine
window.checkStrength = function (password) {
  const meter = document.getElementById('strengthMeter');
  const fill = document.getElementById('strengthFill');
  const text = document.getElementById('strengthText');
  const errText = document.getElementById('signupPassErr');

  meter.style.display = 'block';
  text.style.display = 'block';

  let strength = 0;

  if (password.length > 0) strength += 1; // Base
  if (password.length >= 8) strength += 1;
  if (password.match(/[A-Z]/)) strength += 1;
  if (password.match(/[0-9]/)) strength += 1;
  if (password.match(/[^a-zA-Z0-9]/)) strength += 1;

  switch (strength) {
    case 0:
    case 1:
      fill.style.width = '20%';
      fill.style.background = '#ff3b3b';
      text.textContent = 'Weak';
      text.style.color = '#ff3b3b';
      errText.style.color = '#ff3b3b';
      break;
    case 2:
    case 3:
      fill.style.width = '60%';
      fill.style.background = '#ffa500';
      text.textContent = 'Moderate';
      text.style.color = '#ffa500';
      errText.style.color = '#ffa500';
      break;
    case 4:
    case 5:
      fill.style.width = '100%';
      fill.style.background = '#11998e';
      text.textContent = 'Strong';
      text.style.color = '#11998e';
      errText.style.color = '#11998e';
      errText.style.display = 'none'; // hide requirement
      break;
  }

  if (password.length === 0) {
    meter.style.display = 'none';
    text.style.display = 'none';
    errText.style.display = 'block';
    errText.style.color = '#666';
    return false;
  }

  return strength >= 3;
};

// Validation Helpers
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Form Handlers
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const signupForm = document.getElementById("signupForm");

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("loginEmail");
      const pass = document.getElementById("loginPassword");
      const emailErr = document.getElementById("loginEmailErr");

      email.classList.remove("error");
      emailErr.style.display = 'none';

      if (!isValidEmail(email.value)) {
        email.classList.add("error");
        emailErr.style.display = 'block';
        return;
      }

      if (pass.value) {
        // Firebase Login
        signInWithEmailAndPassword(auth, email.value, pass.value)
          .then((userCredential) => {
            const redirectUrl = sessionStorage.getItem('redirectAfterLogin') || 'index.html';
            sessionStorage.removeItem('redirectAfterLogin');
            window.smoothNavigate(redirectUrl);
          })
          .catch((error) => {
            console.error("Firebase Auth Login Error:", error);
            // Make error human readable
            let msg = "Invalid credentials. Please try again.";
            if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
              msg = "Account not found or password incorrect.";
            } else if (error.code === 'auth/too-many-requests') {
              msg = "Too many failed attempts. Try again later.";
            }

            const emailErr = document.getElementById("loginEmailErr");
            if (emailErr) {
              emailErr.textContent = msg;
              emailErr.style.display = 'block';
              emailErr.style.color = '#ff3b3b';
              document.getElementById("loginEmail").classList.add("error");
            } else {
              console.error(msg);
            }
          });
      }
    });
  }

  if (signupForm) {
    signupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("signupName");
      const email = document.getElementById("signupEmail");
      const pass = document.getElementById("signupPassword");
      const confirm = document.getElementById("signupConfirm");

      const emailErr = document.getElementById("signupEmailErr");
      const confirmErr = document.getElementById("signupConfirmErr");

      // Reset state
      let hasError = false;
      [email, confirm].forEach(el => el.classList.remove('error'));
      [emailErr, confirmErr].forEach(el => el.style.display = 'none');

      // Email Regex
      if (!isValidEmail(email.value)) {
        email.classList.add("error");
        emailErr.style.display = 'block';
        hasError = true;
      }

      // Password Policy Math
      if (!checkStrength(pass.value)) {
        hasError = true;
        document.getElementById('signupPassErr').style.color = '#ff3b3b';
      }

      // Matching
      if (pass.value !== confirm.value) {
        confirm.classList.add("error");
        confirmErr.style.display = 'block';
        hasError = true;
      }

      if (!hasError) {
        // Firebase Signup
        createUserWithEmailAndPassword(auth, email.value, pass.value)
          .then((userCredential) => {
            const user = userCredential.user;
            return updateProfile(user, {
              displayName: name.value
            }).then(() => {
              const redirectUrl = sessionStorage.getItem('redirectAfterLogin') || 'index.html';
              sessionStorage.removeItem('redirectAfterLogin');
              window.smoothNavigate(redirectUrl);
            });
          })
          .catch((error) => {
            console.error("Firebase Auth Signup Error:", error);
            let msg = error.message;
            if (error.code === 'auth/email-already-in-use') {
              msg = "This email is already registered. Please log in.";
            }

            const signupEmailErr = document.getElementById("signupEmailErr");
            if (signupEmailErr) {
              signupEmailErr.textContent = msg;
              signupEmailErr.style.display = 'block';
              signupEmailErr.style.color = '#ff3b3b';
              document.getElementById("signupEmail").classList.add("error");
            } else {
              console.error("Signup failed: " + msg);
            }
          });
      }
    });
  }
});

// Register Service Worker for Asset Caching
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((registration) => {
      console.log('ServiceWorker registration successful with scope: ', registration.scope);
    }, (err) => {
      console.log('ServiceWorker registration failed: ', err);
    });
  });
}
