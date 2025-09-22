const express = require('express');
const cors = require('cors');
const path = require('path');


const eventsRouter = require('./routes/events');


const app = express();
app.use(cors()); // Allow all origins for dev. Restrict in production.
app.use(express.json());


app.use('/api/events', eventsRouter);


// health check
app.get('/', (req, res) => res.send('EventHub API running'));


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
console.log(`Server listening on port ${PORT}`);
});