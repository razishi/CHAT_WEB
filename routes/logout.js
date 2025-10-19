/**
 * logout.js
 *
 * This router manages user logout:
 * - GET /logout: Destroys the user session and redirects to the login page.
 */

const express = require('express');
const router = express.Router();

/**
 * GET /logout
 * 1. Destroys the current user session.
 * 2. Redirects the user to /login.
 */
router.get('/', (req, res) => {
    // Ends the session and removes session data from the store.
    req.session.destroy(() => {
        // After destroying the session, redirect the user to the login page.
        res.redirect('/login');
    });
});

module.exports = router;
