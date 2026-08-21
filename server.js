const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'database.json');

app.use(cors());
app.use(express.json());

function initDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = { project_leads: [], contact_messages: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
  }
}

function readDB() {
  initDB();
  const data = fs.readFileSync(DB_FILE, 'utf8');
  return JSON.parse(data || '{"project_leads":[],"contact_messages":[]}');
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

app.post('/api/project-lead', (req, res) => {
  const { name, whatsapp, businessName, websiteType } = req.body;
  const db = readDB();

  const newLead = {
    id: Date.now(),
    name,
    whatsapp,
    businessName,
    websiteType,
    createdAt: new Date().toLocaleString('en-IN')
  };

  db.project_leads.unshift(newLead);
  writeDB(db);

  console.log('New Lead Saved:', newLead);
  res.status(201).json({ success: true, lead: newLead });
});

app.post('/api/contact-message', (req, res) => {
  const { name, contactInfo, message } = req.body;
  const db = readDB();

  const newMessage = {
    id: Date.now(),
    name,
    contactInfo,
    message,
    createdAt: new Date().toLocaleString('en-IN')
  };

  db.contact_messages.unshift(newMessage);
  writeDB(db);

  console.log('New Contact Message Saved:', newMessage);
  res.status(201).json({ success: true, message: newMessage });
});

app.get('/api/leads', (req, res) => {
  const db = readDB();
  res.json({ total: db.project_leads.length, leads: db.project_leads });
});

app.get('/api/messages', (req, res) => {
  const db = readDB();
  res.json({ total: db.contact_messages.length, messages: db.contact_messages });
});

app.listen(PORT, () => {
  initDB();
  console.log(`Server successfully running at: http://localhost:${PORT}`);
});
