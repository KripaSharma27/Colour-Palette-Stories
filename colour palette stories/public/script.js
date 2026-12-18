document.addEventListener('DOMContentLoaded', () => {
    const showSignupBtn = document.getElementById('show-signup');
    const showLoginBtn = document.getElementById('show-login');
    const signupForm = document.getElementById('signup-form');
    const loginForm = document.getElementById('login-form');
    const forgotPasswordLink = document.getElementById('forgot-password-link');

    // Function to switch forms
    function switchForm(formToShow) {
        if (formToShow === 'signup') {
            signupForm.classList.add('active');
            loginForm.classList.remove('active');
            showSignupBtn.classList.add('active');
            showLoginBtn.classList.remove('active');
        } else {
            loginForm.classList.add('active');
            signupForm.classList.remove('active');
            showLoginBtn.classList.add('active');
            showSignupBtn.classList.remove('active');
        }
    }

    showSignupBtn.addEventListener('click', () => switchForm('signup'));
    showLoginBtn.addEventListener('click', () => switchForm('login'));

    // Handle Signup Form Submission
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;

        // **Backend Placeholder:** Replace with a real API call
        // This would send data to your server for user creation and saving
        try {
            const response = await fetch('/api/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            if (response.ok) {
                alert('Account created successfully! Please log in.');
                // Redirect to a page to choose colors for the first time
                window.location.href = '/calendar.html?first-login=true';
            } else {
                alert(data.message || 'Error creating account.');
            }
        } catch (error) {
            console.error('Signup error:', error);
            alert('An error occurred. Please try again later.');
        }
    });

    // Handle Login Form Submission
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        // **Backend Placeholder:** Replace with a real API call
        // This would send data to your server for authentication
        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            if (response.ok) {
                // Store user token/ID and redirect to the calendar
                localStorage.setItem('userToken', data.token); // Store a token for future requests
                window.location.href = '/calendar.html';
            } else {
                alert(data.message || 'Invalid email or password.');
            }
        } catch (error) {
            console.error('Login error:', error);
            alert('An error occurred. Please try again later.');
        }
    });

    // Handle Forgot Password
    forgotPasswordLink.addEventListener('click', async (e) => {
        e.preventDefault();
        const email = prompt('Please enter your email to reset your password:');
        if (email) {
            // **Backend Placeholder:** This would send a request to your server
            // to send a password reset email to the user.
            try {
                const response = await fetch('/api/forgot-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email })
                });

                const data = await response.json();
                if (response.ok) {
                    alert('A password reset link has been sent to your email address.');
                } else {
                    alert(data.message || 'Email not found.');
                }
            } catch (error) {
                alert('An error occurred. Please try again later.');
            }
        }
    });
});
