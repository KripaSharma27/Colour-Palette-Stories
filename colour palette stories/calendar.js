// --- GLOBAL VARIABLES ---
let EMOTION_COLORS = {
    'very happy': '#FFD700', 
    'happy': '#FFECB3',      
    'love': '#FF69B4',       
    'sad': '#6A5ACD',        
    'anger': '#FF0000',      
    'anxiety': '#A9A9A9',    
    'grief': '#8B4513',      
    'panic': '#800080',      
    'pain': '#4B0082',       
    'jealousy': '#008000'    
};

const userId = localStorage.getItem('userId');
const token = localStorage.getItem('token');
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let allNotes = {}; // Cache for notes loaded from the server

// --- API Functions ---

const fetchUserData = async () => {
    if (!token || !userId) {
        window.location.href = 'index.html';
        return;
    }

    try {
        // 1. Fetch Settings
        const settingsResponse = await fetch('/api/settings', {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (settingsResponse.ok) {
            const settings = await settingsResponse.json();
            if (settings.emotionColors) {
                EMOTION_COLORS = JSON.parse(settings.emotionColors);
            }
        }

        // 2. Fetch Notes
        const notesResponse = await fetch('/api/notes', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (notesResponse.ok) {
            const notes = await notesResponse.json();
            allNotes = notes.reduce((acc, note) => {
                acc[note.date_key] = { text: note.text, emotion: note.emotion, color: note.color };
                return acc;
            }, {});
        }

    } catch (error) {
        console.error('Error fetching user data:', error);
        alert('Failed to load user data. Check server connection.');
    }
};

const saveNote = async (date, text, emotion, color) => {
    if (!token) return;

    try {
        const response = await fetch('/api/notes', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ date_key: date, text, emotion, color })
        });
        
        if (!response.ok) {
            const error = await response.json();
            alert(`Failed to save note: ${error.message}`);
        }
    } catch (error) {
        console.error('Error saving note:', error);
    }
};

const saveEmotionColors = async (colors) => {
    if (!token) return;
    try {
        const response = await fetch('/api/settings', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ emotionColors: JSON.stringify(colors) })
        });
        
        if (response.ok) {
            alert('Emotion colors saved successfully!');
            // Reload all data and re-render
            await initializeCalendar(); 
        } else {
            alert('Failed to save colors.');
        }
    } catch (error) {
        console.error('Error saving colors:', error);
    }
};


// --- Core Logic Functions ---

const getEmotionColor = (text) => {
    const lowerText = text ? text.toLowerCase() : '';
    let foundEmotion = 'neutral';
    let foundColor = '#f0f0f0'; // Light gray for neutral

    for (const emotion in EMOTION_COLORS) {
        if (lowerText.includes(emotion)) {
            foundEmotion = emotion;
            foundColor = EMOTION_COLORS[emotion];
            break;
        }
    }
    return { color: foundColor, emotion: foundEmotion };
};

const renderColorPalette = () => {
    const colorList = document.getElementById('color-list');
    if (!colorList) return; 

    colorList.innerHTML = '';
    for (const [emotion, color] of Object.entries(EMOTION_COLORS)) {
        const li = document.createElement('li');
        const colorBox = document.createElement('span');
        colorBox.classList.add('color-box');
        colorBox.style.backgroundColor = color;
        li.appendChild(colorBox);
        li.innerHTML += `<span>${emotion.charAt(0).toUpperCase() + emotion.slice(1)}</span>`;
        colorList.appendChild(li);
    }
};

const renderCalendar = () => {
    const calendarGrid = document.getElementById('calendar-grid');
    const monthYearDisplay = document.getElementById('month-year-display');
    if (!calendarGrid || !monthYearDisplay) return;

    calendarGrid.innerHTML = '';
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const lastDay = new Date(currentYear, currentMonth + 1, 0).getDate();

    monthYearDisplay.textContent = new Date(currentYear, currentMonth).toLocaleString('default', { month: 'long', year: 'numeric' });

    // Fill in empty leading days
    for (let i = 0; i < (firstDay + 6) % 7; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.classList.add('day', 'empty');
        calendarGrid.appendChild(emptyDay);
    }

    // Fill in days of the month
    for (let day = 1; day <= lastDay; day++) {
        const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dayElement = document.createElement('div');
        dayElement.classList.add('day');
        dayElement.dataset.date = dateKey;
        
        const dateNumber = document.createElement('span');
        dateNumber.classList.add('date-number');
        dateNumber.textContent = day;
        dayElement.appendChild(dateNumber);

        const textArea = document.createElement('textarea');
        textArea.placeholder = 'Enter your thoughts...';
        
        const submitBtn = document.createElement('button');
        submitBtn.textContent = 'Save';

        // Load existing note data
        const savedNote = allNotes[dateKey];
        if (savedNote) {
            textArea.value = savedNote.text;
            dayElement.style.backgroundColor = savedNote.color;
        }

        // --- INSTANT FOCUS IMPLEMENTATION ---
        // Using 'mousedown' makes the focus feel immediate on press.
        dayElement.addEventListener('mousedown', () => {
            textArea.focus();
        });
        // --------------------------------

        // Event listener to save note
        submitBtn.addEventListener('click', async () => {
            const text = textArea.value.trim();
            const { color, emotion } = getEmotionColor(text);
            
            if (text.length > 0) {
                dayElement.style.backgroundColor = color;
                await saveNote(dateKey, text, emotion, color);
                allNotes[dateKey] = { text, emotion, color }; // Update cache
            } else {
                // Note: Implement proper delete logic if the text is cleared
                alert('Note must not be empty.');
            }
        });

        dayElement.appendChild(textArea);
        dayElement.appendChild(submitBtn);
        calendarGrid.appendChild(dayElement);
    }
};

const setupMenuHandlers = () => {
    const menuIcon = document.getElementById('menu-icon');
    const menuOptions = document.getElementById('menu-options');
    const colorModal = document.getElementById('color-picker-modal');

    // Menu Toggle
    menuIcon.addEventListener('click', () => {
        menuOptions.style.display = menuOptions.style.display === 'flex' ? 'none' : 'flex';
    });
    
    // Change Colors Link
    document.getElementById('change-colors-link').addEventListener('click', (e) => {
        e.preventDefault();
        setupColorPickerModal();
        colorModal.style.display = 'flex';
        menuOptions.style.display = 'none';
    });
    
    // Logout Link
    document.getElementById('logout-link').addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        window.location.href = 'index.html';
    });

    // Close Modals
    document.getElementById('close-color-modal').addEventListener('click', () => colorModal.style.display = 'none');
};

const setupColorPickerModal = () => {
    const inputsContainer = document.getElementById('emotion-color-inputs');
    inputsContainer.innerHTML = '';

    for (const [emotion, color] of Object.entries(EMOTION_COLORS)) {
        const div = document.createElement('div');
        div.innerHTML = `
            <label>${emotion.charAt(0).toUpperCase() + emotion.slice(1)}:</label>
            <input type="color" data-emotion="${emotion}" value="${color}">
        `;
        inputsContainer.appendChild(div);
    }
    
    document.getElementById('save-colors').onclick = async () => {
        const newColors = {};
        inputsContainer.querySelectorAll('input[type="color"]').forEach(input => {
            newColors[input.dataset.emotion] = input.value;
        });

        EMOTION_COLORS = newColors;
        await saveEmotionColors(EMOTION_COLORS);
        document.getElementById('color-picker-modal').style.display = 'none';
    };
};

// --- Initialization ---

const initializeCalendar = async () => {
    if (!token || !userId) {
        window.location.href = 'index.html';
        return;
    }

    await fetchUserData();
    renderColorPalette(); 
    renderCalendar(); 
    setupMenuHandlers();
};

document.addEventListener('DOMContentLoaded', initializeCalendar);
