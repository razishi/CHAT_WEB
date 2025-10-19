/**
 * chat.js
 *
 * This file contains all routes related to the chat functionality:
 * - Rendering the main chat page
 * - Fetching messages (AJAX/JSON)
 * - Sending new messages
 * - Editing existing messages
 * - Deleting messages
 * - Searching messages
 *
 * It also includes an `isAuthenticated` middleware to ensure only logged-in users have access.
 */

const express = require('express');
const router = express.Router();
// `Op` provides operators for Sequelize queries (like `Op.like` for wildcard searches).
const { Op } = require('sequelize');

// Import the `Message` model, which represents our chat messages in the database.
const Message = require('../models/Message');

/**
 * Middleware to check user authentication status:
 * - If there is no user session, redirect to login.
 * - Otherwise, proceed to the next route handler.
 */
function isAuthenticated(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    next();
}

/**
 * GET /chat
 * Renders the main chat page.
 *
 * 1. Fetches all messages from the database (ordered by timestamp ASC).
 * 2. Renders the 'chat' view (EJS, Pug, or similar), passing user info and messages.
 * 3. The `isAuthenticated` middleware ensures only logged-in users can see this page.
 */
router.get('/', isAuthenticated, async (req, res) => {
    try {
        const messages = await Message.findAll({ order: [['timestamp', 'ASC']] });

        res.render('chat', {
            firstName: req.session.user.firstName,
            lastName: req.session.user.lastName,
            userId: req.session.user.id,
            messages
        });
    } catch (error) {
        console.error("Error fetching messages:", error);
        res.status(500).send("Error loading chat messages.");
    }
});

/**
 * GET /chat/messages
 * Returns all messages as JSON (used by AJAX).
 *
 * 1. Fetches all messages from the database (ordered by timestamp ASC).
 * 2. Responds with JSON (an array of messages).
 */
router.get('/messages', isAuthenticated, async (req, res) => {
    try {
        const messages = await Message.findAll({ order: [['timestamp', 'ASC']] });
        res.json(messages);
    } catch (error) {
        console.error("Error fetching messages:", error);
        res.status(500).json({ error: "Error retrieving messages." });
    }
});

/**
 * POST /chat/send
 * Creates (sends) a new message in the database.
 *
 * 1. Reads the `message` from the request body.
 * 2. If there's no message text, redirects back to /chat (i.e., ignore empty messages).
 * 3. Creates a new Message record with the current user's ID, username, and message text.
 * 4. Redirects back to the chat page upon success.
 */
router.post('/send', isAuthenticated, async (req, res) => {
    const { message } = req.body;

    if (!message || message.trim() === '') {
        return res.redirect('/chat');
    }

    try {
        await Message.create({
            userId: req.session.user.id,
            username: req.session.user.firstName,
            text: message.trim(),
        });

        res.redirect('/chat');
    } catch (error) {
        console.error("Error saving message:", error);
        res.status(500).send("Error sending message.");
    }
});

/**
 * PUT /chat/edit/:id
 * Edits an existing message (identified by :id).
 *
 * 1. Finds the message by its `id`.
 * 2. Checks if the current user is the owner of the message.
 * 3. Updates the message text in the database if authorized.
 * 4. Responds with JSON indicating success/failure.
 */
router.put('/edit/:id', isAuthenticated, async (req, res) => {
    const { id } = req.params;
    const { text } = req.body;

    try {
        const message = await Message.findOne({ where: { id } });

        if (!message) {
            return res.status(404).json({ error: "Message not found" });
        }

        // Ensure only the message owner can edit
        if (message.userId !== req.session.user.id) {
            return res.status(403).json({ error: "Unauthorized" });
        }

        message.text = text;
        await message.save();

        res.status(200).json({ success: true });
    } catch (error) {
        console.error("Error editing message:", error);
        res.status(500).json({ error: "Error updating message." });
    }
});

/**
 * DELETE /chat/delete/:id
 * Deletes an existing message (identified by :id).
 *
 * 1. Finds the message by its `id`.
 * 2. Checks if the current user is the owner of the message.
 * 3. Destroys (deletes) the message record from the database if authorized.
 * 4. Responds with JSON indicating success/failure.
 */
router.delete('/delete/:id', isAuthenticated, async (req, res) => {
    const { id } = req.params;

    try {
        const message = await Message.findOne({ where: { id } });

        if (!message) {
            return res.status(404).json({ error: "Message not found" });
        }

        // Ensure only the message owner can delete
        if (message.userId !== req.session.user.id) {
            return res.status(403).json({ error: "Unauthorized" });
        }

        await message.destroy();
        res.status(200).json({ success: true });
    } catch (error) {
        console.error("Error deleting message:", error);
        res.status(500).json({ error: "Error deleting message." });
    }
});

/**
 * GET /chat/search
 * Searches messages for a substring in the `text` field.
 *
 * 1. Reads the search query `q` from query parameters.
 * 2. Uses Sequelize's `Op.like` to find messages containing `q`.
 * 3. Orders results by timestamp DESC (newest first).
 * 4. Returns matching messages as JSON.
 */
router.get('/search', isAuthenticated, async (req, res) => {
    const { q } = req.query;

    try {
        const messages = await Message.findAll({
            where: { text: { [Op.like]: `%${q}%` } },
            order: [['timestamp', 'DESC']]
        });

        res.json(messages);
    } catch (error) {
        console.error("Error searching messages:", error);
        res.status(500).json({ error: "Error retrieving search results." });
    }
});

// Export the router so it can be mounted in the main application (e.g., app.js)
module.exports = router;
