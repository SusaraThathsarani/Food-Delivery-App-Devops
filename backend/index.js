const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const PORT = 4000;

// Connect to local MongoDB
mongoose.connect(process.env.MONGO_URL || 'mongodb://localhost:27017/mydatabase')
.then(() => console.log('Connected to MongoDB'))
.catch((err) => console.error('MongoDB connection error:', err));

app.use(cors());
app.use(express.json());

// Define a simple schema and model for demonstration
const ItemSchema = new mongoose.Schema({
  name: String,
  value: Number,
});

const Item = mongoose.model('Item', ItemSchema);

// User schema and model
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});
const User = mongoose.model('User', UserSchema);

// A simple route to test the server
app.get('/', (req, res) => {
  res.send('Hello World!');
});

// CRUD routes for the Item model
app.get('/items', async (req, res) => {
  const items = await Item.find();
  res.json(items);
});

/*app.post('/items', async (req, res) => {
  const newItem = new Item(req.body);
  await newItem.save();
  res.status(201).json(newItem);
});*/

app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    // Simple validation
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password required' });
    }
    // Find user
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    // Check password (plain text for demo; use hashing in production)
    if (user.password !== password) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    res.status(200).json({ message: 'Login successful' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});





app.put('/items/:id', async (req, res) => {
  const updatedItem = await Item.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updatedItem);
});

app.delete('/items/:id', async (req, res) => {
  await Item.findByIdAndDelete(req.params.id);
  res.status(204).send();
});

// Register route
app.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    // Simple validation
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password required' });
    }
    // Check if user exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(409).json({ message: 'Username already taken' });
    }
    // Save new user
    const user = new User({ username, password });
    await user.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});