const express = require('express');
const { STATUS_CODES } = require('../constants/statusCodes');
const router = express.Router();

//Temporary storage
let borrowingRequests = [];

// Submit a borrowing request
router.post('/request', (req, res) => {
    const { userId, itemId, borrowDate, returnDate } = req.body;

    // Validate required fields
    if (!userId || !itemId || !borrowDate || !returnDate) {
        return apiResponse(
            res, 
            STATUS_CODES.BAD_REQUEST, 
            false, 
            'All fields are required'
        );
    }

    // Create borrowing request
    const newRequest = {
        id: borrowingRequests.length + 1,
        userId,
        itemId,
        borrowDate,
        returnDate,
        status: 'pending'
    };

    borrowingRequests.push(newRequest);

    return apiResponse(
        res, 
        STATUS_CODES.CREATED, 
        true, 
        'Borrowing request submitted successfully', 
        newRequest
    );
});

//  View all borrowing requests
router.get('/', (req, res) => {
    return apiResponse(
        res, 
        STATUS_CODES.OK, 
        true, 
        'Borrowing requests retrieved successfully', 
        borrowingRequests
    );
});





// Approve or reject a borrowing request
router.put('/:id/approval', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    if (!['approved', 'rejected'].includes(status)) {
        return apiResponse(
            res, 
            STATUS_CODES.BAD_REQUEST, 
            false, 
            'Status must be approved or rejected'
        );
    }

    // Find request
    const request = borrowingRequests.find(
        r => r.id === Number(id)
    );

    if (!request) {
        return apiResponse(
            res, 
            STATUS_CODES.NOT_FOUND, 
            false, 
            'Borrowing request not found'
        );
    }

    // Only pending requests can be approved or rejected
    if (request.status !== 'pending') {
        return apiResponse(
            res, 
            STATUS_CODES.BAD_REQUEST, 
            false, 
            'Request has already been processed');
    }

    request.status = status;

    return apiResponse(
        res, 
        STATUS_CODES.OK, 
        true, 
        `Request ${status} successfully`, 
        request);
});


module.exports = router;

