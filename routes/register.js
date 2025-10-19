/**
 * register.js
 *
 * This file manages a two-step registration process:
 * 1. Step 1: Collect email, firstName, and lastName
 * 2. Step 2: Collect and confirm the user’s password
 *
 * Data from Step 1 is stored in the session (`req.session.registerData`) to
 * persist across steps. The user is then redirected to the password form
 * to complete registration.
 */

const express = require('express');
const router = express.Router();
// `User` is the Sequelize model representing the users table in the database
const User = require('../models/User');

/**
 * GET /register
 * - Renders the Step 1 form to collect email, firstName, lastName.
 * - Passes a `message` (e.g., errors) and `prefill` (for fields) to the template.
 */
router.get('/', (req, res) => {
    res.render('register', { message: null, prefill: {} });
});

/**
 * POST /register/step1
 * - Handles form submission from Step 1 (email, firstName, lastName).
 * - Validates required fields.
 * - If validation fails, re-renders the same page with an error message and prefilled data.
 * - If successful, stores data in `req.session.registerData` and redirects to password page.
 */
router.post('/step1', (req, res) => {
    const { email, firstName, lastName } = req.body;

    // Check for missing fields
    if (!email || !firstName || !lastName) {
        return res.render('register', {
            message: 'All fields are required.',
            prefill: { email, firstName, lastName }
        });
    }

    // Store data in session before redirecting to password step
    req.session.registerData = { email, firstName, lastName };

    // Move to Step 2: Password setup
    res.redirect('/register/password');
});

/**
 * GET /register/password
 * - Renders the Step 2 form where the user enters and confirms their password.
 * - If there’s no `registerData` in the session (i.e., Step 1 not completed),
 *   redirect to /register so the user can fill out Step 1 first.
 */
router.get('/password', (req, res) => {
    // Ensure user has completed Step 1
    if (!req.session.registerData) {
        return res.redirect('/register');
    }

    // Render the password page with any existing data from Step 1
    res.render('password', {
        prefill: req.session.registerData,
        message: null
    });
});

/**
 * POST /register/step2
 * - Handles password form submission.
 * - Validates passwords and checks if they match.
 * - Checks if a user with the same email already exists in the database.
 * - If all checks pass, creates the new user in the database.
 * - Clears session data and redirects to /login on success.
 */
router.post('/step2', async (req, res) => {
    // Ensure user has completed Step 1
    if (!req.session.registerData) {
        return res.redirect('/register');
    }

    // Retrieve data from the session + password form
    const { email, firstName, lastName } = req.session.registerData;
    const { password, confirmPassword } = req.body;

    // Validate password fields
    if (!password || !confirmPassword) {
        return res.render('password', {
            message: 'Both password fields are required.',
            prefill: { email, firstName, lastName }
        });
    }

    // Check if passwords match
    if (password !== confirmPassword) {
        return res.render('password', {
            message: 'Passwords do not match.',
            prefill: { email, firstName, lastName }
        });
    }

    try {
        // Check if user already exists by email
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.render('register', {
                message: 'Email is already in use.',
                prefill: { email, firstName, lastName }
            });
        }

        // Create user record in database
        await User.create({ email, firstName, lastName, password });

        // Clear session data after successful registration
        req.session.registerData = null;

        // Redirect to login page
        res.redirect('/login');
    } catch (error) {
        console.error(error);
        // In case of any error, re-render the password page with a relevant message
        res.render('password', {
            message: 'Error registering user.',
            prefill: { email, firstName, lastName }
        });
    }
});

module.exports = router;
