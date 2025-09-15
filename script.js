document.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("search");
    const suggestions = document.getElementById("suggestions");
    const results = document.getElementById("results");
    const loading = document.getElementById("loading");
    let categories = [];

    const show = () => loading.style.display = "flex";
    const hide = () => setTimeout(() => loading.style.display = "none", 500);

    const renderCard = cat => `
        <div class="card mx-auto" style="max-width: 500px;">
            <img src="https://lohika.itstep.click/images/200_${cat.image}" class="card-img-top" alt="${cat.title}">
            <div class="card-body">
                <h5 class="card-title">${cat.title}</h5>
                <p class="card-text"><strong>ID:</strong> ${cat.id}</p>
                <p class="card-text"><strong>Slug:</strong> ${cat.urlSlug}</p>
                <p class="card-text"><strong>Пріоритет:</strong> ${cat.priority}</p>
            </div>
        </div>`;

    const renderCarousel = cats => {
        const carouselId = "categoryCarousel";
        const indicators = cats.map((_, i) => `
            <button type="button" class="btn btn-sm ${i === 0 ? 'btn-dark active' : 'btn-outline-dark'}" data-index="${i}">${i + 1}</button>`)
              .join("");

        const slides = cats.map((cat, i) => `
            <div class="carousel-item ${i === 0 ? "active" : ""}"> ${renderCard(cat)} </div>`)
            .join("");

        return `
        <div id="${carouselId}" class="carousel carousel-dark slide" data-bs-ride="false">
            <div class="carousel-inner">${slides}</div>
                <button class="carousel-control-prev" type="button" data-bs-target="#${carouselId}" data-bs-slide="prev">
                    <span class="carousel-control-prev-icon"></span>
                    <span class="visually-hidden">Назад</span>
                </button>
                <button class="carousel-control-next" type="button" data-bs-target="#${carouselId}" data-bs-slide="next">
                    <span class="carousel-control-next-icon"></span>
                    <span class="visually-hidden">Вперед</span>
                </button>
            </div>
        <div class="d-flex justify-content-center gap-2 mt-3" id="carouselIndicators">${indicators}</div>`;
    };

    const initCarousel = () => {
        const carouselEl = document.getElementById("categoryCarousel");
        const carousel = new bootstrap.Carousel(carouselEl, { interval: false });
        const buttons = document.querySelectorAll("#carouselIndicators button");

        const update = index => buttons.forEach((btn, i) => {
            btn.classList.toggle("btn-dark", i === index);
            btn.classList.toggle("btn-outline-dark", i !== index);
            btn.classList.toggle("active", i === index);
        });

        carouselEl.addEventListener("slid.bs.carousel", () => {
            const index = [...carouselEl.querySelectorAll(".carousel-item")]
                .findIndex(item => item.classList.contains("active"));
            update(index);
        });

        buttons.forEach(btn => {
            btn.addEventListener("click", () => {
                const index = +btn.dataset.index;
                carousel.to(index);
                update(index);
            });
        });
    };

    const showSuggestions = query => {
        suggestions.innerHTML = "";
        const q = query.trim().toLowerCase();
        if (!q) return;

        const filtered = categories.filter(c => c.title?.toLowerCase().startsWith(q));
        if (!filtered.length) {
            suggestions.innerHTML = `<li class="list-group-item text-muted">Нічого не знайдено</li>`;
            return;
        }

        filtered.forEach(cat => {
            const li = document.createElement("li");
            li.className = "list-group-item list-group-item-action";
            li.textContent = cat.title;
            li.onclick = async () => {
                input.value = cat.title;
                suggestions.innerHTML = "";
                show();
                try {
                    const res = await axios.get(`https://lohika.itstep.click/api/Categories/get/${cat.id}`);
                    results.innerHTML = renderCard(res.data);
                } 
                catch {
                    results.innerHTML = `<div class="alert alert-danger">Помилка завантаження</div>`;
                }
                hide();
            };
            suggestions.appendChild(li);
        });
    };
    input.addEventListener("input", () => showSuggestions(input.value));

    document.getElementById("searchBtn").addEventListener("click", async () => {
        const q = input.value.trim().toLowerCase();
        if (!q) {
            results.innerHTML = `<div class="alert alert-warning">Введіть текст для пошуку</div>`;
            return;
        }

        suggestions.innerHTML = "";
        results.innerHTML = "";
        show();

        const matched = categories.filter(c => c.title?.toLowerCase().startsWith(q));
        if (!matched.length) {
            results.innerHTML = `<div class="alert alert-warning">Категорії не знайдено</div>`;
            hide();
            return;
        }
        try {
            const responses = await Promise.all(matched.map(c =>
                axios.get(`https://lohika.itstep.click/api/Categories/get/${c.id}`)));
            const data = responses.map(r => r.data);
            results.innerHTML = data.length === 1 ? renderCard(data[0]) : renderCarousel(data);
            if (data.length > 1) initCarousel();
        } 
        catch {
            results.innerHTML = `<div class="alert alert-danger">Помилка завантаження</div>`;
        }
        hide();
    });

    axios.get("https://lohika.itstep.click/api/Categories/list")
        .then(res => categories = res.data)
        .catch(err => console.error("Помилка запиту:", err));
});