const express = require('express');
const mongoose = require('mongoose');

const app = express();
const PORT = 3000;

app.use(express.json());

const MONGO_URI = "mongodb+srv://santhoushs007:sandyking007@cluster1.gwcs5u9.mongodb.net/recipeDB?retryWrites=true&w=majority&appName=Cluster1";

const recipeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  ingredients: { type: [String], required: true },
  instructions: { type: String, required: true },
  prepTime: { type: Number }
});

const Recipe = mongoose.model('Recipe', recipeSchema);



// GET route to fetch all recipes
app.get('/api/recipes', async (req, res) => {
  try {
    const recipes = await Recipe.find({});
    res.json(recipes);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch recipes." });
  }
});

// POST route to create a new recipe
app.post('/api/recipes', async (req, res) => {
  try {
    const newRecipe = new Recipe({
      title: req.body.title,
      ingredients: req.body.ingredients,
      instructions: req.body.instructions,
      prepTime: req.body.prepTime
    });

    const savedRecipe = await newRecipe.save();
    res.status(201).json(savedRecipe);
  } catch (error) {
    res.status(400).json({ message: "Failed to create recipe." });
  }
});


const startServer = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Successfully connected to MongoDB Atlas!");
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Error connecting to MongoDB:", error);
    process.exit(1);
  }
};

startServer();