const express = require("express");
const { STATUS_CODES } = require("../constants/statusCodes");
const { apiResponse } = require("../utils/apiResponse");
const router = express.Router();

// Temporary conversation storage
const chats = [];

// Temporary message storage
const messages = [];
let nextMessageId = 1;


router.post("/create", (req, res) => {

    const { participants } = req.body;

    // Validate participants
    if (!participants || participants.length < 2) {
        return apiResponse(
            res,
            STATUS_CODES.BAD_REQUEST,
            false,
            "At least two participants are required."
        );
    }

    // Create a new conversation
    const newChat = {
        id: chats.length + 1,
        participants: participants,
        createdAt: new Date()
    };

    // Save conversation
    chats.push(newChat);

    // Send response
    return apiResponse(
        res,
        STATUS_CODES.CREATED,
        true,
        "Conversation created successfully",
        newchat
    );


    

});


 // Send a message
router.post("/:chatId/message", (req, res) => {

    // Get chat ID from URL
    const { chatId } = req.params;

    // Get sender and message content
    const { senderId, content } = req.body;

    // Check if conversation exists
    const chat = chats.find(chat =>
        chat.id === Number(chatId)
    );

    if (!chat) {
        return apiResponse(
            res,
            STATUS_CODES.NOT_FOUND,
            false,
            "Conversation not found."
        );
    }

    // Validate message details
    if (!senderId || !content || !content.trim()) {
        return apiResponse(
            res,
            STATUS_CODES.BAD_REQUEST,
            false,
            "Sender ID and message content are required."
        );
    }

    // Check if sender belongs to conversation
    if (!chat.participants.includes(senderId)) {
        return apiResponse(
            res,
            STATUS_CODES.FORBIDDEN,
            false,
            "You are not a participant of this conversation."
        );
    }

    // Create new message
    const newMessage = {
        id: nextMessageId++,
        chatId: Number(chatId),
        senderId: senderId,
        content: content.trim(),
        createdAt: new Date()
    };

    // Save message
    messages.push(newMessage);

    // Return response
    return apiResponse(
        res,
        STATUS_CODE.CREATED,
        true,
        "Message sent successfully.",
        newMessage
    );

});



// Retrieve conversations of a user
router.get("/user/:userId", (req, res) => {

    // Get userId from URL parameters
    const { userId } = req.params;

    // Find conversations where the user is a participant
    const userChats = chats.filter(chat =>
        chat.participants.includes(userId)
    );

    // Return the conversations
    return apiResponse(
        res,
        STATUS_CODES.OK,
        true,
        "Conversations retrieved successfully.",
        userChats
    );

});


//Retrieve messages in a conversation
router.get("/:chatId/messages", (req, res) => {

    // Get chat ID from URL
    const { chatId } = req.params;

    // Check if conversation exists
    const chat = chats.find(chat =>
        chat.id === Number(chatId)
    );

    if (!chat) {
        return apiResponse(
            res,
            STATUS_CODES.NOT_FOUND,
            false,
            "Conversation not found."
        );
    }

    // Find messages belonging to this conversation
    const chatMessages = messages.filter(message =>
        message.chatId === Number(chatId)
    );

    // Return messages
    return apiResponse(
        res,
        STATUS_CODES.OK,
        true,
        "Messages retrieved successfully.",
        chatMessages
    );

});





module.exports = router;
