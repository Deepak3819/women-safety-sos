// ========================================
// SOS Alert Module
// ========================================

const API_BASE_URL = 'http://localhost:5000/api';
let currentPosition = null;
let sosTriggered = false;
let sosTimer = null;
let sosProgress = 0;

// ========================================
// Initialize SOS Page
// ========================================

document.addEventListener('DOMContentLoaded', async () => {
    const token = getToken();
    
    if (!token) {
        window.location.href = '/login';
        return;
    }

    // Check location services
    checkLocationServices();
    
    // Load emergency contacts preview
    await loadContactsPreview();
    
    // Setup SOS button
    setupSOSButton();
});

// ========================================
// Check Location Services
// ========================================

function checkLocationServices() {
    if (!navigator.geolocation) {
        showErrorState('Geolocation is not supported by your browser. Please use a modern browser.');
        return;
    }

    // Request location permission
    navigator.geolocation.getCurrentPosition(
        (position) => {
            currentPosition = position;
            showNotification('Location services enabled', 'success');
        },
        (error) => {
            console.warn('Location error:', error);
            
            let message = 'Unable to access location services. ';
            if (error.code === error.PERMISSION_DENIED) {
                message += 'Please enable location services in your browser settings.';
            } else if (error.code === error.POSITION_UNAVAILABLE) {
                message += 'Location information is unavailable.';
            } else {
                message += 'An error occurred while retrieving your location.';
            }
            
            showNotification(message, 'warning');
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

// ========================================
// Load Emergency Contacts Preview
// ========================================

async function loadContactsPreview() {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/profile`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (data.success) {
            const user = data.user;
            const contactsPreview = document.getElementById('contactsPreview');
            
            if (user.emergencyContacts && user.emergencyContacts.length > 0) {
                contactsPreview.innerHTML = user.emergencyContacts.map(contact => `
                    <div class="col-md-6 mb-3">
                        <div class="card">
                            <div class="card-body">
                                <h6 class="card-title">${contact.name}</h6>
                                <p class="card-text small text-muted mb-1">${contact.relationship}</p>
                                <p class="card-text small mb-0"><i class="fas fa-phone"></i> ${contact.phone}</p>
                            </div>
                        </div>
                    </div>
                `).join('');
            } else {
                contactsPreview.innerHTML = `
                    <div class="col-12 text-center">
                        <p class="text-muted">No emergency contacts added. 
                        <a href="/dashboard">Add contacts from dashboard</a></p>
                    </div>
                `;
            }
        }
    } catch (error) {
        console.error('Error loading contacts:', error);
    }
}

// ========================================
// Setup SOS Button
// ========================================

function setupSOSButton() {
    const sosButton = document.getElementById('sosButton');
    const progressBar = document.getElementById('sosProgress');
    const HOLD_DURATION = 3000; // 3 seconds

    let isHolding = false;

    // Mouse events
    sosButton.addEventListener('mousedown', () => {
        startSOSHold();
    });

    sosButton.addEventListener('mouseup', () => {
        endSOSHold();
    });

    sosButton.addEventListener('mouseleave', () => {
        endSOSHold();
    });

    // Touch events
    sosButton.addEventListener('touchstart', (e) => {
        e.preventDefault();
        startSOSHold();
    });

    sosButton.addEventListener('touchend', (e) => {
        e.preventDefault();
        endSOSHold();
    });

    function startSOSHold() {
        if (sosTriggered) return;
        
        isHolding = true;
        sosProgress = 0;
        progressBar.style.opacity = '1';

        sosTimer = setInterval(() => {
            if (!isHolding) {
                clearInterval(sosTimer);
                progressBar.style.opacity = '0';
                return;
            }

            sosProgress += 30; // Update every 30ms for smooth animation

            if (sosProgress >= HOLD_DURATION) {
                clearInterval(sosTimer);
                isHolding = false;
                triggerSOSAlert();
            } else {
                // Update progress bar rotation
                const rotation = (sosProgress / HOLD_DURATION) * 360;
                progressBar.style.background = `conic-gradient(#28a745 0deg ${rotation}deg, #e9ecef ${rotation}deg)`;
            }
        }, 30);
    }

    function endSOSHold() {
        isHolding = false;
        if (sosTimer) {
            clearInterval(sosTimer);
            sosTimer = null;
        }
        progressBar.style.opacity = '0';
        sosProgress = 0;
    }
}

// ========================================
// Trigger SOS Alert
// ========================================

async function triggerSOSAlert() {
    sosTriggered = true;

    // Get current location
    if (!currentPosition) {
        showErrorState('Unable to get your location. Please enable location services and try again.');
        sosTriggered = false;
        return;
    }

    const latitude = currentPosition.coords.latitude;
    const longitude = currentPosition.coords.longitude;
    const accuracy = currentPosition.coords.accuracy;

    // Get address from coordinates (using reverse geocoding)
    let address = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
    
    try {
        // Show loading state
        showNotification('🚨 Sending SOS alert to contacts... Please wait', 'info');

        const response = await fetch(`${API_BASE_URL}/sos/trigger`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify({
                latitude,
                longitude,
                address,
                accuracy
            })
        });

        const data = await response.json();

        if (data.success) {
            // Show success with SMS notification info
            showNotification('✅ SOS Alert Sent! Email and SMS notifications sent to emergency contacts', 'success');
            showSuccessState(data.alert, latitude, longitude);
        } else {
            showErrorState(data.message || 'Failed to send SOS alert');
            sosTriggered = false;
        }
    } catch (error) {
        console.error('Error triggering SOS:', error);
        showErrorState('Failed to send SOS alert. Please check your connection and try again.');
        sosTriggered = false;
    }
}

// ========================================
// Show Success State
// ========================================

function showSuccessState(alert, latitude, longitude) {
    const initialState = document.getElementById('initialState');
    const successState = document.getElementById('successState');

    initialState.style.display = 'none';
    successState.style.display = 'block';

    // Update success details
    document.getElementById('successLocation').textContent = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
    document.getElementById('successCoords').textContent = `${latitude.toFixed(6)}°N, ${longitude.toFixed(6)}°E`;
    document.getElementById('successTime').textContent = new Date().toLocaleTimeString();
    document.getElementById('contactsNotified').textContent = alert.contactsNotified;
    document.getElementById('alertId').textContent = alert.id;
    document.getElementById('viewMapBtn').href = alert.googleMapsLink;

    // Scroll to top on mobile
    if (window.innerWidth < 768) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Play success sound (optional)
    playSuccessSound();

    // Show notification
    showNotification('🎯 SOS alert sent successfully! Email and SMS notifications delivered to emergency contacts.', 'success');
}

// ========================================
// Show Error State
// ========================================

function showErrorState(message) {
    const initialState = document.getElementById('initialState');
    const errorState = document.getElementById('errorState');

    initialState.style.display = 'none';
    errorState.style.display = 'block';
    document.getElementById('errorMessage').textContent = message;

    const retryBtn = document.getElementById('retryBtn');
    retryBtn.addEventListener('click', () => {
        location.reload();
    });

    showNotification(message, 'danger');
}

// ========================================
// Helper Functions
// ========================================

function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    const notificationMessage = document.getElementById('notificationMessage');
    
    notificationMessage.textContent = message;
    notification.className = `toast ${type === 'danger' ? 'bg-danger text-white' : ''}`;
    
    const toast = new bootstrap.Toast(notification);
    toast.show();
}

function playSuccessSound() {
    // Create a simple beep sound using Web Audio API
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
        console.log('Audio not supported');
    }
}

function getToken() {
    return localStorage.getItem('token');
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
}
