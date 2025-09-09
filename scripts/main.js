document.addEventListener('DOMContentLoaded', () => {
    
    const categoryList = document.getElementById("category-list");
    const plantContainer = document.getElementById("plant-container");
    const loadingSpinner = document.getElementById("loading-spinner");
    const cartItemsContainer = document.getElementById("cart-items");
    const cartTotalElement = document.getElementById("cart-total");
    const modal = document.getElementById("plant-modal");
    const modalContent = document.getElementById("modal-content");
    const menuBtn = document.getElementById('menu-btn');
    const menu = document.getElementById('menu');

    
    let cart = [];
    const API_BASE = "https://openapi.programming-hero.com/api";

    
    if (menuBtn && menu) {
        menuBtn.addEventListener('click', () => {
            menu.classList.toggle('hidden');
        });
    }

    
    const toggleSpinner = (isLoading) => {
        loadingSpinner.classList.toggle('hidden', !isLoading);
        plantContainer.classList.toggle('hidden', isLoading);
    };

    
    const loadPlants = async (categoryId = 'all') => {
        toggleSpinner(true);
        const url = categoryId === 'all' 
            ? `${API_BASE}/plants` 
            : `${API_BASE}/category/${categoryId}`;

        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            
            const plantsArray = data.plants || data.data;
            displayPlants(plantsArray);

        } catch (error) {
            console.error("Error loading plants:", error);
            plantContainer.innerHTML = `<p class="text-center col-span-full text-red-500">Failed to load plants.</p>`;
        } finally {
            toggleSpinner(false);
        }
    };

    const loadCategories = async () => {
        try {
            const response = await fetch(`${API_BASE}/categories`);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            displayCategories(data.categories);
        } catch (error) {
            console.error("Error loading categories:", error);
            categoryList.innerHTML = '<li>Failed to load categories.</li>';
        }
    };

    
    const displayPlants = (plants) => {
        plantContainer.innerHTML = '';
        if (!plants || plants.length === 0) {
            plantContainer.innerHTML = `<p class="text-center col-span-full">No plants found in this category.</p>`;
            return;
        }

        plants.forEach(plant => {
            const card = document.createElement('div');
            card.className = 'bg-white rounded-lg shadow-md p-4 flex flex-col items-center text-center transition-transform duration-300 hover:scale-105';
            const description = (plant.description || 'No description available.').slice(0, 50);

            card.innerHTML = `
                <!-- THIS IS THE FIX: Changed to plant.image -->
                <img src="${plant.image}" alt="${plant.name}" class="plant-info w-full h-48 object-cover rounded-md mb-4 cursor-pointer" data-plant-id="${plant.plant_id || plant.id}">
                <h3 class="plant-info text-lg font-bold text-gray-800 cursor-pointer" data-plant-id="${plant.plant_id || plant.id}">${plant.name}</h3>
                <p class="text-sm text-gray-500 mb-2">${description}...</p>
                <p class="text-xs text-primary-green font-semibold mb-2">${plant.category}</p>
                <div class="flex justify-center items-center w-full mb-4">
                    <span class="font-bold text-lg text-gray-800">৳${plant.price}</span>
                </div>
                <button class="add-to-cart-btn w-full bg-primary-green text-white py-2 rounded-lg hover:bg-green-700 transition duration-300" 
                        data-plant-id="${plant.plant_id || plant.id}" 
                        data-plant-name="${plant.name}" 
                        data-plant-price="${plant.price}">Add to Cart</button>
            `;
            plantContainer.appendChild(card);
        });
    };

    const displayCategories = (categories) => {
        categoryList.innerHTML = '';
        const allBtn = createCategoryButton('All Trees', 'all', true);
        categoryList.appendChild(allBtn);

        categories.forEach(cat => {
            const btn = createCategoryButton(cat.category_name, cat.id);
            categoryList.appendChild(btn);
        });
    };

    const createCategoryButton = (name, id, isActive = false) => {
        const li = document.createElement('li');
        const button = document.createElement('button');
        button.textContent = name;
        button.dataset.categoryId = id;
        button.className = `category-btn w-full text-left p-3 rounded-lg transition duration-300 ${isActive ? 'bg-primary-green text-white' : 'hover:bg-green-100'}`;
        li.appendChild(button);
        return li;
    };

    
    categoryList.addEventListener('click', (event) => {
        const button = event.target.closest('.category-btn');
        if (!button) return;
        loadPlants(button.dataset.categoryId);

        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.remove('bg-primary-green', 'text-white');
            btn.classList.add('hover:bg-green-100');
        });
        button.classList.add('bg-primary-green', 'text-white');
    });
    
    plantContainer.addEventListener('click', (event) => {
        const target = event.target;
        if (target.classList.contains('add-to-cart-btn')) {
            const { plantId, plantName, plantPrice } = target.dataset;
            addToCart(plantId, plantName, parseFloat(plantPrice));
        } else if (target.classList.contains('plant-info')) {
            openPlantModal(target.dataset.plantId);
        }
    });

    
    const addToCart = (id, name, price) => {
        const existingItem = cart.find(item => item.id === id);

        if (existingItem) {
        
            existingItem.quantity++;
        } else {
            
            cart.push({ id, name, price, quantity: 1 });
        }
        renderCart(); 
    };

    
    const removeFromCart = (id) => {
        cart = cart.filter(item => item.id !== id);
        renderCart(); 
    };


    const renderCart = () => {
        if (!cartItemsContainer) return;
        cartItemsContainer.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="text-gray-500">Your cart is empty.</p>';
        } else {
            cart.forEach(item => {
                const div = document.createElement('div');
                div.className = 'flex justify-between items-center text-sm';
                div.innerHTML = `
                    <div>
                        <p class="font-semibold">${item.name}</p>
                        <p class="text-gray-500">৳${item.price} × ${item.quantity}</p>
                    </div>
                    <button class="remove-from-cart-btn text-red-500 hover:text-red-700 font-bold text-lg" data-plant-id="${item.id}">&times;</button>
                `;
                cartItemsContainer.appendChild(div);
                total += item.price * item.quantity;
            });
        }
        if (cartTotalElement) cartTotalElement.textContent = `৳${total.toFixed(2)}`;
    };

    
    cartItemsContainer.addEventListener('click', (event) => {
        if (event.target.classList.contains('remove-from-cart-btn')) {
            const plantId = event.target.dataset.plantId;
            removeFromCart(plantId);
        }
    });


    
    const openPlantModal = async (plantId) => {
        try {
            const response = await fetch(`${API_BASE}/plant/${plantId}`);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            const plant = data.data;

            modalContent.innerHTML = `
                <button id="close-modal" class="absolute top-2 right-3 text-2xl text-gray-500 hover:text-gray-800">&times;</button>
                <div class="p-6 text-center">
                    <img src="${plant.image}" alt="${plant.name}" class="w-full h-64 object-cover rounded-md mx-auto mb-4">
                    <h2 class="text-2xl font-bold mb-2">${plant.name}</h2>
                    <p class="text-gray-600 mb-4">${plant.description}</p>
                    <p class="text-sm text-primary-green mb-2"><strong>Category:</strong> ${plant.category}</p>
                    <p class="font-bold text-lg">Price: ৳${plant.price}</p>
                </div>
            `;
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            document.getElementById('close-modal').addEventListener('click', closePlantModal);
        } catch (error) {
            console.error("Failed to load plant details:", error);
            alert('Failed to load plant details.');
        }
    };

    const closePlantModal = () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    };

    modal.addEventListener('click', (event) => {
        if (event.target === modal) {
            closePlantModal();
        }
    });

    
    const init = () => {
        loadCategories();
        loadPlants();
        renderCart(); 
    };

    init();
});


