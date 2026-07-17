const Vote = require('../models/vote');
const Product = require('../models/product');
const AnalyticsEvent = require('../models/analytics');
const { isAnalyticsEnabled } = require('../config/flags');
const mongoose = require('mongoose');

const voteProduct = async (req, res) => {
  try {
    const { productId, voteType, comment, rating } = req.body;
    const userId = req.user.userId;
    
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    if (product.status !== 'voting') {
      return res.status(400).json({ message: 'Product is not in voting phase' });
    }
    
    // Build update object dynamically to preserve existing comment/rating if not provided
    const updateObj = { voteType };
    if (comment !== undefined) updateObj.comment = comment;
    if (rating !== undefined) updateObj.rating = rating;
    
    // 1. Perform atomic update/insert on Vote collection
    const oldVote = await Vote.findOneAndUpdate(
      { user: userId, product: productId },
      updateObj,
      { upsert: true, new: false, runValidators: true }
    );
    
    // 2. Aggregate from Vote collection to get the ground truth average rating
    const ratingStats = await Vote.aggregate([
      { $match: { product: new mongoose.Types.ObjectId(productId), rating: { $exists: true, $ne: null } } },
      { $group: { _id: null, avgRating: { $avg: '$rating' } } }
    ]);
    const averageRating = ratingStats.length > 0 ? ratingStats[0].avgRating : 0;
    
    // 3. Construct atomic $inc updates for product counters based on oldVote state
    const incUpdates = {};
    if (!oldVote) {
      // New vote
      incUpdates.totalVotes = 1;
      if (voteType === 'upvote') incUpdates.upvotes = 1;
      if (voteType === 'downvote') incUpdates.downvotes = 1;
    } else {
      // Existing vote updated
      if (oldVote.voteType !== voteType) {
        if (voteType === 'upvote') {
          incUpdates.upvotes = 1;
          incUpdates.downvotes = -1;
        } else if (voteType === 'downvote') {
          incUpdates.upvotes = -1;
          incUpdates.downvotes = 1;
        }
      }
    }
    
    // 4. Update the Product atomically with calculated counts and averageRating
    const updateQuery = { $set: { averageRating } };
    if (Object.keys(incUpdates).length > 0) {
      updateQuery.$inc = incUpdates;
    }
    
    const updatedProduct = await Product.findByIdAndUpdate(productId, updateQuery, { new: true });
    
    // Analytics: record vote (feature-flagged)
    if (isAnalyticsEnabled()) {
      try {
        await AnalyticsEvent.create({
          type: 'vote',
          user: userId,
          product: productId,
          metadata: { voteType, rating, commentExists: Boolean(comment) },
          ip: req.ip,
          userAgent: req.headers['user-agent']
        });
      } catch (e) {}
    }
    
    // Realtime: emit product vote update
    try {
      const io = req.app.get('io');
      if (io) {
        io.emit('product:voted', {
          productId,
          upvotes: updatedProduct.upvotes,
          downvotes: updatedProduct.downvotes,
          totalVotes: updatedProduct.totalVotes,
          averageRating: updatedProduct.averageRating
        });
      }
    } catch (e) {}
    
    const populatedVote = await Vote.findOne({ user: userId, product: productId }).populate('user', 'name');
    res.json({
      message: 'Vote recorded successfully',
      vote: populatedVote
    });
  } catch (error) {
    console.error('Vote product error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const removeVote = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user.userId;
    
    // 1. Perform atomic delete on Vote
    const vote = await Vote.findOneAndDelete({ user: userId, product: productId });
    if (!vote) {
      return res.status(404).json({ message: 'Vote not found' });
    }
    
    // 2. Aggregate from Vote collection to get the ground truth average rating after deletion
    const ratingStats = await Vote.aggregate([
      { $match: { product: new mongoose.Types.ObjectId(productId), rating: { $exists: true, $ne: null } } },
      { $group: { _id: null, avgRating: { $avg: '$rating' } } }
    ]);
    const averageRating = ratingStats.length > 0 ? ratingStats[0].avgRating : 0;
    
    // 3. Construct atomic $inc updates to decrement product counters
    const incUpdates = {
      totalVotes: -1
    };
    if (vote.voteType === 'upvote') {
      incUpdates.upvotes = -1;
    } else {
      incUpdates.downvotes = -1;
    }
    
    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      {
        $inc: incUpdates,
        $set: { averageRating }
      },
      { new: true }
    );
    
    // Analytics: record vote removal (feature-flagged)
    if (isAnalyticsEnabled()) {
      try {
        await AnalyticsEvent.create({
          type: 'vote_removed',
          user: userId,
          product: productId,
          metadata: {},
          ip: req.ip,
          userAgent: req.headers['user-agent']
        });
      } catch (e) {}
    }
    
    // Realtime: emit product vote update
    try {
      const io = req.app.get('io');
      if (io) {
        io.emit('product:voted', {
          productId,
          upvotes: updatedProduct.upvotes,
          downvotes: updatedProduct.downvotes,
          totalVotes: updatedProduct.totalVotes,
          averageRating: updatedProduct.averageRating
        });
      }
    } catch (e) {}
    
    res.json({ message: 'Vote removed successfully' });
  } catch (error) {
    console.error('Remove vote error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const getUserVotes = async (req, res) => {
  try {
    const votes = await Vote.find({ user: req.user.userId })
      .populate('product', 'name description images upvotes downvotes totalVotes')
      .sort({ createdAt: -1 });
    res.json(votes);
  } catch (error) {
    console.error('Get user votes error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const getProductVotes = async (req, res) => {
  try {
    const { productId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const votes = await Vote.find({ product: productId })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    const totalVotes = await Vote.countDocuments({ product: productId });
    res.json({
      votes,
      totalPages: Math.ceil(totalVotes / limit),
      currentPage: Number(page),
      totalVotes
    });
  } catch (error) {
    console.error('Get product votes error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const getVoteStats = async (req, res) => {
  try {
    const { productId } = req.params;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const voteStats = {
      upvotes: product.upvotes,
      downvotes: product.downvotes,
      totalVotes: product.totalVotes,
      averageRating: product.averageRating,
      votePercentage: product.votePercentage
    };
    res.json(voteStats);
  } catch (error) {
    console.error('Get vote stats error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const calculateCategoryStats = async (categoryId) => {
  const products = await Product.find({ category: categoryId });
  const productIds = products.map(p => p._id);
  const votes = await Vote.find({ product: { $in: productIds } })
    .populate('product', 'name category subcategory')
    .populate('user', 'name');
  const totalVotes = votes.length;
  const upvotes = votes.filter(v => v.voteType === 'upvote').length;
  const downvotes = votes.filter(v => v.voteType === 'downvote').length;
  
  const subcategoryStats = {};
  votes.forEach(vote => {
    const subcategory = vote.product.subcategory?.title || 'No Subcategory';
    if (!subcategoryStats[subcategory]) {
      subcategoryStats[subcategory] = {
        upvotes: 0,
        downvotes: 0,
        totalVotes: 0,
        products: new Set()
      };
    }
    subcategoryStats[subcategory].upvotes += vote.voteType === 'upvote' ? 1 : 0;
    subcategoryStats[subcategory].downvotes += vote.voteType === 'downvote' ? 1 : 0;
    subcategoryStats[subcategory].totalVotes += 1;
    subcategoryStats[subcategory].products.add(vote.product._id.toString());
  });
  
  Object.keys(subcategoryStats).forEach(key => {
    subcategoryStats[key].products = subcategoryStats[key].products.size;
  });
  
  return {
    categoryId,
    totalVotes,
    upvotes,
    downvotes,
    votePercentage: totalVotes > 0 ? ((upvotes / totalVotes) * 100).toFixed(1) : 0,
    subcategoryBreakdown: subcategoryStats,
    totalProducts: products.length
  };
};

const calculateSubcategoryStats = async (subcategoryId) => {
  const products = await Product.find({ subcategory: subcategoryId });
  const productIds = products.map(p => p._id);
  const votes = await Vote.find({ product: { $in: productIds } })
    .populate('product', 'name category subcategory')
    .populate('user', 'name');
  const totalVotes = votes.length;
  const upvotes = votes.filter(v => v.voteType === 'upvote').length;
  const downvotes = votes.filter(v => v.voteType === 'downvote').length;
  return {
    subcategoryId,
    totalVotes,
    upvotes,
    downvotes,
    votePercentage: totalVotes > 0 ? ((upvotes / totalVotes) * 100).toFixed(1) : 0,
    totalProducts: products.length
  };
};

const getCategoryVoteStats = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const stats = await calculateCategoryStats(categoryId);
    res.json(stats);
  } catch (error) {
    console.error('Get category vote stats error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const getSubcategoryVoteStats = async (req, res) => {
  try {
    const { subcategoryId } = req.params;
    const stats = await calculateSubcategoryStats(subcategoryId);
    res.json(stats);
  } catch (error) {
    console.error('Get subcategory vote stats error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

const getProductVotingBreakdown = async (req, res) => {
  try {
    const { productId } = req.params;
    const product = await Product.findById(productId)
      .populate('category', 'title')
      .populate('subcategory', 'title');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const votes = await Vote.find({ product: productId })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
      
    const categoryStats = await calculateCategoryStats(product.category._id);
    const subcategoryStats = await calculateSubcategoryStats(product.subcategory._id);
    
    res.json({
      product: {
        id: product._id,
        name: product.name,
        category: product.category.title,
        subcategory: product.subcategory.title,
        upvotes: product.upvotes,
        downvotes: product.downvotes,
        totalVotes: product.totalVotes,
        averageRating: product.averageRating,
        votePercentage: product.votePercentage
      },
      recentVotes: votes.slice(0, 10), 
      categoryStats: categoryStats,
      subcategoryStats: subcategoryStats,
      votingBreakdown: {
        byVoteType: {
          upvotes: votes.filter(v => v.voteType === 'upvote').length,
          downvotes: votes.filter(v => v.voteType === 'downvote').length
        },
        byRating: {
          '5-star': votes.filter(v => v.rating === 5).length,
          '4-star': votes.filter(v => v.rating === 4).length,
          '3-star': votes.filter(v => v.rating === 3).length,
          '2-star': votes.filter(v => v.rating === 2).length,
          '1-star': votes.filter(v => v.rating === 1).length
        }
      }
    });
  } catch (error) {
    console.error('Get product voting breakdown error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
    });
  }
};

module.exports = {
  voteProduct,
  removeVote,
  getUserVotes,
  getProductVotes,
  getVoteStats,
  getCategoryVoteStats,
  getSubcategoryVoteStats,
  getProductVotingBreakdown
};
