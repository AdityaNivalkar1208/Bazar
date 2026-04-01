require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const connectDB  = require('./config/db');
const path = require('path');

const app = express();
connectDB();

app.use(cors({ origin: '*' }));
app.use(express.json());
app.use('/api/products/image', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/cart',     require('./routes/cart'));
app.use('/api/orders',   require('./routes/orders'));
app.use('/api/products', require('./routes/products'));   // public products + image serving
app.use('/api/profile',  require('./routes/profile'));
app.use('/api/admin',    require('./routes/admin'));     // admin (includes /api/admin/products CRUD)

// ── Serve User Storefront ──
app.use('/',
  express.static(path.join(__dirname, '..', 'User'))
);
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'User', 'index.html'));
});

app.listen(process.env.PORT || 5000, () =>
  console.log(`Server running on port ${process.env.PORT || 5000}`)
);