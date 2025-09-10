// DOM Elements
const modals = document.querySelectorAll('.modal');


// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (savedToken && savedUser) {
        state.token = savedToken;
        state.user = JSON.parse(savedUser);
        state.role = state.user.role;
        
        updateUIAfterLogin();
    } else {
        showLogin();
    }
    
    initializeTabs();
    initializePaymentOptions();
    initializeModals();
    bindEvents();
});

// Bind event listeners
function bindEvents() {
    // Role selector
    document.querySelectorAll('.role-option').forEach(option => {
        option.addEventListener('click', () => {
            const role = option.getAttribute('data-role');
            document.querySelectorAll('.role-option').forEach(o => {
                o.classList.remove('active');
            });
            option.classList.add('active');
            
            state.role = role;
            updateUIForRole();
        });
    });
    
    // Login button
    document.getElementById('login-button').addEventListener('click', login);
    
    // Logout button
    document.getElementById('logout-button').addEventListener('click', logout);
    
    // Home link
    document.getElementById('home-link').addEventListener('click', () => {
        if (state.user) {
            showUserOrAdminPage();
        } else {
            showLogin();
        }
    });
    
    // Login link
    document.getElementById('login-link').addEventListener('click', showLogin);
    
    // Pay button
    document.getElementById('pay-button').addEventListener('click', processPayment);
    
    // Test login button
    document.getElementById('test-login').addEventListener('click', testLogin);
    
    // Save config button
    document.getElementById('save-config').addEventListener('click', saveConfig);
    
    // Complete payment button
    document.getElementById('complete-payment').addEventListener('click', completePayment);
    
    // Filter orders button
    document.getElementById('filter-orders').addEventListener('click', loadOrders);
    
    // Pagination buttons
    document.getElementById('prev-page').addEventListener('click', () => {
        if (state.ordersPagination.currentPage > 1) {
            state.ordersPagination.currentPage--;
            loadOrders();
        }
    });
    
    document.getElementById('next-page').addEventListener('click', () => {
        if (state.ordersPagination.currentPage < state.ordersPagination.totalPages) {
            state.ordersPagination.currentPage++;
            loadOrders();
        }
    });
    
    // Process QR payment button
    document.getElementById('process-qr-payment').addEventListener('click', processQRPayment);
    
    // Simulate payment button
    document.getElementById('simulate-payment').addEventListener('click', simulateThirdPartyPayment);
}
