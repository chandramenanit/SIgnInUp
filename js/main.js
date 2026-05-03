/* ============================================
   main.js — Landing Page Logic
   ============================================ */

// ── Auth guard ──
const sessionStr = localStorage.getItem('bb_current_user');
if (!sessionStr) {
  window.location.href = 'login.html';
}
const session = JSON.parse(sessionStr || '{}');

// ── Set user name in navbar ──
const navUserName = document.getElementById('navUserName');
if (navUserName && session.firstName) {
  navUserName.textContent = session.firstName;
}

// ── Logout ──
document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.removeItem('bb_current_user');
  window.location.href = 'login.html';
});

// ── Navbar scroll effect ──
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
});

// ── Hamburger menu ──
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navLinks.classList.toggle('open');
});

// ── Page navigation ──
function showPage(pageName) {
  // Hide all sections
  document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
  // Show target
  const target = document.getElementById('page-' + pageName);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  // Update active nav link
  document.querySelectorAll('.nav-link').forEach(a => {
    a.classList.toggle('active', a.dataset.page === pageName);
  });
  // Close mobile menu
  hamburger.classList.remove('active');
  navLinks.classList.remove('open');
}

// Nav link click handlers
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    showPage(link.dataset.page);
  });
});

// ── Toast utility ──
function showToast(msg, icon = '✈️') {
  const toast = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  document.getElementById('toastIcon').textContent = icon;
  toast.style.display = 'flex';
  toast.classList.remove('hide');
  setTimeout(() => {
    toast.classList.add('hide');
    setTimeout(() => { toast.style.display = 'none'; }, 400);
  }, 3500);
}

// ── Helpers ──
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function setError(fieldId, errId, show, msg) {
  const field = document.getElementById(fieldId);
  const err   = document.getElementById(errId);
  if (!field || !err) return !show;
  if (msg) err.textContent = msg;
  if (show) {
    field.classList.add('error');
    err.classList.add('show');
  } else {
    field.classList.remove('error');
    err.classList.remove('show');
  }
  return !show;
}

// ── BOOKING FORM ──
const bookingForm = document.getElementById('bookingForm');
if (bookingForm) {
  // Pre-fill name from session
  const bkName = document.getElementById('bkName');
  if (bkName && session.firstName) {
    bkName.value = `${session.firstName} ${session.lastName || ''}`.trim();
  }

  // Set min date to today
  const bkDate = document.getElementById('bkDate');
  if (bkDate) {
    const today = new Date().toISOString().split('T')[0];
    bkDate.min = today;
  }

  bookingForm.addEventListener('submit', function(e) {
    e.preventDefault();
    let valid = true;

    const name   = document.getElementById('bkName').value.trim();
    const dest   = document.getElementById('bkDest').value;
    const date   = document.getElementById('bkDate').value;
    const people = document.getElementById('bkPeople').value;
    const type   = document.getElementById('bkType').value;

    valid = setError('bkName',   'bkNameErr',   !name,   'Full name is required') && valid;
    valid = setError('bkDest',   'bkDestErr',   !dest,   'Please select a destination') && valid;
    valid = setError('bkPeople', 'bkPeopleErr', !people, 'Number of travellers required') && valid;
    valid = setError('bkType',   'bkTypeErr',   !type,   'Please select a package type') && valid;

    // Date validation
    let dateValid = !!date;
    if (date) {
      const selected = new Date(date);
      const today    = new Date();
      today.setHours(0,0,0,0);
      dateValid = selected >= today;
    }
    valid = setError('bkDate', 'bkDateErr', !dateValid, 'Please select a future date') && valid;

    if (!valid) return;

    // Save booking to localStorage
    const bookings = JSON.parse(localStorage.getItem('bb_bookings') || '[]');
    bookings.push({
      id: Date.now(),
      userId: session.userId,
      name, dest, date, people, type,
      notes: document.getElementById('bkNotes').value,
      createdAt: new Date().toISOString()
    });
    localStorage.setItem('bb_bookings', JSON.stringify(bookings));

    // Show success
    const success = document.getElementById('bookingSuccess');
    success.classList.add('show');
    bookingForm.querySelector('.btn-primary').textContent = '✓ Booking Confirmed!';
    bookingForm.querySelector('.btn-primary').style.background = '#22c55e';

    showToast(`Booking to ${dest} confirmed! 🎉`, '🌍');

    setTimeout(() => {
      bookingForm.reset();
      success.classList.remove('show');
      bookingForm.querySelector('.btn-primary').textContent = 'Confirm Booking →';
      bookingForm.querySelector('.btn-primary').style.background = '';
      if (bkName && session.firstName) {
        bkName.value = `${session.firstName} ${session.lastName || ''}`.trim();
      }
    }, 4000);
  });
}

// ── CONTACT FORM ──
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  // Pre-fill from session
  const ctName  = document.getElementById('ctName');
  const ctEmail = document.getElementById('ctEmail');
  if (ctName && session.firstName) ctName.value = `${session.firstName} ${session.lastName || ''}`.trim();
  if (ctEmail && session.email)    ctEmail.value = session.email;

  contactForm.addEventListener('submit', function(e) {
    e.preventDefault();
    let valid = true;

    const name    = document.getElementById('ctName').value.trim();
    const email   = document.getElementById('ctEmail').value.trim();
    const subject = document.getElementById('ctSubject').value;
    const message = document.getElementById('ctMessage').value.trim();

    valid = setError('ctName',    'ctNameErr',    !name,               'Name is required') && valid;
    valid = setError('ctEmail',   'ctEmailErr',   !isValidEmail(email), 'Enter a valid email') && valid;
    valid = setError('ctSubject', 'ctSubjectErr', !subject,            'Please select a subject') && valid;
    valid = setError('ctMessage', 'ctMessageErr', message.length < 20, 'Message must be at least 20 characters') && valid;

    if (!valid) return;

    // Save message
    const messages = JSON.parse(localStorage.getItem('bb_messages') || '[]');
    messages.push({ id: Date.now(), name, email, subject, message, createdAt: new Date().toISOString() });
    localStorage.setItem('bb_messages', JSON.stringify(messages));

    // Show success
    const success = document.getElementById('contactSuccess');
    success.classList.add('show');
    contactForm.querySelector('.btn-primary').textContent = '✓ Message Sent!';
    contactForm.querySelector('.btn-primary').style.background = '#22c55e';

    showToast('Message sent! We\'ll be in touch soon.', '📬');

    setTimeout(() => {
      contactForm.reset();
      success.classList.remove('show');
      contactForm.querySelector('.btn-primary').textContent = 'Send Message →';
      contactForm.querySelector('.btn-primary').style.background = '';
      if (ctName && session.firstName) ctName.value = `${session.firstName} ${session.lastName || ''}`.trim();
      if (ctEmail && session.email)    ctEmail.value = session.email;
    }, 4000);
  });
}

// ── Animate cards on scroll ──
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.feature-card, .dest-card, .package-card').forEach((el, i) => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = `opacity 0.5s ease ${i * 0.08}s, transform 0.5s ease ${i * 0.08}s`;
  observer.observe(el);
});
