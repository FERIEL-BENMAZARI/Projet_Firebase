// Configuration Firebase

const firebaseConfig = {
  apiKey: "AIzaSyBWGBLk8cxhYl_Z9Gd2gvQpzQze78LA9TQ",
  authDomain: "mini-challenge-cloud.firebaseapp.com",
  projectId: "mini-challenge-cloud",
  storageBucket: "mini-challenge-cloud.firebasestorage.app",
  messagingSenderId: "436388784658",
  appId: "1:436388784658:web:059311a61370d1d45c46cb",
  measurementId: "G-0S0LL7KG58"
};

// Initialiser Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();


// Sélection des éléments HTML

const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const signupBtn = document.getElementById('signup-btn');
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const userInfo = document.getElementById('user-info');
const userEmailSpan = document.getElementById('user-email');
const authSection = document.getElementById('auth-section');
const postSection = document.getElementById('post-section');
const postBtn = document.getElementById('post-btn');
const postContent = document.getElementById('post-content');
const messagesDiv = document.getElementById('messages');

// Vérifier que tous les éléments sont trouvés
console.log('emailInput:', emailInput);
console.log('signupBtn:', signupBtn);
console.log('messagesDiv:', messagesDiv);

// Créer la modal pour les erreurs
const errorModal = document.createElement('div');
errorModal.id = 'error-modal';
errorModal.style.cssText = `
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  justify-content: center;
  align-items: center;
`;

const errorBox = document.createElement('div');
errorBox.style.cssText = `
  background-color: white;
  border-radius: 8px;
  padding: 30px;
  max-width: 500px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  text-align: center;
`;

const errorTitle = document.createElement('h2');
errorTitle.textContent = 'Erreur';
errorTitle.style.cssText = `
  color: #f44336;
  margin-bottom: 15px;
  font-size: 1.5rem;
`;

const errorMessage = document.createElement('p');
errorMessage.style.cssText = `
  color: #333;
  margin-bottom: 20px;
  line-height: 1.6;
`;

const errorButton = document.createElement('button');
errorButton.textContent = 'Fermer';
errorButton.style.cssText = `
  background-color: #4CAF50;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 5px;
  cursor: pointer;
  font-weight: bold;
  transition: background-color 0.3s;
`;

errorButton.addEventListener('mouseover', () => {
  errorButton.style.backgroundColor = '#45a049';
});

errorButton.addEventListener('mouseout', () => {
  errorButton.style.backgroundColor = '#4CAF50';
});

errorButton.addEventListener('click', () => {
  errorModal.style.display = 'none';
});

errorBox.appendChild(errorTitle);
errorBox.appendChild(errorMessage);
errorBox.appendChild(errorButton);
errorModal.appendChild(errorBox);
document.body.appendChild(errorModal);

// Fonction pour traduire et afficher les erreurs Firebase
function handleAuthError(error) {
  let message = '';
  
  switch(error.code) {
    case 'auth/invalid-login-credentials':
      message = 'Email ou mot de passe incorrect. Veuillez vérifier vos identifiants.';
      break;
    case 'auth/invalid-email':
      message = 'Adresse email invalide. Veuillez entrer une adresse email valide.';
      break;
    case 'auth/email-already-in-use':
      message = 'Cette adresse email est déjà utilisée. Veuillez choisir une autre adresse.';
      break;
    default:
      message = error.message || 'Une erreur est survenue. Veuillez réessayer.';
  }
  
  showError(message);
}

function showError(message) {
  errorMessage.textContent = message;
  errorModal.style.display = 'flex';
}


// Authentification

// Inscription
signupBtn.addEventListener('click', () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  
  if (!email || !password) {
    showError('Veuillez remplir tous les champs.');
    return;
  }
  
  auth.createUserWithEmailAndPassword(email, password)
    .then(userCredential => {
      console.log("Inscription réussie", userCredential.user);
      emailInput.value = '';
      passwordInput.value = '';
    })
    .catch(error => handleAuthError(error));
});

// Connexion
loginBtn.addEventListener('click', () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  
  if (!email || !password) {
    showError('Veuillez remplir tous les champs.');
    return;
  }
  
  auth.signInWithEmailAndPassword(email, password)
    .then(userCredential => {
      console.log("Connexion réussie", userCredential.user);
      emailInput.value = '';
      passwordInput.value = '';
    })
    .catch(error => handleAuthError(error));
});

// Déconnexion
logoutBtn.addEventListener('click', () => {
  auth.signOut();
});

// Observer l’état de connexion
auth.onAuthStateChanged(user => {
  if(user) {
    authSection.style.display = "none";
    userInfo.style.display = "block";
    postSection.style.display = "block";
    userEmailSpan.textContent = user.email;
  } else {
    authSection.style.display = "block";
    userInfo.style.display = "none";
    postSection.style.display = "none";
    userEmailSpan.textContent = "";
  }
});


// Publication de messages

postBtn.addEventListener('click', (e) => {
  e.preventDefault();
  const user = auth.currentUser;
  const content = postContent.value.trim();
  
  if (!content) {
    showError('Le message ne peut pas être vide.');
    return;
  }
  
  if (content.length > 300) {
    showError('Le message ne doit pas dépasser 300 caractères.');
    return;
  }
  
  if (user) {
    db.collection('messages').add({
      uid: user.uid,
      email: user.email,
      content: content,
      timestamp: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => {
      postContent.value = '';
      console.log('Message publié avec succès');
    })
      .catch(err => {
       
          showError('Erreur lors de la publication: ' + err.message);
        
      });
  } 
});


// Affichage des messages en temps réel
setTimeout(() => {
  db.collection('messages')
    .orderBy('timestamp', 'desc')
    .onSnapshot(
      snapshot => {
        messagesDiv.innerHTML = "";
        if (snapshot.empty) {
          messagesDiv.innerHTML = '<p style="text-align: center; color: #999;">Aucun message pour le moment</p>';
        } else {
          snapshot.forEach(doc => {
            const msg = doc.data();
            const time = msg.timestamp ? msg.timestamp.toDate().toLocaleString() : '...';
            const div = document.createElement('div');
            div.className = 'message';
            div.innerHTML = `<div class="message-author">${msg.email}</div><div class="message-content">${msg.content}</div><div class="message-time">${time}</div>`;
            messagesDiv.appendChild(div);
          });
        }
      },
      error => {
        console.error("Erreur Firestore:", error);
        messagesDiv.innerHTML = '<p style="color: red;">Erreur lors du chargement des messages</p>';
      }
    );
}, 1000);
