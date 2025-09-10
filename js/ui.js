// Show login page
function showLogin() {
    document.getElementById('login-container').classList.remove('hidden');
    document.getElementById('user-container').classList.add('hidden');
    document.getElementById('admin-container').classList.add('hidden');
    document.getElementById('role-selector-container').classList.add('hidden');
}

// Show user or admin page based on role
function showUserOrAdminPage() {
    document.getElementById('login-container').classList.add('hidden');
    document.getElementById('role-selector-container').classList.remove('hidden');
    
    if (state.role === 'user') {
        document.getElementById('user-container').classList.remove('hidden');
        document.getElementById('admin-container').classList.add('hidden');
        
        // Initialize QR scanner
        initQRScanner();
        
        // Load payment methods
        loadPaymentMethods();
    } else if (state.role === 'admin') {
        document.getElementById('user-container').classList.add('hidden');
        document.getElementById('admin-container').classList.remove('hidden');
        
        // Load dashboard data
        loadDashboardData();
    }
}

// Update UI for selected role
function updateUIForRole() {
    if (state.user) {
        showUserOrAdminPage();
    }
}

// Initialize tab functionality
function initializeTabs() {
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs
            document.querySelectorAll('.admin-tab').forEach(t => {
                t.classList.remove('active');
            });
            
            // Add active class to clicked tab
            tab.classList.add('active');
            
            // Hide all tab content
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            
            // Show the corresponding tab content
            const tabName = tab.getAttribute('data-tab');
            document.getElementById(`${tabName}-tab`).classList.add('active');
            
            // Load data for the tab if needed
            if (tabName === 'dashboard') {
                loadDashboardData();
            } else if (tabName === 'accounts') {
                loadProxyAccounts();
            } else if (tabName === 'orders') {
                loadOrders();
            } else if (tabName === 'routing') {
                loadRoutingConfig();
            }
        });
    });
}

// Initialize payment options
function initializePaymentOptions() {
    document.querySelectorAll('.payment-option').forEach(option => {
        option.addEventListener('click', () => {
            document.querySelectorAll('.payment-option').forEach(o => {
                o.classList.remove('active');
            });
            option.classList.add('active');
        });
    });
}

// Initialize modals
function initializeModals() {
    // Close modals when clicking on close button
    document.querySelectorAll('.close-modal').forEach(closeBtn => {
        closeBtn.addEventListener('click', () => {
            document.querySelectorAll('.modal').forEach(modal => {
                modal.style.display = 'none';
            });
        });
    });
    
    // Close modal when clicking outside of modal content
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
}
