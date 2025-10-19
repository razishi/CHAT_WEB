/**
 * users.js
 *
 * This router handles requests to the "/users" path. By default, it just
 * responds with "respond with a resource." It can be expanded to manage
 * user-related functionalities, such as listing users, user profiles, etc.
 */

var express = require('express');
var router = express.Router();

/**
 * GET /users
 * Sends a simple plain-text response when the "/users" route is requested.
 */
router.get('/', function(req, res, next) {
  // Send a basic response to the client
  res.send('respond with a resource');
});

// Export the router to be used by the main application.
module.exports = router;
