const express = require('express');
const app = express();
const path = require('path');
const db = require('./db'); // MySQL connection module

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve static files from the 'public' folder
app.use(express.static('public'));

// Middleware to handle CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

// Register user
app.post('/register', (req, res) => {
  const { username, email, password, phone, address } = req.body;

  const insertUser = `INSERT INTO User (Username, Email, Password) VALUES (?, ?, ?)`;
  db.query(insertUser, [username, email, password], (err1, result1) => {
    if (err1) {
      console.error('User insert error:', err1);
      return res.status(500).send('Error registering user.');
    }

    const userID = result1.insertId;
    const insertContact = `INSERT INTO ContactInfo (UserID, PhoneNumber, Address) VALUES (?, ?, ?)`;
    db.query(insertContact, [userID, phone, address], (err2) => {
      if (err2) {
        console.error('Contact insert error:', err2);
        return res.status(500).send('User registered but contact info failed.');
      }

      // After successful registration, send redirect URL
      res.json({
        success: true,
        message: 'Registration successful!',
        redirect: '/home.html'
      });
    });
  });
});

// Get user profile
app.get('/user/:userId', (req, res) => {
  const userId = req.params.userId;

  const query = `
    SELECT u.Username, u.Email, ci.PhoneNumber, ci.Address
    FROM User u
    JOIN ContactInfo ci ON u.UserID = ci.UserID
    WHERE u.UserID = ?`;

  db.query(query, [userId], (err, results) => {
    if (err) {
      console.error('Error fetching user:', err);
      return res.status(500).send('Error fetching user data');
    }
    res.json(results[0]);
  });
});

// Add resource with image URL
app.post('/resource', (req, res) => {
  const { name, description, condition, category, location, owner, image } = req.body;

  const insertResource = `
    INSERT INTO ResourceDetails 
    (ResourceName, Description, ConditionName, CategoryID, LocationID, OwnerID, Image)   
    VALUES (?, ?, ?, ?, ?, ?, ?)`;

  db.query(insertResource, [name, description, condition, category, location, owner, image], (err) => {
    if (err) {
      console.error('Resource insert error:', err);
      return res.status(500).send('Error adding resource.');
    }
    res.status(200).send('Resource added successfully.');
  });
});

// Get all resources with owner information
app.get('/resources', (req, res) => {
  const query = `
    SELECT 
      r.ResourceID,
      r.ResourceName,
      r.Description,
      r.ConditionName,
      r.Image,   
      u.Username AS ownerName,
      u.Email AS ownerEmail,
      c.CategoryName,
      l.LocationName,
      ci.Address AS ownerAddress
    FROM ResourceDetails r 
    LEFT JOIN User u ON r.OwnerID = u.UserID
    LEFT JOIN Category c ON r.CategoryID = c.CategoryID
    LEFT JOIN Location l ON r.LocationID = l.LocationID
    LEFT JOIN ContactInfo ci ON u.UserID = ci.UserID
    ORDER BY r.ResourceID DESC`;

  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching resources:', err);
      return res.status(500).send('Error fetching resources');
    }

    console.log('Resources fetched:', results);
    res.json(results);
  });
});

// Delete a resource
app.delete('/resource/:resourceId', (req, res) => {
  const resourceId = req.params.resourceId;
  const deleteQuery = `DELETE FROM ResourceDetails WHERE ResourceID = ?`;

  db.query(deleteQuery, [resourceId], (err, result) => {
    if (err) {
      console.error('Error deleting resource:', err);
      return res.status(500).send('Error deleting resource');
    }

    if (result.affectedRows === 0) {
      return res.status(404).send('Resource not found');
    }

    res.status(200).send('Resource deleted successfully.');
  });
});

// Borrowed Resources Section (Updated)
app.get('/api/borrowed-resources', (req, res) => {
  const query = `
    SELECT 
      id AS borrow_id,
      resource_name,
      description,
      item_condition,
      category,
      location,
      image_url,
      borrower_name,
      borrow_date,
      return_date
    FROM borrowed_resources
    ORDER BY borrow_date DESC`;

  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching borrowed resources:', err);
      return res.status(500).json({ error: 'Failed to fetch borrowed resources.' });
    }
    res.json(results);
  });
});

// API endpoint for user login
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  const sql = 'SELECT * FROM User WHERE Email = ? AND Password = ?';
  db.query(sql, [email, password], (err, results) => {
    if (err) {
      console.error('Login error:', err);
      return res.status(500).json({ success: false });
    }

    if (results.length > 0) {
      res.json({ success: true });
    } else {
      res.json({ success: false });
    }
  });
});

// Clothes Donation Routes
app.get('/clothes.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'clothes.html'));
});

app.get('/api/clothes', (req, res) => {
  const query = `
    SELECT 
      d.donation_id,
      d.donor_id,
      d.donation_date,
      c.item_name,
      c.description,
      c.size,
      c.condition_status,
      c.gender,
      c.type,
      c.season,
      c.quantity,
      c.image_url
    FROM donations d
    JOIN clothes_donations c ON d.donation_id = c.donation_id
    WHERE d.category = 'Clothes'
    ORDER BY d.donation_date DESC`;

  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching clothes:', err);
      res.status(500).json({ error: 'Error fetching clothes donations' });
      return;
    }
    res.json(results);
  });
});

// Add new clothes donation
app.get('/api/clothes', (req, res) => {
  const query = `
    SELECT 
      d.donation_id,
      d.donor_id,
      d.donation_date,
      c.item_name,
      c.description,
      c.size,
      c.condition_status,
      c.gender,
      c.type,
      c.season,
      c.quantity,
      c.image_url
    FROM donations d
    JOIN clothes_donations c ON d.donation_id = c.donation_id
    WHERE d.category = 'Clothes'
    ORDER BY d.donation_date DESC`;

  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching clothes:', err);
      res.status(500).json({ error: 'Error fetching clothes donations' });
      return;
    }
    res.json(results);
  });
});
app.get('/food.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'food.html'));
});

// API endpoint to get all food donations
app.get('/api/food', (req, res) => {
  const query = 'SELECT * FROM food_donations';
  db.query(query, (err, results) => {
      if (err) {
          console.error('Error fetching food donations:', err);
          return res.status(500).json({ success: false, error: 'Database query failed.' });
      }
      res.json(results);
  });
});

// API endpoint to add a new food donation
app.post('/api/food', (req, res) => {
  const {
      donation_id,
      item_name,
      description,
      type,
      quantity,
      expiry_date,
      storage_instructions,
      dietary_info,
      image_url,
  } = req.body;

  // Basic validation
  if (!item_name || !type || !quantity) {
      return res.status(400).json({ success: false, error: 'Required fields are missing.' });
  }

  const query = `
      INSERT INTO food_donations (
          donation_id, item_name, description, type, quantity, expiry_date, storage_instructions, dietary_info, image_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const values = [
      donation_id || null,
      item_name,
      description || null,
      type,
      quantity,
      expiry_date || null,
      storage_instructions || null,
      dietary_info || null,
      image_url || null,
  ];

  db.query(query, values, (err, result) => {
      if (err) {
          console.error('Error adding food donation:', err);
          return res.status(500).json({ success: false, error: 'Database query failed.' });
      }
      res.json({ success: true, message: 'Food donation added successfully!', food_id: result.insertId });
  });
});

// Start server
const PORT = 5050;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});