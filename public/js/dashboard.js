// ========================================
// Dashboard Module
// ========================================

const API_BASE_URL = 'http://localhost:5000/api';

// ========================================
// Initialize Dashboard
// ========================================

document.addEventListener('DOMContentLoaded', async () => {
    const token = getToken();
    
    if (!token) {
        window.location.href = '/login';
        return;
    }

    // Load user profile
    await loadUserProfile();
    
    // Load alerts
    await loadAlerts();
    
    // Setup event listeners
    setupEventListeners();
});

// ========================================
// Load User Profile
// ========================================

async function loadUserProfile() {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/profile`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (data.success) {
            const user = data.user;
            document.getElementById('profileName').textContent = `${user.firstName} ${user.lastName}`;
            document.getElementById('profileEmail').textContent = user.email;
            document.getElementById('userName').textContent = user.firstName;
            document.getElementById('totalContacts').textContent = user.emergencyContacts.length;
            
            // Set form values
            document.getElementById('firstName').value = user.firstName;
            document.getElementById('lastName').value = user.lastName;
            document.getElementById('phone').value = user.phone;
            document.getElementById('address').value = user.address;
            
            // Load emergency contacts
            loadEmergencyContacts(user.emergencyContacts);
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        showNotification('Error loading profile', 'danger');
    }
}

// ========================================
// Load Alerts
// ========================================

async function loadAlerts() {
    try {
        const response = await fetch(`${API_BASE_URL}/sos/my-alerts`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (data.success && data.count > 0) {
            document.getElementById('totalAlerts').textContent = data.count;
            displayAlerts(data.alerts);
        } else {
            document.getElementById('totalAlerts').textContent = '0';
        }
    } catch (error) {
        console.error('Error loading alerts:', error);
    }
}

// ========================================
// Display Alerts
// ========================================

function displayAlerts(alerts) {
    const alertsList = document.getElementById('alertsList');
    
    if (alerts.length === 0) {
        alertsList.innerHTML = `
            <div class="col-12 text-center py-5">
                <p class="text-muted">No alerts yet</p>
            </div>
        `;
        return;
    }

    alertsList.innerHTML = alerts.map(alert => `
        <div class="col-md-6 mb-3">
            <div class="card h-100">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                        <h6 class="card-title mb-0">Alert #${alert._id.slice(-8)}</h6>
                        <span class="badge bg-${getStatusColor(alert.status)}">${alert.status.toUpperCase()}</span>
                    </div>
                    <p class="card-text small text-muted mb-2">
                        <i class="fas fa-calendar"></i> ${new Date(alert.createdAt).toLocaleDateString()}
                    </p>
                    <p class="card-text small">
                        <i class="fas fa-location-dot"></i> ${alert.location.address}
                    </p>
                    <p class="card-text small">
                        <i class="fas fa-bell"></i> Contacts Notified: ${alert.emergencyContacts.filter(c => c.notificationSent).length}
                    </p>
                    ${alert.googleMapsLink ? `
                        <a href="${alert.googleMapsLink}" target="_blank" class="btn btn-sm btn-outline-primary">
                            <i class="fas fa-map"></i> View Location
                        </a>
                    ` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

// ========================================
// Load Emergency Contacts
// ========================================

function loadEmergencyContacts(contacts) {
    const contactsList = document.getElementById('contactsList');
    
    if (!contacts || contacts.length === 0) {
        contactsList.innerHTML = `
            <div class="col-12 text-center py-5">
                <p class="text-muted">No contacts added yet</p>
            </div>
        `;
        return;
    }

    contactsList.innerHTML = contacts.map(contact => `
        <div class="col-md-6 mb-3">
            <div class="card h-100">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h6 class="card-title mb-0">${contact.name}</h6>
                        <button class="btn btn-sm btn-outline-danger delete-contact" data-id="${contact._id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                    <p class="card-text small text-muted mb-1">
                        <i class="fas fa-user"></i> ${contact.relationship}
                    </p>
                    <p class="card-text small mb-1">
                        <i class="fas fa-phone"></i> ${contact.phone}
                    </p>
                    <p class="card-text small mb-0">
                        <i class="fas fa-envelope"></i> ${contact.email}
                    </p>
                </div>
            </div>
        </div>
    `).join('');

    // Add delete event listeners
    document.querySelectorAll('.delete-contact').forEach(btn => {
        btn.addEventListener('click', deleteContact);
    });
}

// ========================================
// Delete Contact
// ========================================

async function deleteContact(e) {
    const contactId = e.target.closest('button').getAttribute('data-id');
    
    if (!confirm('Are you sure you want to delete this contact?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/auth/emergency-contact/${contactId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (data.success) {
            showNotification('Contact deleted successfully', 'success');
            loadUserProfile();
        } else {
            showNotification('Error deleting contact', 'danger');
        }
    } catch (error) {
        console.error('Error deleting contact:', error);
        showNotification('Error deleting contact', 'danger');
    }
}

// ========================================
// Add Emergency Contact
// ========================================

if (document.getElementById('addContactForm')) {
    document.getElementById('addContactForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('contactName').value;
        const phone = document.getElementById('contactPhone').value;
        const email = document.getElementById('contactEmail').value;
        const relationship = document.getElementById('contactRelationship').value;

        try {
            const response = await fetch(`${API_BASE_URL}/auth/emergency-contact`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getToken()}`
                },
                body: JSON.stringify({
                    name,
                    phone,
                    email,
                    relationship
                })
            });

            const data = await response.json();

            if (data.success) {
                showNotification('Contact added successfully', 'success');
                document.getElementById('addContactForm').reset();
                const modal = bootstrap.Modal.getInstance(document.getElementById('addContactModal'));
                modal.hide();
                loadUserProfile();
            } else {
                showNotification(data.message || 'Error adding contact', 'danger');
            }
        } catch (error) {
            console.error('Error adding contact:', error);
            showNotification('Error adding contact', 'danger');
        }
    });
}

// ========================================
// Update Profile
// ========================================

if (document.getElementById('profileForm')) {
    document.getElementById('profileForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        const firstName = document.getElementById('firstName').value;
        const lastName = document.getElementById('lastName').value;
        const phone = document.getElementById('phone').value;
        const address = document.getElementById('address').value;

        try {
            const response = await fetch(`${API_BASE_URL}/auth/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getToken()}`
                },
                body: JSON.stringify({
                    firstName,
                    lastName,
                    phone,
                    address
                })
            });

            const data = await response.json();

            if (data.success) {
                showNotification('Profile updated successfully', 'success');
                loadUserProfile();
            } else {
                showNotification('Error updating profile', 'danger');
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            showNotification('Error updating profile', 'danger');
        }
    });
}

// ========================================
// Tab Navigation
// ========================================

function setupEventListeners() {
    document.querySelectorAll('[data-tab]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tabName = link.getAttribute('data-tab');
            
            // Hide all tabs
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.style.display = 'none';
            });
            
            // Remove active class
            document.querySelectorAll('[data-tab]').forEach(l => {
                l.classList.remove('active');
            });
            
            // Show selected tab
            document.getElementById(`${tabName}-tab`).style.display = 'block';
            link.classList.add('active');
        });
    });

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                logout();
            }
        });
    }
}

// ========================================
// Helper Functions
// ========================================

function getStatusColor(status) {
    const colors = {
        'active': 'danger',
        'acknowledged': 'warning',
        'resolved': 'success',
        'cancelled': 'secondary'
    };
    return colors[status] || 'secondary';
}

function showNotification(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 end-0 m-3`;
    alertDiv.style.zIndex = '9999';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    document.body.appendChild(alertDiv);

    setTimeout(() => {
        alertDiv.remove();
    }, 3000);
}

function getToken() {
    return localStorage.getItem('token');
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
}
