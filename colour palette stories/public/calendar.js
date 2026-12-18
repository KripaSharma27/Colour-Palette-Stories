document.addEventListener('DOMContentLoaded', () => {
    // Calendar DOM elements
    const monthYearEl = document.getElementById('monthYear');
    const daysContainer = document.getElementById('calendar-days');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    // Modal DOM elements
    const noteModal = document.getElementById('noteModal');
    const modalDate = document.getElementById('modalDate');
    const noteText = document.getElementById('noteText');
    const saveNoteBtn = document.getElementById('saveNoteBtn');
    const deleteNoteBtn = document.getElementById('deleteNoteBtn');
    const closeModalBtn = document.getElementById('closeModal');

    // Settings Menu DOM elements
    const settingsMenuBtn = document.getElementById('settings-menu-btn');
    const settingsMenu = document.getElementById('settings-menu');
    const changePasswordBtn = document.getElementById('change-password-btn');
    const changeColorsBtn = document.getElementById('change-colors-btn');
    const changeBackgroundBtn = document.getElementById('change-background-btn');
    const manualBtn = document.getElementById('manual-btn');

    // Background Modal DOM elements
    const backgroundModal = document.getElementById('background-modal');
    const closeBgModalBtn = document.getElementById('close-bg-modal');
    const bgImageUpload = document.getElementById('bg-image-upload');
    const applyBgBtn = document.getElementById('apply-bg-btn');

    // Color Palette Legend
    const emotionColorList = document.getElementById('emotion-color-list');

    // State Variables
    let currentDate = new Date();
    let selectedDateKey = null;

    // Default and user-editable emotion colors
    const emotionColors = JSON.parse(localStorage.getItem('userEmotionColors')) || {
        "very happy": "#FFD700", // Gold
        "happy": "#FFECB3",     // Lighter Gold
        "love": "#FF69B4",       // Hot Pink
        "calm": "#87CEEB",       // Sky Blue
        "sad": "#4682B4",        // Steel Blue
        "very sad": "#191970",   // Midnight Blue
        "anger": "#B22222",      // Firebrick
        "anxiety": "#FFA07A",    // Light Salmon
        "pain": "#8B0000",       // Dark Red
        "grief": "#2F4F4F",      // Dark Slate Grey
        "jealousy": "#32CD32",   // Lime Green (a mix)
    };

    // Render the color palette legend
    const renderEmotionPalette = () => {
        emotionColorList.innerHTML = '';
        const emotions = Object.keys(emotionColors);
        emotions.forEach(emotion => {
            const color = emotionColors[emotion];
            const div = document.createElement('div');
            div.className = 'flex items-center gap-2';
            div.innerHTML = `<span class="h-4 w-4 rounded-full" style="background-color: ${color};"></span><span class="capitalize">${emotion}</span>`;
            emotionColorList.appendChild(div);
        });
    };

    // Initial render of the palette
    renderEmotionPalette();

    /**
     * Determines the color for a day based on the text emotion.
     * This is a simple keyword-based approach. A real app would use a
     * more advanced NLP (Natural Language Processing) model.
     * @param {string} text - The note text from the user.
     * @returns {string} The HEX color code.
     */
    const getColorFromEmotion = (text) => {
        const lowerText = text.toLowerCase();
        
        // Positive emotions
        if (lowerText.includes("very happy") || lowerText.includes("euphoric") || lowerText.includes("amazing")) {
            return emotionColors["very happy"];
        } else if (lowerText.includes("happy") || lowerText.includes("good day") || lowerText.includes("fun")) {
            return emotionColors["happy"];
        } else if (lowerText.includes("love") || lowerText.includes("crush") || lowerText.includes("anniversary")) {
            return emotionColors["love"];
        } else if (lowerText.includes("calm") || lowerText.includes("peaceful") || lowerText.includes("relaxing")) {
            return emotionColors["calm"];
        }

        // Negative emotions
        if (lowerText.includes("very sad") || lowerText.includes("depressed") || lowerText.includes("heartbroken")) {
            return emotionColors["very sad"];
        } else if (lowerText.includes("sad") || lowerText.includes("down") || lowerText.includes("unhappy")) {
            return emotionColors["sad"];
        } else if (lowerText.includes("anger") || lowerText.includes("mad") || lowerText.includes("furious")) {
            return emotionColors["anger"];
        } else if (lowerText.includes("anxiety") || lowerText.includes("nervous") || lowerText.includes("stressed")) {
            return emotionColors["anxiety"];
        } else if (lowerText.includes("pain") || lowerText.includes("hurt") || lowerText.includes("ache")) {
            return emotionColors["pain"];
        } else if (lowerText.includes("grief") || lowerText.includes("loss")) {
            return emotionColors["grief"];
        } else if (lowerText.includes("jealousy") || lowerText.includes("envy")) {
            return emotionColors["jealousy"];
        }

        // Neutral or mixed emotions (e.g., blend of happy and sad)
        if ((lowerText.includes("happy") && lowerText.includes("sad")) || (lowerText.includes("bittersweet"))) {
             // Return a mixed color
            return `linear-gradient(to bottom, ${emotionColors["happy"]}, ${emotionColors["sad"]})`;
        }
        
        return 'transparent'; // Default for no emotion detected
    };

    /**
     * Renders the calendar for the current month.
     */
    const renderCalendar = () => {
        daysContainer.innerHTML = '';
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const today = new Date();
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        monthYearEl.textContent = `${monthNames[month]} ${year}`;

        for (let i = 0; i < firstDayOfMonth; i++) {
            const emptyCell = document.createElement('div');
            emptyCell.className = 'p-2';
            daysContainer.appendChild(emptyCell);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const dayCell = document.createElement('div');
            dayCell.textContent = day;
            const dateKey = `${year}-${month + 1}-${day}`;
            
            dayCell.className = 'p-2 rounded-full cursor-pointer transition-colors duration-200 flex items-center justify-center aspect-square relative';
            dayCell.dataset.date = dateKey;

            if (day === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
                dayCell.classList.add('bg-purple-500', 'font-bold');
            } else {
                dayCell.classList.add('hover:bg-gray-700');
            }

            // Get note and apply color
            const note = localStorage.getItem(dateKey);
            if (note) {
                const emotionColor = getColorFromEmotion(note);
                if (emotionColor.startsWith('linear-gradient')) {
                     dayCell.style.backgroundImage = emotionColor;
                } else {
                    dayCell.style.backgroundColor = emotionColor;
                }
                dayCell.classList.add('text-black', 'font-bold');
            }
            
            daysContainer.appendChild(dayCell);
        }

        daysContainer.querySelectorAll('div[data-date]').forEach(dayCell => {
            dayCell.addEventListener('click', (event) => {
                selectedDateKey = event.currentTarget.dataset.date;
                openModal(selectedDateKey);
            });
        });
    };

    const openModal = (dateKey) => {
        const [year, month, day] = dateKey.split('-');
        const formattedDate = new Date(year, month - 1, day).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        modalDate.textContent = formattedDate;
        const notes = localStorage.getItem(dateKey);
        noteText.value = notes || '';
        noteModal.classList.remove('hidden');
    };

    const closeModal = () => {
        noteModal.classList.add('hidden');
        noteText.value = '';
        selectedDateKey = null;
    };

    // Event Listeners for Calendar Navigation & Note Modal
    prevBtn.addEventListener('click', () => { currentDate.setMonth(currentDate.getMonth() - 1); renderCalendar(); });
    nextBtn.addEventListener('click', () => { currentDate.setMonth(currentDate.getMonth() + 1); renderCalendar(); });
    saveNoteBtn.addEventListener('click', () => { if (selectedDateKey) { localStorage.setItem(selectedDateKey, noteText.value); closeModal(); renderCalendar(); } });
    deleteNoteBtn.addEventListener('click', () => { if (selectedDateKey) { localStorage.removeItem(selectedDateKey); closeModal(); renderCalendar(); } });
    closeModalBtn.addEventListener('click', closeModal);

    // Event Listeners for Settings Menu
    settingsMenuBtn.addEventListener('click', () => {
        settingsMenu.classList.toggle('hidden');
        settingsMenu.classList.toggle('scale-95');
        settingsMenu.classList.toggle('opacity-0');
    });

    // Handle background modal
    changeBackgroundBtn.addEventListener('click', () => {
        backgroundModal.classList.remove('hidden');
        settingsMenu.classList.add('hidden');
    });
    closeBgModalBtn.addEventListener('click', () => backgroundModal.classList.add('hidden'));

    applyBgBtn.addEventListener('click', () => {
        const file = bgImageUpload.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                document.body.style.backgroundImage = `url(${e.target.result})`;
                document.body.classList.remove('login-bg'); // Remove login background class
                localStorage.setItem('userBg', `url(${e.target.result})`);
            };
            reader.readAsDataURL(file);
        } else {
            // Get color from a button
            const selectedThemeBtn = document.querySelector('.theme-options button.active');
            if(selectedThemeBtn) {
                 const color = selectedThemeBtn.dataset.color;
                 document.body.style.backgroundImage = `linear-gradient(135deg, ${color}, ${color})`;
                 localStorage.setItem('userBg', `linear-gradient(135deg, ${color}, ${color})`);
            }
        }
        backgroundModal.classList.add('hidden');
    });

    // Load user's saved background
    const savedBg = localStorage.getItem('userBg');
    if (savedBg) {
        document.body.style.backgroundImage = savedBg;
        document.body.classList.remove('login-bg');
    }

    // Handle change password logic
    changePasswordBtn.addEventListener('click', () => {
        const userEmail = prompt("Please enter your email to confirm a password change:");
        if (userEmail) {
            // **Backend Placeholder:** Call a password reset API
            fetch('/api/request-password-change', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: userEmail })
            }).then(response => response.json()).then(data => {
                alert(data.message);
            }).catch(e => alert('Failed to send password reset email.'));
        }
    });

    // Handle Change Emotion Colors
    changeColorsBtn.addEventListener('click', async () => {
        // **Frontend Logic:** A new modal/form would appear here.
        alert('This feature would open a menu to let you customize the colors for each emotion. For this example, let\'s assume a user has an input for each emotion.');
        settingsMenu.classList.add('hidden');
        // Example: prompt the user for a new color
        const newHappyColor = prompt("Enter a new color for 'happy' (e.g., #FFD700):");
        if (newHappyColor) {
            emotionColors["happy"] = newHappyColor;
            localStorage.setItem('userEmotionColors', JSON.stringify(emotionColors));
            renderEmotionPalette();
            renderCalendar();
            // **Backend Placeholder:** Send this to the server to save the user's preference
        }
    });

    // Handle PWA installation
    let deferredPrompt;
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        // You could show a custom install button here
        console.log('PWA install prompt deferred.');
    });

    // The manual button would show a help dialog/modal
    manualBtn.addEventListener('click', () => {
        alert("This is the website manual. It would explain how to use the calendar, change emotions, set backgrounds, and more!");
    });
    
    renderCalendar();
});
