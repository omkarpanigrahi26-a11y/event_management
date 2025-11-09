// ============================
// Import required packages
// ============================
const express = require('express');
const cors = require('cors');
const db = require('./db');

// ============================
// Initialize Express app
// ============================
const app = express();

// ============================
// Middleware
// ============================
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ============================
// 1. Test DB connection route
// ============================
app.get('/api/testdb', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM Events');
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Database connection failed' });
  }
});

// ============================
// 2. Root route
// ============================
app.get('/', (req, res) => {
  res.send('Event Registration API running successfully 🎉');
});

// ============================
// 3. Registration route
// ============================
app.post('/api/register', async (req, res) => {
  const { userId, eventId, gender, contact, email } = req.body;

  try {
    // Fetch user's age from the Users table
    const [userRows] = await db.query('SELECT Age FROM Users WHERE UserID = ?', [userId]);
    if (userRows.length === 0)
      return res.status(400).json({ message: 'User not found' });

    const userAge = userRows[0].Age;

    // Generate registration ID (R001, R002, etc.)
    const [countRows] = await db.query('SELECT COUNT(*) AS total FROM Registrations');
    const newRegId = 'R' + String(countRows[0].total + 1).padStart(3, '0');

    // Insert into Registrations table
    await db.query(
      'INSERT INTO Registrations (RegID, UserID, EventID, Age, Gender, Contact, Email) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [newRegId, userId, eventId, userAge, gender, contact, email]
    );

    res.status(200).json({ message: 'Registration successful', regId: newRegId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Registration failed' });
  }
});

// ============================
// 4. View all registrations (Admin)
// ============================
app.get('/api/registrations', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        R.RegID,
        U.FirstName,
        U.LastName,
        R.EventID,
        E.Name AS EventName,
        R.Gender,
        R.Contact,
        R.Email
      FROM Registrations R
      JOIN Users U ON R.UserID = U.UserID
      JOIN Events E ON R.EventID = E.EventID
      ORDER BY R.RegID ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch registrations' });
  }
});

// ============================
// 5. Feedback routes
// ============================

// POST: Submit Feedback
app.post('/api/feedback', async (req, res) => {
  const { userId, eventId, comments, rating } = req.body;

  try {
    const [countRows] = await db.query('SELECT COUNT(*) AS total FROM Feedback');
    const feedbackId = countRows[0].total + 1;

    await db.query(
      'INSERT INTO Feedback (FeedbackID, UserID, EventID, Comments, Rating) VALUES (?, ?, ?, ?, ?)',
      [feedbackId, userId, eventId, comments, rating]
    );

    res.status(200).json({ message: 'Feedback submitted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error saving feedback' });
  }
});

// GET: View all feedback (Admin)
app.get('/api/feedback', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        F.FeedbackID,
        U.FirstName,
        U.LastName,
        E.Name AS EventName,
        F.Comments,
        F.Rating
      FROM Feedback F
      JOIN Users U ON F.UserID = U.UserID
      JOIN Events E ON F.EventID = E.EventID
      ORDER BY F.FeedbackID ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch feedback' });
  }
});

// ============================
// 6. Start the server (ALWAYS last)
// ============================
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ Server listening on http://localhost:${PORT}`);
});
// ============================
// 7. Payment Routes
// ============================

// POST: Record Payment
app.post('/api/payment', async (req, res) => {
  const { eventId, transactionId, mode, amount } = req.body;

  try {
    // Get the next PaymentID
    const [countRows] = await db.query('SELECT COUNT(*) AS total FROM Payment');
    const paymentId = countRows[0].total + 1;

    // Insert into Payment table
    await db.query(
      'INSERT INTO Payment (PaymentID, EventID, TransactionID, Mode, Amount) VALUES (?, ?, ?, ?, ?)',
      [paymentId, eventId, transactionId, mode, amount]
    );

    res.status(200).json({ message: 'Payment recorded successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error recording payment' });
  }
});

// GET: View All Payments (Admin)
app.get('/api/payment', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        P.PaymentID,
        E.Name AS EventName,
        P.TransactionID,
        P.Mode,
        P.Amount
      FROM Payment P
      JOIN Events E ON P.EventID = E.EventID
      ORDER BY P.PaymentID ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch payments' });
  }
});
