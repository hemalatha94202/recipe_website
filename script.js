let recipes = [];
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

// Search recipes by ingredient or show default
async function searchRecipes(ingredient = "") {
  const url = ingredient
    ? `https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredient}`
    : "https://www.themealdb.com/api/json/v1/1/search.php?s=";

  try {
    const res = await fetch(url);
    const data = await res.json();

    if (data.meals) {
      displayRecipes(data.meals);
    } else {
      document.getElementById("recipe-list").innerHTML = "<p>No recipes found!</p>";
    }
  } catch (error) {
    console.error("Error fetching recipes:", error);
    document.getElementById("recipe-list").innerHTML = "<p>Error fetching recipes.</p>";
  }
}

// Display recipe cards with View Details & Add to Favorites
function displayRecipes(recipeList) {
  const container = document.getElementById("recipe-list");
  container.innerHTML = "";

  recipeList.forEach(r => {
    const card = document.createElement("div");
    card.className = "recipe-card";
    card.innerHTML = `
      <h3>${r.strMeal}</h3>
      <img src="${r.strMealThumb}" alt="${r.strMeal}" width="100%">
      <button onclick="showRecipeDetails('${r.idMeal}')">View Details</button>
      <button onclick="addToFavorites('${r.idMeal}')">⭐ Add to Favorites</button>
    `;
    container.appendChild(card);
  });
}

// Add recipe to favorites
async function addToFavorites(id) {
  if (!favorites.some(r => r.idMeal === id)) {
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
    const data = await res.json();
    favorites.push(data.meals[0]);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    displayFavorites();
  }
}

// Remove recipe from favorites
function removeFromFavorites(id) {
  favorites = favorites.filter(r => r.idMeal !== id);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  displayFavorites();
}

// Display favorite recipes
function displayFavorites() {
  const favContainer = document.getElementById("favorites");
  favContainer.innerHTML = "";

  favorites.forEach(r => {
    const card = document.createElement("div");
    card.className = "favorite-card";
    card.innerHTML = `
      <h3>${r.strMeal}</h3>
      <img src="${r.strMealThumb}" alt="${r.strMeal}" width="100%">
      <button onclick="removeFromFavorites('${r.idMeal}')">Remove</button>
      <button onclick="showRecipeDetails('${r.idMeal}')">View Details</button>
    `;
    favContainer.appendChild(card);
  });
}

// Show full recipe details in modal
async function showRecipeDetails(id) {
  try {
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
    const data = await res.json();
    const meal = data.meals[0];

    // Ingredients list
    let ingredients = "";
    for (let i = 1; i <= 20; i++) {
      if (meal[`strIngredient${i}`]) {
        ingredients += `<li>${meal[`strIngredient${i}`]} - ${meal[`strMeasure${i}`]}</li>`;
      }
    }

    // Instructions list
    let instructions = meal.strInstructions
      .split(/\r?\n/)
      .filter(line => line.trim() !== "")
      .map(line => `<li>${line}</li>`)
      .join("");

    // Fill modal content
    const modalBody = document.getElementById("modal-body");
    modalBody.innerHTML = `
      <h2>${meal.strMeal}</h2>
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}" width="100%">
      <h3>Ingredients:</h3>
      <ul>${ingredients}</ul>
      <h3>Instructions:</h3>
      <ol>${instructions}</ol>
      ${meal.strYoutube ? `<h3>Video:</h3><a href="${meal.strYoutube}" target="_blank">Watch on YouTube</a>` : ""}
    `;

    // Show modal
    document.getElementById("recipe-modal").style.display = "block";

  } catch (error) {
    console.error("Error fetching recipe details:", error);
    alert("Error fetching recipe details.");
  }
}

// Close modal
document.getElementById("close-modal").onclick = function() {
  document.getElementById("recipe-modal").style.display = "none";
}
window.onclick = function(event) {
  const modal = document.getElementById("recipe-modal");
  if (event.target === modal) modal.style.display = "none";
}

// Handle search input
document.getElementById("search").addEventListener("input", e => {
  const term = e.target.value.trim();
  if (term.length > 0) searchRecipes(term);
  else searchRecipes();
});

// Initialize app
searchRecipes();
displayFavorites();
