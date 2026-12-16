document.addEventListener('DOMContentLoaded', () => {
    // Check if the necessary elements exist before trying to attach listeners
    const signupForm = document.getElementById('signup-form');
    const loginForm = document.getElementById('login-form');
    const showSignupBtn = document.getElementById('show-signup');
    const showLoginBtn = document.getElementById('show-login');

    // --- Form Switching Logic ---
    // This is the code that makes the login/signup buttons switch the forms
    if (showSignupBtn && loginForm && signupForm) {
        showSignupBtn.addEventListener('click', () => {
            signupForm.style.display = 'block';
            loginForm.style.display = 'none';
            showSignupBtn.classList.add('active');
            showLoginBtn.classList.remove('active');
        });
    }

    if (showLoginBtn && loginForm && signupForm) {
        showLoginBtn.addEventListener('click', () => {
            signupForm.style.display = 'none';
            loginForm.style.display = 'block';
            showLoginBtn.classList.add('active');
            showSignupBtn.classList.remove('active');
        });
    }

    // --- Sign Up Logic (Connects to Server) ---
    if (signupForm) {
        signupForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const email = document.getElementById('signup-email').value;
            const password = document.getElementById('signup-password').value;

            try {
                // *** IMPORTANT: This relies on your Express server having a '/signup' endpoint ***
                const response = await fetch('/signup', { 
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                if (response.ok) {
                    alert('Sign up successful! Please log in.');
                    showLoginBtn.click(); 
                } else {
                    const errorData = await response.json();
                    alert(`Sign up failed: ${errorData.message || 'Server error.'}`);
                }
            } catch (error) {
                console.error('Network error during signup:', error);
                alert('Connection failed. Is the server running and accessible on port 3000?');
            }
        });
    }

    // --- Login Logic (Connects to Server) ---
    if (loginForm) {
        loginForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;

            try {
                // *** IMPORTANT: This relies on your Express server having a '/login' endpoint ***
                const response = await fetch('/login', { 
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                if (response.ok) {
                    const data = await response.json();
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('userId', data.userId);
                    // Redirect to the calendar page
                    window.location.href = 'calendar.html'; 
                } else {
                    const errorData = await response.json();
                    alert(`Login failed: ${errorData.message || 'Invalid credentials.'}`);
                }
            } catch (error) {
                console.error('Network error during login:', error);
                alert('Connection failed. Is the server running and accessible on port 3000?');
            }
        });
    }

    // --- Forgot Password Placeholder ---
    const forgotPasswordLink = document.getElementById('forgot-password');
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', (event) => {
            event.preventDefault();
            alert('Password reset initiated. (Requires backend email service)');
        });
    }
});
