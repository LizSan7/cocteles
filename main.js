// Registrar Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('Service Worker registrado con éxito:', registration.scope);
            })
            .catch(error => {
                console.log('Error al registrar Service Worker:', error);
            });
    });
}

const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const loadingSpinner = document.getElementById('loadingSpinner');
const resultsContainer = document.getElementById('resultsContainer');

searchBtn.addEventListener('click', searchCocktail);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchCocktail();
    }
});

async function searchCocktail() {
    const searchTerm = searchInput.value.trim();
    
    if (!searchTerm) {
        showAlert('Por favor, ingresa el nombre de un cóctel', 'warning');
        return;
    }

    loadingSpinner.classList.remove('d-none');
    resultsContainer.innerHTML = '';

    try {
        const response = await fetch(`https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${encodeURIComponent(searchTerm)}`);
        
        if (!response.ok) {
            throw new Error('Error en la respuesta del servidor');
        }

        const data = await response.json();
        
        // Ocultar spinner
        loadingSpinner.classList.add('d-none');

        if (data.drinks) {
            displayCocktails(data.drinks);
        } else {
            showNoResults(searchTerm);
        }
    } catch (error) {
        console.error('Error al buscar cóctel:', error);
        loadingSpinner.classList.add('d-none');
        showOfflineMessage();
    }
}

function displayCocktails(cocktails) {
    resultsContainer.innerHTML = '';
    
    cocktails.forEach(cocktail => {
        const ingredients = getIngredients(cocktail);
        
        const card = `
            <div class="card cocktail-card mb-4">
                <div class="row g-0">
                    <div class="col-md-4">
                        <img src="${cocktail.strDrinkThumb}" 
                             class="cocktail-image" 
                             alt="${cocktail.strDrink}"
                             data-cocktail-img="true">
                    </div>
                    <div class="col-md-8">
                        <div class="card-body">
                            <h3 class="card-title">
                                <i class="bi bi-cup-hot-fill text-primary"></i> 
                                ${cocktail.strDrink}
                            </h3>
                            <div class="mb-3">
                                <span class="badge bg-info badge-custom me-2">
                                    <i class="bi bi-tag-fill"></i> ${cocktail.strCategory}
                                </span>
                                <span class="badge bg-success badge-custom me-2">
                                    <i class="bi bi-flag-fill"></i> ${cocktail.strAlcoholic}
                                </span>
                                <span class="badge bg-warning text-dark badge-custom">
                                    <i class="bi bi-wine"></i> ${cocktail.strGlass}
                                </span>
                            </div>
                            
                            
                            
                            <h5 class="mt-3">
                                <i class="bi bi-journal-text"></i> Instrucciones:
                            </h5>
                            <p class="card-text">${cocktail.strInstructions || cocktail.strInstructionsES || 'No disponibles'}</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        resultsContainer.innerHTML += card;
    });
    

    setTimeout(() => {
        const cocktailImages = document.querySelectorAll('img[data-cocktail-img="true"]');
        cocktailImages.forEach(img => {
            img.addEventListener('error', function() {
                if (!this.complete || this.naturalHeight === 0) {
                    this.src = 'images/no-image.svg';
                }
            }, { once: true });
        });
    }, 100);
}

function getIngredients(cocktail) {
    const ingredients = [];
    
    for (let i = 1; i <= 15; i++) {
        const ingredient = cocktail[`strIngredient${i}`];
        const measure = cocktail[`strMeasure${i}`];
        
        if (ingredient && ingredient.trim()) {
            ingredients.push({
                ingredient: ingredient,
                measure: measure ? measure : 'Al gusto'
            });
        }
    }
    
    return ingredients;
}

function showNoResults(searchTerm) {
    resultsContainer.innerHTML = `
        <div class="alert alert-info text-center" role="alert">
            <i class="bi bi-info-circle-fill" style="font-size: 2rem;"></i>
            <h4 class="mt-3">No se encontraron resultados</h4>
            <p>No se encontraron cócteles con el término: <strong>"${searchTerm}"</strong></p>
            <p>Intenta con otro nombre, por ejemplo: margarita, mojito, piña colada...</p>
        </div>
    `;
}

function showOfflineMessage() {
    resultsContainer.innerHTML = `
        <div class="card cocktail-card mb-4">
            <div class="row g-0">
                <div class="col-md-4">
                    <img src="images/no-image.svg" 
                         class="cocktail-image" 
                         alt="Sin imagen disponible">
                </div>
                <div class="col-md-8">
                    <div class="card-body">
                        <h3 class="card-title">
                            <i class="bi bi-wifi-off text-danger"></i> 
                            Sin Conexión a Internet
                        </h3>
                        <div class="mb-3">
                            <span class="badge bg-danger badge-custom me-2">
                                <i class="bi bi-x-circle-fill"></i> No se pudo obtener información
                            </span>
                        </div>
                        
                        <h5 class="mt-3">
                            <i class="bi bi-journal-text"></i> Instrucciones:
                        </h5>
                        <p class="text-muted">No se pudo obtener información. La aplicación funciona offline solo con contenido previamente cacheado.</p>
                        
                        <div class="mt-3">
                            <button class="btn btn-primary" onclick="location.reload()">
                                <i class="bi bi-arrow-clockwise"></i> Reintentar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.role = 'alert';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    
    resultsContainer.innerHTML = '';
    resultsContainer.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}
