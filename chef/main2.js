const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const session = require('express-session');
const Chef = require('./models/chef');
const recipe = require('./models/recipe');
const app = express();
const SALT_ROUNDS = 10;
app.use(express.json());


const dburi = "mongodb+srv://ritaltamer12_db_user:9AtMuUjaaz9jcl2h@cluster0.kwdeplk.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
mongoose.connect(dburi).then(() => {
    console.log("Connected to DB");
    app.listen(2000);
  }).catch((err) => console.log(err));

app.set("views","./views");
app.use(express.static(__dirname));
app.set('view engine' , 'ejs');
app.use(express.urlencoded({extended:true}));

app.use(session({
    secret: 'secrest-key-change',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 24 * 60 * 60 * 1000
    }
}));

app.use((req,res,next) =>{
    res.locals.session = req.session;
    next();
});

app.get('/',(req,res)=> {
    res.render('login');
})

app.get('/Signup',(req,res)=> {
    res.render('Signup')
})

app.get('/Chefs',(req,res)=> {
    recipe.find().then((result) => {

        res.render('Chefs',{Recipe : result});

    }).catch((err) => console.log(err));
})

app.get('/foodLovers', async (req,res)=> {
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
})

app.get('/addRec',(req,res)=> {
    res.render('addRec')
})

app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.log(err);
            return res.redirect('/foodLovers');
        }
        res.clearCookie('connect.sid');
        res.redirect('/?logout=true');
    });
});

app.post('/addRec', (req,res) => {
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
        chefId: req.session.userId
    });

    newRec.save() .then(()=> res.redirect('/Chefs'))
    .catch((err)=> console.log(err));
});


app.post('/', async (req,res) => {
    const username = req.body.username
    const password = req.body.password
    const userType = req.body.userType

    try{
       const Chefs = await Chef.findOne({ username });

       if(!Chefs) {
        return res.json({ message: 'user not found'});
       }

       const hashed_password1 = await bcrypt.hash(password , SALT_ROUNDS);
       console.log(hashed_password1)
       const isMatch = await bcrypt.compare(password, Chefs.password);
        if (!isMatch) {
            return res.json({ message: 'incorrect password' });
        }

        req.session.username = Chefs.username;
        req.session.userType = Chefs.userType;
        req.session.userId = Chefs._id;
        if (Chefs.userType === 'foodLover') {
            return res.redirect('/foodLovers')
        }
        else{
            return res.redirect('/Chefs')
        }
       }
     catch (err) {
        console.log(err);
    }
});

app.post('/Signup', async (req,res) => {
    const username = req.body.username
    const email = req.body.email
    const password = req.body.password
    const userType = req.body.userType
    const bio = req.body.bio


    try{
        const Existingchef = await Chef.findOne({ username });
        if (Existingchef){
             return res.json({ message: 'username taken'});
        }
        const hashed_password = await bcrypt.hash(password , SALT_ROUNDS)

        const newChef = new Chef ({
            username,
            password : hashed_password,
            userType,
            email,
            bio,
        });
        await newChef.save();
        res.redirect('/?registerd=true');
    }catch (err) {
        console.log(err);
    }
});
   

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
        // For old recipes without chefId, check by username
        const isOwner = (recipeToDelete.chefId && recipeToDelete.chefId.toString() === req.session.userId) 
            || (recipeToDelete.chefName === req.session.username);

        if (!isOwner) {
            return res.json({ message: 'Unauthorized to delete this recipe' });
        }

        await recipe.findByIdAndDelete(req.params.id);

        // Remove from all favorites
        await Chef.updateMany(
            { favorites: req.params.id },
            { $pull: { favorites: req.params.id } }
        );

        res.redirect('/Chefs');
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