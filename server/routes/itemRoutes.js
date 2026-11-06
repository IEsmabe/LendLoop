const express = require('express');
const { apiResponse } = require('../utils/apiResponse');
const { STATUS_CODES } = require('../constants/statusCodes');
const router = express.Router();

let items = [
    { id: '1', name: 'Macbook'}
]


//See all available items
router.get('/', (req, res) => {
    return apiResponse (
        res,
        STATUS_CODES.OK,
        true,
        "List of Items retrieved successfully",
        items
    );
})

//Find Item using ID
router.get('/:id', (req, res) => {
    const item = item.find(i => i.id == req.paramsid);

    if (!item) {
        return apiResponse(
            res,
            STATUS_CODES.BAD_REQUEST,
            false,
            "Item not found"
        );
    }
     return apiResponse (
        res,
        STATUS_CODES.OK,
        true,
        "Items retrieved successfully",
        item
    );
});

//list Item to lend
router.post('/', (req, res) => {
    const {name} = req.body;

    if(!name) {
        return apiResponse(
            res,
            STATUS_CODES.BAD_REQUEST,
            false,
            "Name required"
        );
    }

    const newItem = {
        id: String(items.length + 1),
        name
    };
    items.push(newItem);
    return apiResponse(
        res,
        STATUS_CODES.CREATED,
        true,
        'Item listed successfully',
        newItem
    );
});


//delete a listed item
router.delete('/:id' , (req, res) => {
    const itemIndex = items.findIndex(i => i.id === req.params.id);

    if (itemIndex === -1) {
    return apiResponse(
            res,
            STATUS_CODES.NOT_FOUND,
            false,
            'Item not found or does not exist',
        );
    }

    items.splice(itemIndex, 1);
    return apiResponse(
            res,
            STATUS_CODES.OK,
            true,
            'Item deleted successfully'
        );
});

module.exports = router;