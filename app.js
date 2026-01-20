// Assam Down Town University Feedback System - JavaScript

// State Management
let feedbackData = [];

// Firebase Detection
const USE_FIREBASE = typeof firebase !== 'undefined' && typeof db !== 'undefined';

// DOM Elements
const studentView = document.getElementById('studentView');
const adminView = document.getElementById('adminView');
const studentViewBtn = document.getElementById('studentViewBtn');
const adminViewBtn = document.getElementById('adminViewBtn');
const feedbackForm = document.getElementById('feedbackForm');
const successMessage = document.getElementById('successMessage');
const feedbackTextarea = document.getElementById('feedback');
const charCount = document.getElementById('charCount');
const feedbackList = document.getElementById('feedbackList');
const filterDepartment = document.getElementById('filterDepartment');
const filterSemester = document.getElementById('filterSemester');
const departmentSelect = document.getElementById('department');
const otherFacultyField = document.getElementById('otherFacultyField');
const otherFacultyInput = document.getElementById('otherFacultyInput');
const submitBtn = document.getElementById('submitBtn');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');

// Profanity/Slang Filter - Common inappropriate words
const profanityList = [
    'damn', 'hell', 'crap', 'shit', 'fuck', 'bitch', 'ass', 'bastard',
    'idiot', 'stupid', 'dumb', 'moron', 'loser', 'suck', 'sucks',
    'wtf', 'stfu', 'lmao', 'lol', 'omg', 'bruh', 'yolo', 'lit', 'fam'
];

// Delete Mode State
let deleteMode = false;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    loadFeedbackData();
    setupEventListeners();
    updateAdminDashboard();
});

// Event Listeners
function setupEventListeners() {
    // View Toggle
    studentViewBtn.addEventListener('click', () => switchView('student'));
    adminViewBtn.addEventListener('click', () => switchView('admin'));

    // Form Submission
    feedbackForm.addEventListener('submit', handleFormSubmit);

    // Character Counter
    feedbackTextarea.addEventListener('input', updateCharCount);

    // Admin Filters
    filterDepartment.addEventListener('change', updateAdminDashboard);
    filterSemester.addEventListener('change', updateAdminDashboard);

    // Department Change - Show/Hide Other Field
    departmentSelect.addEventListener('change', handleDepartmentChange);

    // Hide error message when user starts typing
    feedbackTextarea.addEventListener('input', hideErrorMessage);

    // Keyboard Shortcut: Ctrl+Shift+D to toggle delete mode
    document.addEventListener('keydown', handleKeyboardShortcut);
}

// View Switching
function switchView(view) {
    if (view === 'student') {
        studentView.classList.add('active');
        adminView.classList.remove('active');
        studentViewBtn.classList.add('active');
        adminViewBtn.classList.remove('active');
    } else {
        studentView.classList.remove('active');
        adminView.classList.add('active');
        studentViewBtn.classList.remove('active');
        adminViewBtn.classList.add('active');
        updateAdminDashboard();
    }
}

// Department Change Handler
function handleDepartmentChange() {
    if (departmentSelect.value === 'Other') {
        otherFacultyField.style.display = 'block';
        otherFacultyInput.required = true;
    } else {
        otherFacultyField.style.display = 'none';
        otherFacultyInput.required = false;
        otherFacultyInput.value = '';
    }
    hideErrorMessage();
}

// Keyboard Shortcut Handler
function handleKeyboardShortcut(e) {
    // Ctrl+Shift+D to toggle delete mode (only in admin view)
    if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        if (adminView.classList.contains('active')) {
            toggleDeleteMode();
        }
    }
}

// Toggle Delete Mode
function toggleDeleteMode() {
    deleteMode = !deleteMode;

    if (deleteMode) {
        feedbackList.classList.add('delete-mode');
        console.log('Delete mode enabled - Click X to remove feedback');
    } else {
        feedbackList.classList.remove('delete-mode');
        console.log('Delete mode disabled');
    }
}

// Delete Feedback Item
async function deleteFeedbackItem(feedbackId) {
    if (confirm('Are you sure you want to delete this feedback? This action cannot be undone.')) {
        if (USE_FIREBASE) {
            // Delete from Firebase
            const success = await deleteFeedbackFromFirebase(feedbackId);
            if (success) {
                // Firebase listener will auto-update the dashboard
                console.log(`Feedback ${feedbackId} deleted successfully`);
            }
        } else {
            // Delete from localStorage
            feedbackData = feedbackData.filter(item => item.id !== feedbackId);
            saveFeedbackToLocalStorage();
            updateAdminDashboard();
            console.log(`Feedback ${feedbackId} deleted successfully`);
        }
    }
}

// Character Counter
function updateCharCount() {
    const count = feedbackTextarea.value.length;
    charCount.textContent = count;
}

// Hide Error Message
function hideErrorMessage() {
    errorMessage.classList.remove('show');
}

// Show Error Message
function showErrorMessage(message) {
    errorText.textContent = message;
    errorMessage.classList.add('show');
}

// Shake Submit Button
function shakeSubmitButton() {
    submitBtn.classList.add('shake');
    setTimeout(() => {
        submitBtn.classList.remove('shake');
    }, 500);
}

// Profanity Filter
function containsProfanity(text) {
    const lowerText = text.toLowerCase();
    const words = lowerText.split(/\s+/);

    for (const word of words) {
        // Remove punctuation for checking
        const cleanWord = word.replace(/[^\w]/g, '');
        if (profanityList.includes(cleanWord)) {
            return true;
        }
    }

    // Check for profanity within the text
    for (const profanity of profanityList) {
        if (lowerText.includes(profanity)) {
            return true;
        }
    }

    return false;
}

// Form Submission
async function handleFormSubmit(e) {
    e.preventDefault();

    let department = departmentSelect.value;
    const semester = document.getElementById('semester').value;
    const feedback = feedbackTextarea.value.trim();

    // Validation: Check if all fields are filled
    if (!department || !semester || !feedback) {
        shakeSubmitButton();
        showErrorMessage('⚠️ Please fill in all required fields before submitting.');
        return;
    }

    // If "Other" is selected, use the custom input
    if (department === 'Other') {
        const otherValue = otherFacultyInput.value.trim();
        if (!otherValue) {
            shakeSubmitButton();
            showErrorMessage('⚠️ Please specify your faculty/course in the text field.');
            otherFacultyInput.focus();
            return;
        }
        department = `Other: ${otherValue}`;
    }

    // Validation: Minimum length
    if (feedback.length < 10) {
        shakeSubmitButton();
        showErrorMessage('⚠️ Feedback must be at least 10 characters long.');
        feedbackTextarea.focus();
        return;
    }

    // Validation: Profanity filter
    if (containsProfanity(feedback)) {
        shakeSubmitButton();
        showErrorMessage('🚫 Please use appropriate language. Slang and inappropriate words are not allowed.');
        feedbackTextarea.focus();
        return;
    }

    // Create feedback object
    const feedbackObj = {
        id: Date.now(),
        department,
        semester,
        feedback,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    };

    // Save to Firebase or localStorage
    await saveFeedbackData(feedbackObj);

    // Hide error message
    hideErrorMessage();

    // Show success message
    showSuccessMessage();

    // Reset form
    feedbackForm.reset();
    otherFacultyField.style.display = 'none';
    otherFacultyInput.required = false;
    updateCharCount();
}

// Success Message
function showSuccessMessage() {
    feedbackForm.style.display = 'none';
    successMessage.classList.add('show');

    setTimeout(() => {
        successMessage.classList.remove('show');
        feedbackForm.style.display = 'block';
    }, 3000);
}

// LocalStorage Operations (Fallback)
function saveFeedbackToLocalStorage() {
    localStorage.setItem('adtuFeedback', JSON.stringify(feedbackData));
}

function loadFeedbackFromLocalStorage() {
    const stored = localStorage.getItem('adtuFeedback');
    if (stored) {
        try {
            feedbackData = JSON.parse(stored);
        } catch (e) {
            console.error('Error loading feedback data:', e);
            feedbackData = [];
        }
    }
}

// Firebase Operations
async function saveFeedbackToFirebase(feedbackObj) {
    try {
        const docRef = await db.collection('feedback').add(feedbackObj);
        console.log('✅ Feedback saved to Firebase with ID:', docRef.id);
        return docRef.id;
    } catch (error) {
        console.error('❌ Error saving to Firebase:', error);
        // Fallback to localStorage
        feedbackData.push(feedbackObj);
        saveFeedbackToLocalStorage();
        throw error;
    }
}

async function loadFeedbackFromFirebase() {
    try {
        const snapshot = await db.collection('feedback')
            .orderBy('timestamp', 'desc')
            .get();

        feedbackData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        console.log(`✅ Loaded ${feedbackData.length} feedback items from Firebase`);
    } catch (error) {
        console.error('❌ Error loading from Firebase:', error);
        // Fallback to localStorage
        loadFeedbackFromLocalStorage();
    }
}

async function deleteFeedbackFromFirebase(feedbackId) {
    try {
        await db.collection('feedback').doc(feedbackId).delete();
        console.log('✅ Feedback deleted from Firebase');
        return true;
    } catch (error) {
        console.error('❌ Error deleting from Firebase:', error);
        return false;
    }
}

// Setup Real-Time Listener for Admin Dashboard
function setupFirebaseListener() {
    if (!USE_FIREBASE) return;

    db.collection('feedback').onSnapshot((snapshot) => {
        feedbackData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        // Update admin dashboard if in admin view
        if (adminView.classList.contains('active')) {
            updateAdminDashboard();
        }
    }, (error) => {
        console.error('❌ Firebase listener error:', error);
    });
}

// Hybrid Save/Load Functions
async function saveFeedbackData(feedbackObj) {
    if (USE_FIREBASE) {
        return await saveFeedbackToFirebase(feedbackObj);
    } else {
        feedbackData.push(feedbackObj);
        saveFeedbackToLocalStorage();
    }
}

async function loadFeedbackData() {
    if (USE_FIREBASE) {
        await loadFeedbackFromFirebase();
        setupFirebaseListener(); // Enable real-time updates
    } else {
        loadFeedbackFromLocalStorage();
        console.log('⚠️ Using localStorage (offline mode)');
    }
}

// Admin Dashboard
function updateAdminDashboard() {
    const filteredData = getFilteredFeedback();

    // Update statistics
    updateStatistics(filteredData);

    // Update feedback list
    renderFeedbackList(filteredData);
}

function getFilteredFeedback() {
    const deptFilter = filterDepartment.value;
    const semFilter = filterSemester.value;

    return feedbackData.filter(item => {
        const matchesDept = !deptFilter || item.department === deptFilter;
        const matchesSem = !semFilter || item.semester === semFilter;
        return matchesDept && matchesSem;
    });
}

function updateStatistics(data) {
    // Total Feedback
    document.getElementById('totalFeedback').textContent = data.length;

    // Unique Departments
    const uniqueDepts = new Set(data.map(item => item.department));
    document.getElementById('totalDepartments').textContent = uniqueDepts.size;

    // Unique Semesters
    const uniqueSems = new Set(data.map(item => item.semester));
    document.getElementById('totalSemesters').textContent = uniqueSems.size;
}

function renderFeedbackList(data) {
    if (data.length === 0) {
        feedbackList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📭</div>
                <h3>No Feedback Yet</h3>
                <p>Feedback submissions will appear here.</p>
            </div>
        `;
        return;
    }

    // Sort by timestamp (newest first)
    const sortedData = [...data].sort((a, b) => b.id - a.id);

    feedbackList.innerHTML = sortedData.map(item => `
        <div class="feedback-item">
            <div class="feedback-header">
                <div class="feedback-meta">
                    <span class="meta-badge">
                        <span>🏛️</span>
                        ${item.department}
                    </span>
                    <span class="meta-badge">
                        <span>📚</span>
                        Semester ${item.semester}
                    </span>
                </div>
                <div style="display: flex; align-items: center; gap: var(--spacing-sm);">
                    <div class="feedback-date">${item.date}</div>
                    <button class="delete-btn" data-feedback-id="${item.id}" title="Delete feedback">✕</button>
                </div>
            </div>
            <div class="feedback-content">${escapeHtml(item.feedback)}</div>
        </div>
    `).join('');

    // Add event listeners to delete buttons
    const deleteButtons = feedbackList.querySelectorAll('.delete-btn');
    deleteButtons.forEach(btn => {
        btn.addEventListener('click', function () {
            const feedbackId = this.getAttribute('data-feedback-id');
            deleteFeedbackItem(feedbackId);
        });
    });

    // Maintain delete mode state after re-render
    if (deleteMode) {
        feedbackList.classList.add('delete-mode');
    }
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Export for debugging (optional)
window.feedbackSystem = {
    getData: () => feedbackData,
    clearData: () => {
        if (confirm('Are you sure you want to clear all feedback data?')) {
            feedbackData = [];
            localStorage.removeItem('adtuFeedback');
            updateAdminDashboard();
            alert('All feedback data has been cleared.');
        }
    }
};
