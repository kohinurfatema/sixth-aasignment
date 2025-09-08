
document.addEventListener('DOMContentLoaded',() => {

    const catogoryList = document.getElementById("category-list");
    const plantContainer = document.getElementById("plant-container");
    const loadingSpinner = document.getElementById("loading-spinner");
    const cartItemsContainer = document.getElementById("cart-items");
    const cartTotalElement = document.getElementById("cart-total");
    const modal = document.getElementById("plant-modal");
    const modalContent = document.getElementById("modal-content");

    let cart =[];

    const API_BASE = `https://openapi.programming-hero.com/api`;

    const toggleSpinner = (isLoading) => {
        if (isLoading){
            loadingSpinner.classList.remove('hidden');
            loadingSpinner.classList.add('hidden');
        }
        else{
            loadingSpinner.classList.add('hidden');
            loadingSpinner.classList.remove('hidden');
        }
    }


    const loadPlants = async (catogoryId = 'all') => {
        toggleSpinner(true);

        const url = `${API_BASE}/${catogoryId === 'all'} ? 'plants' : 'catogory/'+ catogoryId`;

        fetch(url)
        .then(res => res.json())
        .then(data => { displayPlants(data.data)})

        .catch(() => {
            plantContainer.innerHTML=`<p class:text-center>Failed to load plants</p>`
        })

        .finally(() => {
            toggleSpinner(false);
        })
    }

})   