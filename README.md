# Colour Palette Stories

A mood-journal calendar web app where each date changes colour based on the words in that day's note (like "happy" or "very sad").

## What it does
- Colours calendar dates automatically using keyword matching on your journal entries.
- Lets you customise your own colour palette for different moods.
- Has user sign-up and login with bcrypt-hashed passwords and JWT auth.
- Stores notes in SQLite through a Node.js / Express REST API so you can add, view, and delete entries.

## Built with
HTML, CSS, JavaScript, Node.js, Express, SQLite, JWT, bcrypt

## How to run it
1. Open the project folder in your terminal.
2. Run `npm install`
3. Run `node server.js`
4. Open `http://localhost:3000` in your browser.
