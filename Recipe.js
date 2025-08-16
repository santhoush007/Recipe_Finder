const searchInput = document.getElementById('searchInput');
const searchButton = document.getElementById('searchButton');
const resultsContainer = document.getElementById('resultsContainer');
const messageContainer = document.getElementById('messageContainer');
const recipeModal = document.getElementById('recipeModal');
const modalContent = document.getElementById('modalContent');
const closeModal = document.getElementById('closeModal');

const API_URL_SEARCH = 'https://www.themealdb.com/api/json/v1/1/search.php?s=';
const API_URL_LOOKUP = 'https://www.themealdb.com/api/json/v1/1/lookup.php?i=';

async function searchRecipes(query) {
    resultsContainer.innerHTML = '';
    messageContainer.textContent = 'Searching for recipes...';
    try {
        const response = await fetch(`${API_URL_SEARCH}${query}`);
        const data = await response.json();
        if (data.meals) {
            messageContainer.textContent = '';
            displayRecipes(data.meals);
        } else {
            messageContainer.textContent = 'No recipes found. Please try another dish!';
        }
    } catch (error) {
        console.error('Error fetching recipes:', error);
        messageContainer.textContent = 'An error occurred. Please try again later.';
    }
}

function displayRecipes(meals) {
    meals.forEach(meal => {
        const card = document.createElement('div');
        card.className = 'recipe-card';
        card.dataset.mealId = meal.idMeal;
        card.innerHTML = `
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}" onerror="this.onerror=null;this.src='https://placehold.co/600x400/f8f8f8/ccc?text=Image+Not+Found';">
            <div class="recipe-card-content">
                <h3>${meal.strMeal}</h3>
                <p>${meal.strArea || ''}</p>
            </div>
        `;
        card.addEventListener('click', () => getRecipeDetails(meal.idMeal));
        resultsContainer.appendChild(card);
    });
}

async function getRecipeDetails(mealId) {
    try {
        const response = await fetch(`${API_URL_LOOKUP}${mealId}`);
        const data = await response.json();
        if (data.meals && data.meals.length > 0) {
            showRecipeModal(data.meals[0]);
        }
    } catch (error) {
        console.error('Error fetching recipe details:', error);
        messageContainer.textContent = 'Failed to load recipe details.';
    }
}

function showRecipeModal(meal) {
    document.getElementById('modalTitle').textContent = meal.strMeal;
    document.getElementById('modalImage').src = meal.strMealThumb;
    document.getElementById('modalImage').alt = meal.strMeal;

    let tags = `<b>Category:</b> ${meal.strCategory}`;
    if (meal.strArea) tags += ` | <b>Area:</b> ${meal.strArea}`;
    if (meal.strTags) tags += ` | <b>Tags:</b> ${meal.strTags.split(',').join(', ')}`;
    document.getElementById('modalTags').innerHTML = tags;

    const ingredientsList = document.getElementById('modalIngredients');
    ingredientsList.innerHTML = '';
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        if (ingredient && ingredient.trim() !== '') {
            const li = document.createElement('li');
            li.textContent = `${measure} ${ingredient}`;
            ingredientsList.appendChild(li);
        }
    }

    document.getElementById('modalInstructions').textContent = meal.strInstructions;

    const youtubeLinkContainer = document.getElementById('youtubeLinkContainer');
    if (meal.strYoutube) {
        youtubeLinkContainer.innerHTML = `<a href="${meal.strYoutube}" target="_blank">Watch on YouTube</a>`;
    } else {
        youtubeLinkContainer.innerHTML = '';
    }

    recipeModal.classList.remove('hidden');
    modalContent.classList.remove('modal-exit');
    modalContent.classList.add('modal-enter');
    document.body.style.overflow = 'hidden';
}

function hideModal() {
    modalContent.classList.remove('modal-enter');
    modalContent.classList.add('modal-exit');
    setTimeout(() => {
        recipeModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }, 300);
}

searchButton.addEventListener('click', () => {
    const query = searchInput.value.trim();
    if (query) {
        searchRecipes(query);
    }
});
searchInput.addEventListener('keyup', (event) => {
    if (event.key === 'Enter') {
        const query = searchInput.value.trim();
        if (query) {
            searchRecipes(query);
        }
    }
});
closeModal.addEventListener('click', hideModal);
recipeModal.addEventListener('click', (event) => {
    if (event.target === recipeModal) {
        hideModal();
    }
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !recipeModal.classList.contains('hidden')) {
        hideModal();
    }
});

searchRecipes('cake');
