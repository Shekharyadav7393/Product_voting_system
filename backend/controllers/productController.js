const Product = require('../models/product');
const Vote = require('../models/vote');

const createProduct = async (req, res) => {
  try {
    const productData = {
      ...req.body,
      company: req.user.userId
    };
    const product = new Product(productData);
    await product.save();
    res.status(201).json({
      message: 'Product created successfully',
      product
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const getAllProducts = async (req, res) => {
  try {
    const { status, category, sortBy = 'createdAt', order = 'desc' } = req.query;
    let query = { isActive: true };
    if (status) query.status = status;
    if (category) query.category = category;
    const sortOptions = {};
    sortOptions[sortBy] = order === 'desc' ? -1 : 1;
    const products = await Product.find(query)
      .populate('category', 'title')
      .populate('subcategory', 'title')
      .populate('company', 'name companyName')
      .sort(sortOptions);
    res.json(products);
  } catch (error) {
    console.error('Get all products error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'title')
      .populate('subcategory', 'title')
      .populate('company', 'name companyName');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    // Ensure product has a company field and check ownership or admin role
    if (!product.company || (product.company.toString() !== req.user.userId && req.user.role !== 'admin')) {
      return res.status(403).json({ message: 'Not authorized to update this product' });
    }
    
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('category', 'title')
     .populate('subcategory', 'title')
     .populate('company', 'name companyName');
     
    res.json({
      message: 'Product updated successfully',
      product: updatedProduct
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    // Ensure product has a company field and check ownership or admin role
    if (!product.company || (product.company.toString() !== req.user.userId && req.user.role !== 'admin')) {
      return res.status(403).json({ message: 'Not authorized to delete this product' });
    }
    
    product.isActive = false;
    await product.save();
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const getCompanyProducts = async (req, res) => {
  try {
    const products = await Product.find({ 
      company: req.user.userId,
      isActive: true 
    })
    .populate('category', 'title')
    .populate('subcategory', 'title')
    .sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.error('Get company products error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const getTrendingProducts = async (req, res) => {
  try {
    const products = await Product.find({ 
      status: 'voting',
      isActive: true 
    })
    .populate('category', 'title')
    .populate('subcategory', 'title')
    .populate('company', 'name companyName')
    .sort({ totalVotes: -1, upvotes: -1 })
    .limit(10);
    res.json(products);
  } catch (error) {
    console.error('Get trending products error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const getProductsBySubcategory = async (req, res) => {
  try {
    const { subcategoryId } = req.params;
    const products = await Product.find({ subcategory: subcategoryId, isActive: true })
      .populate('category', 'title')
      .populate('subcategory', 'title')
      .populate('company', 'name companyName')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.error('Get products by subcategory error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const products = await Product.find({ category: categoryId, isActive: true })
      .populate('category', 'title')
      .populate('subcategory', 'title')
      .populate('company', 'name companyName')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.error('Get products by category error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProduct,
  updateProduct,
  deleteProduct,
  getCompanyProducts,
  getTrendingProducts,
  getProductsBySubcategory,
  getProductsByCategory
};
