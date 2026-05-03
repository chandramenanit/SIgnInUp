/* ============================================
   register.js — Registration Logic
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
document.getElementById('registerForm').addEventListener('submit', function(e) {
  e.preventDefault();
  let valid = true;

  const firstName = document.getElementById('firstName').value.trim();
  const lastName  = document.getElementById('lastName').value.trim();
  const email     = document.getElementById('regEmail').value.trim();
  const password  = document.getElementById('regPassword').value;
  const confirm   = document.getElementById('confirmPassword').value;
  const agreed    = document.getElementById('agreeTerms').checked;

  // Validate first name
  valid = showError('firstName', 'firstNameErr', !firstName) && valid;

  // Validate last name
  valid = showError('lastName', 'lastNameErr', !lastName) && valid;

  // Validate email
  valid = showError('regEmail', 'regEmailErr', !isValidEmail(email)) && valid;

  // Validate password length
  if (password.length < 8) {
    showError('regPassword', 'regPasswordErr', true);
    valid = false;
  } else {
    showError('regPassword', 'regPasswordErr', false);
  }

  // Validate password match
  if (password !== confirm || !confirm) {
    showError('confirmPassword', 'confirmPasswordErr', true);
    document.getElementById('confirmPasswordErr').textContent = 
      !confirm ? 'Please confirm your password' : 'Passwords do not match';
    valid = false;
  } else {
    showError('confirmPassword', 'confirmPasswordErr', false);
  }

  // Validate terms
  const agreeErr = document.getElementById('agreeErr');
  if (!agreed) {
    agreeErr.classList.add('show');
    valid = false;
  } else {
    agreeErr.classList.remove('show');
  }

  if (!valid) return;

  // Check if email already registered
  const users = JSON.parse(localStorage.getItem('bb_users') || '[]');
  const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    const emailErr = document.getElementById('regEmailErr');
    emailErr.textContent = 'This email is already registered';
    showError('regEmail', 'regEmailErr', true);
    return;
  }

  // Store user
  const newUser = {
    id: Date.now(),
    firstName,
    lastName,
    email: email.toLowerCase(),
    password, // In production, never store plain passwords!
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  localStorage.setItem('bb_users', JSON.stringify(users));

  // Visual feedback
  const btn = this.querySelector('.btn-primary');
  btn.textContent = '✓ Account Created!';
  btn.style.background = '#22c55e';

  setTimeout(() => {
    window.location.href = 'login.html';
  }, 1000);
});

// ── Real-time validation ──
document.getElementById('regEmail').addEventListener('blur', function() {
  if (this.value) showError('regEmail', 'regEmailErr', !isValidEmail(this.value));
});
document.getElementById('regPassword').addEventListener('input', function() {
  if (this.value.length > 0) showError('regPassword', 'regPasswordErr', this.value.length < 8);
});
document.getElementById('confirmPassword').addEventListener('input', function() {
  const pw = document.getElementById('regPassword').value;
  if (this.value) {
    document.getElementById('confirmPasswordErr').textContent = 'Passwords do not match';
    showError('confirmPassword', 'confirmPasswordErr', this.value !== pw);
  }
});
