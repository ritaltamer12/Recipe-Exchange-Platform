const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema({
    title: String,
    description: String,
    ingredients: [String],
    instructions: String ,
    category: String,
    difficulty: String,
    cookingTime: Number,
    servings: Number,
    imageUrl: String,
    chefName: String,
    chefId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Chef'
    }
},{timestamps: true});

const recipe = mongoose.model('recpie',recipeSchema);
module.exports = recipe;