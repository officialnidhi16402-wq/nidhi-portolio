const searchBtn = document.getElementById('search-btn');
const searchInput = document.getElementById('search-input');
const recipeList = document.getElementById('recipe-list');
const modal = document.getElementById('recipe-modal');


const modalTitle = document.getElementById('modal-title');
const modalImg = document.getElementById('modal-img');
const modalIngredients = document.getElementById('modal-ingredients');
const closeBtn = document.querySelector('.close-btn');
const categoryBtns = document.querySelectorAll('.category-btn');

const SEARCH_API = 'https://www.themealdb.com/api/json/v1/1/search.php?s=';
const CATEGORY_API = 'https://www.themealdb.com/api/json/v1/1/filter.php?c=';

// Search recipes by name
searchBtn.addEventListener('click', () => {
    const query = searchInput.value.trim();
    if(query) fetchRecipesByName(query);
});

// Fetch recipes by name
async function fetchRecipesByName(query) {
    recipeList.innerHTML = '<p>Loading...</p>';
    try {
        const res = await fetch(`${SEARCH_API}${query}`);
        const data = await res.json();
        if(data.meals) displayRecipes(data.meals);
        else recipeList.innerHTML = '<p>No recipes found!</p>';
    } catch(err) {
        recipeList.innerHTML = '<p>Error fetching recipes!</p>';
        console.error(err);
    }
}

// Fetch recipes by category
categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => fetchRecipesByCategory(btn.dataset.category));
});

async function fetchRecipesByCategory(category) {
    recipeList.innerHTML = '<p>Loading...</p>';
    try {
        const res = await fetch(`${CATEGORY_API}${category}`);
        const data = await res.json();
        if(data.meals) displayRecipes(data.meals, true);
        else recipeList.innerHTML = '<p>No recipes found!</p>';
    } catch(err) {
        recipeList.innerHTML = '<p>Error fetching recipes!</p>';
        console.error(err);
    }
}

// Display recipes
function displayRecipes(meals, minimal=false) {
    recipeList.innerHTML = '';
    meals.forEach(meal => {
        const card = document.createElement('div');
        card.classList.add('recipe-card');
        card.innerHTML = `
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
            <h3>${meal.strMeal}</h3>
        `;
        card.addEventListener('click', () => {
            if(minimal) fetchRecipeDetails(meal.idMeal);
            else showModal(meal);
        });
        recipeList.appendChild(card);
    });
}

// Fetch full recipe details by ID
async function fetchRecipeDetails(id) {
    try {
        const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
        const data = await res.json();
        if(data.meals) showModal(data.meals[0]);
    } catch(err) {
        console.error(err);
    }
}

// Show modal with ingredients
function showModal(meal) {
    modalTitle.textContent = meal.strMeal;
    modalImg.src = meal.strMealThumb;
    modalIngredients.innerHTML = '';
    
    for(let i=1; i<=20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        if(ingredient && ingredient.trim() !== "") {
            const li = document.createElement('li');
            li.textContent = `${ingredient} - ${measure}`;
            modalIngredients.appendChild(li);
        }
    }
    // Youtube video
    const modalVideo = document.getElementById('modal-video');
    const youtubeBtn = document.getElementById('youtube-link');
    modalVideo.innerHTML ='';
    youtubeBtn.style.display = 'none';
    if(meal.strYoutube) {
        const videoId = meal.strYoutube.split('v=')[1];
        const embedLink = `https://www.youtube.com/embed/$(videoId)`;
        modalVideo.innerHTML = `<iframe src="${embedLink}" frameborder="0" allowfullscreen></iframe>`;
        // Show the Youtube button
        youtubeBtn.href = meal.strYoutube;
        youtubeBtn.style.display = 'inline-block';
    }
    modal.style.display = 'block';
    
}

// Close modal
closeBtn.addEventListener('click', () => modal.style.display = 'none');
window.addEventListener('click', (e) => {
    if(e.target === modal) modal.style.display = 'none';
});
