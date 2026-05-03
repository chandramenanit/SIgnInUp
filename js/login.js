/* ============================================
   login.js — Login Logic
   ============================================ */

// If already logged in, skip to landing
if (localStorage.getItem('bb_current_user')) {
  window.location.href = 'landing.html';
}

// ── Toggle password visibility ──
document.querySelectorAll('.toggle-pw').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = document.getElementById(btn.dataset.target);
    target.type = target.type === 'password' ? 'text' : 'password';
    btn.textContent = target.type === 'password' ? '👁' : '🙈';
  });
});

// ── Helpers ──
function showError(fieldId, errId, show) {
  const field = document.getElementById(fieldId);
  const err   = document.getElementById(errId);
  if (show) {
    field.classList.add('error');
    err.classList.add('show');
  } else {
    field.classList.remove('error');
    err.classList.remove('show');
  }
  return !show;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// ── Form submission ──
document.getElementById('loginForm').addEventListener('submit', function(e) {
  e.preventDefault();
  let valid = true;

  const email    = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const remember = document.getElementById('rememberMe').checked;
  const loginError = document.getElementById('loginError');

  loginError.style.display = 'none';

  // Validate email
  valid = showError('loginEmail', 'loginEmailErr', !isValidEmail(email)) && valid;

  // Validate password
  valid = showError('loginPassword', 'loginPasswordErr', !password) && valid;

  if (!valid) return;

  // Authenticate
  const users = JSON.parse(localStorage.getItem('bb_users') || '[]');
  const user = users.find(u => 
    u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );

  if (!user) {
    loginError.style.display = 'flex';
    document.getElementById('loginEmail').classList.add('error');
    document.getElementById('loginPassword').classList.add('error');
    
    // Shake animation
    const form = document.getElementById('loginForm');
    form.style.animation = 'shake 0.4s ease';
    setTimeout(() => form.style.animation = '', 500);
    return;
  }

  // Store session
  const session = {
    userId: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    loginTime: new Date().toISOString(),
    remember
  };
  localStorage.setItem('bb_current_user', JSON.stringify(session));

  // Visual feedback
  const btn = this.querySelector('.btn-primary');
  btn.textContent = '✓ Welcome Back!';
  btn.style.background = '#22c55e';

  setTimeout(() => {
    window.location.href = 'landing.html';
  }, 800);
});

// ── Shake keyframe (injected) ──
const style = document.createElement('style');
style.textContent = `@keyframes shake {
  0%,100%{transform:translateX(0)}
  20%{transform:translateX(-8px)}
  40%{transform:translateX(8px)}
  60%{transform:translateX(-6px)}
  80%{transform:translateX(6px)}
}`;
document.head.appendChild(style);

// ── Real-time validation ──
document.getElementById('loginEmail').addEventListener('blur', function() {
  if (this.value) showError('loginEmail', 'loginEmailErr', !isValidEmail(this.value));
});
document.getElementById('loginPassword').addEventListener('input', function() {
  if (this.value) showError('loginPassword', 'loginPasswordErr', false);
});
