const mongoose = require('mongoose');

const ChefSchema = new mongoose.Schema({
    username: String,
    email: String,
    password: String,
    userType: {
        type:String,
        enum: ['chef', 'foodLover']
    },
    bio: String,
    profilePicture: String,
    favorites: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'recpie'
    }]
},{timestamps: true});

const Chef = mongoose.model('Chef',ChefSchema);
module.exports = Chef;