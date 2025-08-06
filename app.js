document.addEventListener('DOMContentLoaded', () => {
    // API Configuration
    const API_KEY = '2da63fca';
    const BASE_URL = 'http://www.omdbapi.com/';
    
    // DOM Elements
    const searchInput = document.getElementById('search-input');
    const searchResultsSection = document.getElementById('search-results-section');
    const searchResults = document.getElementById('search-results');
    const popularSection = document.getElementById('popular-section');
    const popularMoviesContainer = document.getElementById('popular-movies');
    const classicMoviesContainer = document.getElementById('classic-movies');
    const clearSearch = document.getElementById('clear-search');
    const pagination = document.getElementById('pagination');
    const movieModal = document.getElementById('movie-modal');
    const closeModal = document.getElementById('close-modal');
    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalPoster = document.getElementById('modal-poster');
    const modalTitle = document.getElementById('modal-title');
    const modalYearRuntime = document.getElementById('modal-year-runtime');
    const modalRating = document.getElementById('modal-rating').querySelector('span');
    const modalRated = document.getElementById('modal-rated');
    const modalGenre = document.getElementById('modal-genre');
    const modalPlot = document.getElementById('modal-plot');
    const modalDirector = document.getElementById('modal-director');
    const modalWriter = document.getElementById('modal-writer');
    const modalActors = document.getElementById('modal-actors');
    const modalAwards = document.getElementById('modal-awards');
    const randomMovieBtn = document.getElementById('random-movie');
    const topRatedBtn = document.getElementById('top-rated');
    const refreshPopular = document.getElementById('refresh-popular');
    const refreshClassics = document.getElementById('refresh-classics');
    const genreButtons = document.querySelectorAll('.genre-btn');
    const loader = document.getElementById('loader');
    
    // State
    let currentPage = 1;
    let totalResults = 0;
    let currentSearch = '';
    
    // Movie collections
    const popularMovies = [
        'Inception', 'The Dark Knight', 'The Shawshank Redemption', 'Pulp Fiction',
        'The Godfather', 'The Matrix', 'Interstellar', 'Forrest Gump'
    ];
    
    const classicMovies = [
        'Casablanca', 'Gone with the Wind', 'Citizen Kane', '12 Angry Men',
        'The Wizard of Oz', 'Singin\' in the Rain', 'It\'s a Wonderful Life', 'Rear Window'
    ];
    
    const genreMovies = {
        'action': ['Die Hard', 'The Terminator', 'Mad Max: Fury Road', 'John Wick'],
        'comedy': ['The Hangover', 'Superbad', 'Anchorman', 'Bridesmaids'],
        'drama': ['The Godfather', 'Schindler\'s List', 'Fight Club', 'The Social Network'],
        'sci-fi': ['Blade Runner', 'The Matrix', 'Alien', 'Dune'],
        'thriller': ['The Silence of the Lambs', 'Se7en', 'Psycho', 'Get Out'],
        'animation': ['Toy Story', 'Spirited Away', 'The Lion King', 'Spider-Man: Into the Spider-Verse']
    };
    
    const randomMovies = [
        'Eternal Sunshine of the Spotless Mind', 'Lost in Translation', 'Blade Runner 2049',
        'No Country for Old Men', 'There Will Be Blood', 'Parasite', 'Whiplash',
        'Her', 'Drive', 'Moonlight', 'The Grand Budapest Hotel', 'La La Land'
    ];
    
    // Initialize app
    init();
    
    function init() {
        loadPopularMovies();
        loadClassicMovies();
        setupEventListeners();
    }
    
    function setupEventListeners() {
        // Search
        searchInput.addEventListener('keyup', event => {
            if (event.key === 'Enter' && searchInput.value.trim()) {
                currentPage = 1;
                currentSearch = searchInput.value.trim();
                searchMovies(currentSearch, currentPage);
            }
        });
        
        // Clear search
        clearSearch.addEventListener('click', () => {
            searchInput.value = '';
            hideSearchResults();
        });
        
        // Close modal
        closeModal.addEventListener('click', () => {
            movieModal.classList.add('hidden');
            document.body.style.overflow = 'auto';
        });
        
        // Close modal when clicking outside
        movieModal.addEventListener('click', event => {
            if (event.target === movieModal) {
                movieModal.classList.add('hidden');
                document.body.style.overflow = 'auto';
            }
        });
        
        // Close modal with escape key
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && !movieModal.classList.contains('hidden')) {
                movieModal.classList.add('hidden');
                document.body.style.overflow = 'auto';
            }
        });
        
        // Random movie
        randomMovieBtn.addEventListener('click', () => {
            const randomTitle = randomMovies[Math.floor(Math.random() * randomMovies.length)];
            showLoader();
            fetchMovieDetails(randomTitle);
        });
        
        // Top rated
        topRatedBtn.addEventListener('click', () => {
            const shuffledPopular = [...popularMovies].sort(() => 0.5 - Math.random());
            displayMovieCollection(shuffledPopular, "热门推荐");
        });
        
        // Refresh popular
        refreshPopular.addEventListener('click', () => {
            popularMoviesContainer.innerHTML = '';
            addSkeletonLoaders(popularMoviesContainer);
            loadPopularMovies();
        });
        
        // Refresh classics
        refreshClassics.addEventListener('click', () => {
            classicMoviesContainer.innerHTML = '';
            addSkeletonLoaders(classicMoviesContainer);
            loadClassicMovies();
        });
        
        // Genre filters
        genreButtons.forEach(button => {
            button.addEventListener('click', () => {
                const genre = button.dataset.genre;
                
                // Toggle active class
                genreButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                if (genreMovies[genre]) {
                    displayMovieCollection(genreMovies[genre], `${button.textContent} 电影`);
                }
            });
        });
    }
    
    function loadPopularMovies() {
        Promise.all(
            popularMovies.map(title => 
                fetch(`${BASE_URL}?apikey=${API_KEY}&t=${encodeURIComponent(title)}&plot=short`)
                    .then(response => response.json())
            )
        )
        .then(movies => {
            popularMoviesContainer.innerHTML = '';
            movies.forEach(movie => {
                if (movie.Response === 'True') {
                    popularMoviesContainer.appendChild(createMovieCard(movie));
                }
            });
        })
        .catch(error => {
            console.error('Error loading popular movies:', error);
            popularMoviesContainer.innerHTML = '<p class="text-center col-span-full text-zinc-400">加载热门电影失败，请稍后重试。</p>';
        });
    }
    
    function loadClassicMovies() {
        Promise.all(
            classicMovies.map(title => 
                fetch(`${BASE_URL}?apikey=${API_KEY}&t=${encodeURIComponent(title)}&plot=short`)
                    .then(response => response.json())
            )
        )
        .then(movies => {
            classicMoviesContainer.innerHTML = '';
            movies.forEach(movie => {
                if (movie.Response === 'True') {
                    classicMoviesContainer.appendChild(createMovieCard(movie));
                }
            });
        })
        .catch(error => {
            console.error('Error loading classic movies:', error);
            classicMoviesContainer.innerHTML = '<p class="text-center col-span-full text-zinc-400">加载经典电影失败，请稍后重试。</p>';
        });
    }
    
    function searchMovies(query, page) {
        showLoader();
        popularSection.classList.add('hidden');
        
        fetch(`${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query)}&page=${page}`)
            .then(response => response.json())
            .then(data => {
                hideLoader();
                
                if (data.Response === 'True') {
                    displaySearchResults(data);
                } else {
                    searchResults.innerHTML = `
                        <div class="col-span-full text-center py-16">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 mx-auto mb-4 text-zinc-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                                <circle cx="12" cy="12" r="10"></circle>
                                <line x1="8" y1="15" x2="16" y2="15"></line>
                                <line x1="9" y1="9" x2="9.01" y2="9"></line>
                                <line x1="15" y1="9" x2="15.01" y2="9"></line>
                            </svg>
                            <h3 class="text-xl font-medium mb-2">未找到电影</h3>
                            <p class="text-zinc-400">请尝试其他搜索词</p>
                        </div>
                    `;
                    pagination.innerHTML = '';
                }
                
                searchResultsSection.classList.remove('hidden');
            })
            .catch(error => {
                hideLoader();
                console.error('Error searching movies:', error);
                searchResults.innerHTML = '<p class="text-center col-span-full text-red-400">搜索时发生错误，请稍后重试。</p>';
                searchResultsSection.classList.remove('hidden');
            });
    }
    
    function displayMovieCollection(movieTitles, collectionTitle) {
        showLoader();
        searchResultsSection.classList.remove('hidden');
        popularSection.classList.add('hidden');
        
        // Update heading
        const heading = searchResultsSection.querySelector('h2');
        heading.textContent = collectionTitle;
        
        Promise.all(
            movieTitles.map(title => 
                fetch(`${BASE_URL}?apikey=${API_KEY}&t=${encodeURIComponent(title)}&plot=short`)
                    .then(response => response.json())
            )
        )
        .then(movies => {
            hideLoader();
            searchResults.innerHTML = '';
            
            movies.forEach(movie => {
                if (movie.Response === 'True') {
                    searchResults.appendChild(createMovieCard(movie));
                }
            });
            
            pagination.innerHTML = ''; // No pagination for collections
        })
        .catch(error => {
            hideLoader();
            console.error('Error loading movie collection:', error);
            searchResults.innerHTML = '<p class="text-center col-span-full text-red-400">加载电影集合时发生错误，请稍后重试。</p>';
        });
    }
    
    function displaySearchResults(data) {
        totalResults = parseInt(data.totalResults);
        
        // Clear previous results
        searchResults.innerHTML = '';
        
        // Display results
        data.Search.forEach(movieData => {
            fetch(`${BASE_URL}?apikey=${API_KEY}&i=${movieData.imdbID}&plot=short`)
                .then(response => response.json())
                .then(movie => {
                    if (movie.Response === 'True') {
                        searchResults.appendChild(createMovieCard(movie));
                    }
                })
                .catch(error => {
                    console.error('Error fetching movie details:', error);
                });
        });
        
        // Create pagination
        createPagination();
    }
    
    function createMovieCard(movie) {
        const card = document.createElement('div');
        card.className = 'movie-card rounded-lg overflow-hidden bg-zinc-900 shadow-lg';
        
        const posterUrl = movie.Poster && movie.Poster !== 'N/A' 
            ? movie.Poster 
            : 'https://via.placeholder.com/300x450?text=No+Poster';
        
        card.innerHTML = `
            <div class="relative aspect-[2/3] bg-zinc-800">
                <img src="${posterUrl}" alt="${movie.Title}" class="w-full h-full object-cover">
                <div class="card-overlay"></div>
                <div class="card-actions">
                    <button class="view-details-btn bg-white text-black font-medium w-full py-2 rounded-lg hover:bg-zinc-100 transition-colors">
                        查看详情
                    </button>
                </div>
            </div>
            <div class="p-4">
                <h3 class="font-medium text-lg line-clamp-1 mb-1">${movie.Title}</h3>
                <div class="flex items-center justify-between">
                    <span class="text-zinc-400 text-sm">${movie.Year}</span>
                    ${movie.imdbRating && movie.imdbRating !== 'N/A' ? `
                    <div class="flex items-center text-yellow-400 text-sm">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-1">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                        </svg>
                        ${movie.imdbRating}
                    </div>
                    ` : ''}
                </div>
            </div>
        `;
        
        // Make card clickable
        card.addEventListener('click', (event) => {
            // Don't trigger twice if clicking the button
            if (!event.target.closest('.view-details-btn')) {
                fetchMovieDetails(movie.imdbID);
            }
        });
        
        // Add event listener to button
        card.querySelector('.view-details-btn').addEventListener('click', () => {
            fetchMovieDetails(movie.imdbID);
        });
        
        return card;
    }
    
    function createPagination() {
        const totalPages = Math.ceil(totalResults / 10);
        pagination.innerHTML = '';
        
        if (totalPages <= 1) return;
        
        // Previous button
        const prevButton = document.createElement('button');
        prevButton.className = 'pagination-button';
        prevButton.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
        `;
        prevButton.disabled = currentPage === 1;
        prevButton.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                searchMovies(currentSearch, currentPage);
            }
        });
        pagination.appendChild(prevButton);
        
        // Page numbers
        const startPage = Math.max(1, currentPage - 2);
        const endPage = Math.min(totalPages, startPage + 4);
        
        for (let i = startPage; i <= endPage; i++) {
            const pageButton = document.createElement('button');
            pageButton.className = `pagination-button ${i === currentPage ? 'active' : ''}`;
            pageButton.textContent = i;
            pageButton.addEventListener('click', () => {
                currentPage = i;
                searchMovies(currentSearch, currentPage);
            });
            pagination.appendChild(pageButton);
        }
        
        // Next button
        const nextButton = document.createElement('button');
        nextButton.className = 'pagination-button';
        nextButton.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
        `;
        nextButton.disabled = currentPage === totalPages;
        nextButton.addEventListener('click', () => {
            if (currentPage < totalPages) {
                currentPage++;
                searchMovies(currentSearch, currentPage);
            }
        });
        pagination.appendChild(nextButton);
    }
    
    function fetchMovieDetails(identifier) {
        showLoader();
        
        const isImdbId = /^tt\d+$/.test(identifier);
        const param = isImdbId ? 'i' : 't';
        
        fetch(`${BASE_URL}?apikey=${API_KEY}&${param}=${encodeURIComponent(identifier)}&plot=full`)
            .then(response => response.json())
            .then(movie => {
                hideLoader();
                
                if (movie.Response === 'True') {
                    displayMovieDetails(movie);
                } else {
                    alert('无法获取电影详情');
                }
            })
            .catch(error => {
                hideLoader();
                console.error('Error fetching movie details:', error);
                alert('获取电影详情时出错');
            });
    }
    
    function displayMovieDetails(movie) {
        // Set backdrop
        const backdropUrl = movie.Poster && movie.Poster !== 'N/A' 
            ? movie.Poster 
            : '';
        modalBackdrop.style.backgroundImage = backdropUrl ? `url(${backdropUrl})` : 'none';
        
        // Set poster
        modalPoster.src = movie.Poster && movie.Poster !== 'N/A' 
            ? movie.Poster 
            : 'https://via.placeholder.com/300x450?text=No+Poster';
        modalPoster.alt = movie.Title;
        
        // Set basic details
        modalTitle.textContent = movie.Title;
        modalYearRuntime.textContent = `${movie.Year} • ${movie.Runtime}`;
        modalRating.textContent = movie.imdbRating !== 'N/A' ? movie.imdbRating : 'N/A';
        modalRated.textContent = movie.Rated;
        
        // Set genres
        modalGenre.innerHTML = '';
        if (movie.Genre && movie.Genre !== 'N/A') {
            movie.Genre.split(', ').forEach(genre => {
                const genreSpan = document.createElement('span');
                genreSpan.className = 'px-2 py-1 rounded bg-zinc-800 text-zinc-300 text-xs font-medium';
                genreSpan.textContent = genre;
                modalGenre.appendChild(genreSpan);
            });
        }
        
        // Set other details
        modalPlot.textContent = movie.Plot !== 'N/A' ? movie.Plot : '暂无剧情介绍';
        modalDirector.textContent = movie.Director !== 'N/A' ? movie.Director : '未知';
        modalWriter.textContent = movie.Writer !== 'N/A' ? movie.Writer : '未知';
        modalActors.textContent = movie.Actors !== 'N/A' ? movie.Actors : '未知';
        modalAwards.textContent = movie.Awards !== 'N/A' ? movie.Awards : '无';
        
        // Show modal
        movieModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
    
    function showLoader() {
        loader.classList.remove('hidden');
    }
    
    function hideLoader() {
        loader.classList.add('hidden');
    }
    
    function hideSearchResults() {
        searchResultsSection.classList.add('hidden');
        popularSection.classList.remove('hidden');
    }
    
    function addSkeletonLoaders(container) {
        const count = window.innerWidth >= 1024 ? 4 : window.innerWidth >= 768 ? 3 : 2;
        
        for (let i = 0; i < count; i++) {
            const skeleton = document.createElement('div');
            skeleton.className = 'movie-skeleton';
            skeleton.innerHTML = `
                <div class="bg-zinc-800 rounded-lg aspect-[2/3] mb-3 animate-pulse"></div>
                <div class="h-5 bg-zinc-800 rounded w-3/4 mb-2 animate-pulse"></div>
                <div class="h-4 bg-zinc-800 rounded w-1/2 animate-pulse"></div>
            `;
            container.appendChild(skeleton);
        }
    }
});
