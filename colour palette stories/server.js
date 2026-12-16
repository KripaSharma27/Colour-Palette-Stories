// =======================================================================
// SERVER.JS: Node.js Backend with Express, SQLite, and JWT Authentication
// =======================================================================

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'YOUR_SUPER_SECURE_SECRET_KEY'; // MUST be a strong, unique string

// --- Middleware ---
app.use(express.json()); // To parse JSON bodies
// Serve static files (HTML, CSS, JS) from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// --- Database Setup (Using SQLite for Simplicity) ---
const db = new sqlite3.Database(path.join(__dirname, 'color_palette.db'), (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        // Create tables if they don't exist
        db.serialize(() => {
            // 1. Users Table
            db.run(`CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE,
                password TEXT
            )`);
            // 2. Notes Table
            db.run(`CREATE TABLE IF NOT EXISTS notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                date_key TEXT,
                text TEXT,
                emotion TEXT,
                color TEXT,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )`);
            // 3. Settings Table (For custom colors)
            db.run(`CREATE TABLE IF NOT EXISTS settings (
                user_id INTEGER PRIMARY KEY,
                emotionColors TEXT,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )`);
            console.log('Database tables created or already exist.');
        });
    }
});

// --- Authentication Middleware ---
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.sendStatus(401).json({ message: 'Unauthorized: Missing token' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.sendStatus(403).json({ message: 'Forbidden: Invalid token' });
        }
        req.userId = user.userId;
        next();
    });
};

// ==================================================
// --- AUTH ROUTES ---
// ==================================================

// Sign Up Route
app.post('/signup', async (req, res) => {
    const { email, password } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        db.run('INSERT INTO users (email, password) VALUES (?, ?)', [email, hashedPassword], function(err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(400).json({ message: 'Email already registered.' });
                }
                console.error('Signup error:', err.message);
                return res.status(500).json({ message: 'Server error during signup.' });
            }
            res.status(201).json({ message: 'User created successfully', userId: this.lastID });
        });

    } catch (error) {
        console.error('Bcrypt error:', error);
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// Login Route (CRUCIAL FIXES APPLIED HERE)
app.post('/login', (req, res) => {
    const { email, password } = req.body;

    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
        if (err) {
            console.error('Login DB error:', err.message);
            return res.status(500).json({ message: 'Database error.' });
        }
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        try {
            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                // This is the error path that was likely failing the frontend fetch
                return res.status(401).json({ message: 'Invalid email or password.' }); 
            }

            const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1h' });

            // Successful response with token and ID
            res.status(200).json({
                token,
                userId: user.id
            });

        } catch (error) {
            console.error('Bcrypt compare error:', error);
            res.status(500).json({ message: 'Internal server error during login.' });
        }
    });
});

// ==================================================
// --- API ROUTES (Requires Authentication) ---
// ==================================================

// Get all notes for the authenticated user
app.get('/api/notes', authenticateToken, (req, res) => {
    db.all('SELECT date_key, text, emotion, color FROM notes WHERE user_id = ?', [req.userId], (err, rows) => {
        if (err) {
            console.error('GET notes error:', err.message);
            return res.status(500).json({ message: 'Failed to retrieve notes.' });
        }
        res.json(rows);
    });
});

// Save/Update a note
app.post('/api/notes', authenticateToken, (req, res) => {
    const { date_key, text, emotion, color } = req.body;
    const user_id = req.userId;

    // Check if a note already exists for this date and user
    db.get('SELECT id FROM notes WHERE user_id = ? AND date_key = ?', [user_id, date_key], (err, row) => {
        if (err) {
            console.error('Note check error:', err.message);
            return res.status(500).json({ message: 'Database error checking note.' });
        }

        if (row) {
            // Update existing note
            db.run('UPDATE notes SET text = ?, emotion = ?, color = ? WHERE id = ?', [text, emotion, color, row.id], function(err) {
                if (err) return res.status(500).json({ message: 'Failed to update note.' });
                res.status(200).json({ message: 'Note updated successfully.' });
            });
        } else {
            // Insert new note
            db.run('INSERT INTO notes (user_id, date_key, text, emotion, color) VALUES (?, ?, ?, ?, ?)', [user_id, date_key, text, emotion, color], function(err) {
                if (err) return res.status(500).json({ message: 'Failed to save new note.' });
                res.status(201).json({ message: 'Note saved successfully.', id: this.lastID });
            });
        }
    });
});

// Delete a note
app.delete('/api/notes/:date', authenticateToken, (req, res) => {
    const date_key = req.params.date;
    const user_id = req.userId;

    db.run('DELETE FROM notes WHERE user_id = ? AND date_key = ?', [user_id, date_key], function(err) {
        if (err) {
            console.error('DELETE note error:', err.message);
            return res.status(500).json({ message: 'Failed to delete note.' });
        }
        res.status(200).json({ message: 'Note deleted successfully.' });
    });
});


// Get user settings (emotion colors)
app.get('/api/settings', authenticateToken, (req, res) => {
    db.get('SELECT emotionColors FROM settings WHERE user_id = ?', [req.userId], (err, row) => {
        if (err) {
            console.error('GET settings error:', err.message);
            return res.status(500).json({ message: 'Failed to retrieve settings.' });
        }
        res.json(row || { emotionColors: null }); // Return empty object if no settings found
    });
});

// Save user settings (emotion colors)
app.post('/api/settings', authenticateToken, (req, res) => {
    const { emotionColors } = req.body;
    const user_id = req.userId;
    
    // UPSERT: Insert if not exists, Update if exists
    db.run('INSERT INTO settings (user_id, emotionColors) VALUES (?, ?) ON CONFLICT(user_id) DO UPDATE SET emotionColors = excluded.emotionColors', [user_id, emotionColors], function(err) {
        if (err) {
            console.error('POST settings error:', err.message);
            return res.status(500).json({ message: 'Failed to save settings.' });
        }
        res.status(200).json({ message: 'Settings saved successfully.' });
    });
});


// --- Server Start ---
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
