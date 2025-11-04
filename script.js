// ===== عناصر الصفحة =====
const categoriesContainer = document.getElementById('categoriesContainer');
const productsContainer = document.getElementById('productsContainer');
const searchInput = document.getElementById('searchInput');
const paginationContainer = document.createElement('nav'); // عنصر الباجيناشن
paginationContainer.className = 'd-flex justify-content-center mt-4';
productsContainer.parentNode.appendChild(paginationContainer); // إضافة الباجيناشن أسفل المنتجات

// ===== المتغيرات الخاصة بالباجيناشن =====
let currentPage = 1;
const limit = 10; // عدد المنتجات في الصفحة
let totalProducts = 0;

// ===== خريطة صور لكل كاتيجوري =====
const categoryImages = {
    "smartphones": "./assets/imgs/phone (1).svg",
    "laptops": "./assets/imgs/laptop.svg",
    "fragrances": "./assets/imgs/fragrances.jpg",
    "skincare": "./assets/imgs/skincare.png",
    "groceries": "./assets/imgs/groceries.jpg",
    "home-decoration": "./assets/imgs/home-decoration.jpg",
    "furniture": "./assets/imgs/furniture.jpg",
    "tops": "./assets/imgs/tops.jpg",
    "womens-dresses": "./assets/imgs/womens-dresses.jpg",
    "mens-shirts": "./assets/imgs/mens-shirts.jpg",
    "sunglasses": "./assets/imgs/sunglasses.jpg",
    "automotive": "./assets/imgs/automotive.jpg",
    "motorcycle": "./assets/imgs/motorcycle.jpg",
    "lighting": "./assets/imgs/lighting.jpg"
};

// ===== جلب المنتجات مع pagination =====
async function getProducts(page = 1, category = '') {
    const skip = (page - 1) * limit;
    const url = category
        ? `https://dummyjson.com/products/category/${category}?limit=${limit}&skip=${skip}`
        : `https://dummyjson.com/products?limit=${limit}&skip=${skip}`;

    const res = await fetch(url);
    const data = await res.json();
    totalProducts = data.total; // العدد الكلي
    displayProducts(data.products);
    setupPagination(category);
}

// ===== عرض المنتجات =====
function displayProducts(products) {
    productsContainer.innerHTML = '';

    if (products.length === 0) {
        productsContainer.innerHTML = '<h4 class="text-end text-muted">No products found</h4>';
        return;
    }

    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'col-md-3';
        card.innerHTML = `
      <div class="card h-100 shadow-sm product-card" data-id="${product.id}" style="cursor:pointer; transition: transform 0.3s;">
        <img src="${product.thumbnail}" class="card-img-top" alt="${product.title}">
        <div class="card-body text-center">
          <h6 class="card-title">${product.title}</h6>
          <p class="text-muted mb-2">${product.price} $</p>
          <button class="btn btn-outline-primary btn-sm">View Details</button>
        </div>
      </div>
    `;
        card.addEventListener('click', () => {
            const productId = product.id;
            window.location.href = `product.html?id=${productId}`;
        });
        card.addEventListener('mouseenter', e => e.currentTarget.querySelector('.card').style.transform = 'scale(1.05)');
        card.addEventListener('mouseleave', e => e.currentTarget.querySelector('.card').style.transform = 'scale(1)');
        productsContainer.appendChild(card);
    });
}

// ===== إعداد الباجيناشن =====
function setupPagination(category = '') {
    const totalPages = Math.ceil(totalProducts / limit);
    paginationContainer.innerHTML = '';
    const ul = document.createElement('ul');
    ul.className = 'pagination';

    // زر Previous
    const prevLi = document.createElement('li');
    prevLi.className = `page-item ${currentPage === 1 ? 'disabled' : ''}`;
    prevLi.innerHTML = `<a class="page-link" href="#">Previous</a>`;
    prevLi.addEventListener('click', e => {
        e.preventDefault();
        if (currentPage > 1) {
            currentPage--;
            getProducts(currentPage, category);
        }
    });
    ul.appendChild(prevLi);

    
    const totalToShow = 3; // عدد الصفحات المراد عرضها في البداية
    const maxPages = totalPages; // للتوضيح فقط

    for (let i = 1; i <= totalPages; i++) {
        if (i <= totalToShow || i === totalPages) {
            const li = document.createElement('li');
            li.className = `page-item ${i === currentPage ? 'active' : ''}`;
            li.innerHTML = `<a class="page-link" href="#">${i}</a>`;
            li.addEventListener('click', e => {
                e.preventDefault();
                currentPage = i;
                getProducts(currentPage, category);
            });
            ul.appendChild(li);

            // إضافة "..." بعد الصفحة الثالثة
            if (i === totalToShow && totalPages > totalToShow + 1) {
                const dots = document.createElement('li');
                dots.className = 'page-item disabled';
                dots.innerHTML = `<span class="page-link">...</span>`;
                ul.appendChild(dots);
            }
        }
    }

    // زر Next
    const nextLi = document.createElement('li');
    nextLi.className = `page-item ${currentPage === totalPages ? 'disabled' : ''}`;
    nextLi.innerHTML = `<a class="page-link" href="#">Next</a>`;
    nextLi.addEventListener('click', e => {
        e.preventDefault();
        if (currentPage < totalPages) {
            currentPage++;
            getProducts(currentPage, category);
        }
    });
    ul.appendChild(nextLi);

    paginationContainer.appendChild(ul);
}

// ===== جلب التصنيفات =====
async function fetchCategories() {
    try {
        const res = await fetch('https://dummyjson.com/products/categories');
        const categories = await res.json();
        const categoriesArray = Array.isArray(categories) ? categories : Object.values(categories);

        categoriesArray.forEach(cat => {
            const category = typeof cat === 'object' ? (cat.slug || cat.name) : cat;
            const slide = document.createElement('div');
            slide.classList.add('swiper-slide');

            const imageSrc = categoryImages[ category ] || "./assets/imgs/placeholder.jpg";

            slide.innerHTML = `
            <div class="category-card shadow-sm text-center d-flex align-items-center justify-content-center" data-category="${category}">
                <h5 class="m-0">${category}</h5>
            </div>
          `;
          

            // تأثير hover
            slide.querySelector(".category-card").addEventListener("mouseenter", e => {
                e.currentTarget.style.transform = "scale(1.05)";
            });
            slide.querySelector(".category-card").addEventListener("mouseleave", e => {
                e.currentTarget.style.transform = "scale(1)";
            });

            // لما نكبس على الكاتيغوري
            slide.querySelector(".category-card").addEventListener("click", async e => {
                const selectedCategory = e.currentTarget.getAttribute("data-category");
                currentPage = 1; // إعادة الباجيناشن
                getProducts(currentPage, selectedCategory);
            });

            categoriesContainer.appendChild(slide);
        });

        initSwiper();
    } catch (error) {
        console.error("Error fetching categories:", error);
    }
}

// ===== إعداد السلايدر =====
function initSwiper() {
    new Swiper(".mySwiper", {
        slidesPerView: 3,
        spaceBetween: 20,
        navigation: {
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev",
        },
        breakpoints: {
            640: { slidesPerView: 2 },
            768: { slidesPerView: 3 },
            1024: { slidesPerView: 4 },
        },
    });
}

// ===== تحميل الصفحة =====
document.addEventListener('DOMContentLoaded', async () => {
    await fetchCategories();             // عرض التصنيفات
    getProducts(currentPage);            // عرض كل المنتجات مع pagination
});
