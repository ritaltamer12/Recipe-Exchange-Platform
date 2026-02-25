# Implementation Guide for New Features

This document outlines all the modifications needed to implement the following features:
1. Profile Page
2. Add/Remove Favorites (Food Lovers only)
3. Edit Profile
4. Delete Recipe
5. Delete Profile

---

## 1. UPDATE MODELS

### File: `models/chef.js`
Add favorites array to the Chef schema:

```javascript
const mongoose = require('mongoose');

const ChefSchema = new mongoose.Schema({
    username: String,
    email: String,
    password: String,
    userType: {
        type: String,
        enum: ['chef', 'foodLover']
    },
    bio: String,
    profilePicture: String,
    favorites: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'recpie'
    }]
}, {timestamps: true});

const Chef = mongoose.model('Chef', ChefSchema);
module.exports = Chef;
```

### File: `models/recipe.js`
Add chefId reference to track recipe ownership:

```javascript
const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema({
    title: String,
    description: String,
    ingredients: [String],
    instructions: String,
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
}, {timestamps: true});

const recipe = mongoose.model('recpie', recipeSchema);
module.exports = recipe;
```

---

## 2. CREATE NEW VIEWS

### File: `views/profile.ejs`
Create a new profile view:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Profile - <%= user.username %></title>
    <link rel="stylesheet" href="/chef.css">
    <style>
        .profile-container {
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: white;
            border-radius: 10px;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
        }
        .profile-header {
            text-align: center;
            padding: 20px;
            border-bottom: 2px solid #f0f0f0;
        }
        .profile-picture {
            width: 150px;
            height: 150px;
            border-radius: 50%;
            object-fit: cover;
            margin-bottom: 15px;
        }
        .profile-info {
            padding: 20px;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            padding: 15px 0;
            border-bottom: 1px solid #f0f0f0;
        }
        .info-label {
            font-weight: bold;
            color: #555;
        }
        .info-value {
            color: #333;
        }
        .action-buttons {
            display: flex;
            gap: 10px;
            justify-content: center;
            margin-top: 30px;
        }
        .btn {
            padding: 10px 20px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
            text-decoration: none;
            display: inline-block;
        }
        .btn-primary {
            background-color: #007bff;
            color: white;
        }
        .btn-danger {
            background-color: #dc3545;
            color: white;
        }
        .btn-secondary {
            background-color: #6c757d;
            color: white;
        }
        .recipes-section {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 2px solid #f0f0f0;
        }
        .recipe-card {
            display: flex;
            padding: 15px;
            margin: 10px 0;
            background: #f9f9f9;
            border-radius: 5px;
            justify-content: space-between;
            align-items: center;
        }
        .recipe-info {
            flex: 1;
        }
        .recipe-actions {
            display: flex;
            gap: 10px;
        }
        .favorites-section {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 2px solid #f0f0f0;
        }
    </style>
</head>
<body>
    <div class="profile-container">
        <div class="profile-header">
            <% if (user.profilePicture) { %>
                <img src="<%= user.profilePicture %>" alt="Profile Picture" class="profile-picture">
            <% } else { %>
                <img src="https://via.placeholder.com/150" alt="Default Profile" class="profile-picture">
            <% } %>
            <h1><%= user.username %></h1>
            <p style="color: #666;"><%= user.userType === 'chef' ? '👨‍🍳 Chef' : '🍽️ Food Lover' %></p>
        </div>

        <div class="profile-info">
            <div class="info-row">
                <span class="info-label">Email:</span>
                <span class="info-value"><%= user.email %></span>
            </div>
            <div class="info-row">
                <span class="info-label">Bio:</span>
                <span class="info-value"><%= user.bio || 'No bio yet' %></span>
            </div>
            <div class="info-row">
                <span class="info-label">Member Since:</span>
                <span class="info-value"><%= new Date(user.createdAt).toLocaleDateString() %></span>
            </div>
        </div>

        <div class="action-buttons">
            <a href="/profile/edit" class="btn btn-primary">Edit Profile</a>
            <% if (user.userType === 'chef') { %>
                <a href="/addRec" class="btn btn-secondary">Add Recipe</a>
            <% } %>
            <form action="/profile/delete" method="POST" style="display: inline;" onsubmit="return confirm('Are you sure you want to delete your profile? This action cannot be undone.');">
                <button type="submit" class="btn btn-danger">Delete Profile</button>
            </form>
            <a href="<%= user.userType === 'chef' ? '/Chefs' : '/foodLovers' %>" class="btn btn-secondary">Back</a>
        </div>

        <% if (user.userType === 'chef' && recipes.length > 0) { %>
            <div class="recipes-section">
                <h2>My Recipes (<%= recipes.length %>)</h2>
                <% recipes.forEach(recipe => { %>
                    <div class="recipe-card">
                        <div class="recipe-info">
                            <h3><%= recipe.title %></h3>
                            <p><%= recipe.description %></p>
                        </div>
                        <div class="recipe-actions">
                            <form action="/recipe/delete/<%= recipe._id %>" method="POST" style="display: inline;" onsubmit="return confirm('Are you sure you want to delete this recipe?');">
                                <button type="submit" class="btn btn-danger">Delete</button>
                            </form>
                        </div>
                    </div>
                <% }) %>
            </div>
        <% } %>

        <% if (user.userType === 'foodLover' && favorites.length > 0) { %>
            <div class="favorites-section">
                <h2>My Favorite Recipes (<%= favorites.length %>)</h2>
                <% favorites.forEach(recipe => { %>
                    <div class="recipe-card">
                        <div class="recipe-info">
                            <h3><%= recipe.title %></h3>
                            <p>By: <%= recipe.chefName %></p>
                            <p><%= recipe.description %></p>
                        </div>
                        <div class="recipe-actions">
                            <form action="/favorites/remove/<%= recipe._id %>" method="POST" style="display: inline;">
                                <button type="submit" class="btn btn-danger">Remove</button>
                            </form>
                        </div>
                    </div>
                <% }) %>
            </div>
        <% } %>
    </div>
</body>
</html>
```

### File: `views/editProfile.ejs`
Create a view for editing profile:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Edit Profile</title>
    <link rel="stylesheet" href="/chef.css">
    <style>
        .edit-container {
            max-width: 600px;
            margin: 50px auto;
            padding: 30px;
            background: white;
            border-radius: 10px;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
        }
        .form-group {
            margin-bottom: 20px;
        }
        .form-group label {
            display: block;
            margin-bottom: 5px;
            font-weight: bold;
            color: #555;
        }
        .form-group input,
        .form-group textarea {
            width: 100%;
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 5px;
            font-size: 14px;
        }
        .form-group textarea {
            resize: vertical;
            min-height: 100px;
        }
        .button-group {
            display: flex;
            gap: 10px;
            justify-content: center;
            margin-top: 30px;
        }
        .btn {
            padding: 10px 30px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
            text-decoration: none;
            display: inline-block;
        }
        .btn-primary {
            background-color: #007bff;
            color: white;
        }
        .btn-secondary {
            background-color: #6c757d;
            color: white;
        }
        .error-message {
            color: #dc3545;
            margin-top: 10px;
            display: none;
        }
    </style>
</head>
<body>
    <div class="edit-container">
        <h1>Edit Profile</h1>
        <form action="/profile/edit" method="POST">
            <div class="form-group">
                <label for="username">Username:</label>
                <input type="text" id="username" name="username" value="<%= user.username %>" required>
            </div>
            
            <div class="form-group">
                <label for="email">Email:</label>
                <input type="email" id="email" name="email" value="<%= user.email %>" required>
            </div>
            
            <div class="form-group">
                <label for="bio">Bio:</label>
                <textarea id="bio" name="bio"><%= user.bio || '' %></textarea>
            </div>
            
            <div class="form-group">
                <label for="profilePicture">Profile Picture URL:</label>
                <input type="url" id="profilePicture" name="profilePicture" value="<%= user.profilePicture || '' %>" placeholder="https://example.com/image.jpg">
            </div>

            <div class="form-group">
                <label for="currentPassword">Current Password (required to save changes):</label>
                <input type="password" id="currentPassword" name="currentPassword" required>
            </div>

            <div class="form-group">
                <label for="newPassword">New Password (leave blank to keep current):</label>
                <input type="password" id="newPassword" name="newPassword">
            </div>

            <div class="button-group">
                <button type="submit" class="btn btn-primary">Save Changes</button>
                <a href="/profile" class="btn btn-secondary">Cancel</a>
            </div>
            
            <div class="error-message" id="errorMessage"></div>
        </form>
    </div>
</body>
</html>
```

---

## 3. UPDATE EXISTING VIEWS

### File: `views/Chefs.ejs`
Add delete button and update the recipe display. Find the section where recipes are displayed and update it to include:

```html
<!-- Add this in the recipe card section -->
<% if (session.userId && session.userType === 'chef') { %>
    <% Recipe.forEach(recipe => { %>
        <div class="recipe-card">
            <!-- Existing recipe display code -->
            
            <!-- Add this section for recipe actions -->
            <% if (session.username === recipe.chefName) { %>
                <div class="recipe-actions">
                    <form action="/recipe/delete/<%= recipe._id %>" method="POST" style="display: inline;">
                        <button type="submit" class="btn-delete" onclick="return confirm('Are you sure you want to delete this recipe?');">Delete</button>
                    </form>
                </div>
            <% } %>
        </div>
    <% }); %>
<% } %>

<!-- Add link to profile in navigation -->
<nav>
    <a href="/profile">My Profile</a>
    <a href="/logout">Logout</a>
</nav>
```

### File: `views/foodLovers.ejs`
Add favorite buttons for food lovers:

```html
<!-- Add this in the recipe card section -->
<% Recipe.forEach(recipe => { %>
    <div class="recipe-card">
        <!-- Existing recipe display code -->
        
        <!-- Add favorite button for food lovers -->
        <div class="recipe-actions">
            <% if (session.userId && session.userType === 'foodLover') { %>
                <% if (userFavorites && userFavorites.includes(recipe._id.toString())) { %>
                    <form action="/favorites/remove/<%= recipe._id %>" method="POST" style="display: inline;">
                        <button type="submit" class="btn-favorite">❤️ Remove from Favorites</button>
                    </form>
                <% } else { %>
                    <form action="/favorites/add/<%= recipe._id %>" method="POST" style="display: inline;">
                        <button type="submit" class="btn-favorite">🤍 Add to Favorites</button>
                    </form>
                <% } %>
            <% } %>
        </div>
    </div>
<% }); %>

<!-- Add link to profile in navigation -->
<nav>
    <a href="/profile">My Profile</a>
    <a href="/logout">Logout</a>
</nav>
```

---

## 4. UPDATE main2.js - ADD NEW ROUTES

Add these routes to your `main2.js` file:

```javascript
// ============================================
// PROFILE ROUTES
// ============================================

// View profile
app.get('/profile', async (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/');
    }

    try {
        const user = await Chef.findById(req.session.userId);
        if (!user) {
            return res.redirect('/');
        }

        let recipes = [];
        let favorites = [];

        if (user.userType === 'chef') {
            // Get all recipes by this chef
            recipes = await recipe.find({ chefId: user._id });
        } else {
            // Get favorite recipes for food lovers
            favorites = await recipe.find({ _id: { $in: user.favorites } });
        }

        res.render('profile', { user, recipes, favorites });
    } catch (err) {
        console.log(err);
        res.redirect('/');
    }
});

// Edit profile - GET
app.get('/profile/edit', async (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/');
    }

    try {
        const user = await Chef.findById(req.session.userId);
        if (!user) {
            return res.redirect('/');
        }

        res.render('editProfile', { user });
    } catch (err) {
        console.log(err);
        res.redirect('/profile');
    }
});

// Edit profile - POST
app.post('/profile/edit', async (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/');
    }

    try {
        const user = await Chef.findById(req.session.userId);
        if (!user) {
            return res.redirect('/');
        }

        // Verify current password
        const isMatch = await bcrypt.compare(req.body.currentPassword, user.password);
        if (!isMatch) {
            return res.json({ message: 'Incorrect current password' });
        }

        // Check if username is taken by another user
        if (req.body.username !== user.username) {
            const existingUser = await Chef.findOne({ 
                username: req.body.username,
                _id: { $ne: req.session.userId }
            });
            if (existingUser) {
                return res.json({ message: 'Username already taken' });
            }
        }

        // Update user data
        user.username = req.body.username;
        user.email = req.body.email;
        user.bio = req.body.bio;
        user.profilePicture = req.body.profilePicture;

        // Update password if new one provided
        if (req.body.newPassword && req.body.newPassword.trim() !== '') {
            user.password = await bcrypt.hash(req.body.newPassword, SALT_ROUNDS);
        }

        await user.save();

        // Update session
        req.session.username = user.username;

        res.redirect('/profile');
    } catch (err) {
        console.log(err);
        res.redirect('/profile/edit');
    }
});

// Delete profile
app.post('/profile/delete', async (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/');
    }

    try {
        const user = await Chef.findById(req.session.userId);
        
        if (user.userType === 'chef') {
            // Delete all recipes by this chef
            await recipe.deleteMany({ chefId: user._id });
        }

        // Delete the user
        await Chef.findByIdAndDelete(req.session.userId);

        // Destroy session
        req.session.destroy((err) => {
            if (err) {
                console.log(err);
            }
            res.redirect('/?deleted=true');
        });
    } catch (err) {
        console.log(err);
        res.redirect('/profile');
    }
});

// ============================================
// RECIPE ROUTES
// ============================================

// Delete recipe
app.post('/recipe/delete/:id', async (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/');
    }

    try {
        const recipeToDelete = await recipe.findById(req.params.id);
        
        if (!recipeToDelete) {
            return res.json({ message: 'Recipe not found' });
        }

        // Check if the logged-in user is the owner
        if (recipeToDelete.chefId.toString() !== req.session.userId) {
            return res.json({ message: 'Unauthorized to delete this recipe' });
        }

        await recipe.findByIdAndDelete(req.params.id);

        // Remove from all favorites
        await Chef.updateMany(
            { favorites: req.params.id },
            { $pull: { favorites: req.params.id } }
        );

        res.redirect('/profile');
    } catch (err) {
        console.log(err);
        res.redirect('/Chefs');
    }
});

// ============================================
// FAVORITES ROUTES
// ============================================

// Add to favorites
app.post('/favorites/add/:recipeId', async (req, res) => {
    if (!req.session.userId || req.session.userType !== 'foodLover') {
        return res.redirect('/');
    }

    try {
        await Chef.findByIdAndUpdate(
            req.session.userId,
            { $addToSet: { favorites: req.params.recipeId } }
        );

        res.redirect('/foodLovers');
    } catch (err) {
        console.log(err);
        res.redirect('/foodLovers');
    }
});

// Remove from favorites
app.post('/favorites/remove/:recipeId', async (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/');
    }

    try {
        await Chef.findByIdAndUpdate(
            req.session.userId,
            { $pull: { favorites: req.params.recipeId } }
        );

        // Check if redirect came from profile or foodLovers
        const referer = req.get('Referer') || '';
        if (referer.includes('/profile')) {
            res.redirect('/profile');
        } else {
            res.redirect('/foodLovers');
        }
    } catch (err) {
        console.log(err);
        res.redirect('/foodLovers');
    }
});
```

---

## 5. UPDATE EXISTING ROUTES IN main2.js

### Update the `/addRec` POST route:
Add chefId when creating a recipe:

```javascript
app.post('/addRec', (req, res) => {
    const newRec = new recipe({
        title: req.body.title,
        description: req.body.description,
        ingredients: req.body.ingredients,
        instructions: req.body.instructions,
        category: req.body.category,
        difficulty: req.body.difficulty,
        cookingTime: req.body.cookingTime,
        servings: req.body.servings,
        imageUrl: req.body.imageUrl,
        chefName: req.body.chefName,
        chefId: req.session.userId  // ADD THIS LINE
    });

    newRec.save()
        .then(() => res.redirect('/Chefs'))
        .catch((err) => console.log(err));
});
```

### Update the `/foodLovers` GET route:
Pass user favorites to the view:

```javascript
app.get('/foodLovers', async (req, res) => {
    try {
        const recipes = await recipe.find();
        let userFavorites = [];

        if (req.session.userId) {
            const user = await Chef.findById(req.session.userId);
            if (user && user.favorites) {
                userFavorites = user.favorites.map(fav => fav.toString());
            }
        }

        res.render('foodLovers', { Recipe: recipes, userFavorites });
    } catch (err) {
        console.log(err);
        res.render('foodLovers', { Recipe: [], userFavorites: [] });
    }
});
```

---

## 6. UPDATE CSS (Optional)

Add these styles to `chef.css`:

```css
/* Profile & Recipe Action Buttons */
.btn-delete {
    background-color: #dc3545;
    color: white;
    padding: 8px 15px;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-size: 14px;
}

.btn-delete:hover {
    background-color: #c82333;
}

.btn-favorite {
    background-color: #28a745;
    color: white;
    padding: 8px 15px;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-size: 14px;
}

.btn-favorite:hover {
    background-color: #218838;
}

.recipe-actions {
    margin-top: 10px;
    display: flex;
    gap: 10px;
}

/* Navigation Styles */
nav {
    background-color: #333;
    padding: 15px;
    display: flex;
    justify-content: flex-end;
    gap: 20px;
}

nav a {
    color: white;
    text-decoration: none;
    padding: 8px 15px;
    border-radius: 5px;
}

nav a:hover {
    background-color: #555;
}
```

---

## 7. TESTING CHECKLIST

After implementing all changes, test the following:

- [ ] Login as a Chef
- [ ] View profile page
- [ ] Add a recipe (verify chefId is saved)
- [ ] Delete your own recipe
- [ ] Edit profile (username, email, bio, picture)
- [ ] Change password
- [ ] Delete profile (verify recipes are also deleted)

- [ ] Login as a Food Lover
- [ ] View profile page
- [ ] Add recipes to favorites
- [ ] Remove recipes from favorites
- [ ] View favorites in profile
- [ ] Edit profile
- [ ] Delete profile

---

## 8. SECURITY CONSIDERATIONS

1. **Authentication**: All sensitive routes check `req.session.userId`
2. **Authorization**: Recipe deletion checks ownership via `chefId`
3. **Password Verification**: Profile edits require current password
4. **Favorites**: Only food lovers can add/remove favorites
5. **Cascading Deletes**: Deleting chef also deletes their recipes

---

## 9. DATABASE MIGRATION

After updating the models, existing data won't have the new fields. You can either:

1. **Clean start**: Drop the database and start fresh
2. **Migration**: Run this script to update existing data:

```javascript
// Run this once to update existing recipes
const mongoose = require('mongoose');
const recipe = require('./models/recipe');
const Chef = require('./models/chef');

async function migrateData() {
    // Update all chefs to have empty favorites array
    await Chef.updateMany(
        { favorites: { $exists: false } },
        { $set: { favorites: [] } }
    );

    // Update recipes to link to their chefs
    const recipes = await recipe.find({});
    for (let rec of recipes) {
        const chef = await Chef.findOne({ username: rec.chefName });
        if (chef) {
            rec.chefId = chef._id;
            await rec.save();
        }
    }
    
    console.log('Migration completed');
}

// Call this function once
migrateData();
```

---

## SUMMARY

This implementation provides:
- ✅ Complete profile management
- ✅ Favorites system for food lovers
- ✅ Recipe deletion for chefs
- ✅ Profile deletion with cascading effects
- ✅ Proper authentication and authorization
- ✅ Clean UI with proper styling

Follow the steps in order, test thoroughly, and enjoy your enhanced chef application!
