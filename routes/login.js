/**
 * login.js
 *
 * This router handles user login:
 * - GET /login: Renders the login page
 * - POST /login: Authenticates the user
 */

const express = require('express');
const router = express.Router();
// Import the User model, which lets us query for users in the database
const User = require('../models/User');

/**
 * GET /login
 * Renders the login page with an optional message for the user (e.g., errors).
 */
router.get('/', (req, res) => {
    // Render the 'login' view template, passing an initial 'message' of null
    res.render('login', { message: null });
});

/**
 * POST /login
 * Processes login credentials submitted from the login form.
 * 1. Validates that 'email' and 'password' fields are present.
 * 2. Fetches the user by 'email' from the database.
 * 3. Checks if the user exists and if the provided password is correct.
 * 4. If successful, stores user information in the session and redirects to '/chat'.
 * 5. If not, re-renders the login page with an error message.
 */
router.post('/', async (req, res) => {
    const { email, password } = req.body;

    // 1. Check if both email and password are provided
    if (!email || !password) {
        return res.render('login', { message: 'All fields are required.' });
    }

    try {
        // 2. Fetch the user by email
        const user = await User.findOne({ where: { email } });

        // 3. If user not found or password does not match, show an error
        if (!user || !(await user.comparePassword(password))) {
            return res.render('login', { message: 'Invalid email or password.' });
        }

        // 4. Store the user’s details in the session (excluding the password)
        req.session.user = {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,  // Last name included here
            email: user.email
        };

        // Redirect to the main chat page after successful login
        res.redirect('/chat');
    } catch (error) {
        // 5. In case of errors (e.g. DB issues), log and display error
        console.error(error);
        res.render('login', { message: 'Error logging in.' });
    }
});

module.exports = router;
