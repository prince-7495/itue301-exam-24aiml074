const bcrypt = require('bcryptjs');
const Customer = require('../models/Customer');
const generateToken = require('../utils/generateToken');

/**
 * @desc    Register a new customer
 * @route   POST /api/v1/auth/register
 * @access  Public
 */
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    
    // Validate required fields
    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, email, password, phone'
      });
    }
    
    // Check if customer already exists
    const existingCustomer = await Customer.findOne({ email });
    if (existingCustomer) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered'
      });
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Create customer (role is always 'customer', ignore any role sent by client)
    const customer = await Customer.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: 'customer'  // Force customer role
    });
    
    // Return success response (never return password)
    res.status(201).json({
      success: true,
      message: 'Customer registered successfully',
      customer: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        role: customer.role
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login customer and issue JWT
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }
    
    // Find customer and explicitly select password
    const customer = await Customer.findOne({ email }).select('+password');
    
    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    // Verify password
    const isPasswordValid = await bcrypt.compare(password, customer.password);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    // Generate JWT token (1-hour expiry, contains id and role)
    const token = generateToken({
      id: customer._id,
      role: customer.role
    });
    
    // Return success response with token (never return password)
    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      customer: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        role: customer.role
      }
    });
  } catch (error) {
    next(error);
  }
};
