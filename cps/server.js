// This is a conceptual backend file (server.js) using Node.js and Express.
// It is NOT a complete, secure, or runnable file.
const express = require('express');
const bodyParser = require('body-parser');
const app = express();
const port = 3000;

app.use(bodyParser.json());

// **Placeholder database:** In a real app, this would be a real database
const users = {}; // Stores user data
const userEntries = {}; // Stores calendar entries for each user

// Middleware to check for a valid user session/token
const authenticateUser = (req, res, next) => {
    // Check for a token in headers
    const token = req.headers['authorization'];
    // In a real app, you would validate this token against a database
    if (!token || !users[token]) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    req.user = users[token]; // Attach user data to the request
    next();
};

// **API Endpoint for Signup**
app.post('/api/signup', (req, res) => {
    const { email, password } = req.body;
    if (users[email]) {
        return res.status(409).json({ message: 'User already exists.' });
    }
    // In a real app, you would hash the password
    users[email] = { password, id: Date.now(), emotionColors: {} };
    res.status(201).json({ message: 'User created successfully.' });
});

// **API Endpoint for Login**
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const user = users[email];
    if (user && user.password === password) { // Use a secure password check in reality
        // In a real app, you'd generate and send a JWT token
        res.status(200).json({ message: 'Login successful.', token: email }); // Using email as a simple token
    } else {
        res.status(401).json({ message: 'Invalid credentials.' });
    }
});

// **API Endpoint to save calendar entries**
app.post('/api/save-entry', authenticateUser, (req, res) => {
    const { date, note } = req.body;
    const userId = req.user.id;
    if (!userEntries[userId]) userEntries[userId] = {};
    userEntries[userId][date] = note;
    res.status(200).json({ message: 'Entry saved.' });
});

// **API Endpoint for password reset email**
app.post('/api/forgot-password', (req, res) => {
    const { email } = req.body;
    if (!users[email]) {
        return res.status(404).json({ message: 'Email not found.' });
    }
    // **Email Service Placeholder:**
    // In a real app, you would use a service like Nodemailer
    // to send a password reset link to the user's email.
    console.log(`Sending password reset link to ${email}...`);
    res.status(200).json({ message: 'Password reset email sent.' });
});

// Serve static files from the project root
app.use(express.static('public'));

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
