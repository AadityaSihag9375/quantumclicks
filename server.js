'use strict';

require('dotenv').config();

const path = require('path');
const express = require('express');
const enquiryRoutes = require('./src/routes/enquiry');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '256kb' }));
app.use(express.urlencoded({ extended: true }));

// Static front end
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));

// API
app.use('/api', enquiryRoutes);

app.get('/health', (req, res) => res.json({ ok: true, uptime: process.uptime() }));

// Anything else falls back to the home page.
app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ ok: false, errors: ['Unknown endpoint.'] });
  }
  res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});

app.listen(PORT, () => {
  console.log(`\n  Quantumclicks intake running at http://localhost:${PORT}\n`);
});
