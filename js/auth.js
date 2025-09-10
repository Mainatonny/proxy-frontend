// Login function
async function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const loginMessage = document.getElementById('login-message');
    
    if (!username || !password) {
        loginMessage.textContent = 'Please enter both username and password';
        loginMessage.style.color = 'var(--danger)';
        loginMessage.style.display = 'block';
        return;
    }
    
    try {
        const response = await fetch(`${CONFIG.API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Save token and user data
            state.token = data.token;
            state.user = data.user;
            
            // Save to localStorage
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            
            // Update UI
            updateUIAfterLogin();
            
            loginMessage.textContent = 'Login successful!';
            loginMessage.style.color = 'var(--success)';
            loginMessage.style.display = 'block';
            
            // Hide login after a short delay
            setTimeout(() => {
                showUserOrAdminPage();
            }, 1000);
        } else {
            loginMessage.textContent = data.error || 'Login failed';
            loginMessage.style.color = 'var(--danger)';
            loginMessage.style.display = 'block';
        }
    } catch (error) {
        console.error('Login error:', error);
        loginMessage.textContent = 'Network error. Please try again.';
        loginMessage.style.color = 'var(--danger)';
        loginMessage.style.display = 'block';
    }
}

// Logout function
function logout() {
    // Clear state
    state.token = null;
    state.user = null;
    
    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Update UI
    document.getElementById('logout-button').classList.add('hidden');
    document.getElementById('login-link').classList.remove('hidden');
    
    // Show login page
    showLogin();
}

// Update UI after login
function updateUIAfterLogin() {
    document.getElementById('logout-button').classList.remove('hidden');
    document.getElementById('login-link').classList.add('hidden');
    
    // Set role based on user role
    state.role = state.user.role;
    document.querySelectorAll('.role-option').forEach(option => {
        if (option.getAttribute('data-role') === state.role) {
            option.classList.add('active');
        } else {
            option.classList.remove('active');
        }
    });
    
    // Load data based on role
    if (state.role === 'user') {
        loadPaymentMethods();
    } else if (state.role === 'admin') {
        loadDashboardData();
    }
    
    // Update footer
    document.getElementById('footer-platform-info').textContent = 
        `Logged in as: ${state.user.username} (${state.user.role})`;
}
