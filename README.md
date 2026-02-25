# Chef App

A web application built with Node.js and Express that allows chefs and food lovers to manage recipes, profiles, and favorites.

## Features

- User authentication (chefs and food lovers)
- Recipe management (create, edit, delete)
- User profiles with bio and profile pictures
- Favorites system for food lovers
- Recipe categories and difficulty levels

## Technologies Used

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Frontend**: EJS templating engine
- **Authentication**: bcrypt for password hashing, express-session for sessions
- **Styling**: CSS

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd chef
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up MongoDB:
   - Make sure MongoDB is installed and running on your system
   - Update the database connection string in `main2.js` if needed

4. Start the application:
   ```bash
   node main2.js
   ```

5. Open your browser and navigate to `http://localhost:3000` (or the port specified in the code)

## Usage

- Register as a chef or food lover
- Chefs can create and manage their recipes
- Food lovers can browse recipes and add them to favorites
- Edit your profile and view other users' profiles

## Project Structure

- `main2.js`: Main application file
- `models/`: Database models (Chef, Recipe)
- `views/`: EJS templates for the frontend
- `chef.css`: Stylesheet
- `IMPLEMENTATION_GUIDE.md`: Guide for implementing new features

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the ISC License.