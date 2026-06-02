require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');


const app = express();
const PORT = 5002;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// MongoDB Connection

mongoose.connect('mongodb+srv://gayatritasalwar_db_user:<230705>@cluster0.hm40gg8.mongodb.net/?Laxmi_contractor=Cluster0')
  .catch(err => console.error('❌ MongoDB error:', err));

// ========== USER SCHEMA ==========
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['admin', 'ceo', 'hr', 'production_head', 'contractor', 'super_admin'], required: true },
  phone: { type: String, default: '' },
  source: { type: String, default: 'system' },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// ========== WORKER SCHEMA ==========
const workerSchema = new mongoose.Schema({
  fullName: String,
  applicationId: String,
  userType: { type: String, default: 'worker' },
  department: String,
  designation: String,
  dailyRate: Number,
  salary: Number,
  aadhar: String,
  aadharBase64: String,
  aadharFileName: String,
  mobile: String,
  phone: String,
  dateOfBirth: String,
  joiningDate: String,
  status: { type: String, default: 'pending_production' },
  stage: String,
  punchCode: String,
  contractor: String,
  contractorName: String,
  registeredBy: String,
  registeredByRole: String,
  registeredDate: String,
  createdAt: { type: Date, default: Date.now },
  company: { type: String, default: 'LAXMI CONTRACTOR' }
}, { strict: false });

const Worker = mongoose.model('Worker', workerSchema);

// ========== USER API ROUTES ==========

// Get all users
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new user (for admin creation)
app.post('/api/users', async (req, res) => {
  try {
    const { email, password, name, role, phone, source } = req.body;
    
    // Check if user already exists
    const existing = await User.findOne({ email: { $regex: new RegExp(`^${email}$`, 'i') } });
    if (existing) {
      return res.status(400).json({ error: 'Email already exists' });
    }
    
    // Create new user
    const user = new User({ 
      email: email.toLowerCase(), 
      password: password, 
      name, 
      role: role || 'admin', 
      phone: phone || '', 
      source: source || 'manual' 
    });
    await user.save();
    
    const { password: _, ...userWithoutPassword } = user.toObject();
    res.json({ success: true, user: userWithoutPassword });
  } catch (err) {
    console.error('Error creating user:', err);
    res.status(500).json({ error: err.message });
  }
});

// Update user
app.put('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, role, isActive, password, phone } = req.body;
    const updateData = { name, role, isActive, phone, updatedAt: new Date() };
    if (password) updateData.password = password;
    const user = await User.findByIdAndUpdate(id, updateData, { new: true }).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete user
app.delete('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.role === 'super_admin') return res.status(403).json({ error: 'Cannot delete super admin' });
    await User.findByIdAndDelete(id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login authentication
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    let user = await User.findOne({ email });

    if (!user) {
      const admin = await AdminUser.findOne({ email });
      if (admin && admin.password === password) {
        // Normalize role: 'super_admin' -> 'admin'
        let normalizedRole = admin.role;
        if (normalizedRole === 'super_admin') normalizedRole = 'admin';
        user = new User({
          email: admin.email,
          password: admin.password,
          name: admin.fullName,
          role: normalizedRole,
          isActive: true
        });
        await user.save();
      }
    }

    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Normalize role again before sending to frontend
    let roleToSend = user.role;
    if (roleToSend === 'super_admin') roleToSend = 'admin';

    const userData = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: roleToSend,
      isActive: user.isActive
    };
    res.json({ success: true, user: userData });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== WORKER API ROUTES ==========
app.get('/api/workers', async (req, res) => {
  try {
    const workers = await Worker.find().sort({ createdAt: -1 });
    res.json(workers);
  } catch (err) {
    res.status(500).json([]);
  }
});

app.post('/api/workers/save', async (req, res) => {
  try {
    const workerData = req.body;
    const worker = new Worker(workerData);
    await worker.save();
    res.json({ success: true, worker });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/workers/update/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    let worker;
    if (mongoose.Types.ObjectId.isValid(id)) {
      worker = await Worker.findByIdAndUpdate(id, updateData, { new: true });
    }
    if (!worker) {
      worker = await Worker.findOneAndUpdate({ punchCode: id }, updateData, { new: true });
    }
    if (worker) {
      res.json({ success: true, worker });
    } else {
      res.status(404).json({ success: false });
    }
  } catch (err) {
    res.status(500).json({ success: false });
  }
});

app.delete('/api/workers/delete/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (mongoose.Types.ObjectId.isValid(id)) {
      await Worker.findByIdAndDelete(id);
    } else {
      await Worker.findOneAndDelete({ punchCode: id });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});

// CEO approval endpoints
app.put('/api/workers/ceo-approve/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { dailyRate, joiningDate, bondYears, esiPfPercentage, applyESI, subDept, category, ceoName } = req.body;
    const monthlySalary = dailyRate * 26;
    const updateData = {
      dailyRate, salary: monthlySalary, joiningDate, bondYears, esiPfPercentage, applyESI, subDept, category,
      status: 'pending_hr', stage: 'Pending HR Finalization',
      ceoApprovedBy: ceoName, ceoApprovedDate: new Date().toISOString(), updatedAt: new Date()
    };
    let worker;
    if (mongoose.Types.ObjectId.isValid(id)) {
      worker = await Worker.findByIdAndUpdate(id, updateData, { new: true });
    }
    if (!worker) worker = await Worker.findOneAndUpdate({ punchCode: id }, updateData, { new: true });
    if (worker) res.json({ success: true, worker });
    else res.status(404).json({ success: false });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});

app.put('/api/workers/ceo-reject/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { ceoName } = req.body;
    const updateData = { status: 'rejected_by_ceo', stage: 'Rejected by CEO', ceoApprovedBy: ceoName, ceoApprovedDate: new Date().toISOString() };
    let worker;
    if (mongoose.Types.ObjectId.isValid(id)) worker = await Worker.findByIdAndUpdate(id, updateData, { new: true });
    if (!worker) worker = await Worker.findOneAndUpdate({ punchCode: id }, updateData, { new: true });
    res.json({ success: !!worker });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});

app.put('/api/workers/ceo-hold/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { ceoName } = req.body;
    const updateData = { status: 'on_hold_ceo', stage: 'On Hold - CEO', ceoApprovedBy: ceoName, ceoApprovedDate: new Date().toISOString() };
    let worker;
    if (mongoose.Types.ObjectId.isValid(id)) worker = await Worker.findByIdAndUpdate(id, updateData, { new: true });
    if (!worker) worker = await Worker.findOneAndUpdate({ punchCode: id }, updateData, { new: true });
    res.json({ success: !!worker });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', port: PORT });
});

// ========== INITIALIZE DEFAULT USERS ==========
const defaultUsers = [
  { email: 'a', password: 'a123', name: 'Laxmi Admin', role: 'super_admin', phone: '9999999999', source: 'system' },
  { email: 'ceo', password: 'ceo123', name: 'Laxmi CEO', role: 'ceo', phone: '9999999991', source: 'system' },
  { email: 'hr', password: 'hr123', name: 'Laxmi HR Manager', role: 'hr', phone: '9999999992', source: 'system' },
  { email: 'ph', password: 'ph123', name: 'Laxmi Production Head', role: 'production_head', phone: '9999999993', source: 'system' },
  { email: 'c', password: 'c123', name: 'Laxmi Contractor', role: 'contractor', phone: '9999999994', source: 'system' }
];

const initDefaultUsers = async () => {
  for (const userData of defaultUsers) {
    const existing = await User.findOne({ email: userData.email.toLowerCase() });
    if (!existing) {
      const user = new User({ ...userData, email: userData.email.toLowerCase() });
      await user.save();
      console.log(`✅ Default user created: ${userData.email}`);
    }
  }
};

initDefaultUsers();

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});