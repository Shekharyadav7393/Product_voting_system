const Category = require('../models/category');

exports.createCategory = async (req, res) => {
    try {
        const { title, description } = req.body;
        const category = new Category({ title, description });
        await category.save();
        res.status(201).json(category);
    } catch (error) {
        console.error('Create category error:', error);
        res.status(500).json({ 
            message: 'Server error', 
            ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
        });
    }
};

exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ createdAt: -1 });
        res.json(categories);
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ 
            message: 'Server error', 
            ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
        });
    }
};

exports.getCategoryById = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) return res.status(404).json({ message: 'Category not found' });
        res.json(category);
    } catch (error) {
        console.error('Get category by id error:', error);
        res.status(500).json({ 
            message: 'Server error', 
            ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
        });
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const { title, description } = req.body;
        const category = await Category.findByIdAndUpdate(
            req.params.id, { title, description }, { new: true }
        );
        if (!category) return res.status(404).json({ message: 'Category not found' });
        res.json(category);
    } catch (error) {
        console.error('Update category error:', error);
        res.status(500).json({ 
            message: 'Server error', 
            ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
        });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        const id = req.params.id || req.body.id;
        const category = await Category.findByIdAndDelete(id);
        if (!category) return res.status(404).json({ message: 'Category not found' });
        res.json({ message: 'Category deleted successfully' });
    } catch (error) {
        console.error('Delete category error:', error);
        res.status(500).json({ 
            message: 'Server error', 
            ...(process.env.NODE_ENV !== 'production' && { error: error.message }) 
        });
    }
};