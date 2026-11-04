const express = require('express');
const { apiResponse } = require('../utils/apiResponse');
const app = express();

let items = [
    { id: '1', name: 'Macbook'}
]


//See all available items
app.get('/', (req, res) => {
    res.send({ data: "List of Items"})
})

//Find Item using ID
app.get('/:id', (req, res) => {
    const item = item.find(i => i.id == req.paramsid);

    if (!item) {
        return apiResponse(
            'Item not found',
            400
        );
    }
    return res.success(item, 'Item found');
});

//list Item to lend
app.post('/', (req, res) => {
    const {name} = req.body;

    if(!name) {
        return  apiResponse(
            'Name required',
            400
        );
    }

    const newItem = {
        id: String(items.length + 1),
        name
    };
    items.push(newItem);
    return res.success(newItem, 'Item listed successfully', 201);
});


//delete a listed item
app.delete('/:id' , (req, res) => {
    const itemIndex = items.findIndex(i => i.id === req.params.id);

    if (itemIndex === -1) {
    return  apiResponse(
            'Item not found',
            404
        );
    }

    items.splice(itemIndex, 1);
    return res.success(null, 'Item deleted successfully');
});