const User = require('../models/user');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
  try {
    const { name, email, password, companyName } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }
    
    // Always force new registrations to be role: 'user' to prevent role escalation
    const user = new User({
      name,
      email,
      password,
      role: 'user',
      companyName: undefined
    });
    
    await user.save();
    
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );
    
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, companyName } = req.body;
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.name = name || user.name;
    if (user.role === 'company') {
      user.companyName = companyName || user.companyName;
    }
    await user.save();
    res.json({ message: 'Profile updated successfully', user });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

// Admin protected role updater
const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, companyName } = req.body;
    
    if (!['user', 'admin', 'company'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    user.role = role;
    if (role === 'company') {
      user.companyName = companyName || user.companyName || 'Unnamed Company';
    } else {
      user.companyName = undefined;
    }
    
    await user.save();
    res.json({
      message: 'User role updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName
      }
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  updateUserRole
};