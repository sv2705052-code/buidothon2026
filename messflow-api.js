// messflow-api.js - Google Apps Script API client for MessFlow

const API_URL = "https://script.google.com/u/0/home/projects/1bwf2hubE9wWKa7Iv2JReCgaYN-iCsvtP_Hut30gR3Cekv4Q__-VzZvjy/edit"; // ← PASTE YOUR DEPLOYED URL HERE

// Helper to send POST request to Apps Script
async function apiCall(action, payload = {}) {
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      mode: 'cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...payload })
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("API Error:", err);
    alert("Connection error: " + err.message);
    return null;
  }
}

// ────────────────────────────────────────────────
// Student functions
// ────────────────────────────────────────────────

async function getStudentData(roll) {
  const data = await apiCall('getStudent', { roll });
  return data || { dues: 3200, attendance: {}, extras: [], feedback: [] };
}

// ────────────────────────────────────────────────
// Staff functions
// ────────────────────────────────────────────────

async function updateAttendance(roll, date, breakfast, lunch, dinner) {
  return await apiCall('updateAttendance', { roll, date, breakfast, lunch, dinner });
}

async function addExtra(roll, date, item, price) {
  return await apiCall('addExtra', { roll, date, item, price });
}

// ────────────────────────────────────────────────
// Feedback
// ────────────────────────────────────────────────

async function submitFeedback(roll, rating, comment) {
  return await apiCall('addFeedback', { roll, rating, comment });
}

// ────────────────────────────────────────────────
// Logout helper (shared)
// ────────────────────────────────────────────────

function logout() {
  if (confirm("Are you sure you want to logout?")) {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
  }
}