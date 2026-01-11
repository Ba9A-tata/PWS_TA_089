// public/assets/helper.js

function saveSession(userData) {
    if (typeof localStorage !== 'undefined') {
        localStorage.setItem('userSession', JSON.stringify(userData));
    }
}

function getSession() {
    if (typeof localStorage !== 'undefined') {
        const sessionData = localStorage.getItem('userSession');
        return sessionData ? JSON.parse(sessionData) : null;
    }
    return null;
}

function logout() {
    if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('userSession');
    }
}