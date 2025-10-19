/**
 * login.js
 *
 * This file handles the route for displaying the login page.
 * When a user navigates to `/login`, it renders the "login" view template,
 * optionally passing in a message (e.g. for login errors).
 */

const express = require('express');
const router = express.Router();

/**
 * GET /login
 * Renders the login page with an optional message (initially null).
 */
router.get('/', function (req, res, next) {
  // Render the "login" view, passing a message variable (default is null).
  // For example, in an EJS file: <%= message %>
  res.render('login', { message: null });
});

module.exports = router;
