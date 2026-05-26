require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve static files from the frontend directory
const frontendPath = path.join(__dirname, '../frontend');
app.use(express.static(frontendPath));

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    version: '1.1.1', // Updated to track changes
    timestamp: new Date().toISOString() 
  });
});

// Routes
const productsRoute = require('./routes/products');
const ordersRoute = require('./routes/orders');
const usersRoute = require('./routes/users');
const shopsRoute = require('./routes/shops');
const deliveryBoysRoute = require('./routes/delivery-boys');

app.use('/api/products', productsRoute);
app.use('/api/orders', ordersRoute);
app.use('/api/users', usersRoute);
app.use('/api/shops', shopsRoute);
app.use('/api/delivery-boys', deliveryBoysRoute);

// Serve index.html for the root route
app.get('/', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Handle other frontend routes by serving index.html (for client-side routing if any, 
// but here we have multiple HTML files, so static middleware should handle them)
// If a file is not found in static, it falls through to here.
// For multi-page apps, we usually just let it fall through to 404 or a default page.

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: `API Route ${req.method} ${req.path} not found` });
});

// Fallback for frontend: serve home.html or index.html if route not found
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, (err) => {
  if (err) {
    console.error(`Failed to start server on port ${PORT}:`, err.message);
    process.exit(1);
  }
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`   API base: http://localhost:${PORT}/api`);
});
