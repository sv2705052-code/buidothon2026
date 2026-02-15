// messflow-script.js
// Enhanced shared JavaScript for all portals
// Features: role persistence, auto-login check, loading states, error animations, logout confirmation, data refresh interval

// ────────────────────────────────────────────────
// Global Constants & Helpers
// ────────────────────────────────────────────────

const STORAGE_KEY_USER = 'messflow_currentUser';
const STORAGE_KEY_STUDENTS = 'messflow_students';

const ROLES = {
  student: { page: 'student.html', key: null },
  staff:   { page: 'staff.html',   key: 'staff123' },
  warden:  { page: 'warden.html',  key: 'warden456' }
};

const MESSAGES = {
  noRoll:      "Please enter your roll number",
  invalidRoll: "Roll number should be 7–12 alphanumeric characters",
  wrongKey:    (role) => `Invalid ${role.charAt(0).toUpperCase() + role.slice(1)} access key`,
  success:     "Login successful!",
  logoutConfirm: "Are you sure you want to logout?"
};

// ────────────────────────────────────────────────
// Utility Functions
// ────────────────────────────────────────────────

function getUser() {
  const data = localStorage.getItem(STORAGE_KEY_USER);
  return data ? JSON.parse(data) : null;
}

function setUser(userData) {
  localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(userData));
}

function clearUser() {
  localStorage.removeItem(STORAGE_KEY_USER);
}

function getStudents() {
  const data = localStorage.getItem(STORAGE_KEY_STUDENTS);
  return data ? JSON.parse(data) : {};
}

function saveStudents(students) {
  localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(students));
}

function showError(elementId, message) {
  const el = document.getElementById(elementId);
  if (el) {
    el.textContent = message;
    el.classList.add('shake');
    setTimeout(() => el.classList.remove('shake'), 600);
  }
}

function showSuccess(button, message = MESSAGES.success) {
  button.disabled = true;
  button.innerHTML = `<i class="fas fa-check mr-2"></i> ${message}`;
  button.classList.remove('btn-primary');
  button.classList.add('bg-green-600', 'hover:bg-green-700');
}

// ────────────────────────────────────────────────
// Login Page Logic (index.html)
// ────────────────────────────────────────────────

function initLoginPage() {
  if (!document.querySelector('.role-card')) return; // not login page

  let currentRole = 'student';

  function selectRole(role) {
    currentRole = role;

    document.querySelectorAll('.role-card').forEach(card => {
      card.classList.toggle('active', card.dataset.role === role);
    });

    ['student', 'staff', 'warden'].forEach(r => {
      document.getElementById(`${r}Input`).classList.toggle('hidden', r !== role);
    });

    // Auto-focus
    setTimeout(() => {
      const input = document.querySelector(`#${role}Input input`);
      if (input) input.focus();
    }, 150);
  }

  document.querySelectorAll('.role-card').forEach(card => {
    card.addEventListener('click', () => selectRole(card.dataset.role));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectRole(card.dataset.role);
      }
    });
  });

  // Default
  selectRole('student');

  // Login handler
  window.login = async function() {
    const btn = document.querySelector('button[onclick="login()"]');
    const errEl = document.getElementById('errorMsg');

    errEl.textContent = '';
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Logging in...';

    await new Promise(r => setTimeout(r, 800)); // simulated delay

    let success = false;
    let redirect = '';

    if (currentRole === 'student') {
      const roll = document.getElementById('roll').value.trim().toUpperCase();
      if (!roll) {
        showError('errorMsg', MESSAGES.noRoll);
      } else if (!/^[A-Za-z0-9]{7,12}$/.test(roll)) {
        showError('errorMsg', MESSAGES.invalidRoll);
      } else {
        setUser({ role: 'student', roll });
        success = true;
        redirect = 'student.html';
      }
    } else if (currentRole === 'staff') {
      const key = document.getElementById('staffKey').value.trim();
      if (key === ROLES.staff.key) {
        setUser({ role: 'staff' });
        success = true;
        redirect = 'staff.html';
      } else {
        showError('errorMsg', MESSAGES.wrongKey('staff'));
      }
    } else if (currentRole === 'warden') {
      const key = document.getElementById('wardenKey').value.trim();
      if (key === ROLES.warden.key) {
        setUser({ role: 'warden' });
        success = true;
        redirect = 'warden.html';
      } else {
        showError('errorMsg', MESSAGES.wrongKey('warden'));
      }
    }

    if (success) {
      showSuccess(btn);
      setTimeout(() => window.location.href = redirect, 1000);
    } else {
      btn.disabled = false;
      btn.innerHTML = 'Login Now';
    }
  };
}

// ────────────────────────────────────────────────
// Common Portal Features (student, staff, warden)
// ────────────────────────────────────────────────

function initPortal() {
  const user = getUser();
  if (!user) {
    window.location.href = 'index.html';
    return;
  }

  // Show roll in header if student
  const rollEl = document.getElementById('rollDisplay');
  if (rollEl) rollEl.textContent = user.roll || 'User';

  // Logout with confirmation
  window.logout = function() {
    if (confirm(MESSAGES.logoutConfirm)) {
      clearUser();
      window.location.href = 'index.html';
    }
  };

  // Optional: auto-refresh data every 15 seconds
  setInterval(() => {
    if (typeof loadStudentData === 'function') loadStudentData();
    if (typeof loadFeedbacks === 'function') loadFeedbacks();
  }, 15000);
}

// ────────────────────────────────────────────────
// Auto-run on page load
// ────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('.role-card')) {
    initLoginPage();
  } else {
    initPortal();
  }
});