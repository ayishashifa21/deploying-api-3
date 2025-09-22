const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const router = express.Router();
const DATA_PATH = path.join(__dirname, '..', 'data', 'events.json');

// Helper: read events (create file if missing)
async function readEvents() {
  try {
    const txt = await fs.readFile(DATA_PATH, 'utf8');
    return JSON.parse(txt || '[]');
  } catch (err) {
    if (err.code === 'ENOENT') {
      // create file if not exists
      await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
      await fs.writeFile(DATA_PATH, '[]', 'utf8');
      return [];
    }
    throw err;
  }
}

async function writeEvents(events) {
  await fs.writeFile(DATA_PATH, JSON.stringify(events, null, 2), 'utf8');
}

// GET /api/events
router.get('/', async (req, res) => {
  try {
    const events = await readEvents();
    res.json(events);
  } catch (err) {
    console.error('Error reading events:', err);
    res.status(500).json({ error: 'Failed to read events' });
  }
});

// POST /api/events
router.post('/', async (req, res) => {
  try {
    const { title, description = '', date, location, maxAttendees } = req.body;

    if (!title || !date || !location || maxAttendees == null) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const maxA = Number(maxAttendees);
    if (!Number.isInteger(maxA) || maxA <= 0) {
      return res.status(400).json({ error: 'maxAttendees must be positive integer' });
    }

    const events = await readEvents();

    const event = {
      eventId: `EVT-${Date.now()}`,
      title,
      description,
      date,
      location,
      maxAttendees: maxA,
      currentAttendees: 0,
      status: 'upcoming'
    };

    events.push(event);
    await writeEvents(events);

    res.status(201).json(event);
  } catch (err) {
    console.error('Error creating event:', err);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

module.exports = router;
