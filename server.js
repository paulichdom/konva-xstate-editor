import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const SAVED_PLANS_DIR = path.join(__dirname, 'saved_plans');

app.use(cors());
app.use(bodyParser.json());

// Ensure saved_plans directory exists
await fs.mkdir(SAVED_PLANS_DIR, { recursive: true });

// Mock initial data
const INITIAL_PLAN = {
  id: 'root',
  version: 0,
  items: [
    // Outer Walls (Rectangle forming a building footprint)
    { id: 'wall-1', type: 'rect', x: 50, y: 50, width: 800, height: 20, fill: '#333' }, // Top
    { id: 'wall-2', type: 'rect', x: 50, y: 550, width: 800, height: 20, fill: '#333' }, // Bottom
    { id: 'wall-3', type: 'rect', x: 50, y: 50, width: 20, height: 520, fill: '#333' }, // Left
    { id: 'wall-4', type: 'rect', x: 830, y: 50, width: 20, height: 520, fill: '#333' }, // Right

    // Inner Walls (Rooms)
    { id: 'inner-1', type: 'rect', x: 50, y: 250, width: 300, height: 10, fill: '#666' }, // Horizontal divider
    { id: 'inner-2', type: 'rect', x: 340, y: 50, width: 10, height: 210, fill: '#666' }, // Vertical divider room 1

    // Hallway walls
    { id: 'inner-3', type: 'rect', x: 400, y: 50, width: 10, height: 500, fill: '#666' }, // Vertical spine

    // Door Gaps (Visual only for now, by stopping wall short)

    // Staircase (Simple representation)
    { id: 'stair-1', type: 'rect', x: 600, y: 100, width: 100, height: 150, fill: '#ddd', stroke: '#000', strokeWidth: 1 },
    // Stair steps
    { id: 'stair-step-1', type: 'line', x: 0, y: 0, points: [600, 120, 700, 120], stroke: '#000', strokeWidth: 1 },
    { id: 'stair-step-2', type: 'line', x: 0, y: 0, points: [600, 140, 700, 140], stroke: '#000', strokeWidth: 1 },
    { id: 'stair-step-3', type: 'line', x: 0, y: 0, points: [600, 160, 700, 160], stroke: '#000', strokeWidth: 1 },
    { id: 'stair-step-4', type: 'line', x: 0, y: 0, points: [600, 180, 700, 180], stroke: '#000', strokeWidth: 1 },
    { id: 'stair-step-5', type: 'line', x: 0, y: 0, points: [600, 200, 700, 200], stroke: '#000', strokeWidth: 1 },
    { id: 'stair-step-6', type: 'line', x: 0, y: 0, points: [600, 220, 700, 220], stroke: '#000', strokeWidth: 1 },

    // Room Label (using rect implies we might need text later, but for now just room structures)
  ]
};

app.get('/api/floorplan', async (req, res) => {
  try {
    // For simplicity, we could return the latest saved file, but let's just return the mock for now
    // or try to find the latest file in the directory.
    const files = await fs.readdir(SAVED_PLANS_DIR);
    if (files.length > 0) {
      // Sort by time/name? Let's just grab the last one for now to simulate persistence
      const lastFile = files.sort().pop();
      if (lastFile) {
        const content = await fs.readFile(path.join(SAVED_PLANS_DIR, lastFile), 'utf-8');
        return res.json(JSON.parse(content));
      }
    }
    res.json(INITIAL_PLAN);
  } catch (error) {
    console.error(error);
    res.status(500).send('Error loading plan');
  }
});

app.post('/api/floorplan', async (req, res) => {
  const plan = req.body;
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `plan-${timestamp}.json`;

  try {
    await fs.writeFile(path.join(SAVED_PLANS_DIR, filename), JSON.stringify(plan, null, 2));
    console.log(`Saved ${filename}`);
    res.json({ success: true, filename });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error saving plan');
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
