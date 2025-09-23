// script.js

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const movieContainer = document.getElementById("movieContainer");
const statusEl = document.getElementById("status");
const modalEl = document.getElementById("movieModal");
const modalBgEl = document.querySelector(".modal-bg");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const modalPoster = document.getElementById("modalPoster");
const modalTitle = document.getElementById("modalTitle");
const modalPlot = document.getElementById("modalPlot");
const modalGenre = document.getElementById("modalGenre");
const modalReleased = document.getElementById("modalReleased");
const modalRating = document.getElementById("modalRating");
const modalActors = document.getElementById("modalActors");
const modalDirector = document.getElementById("modalDirector");

async function searchMovies(query) {
  if (!query) return [];
  const url = `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(
    query
  )}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Network error");
  const data = await res.json();
  if (data.Response === "False") return [];
  return data.Search;
}

function clearResults() {
  movieContainer.innerHTML = "";
}

function showStatus(msg) {
  statusEl.textContent = msg || "";
}

function createCard(movie) {
  const poster =
    movie.Poster !== "N/A"
      ? movie.Poster
      : "https://via.placeholder.com/300x450?text=No+Image";

  const card = document.createElement("div");
  card.className = "movie-card";
  card.innerHTML = `
    <img src="${poster}" alt="${movie.Title}" />
    <h3>${movie.Title}</h3>
    <p>${movie.Year} • ${movie.Type}</p>
  `;
  card.addEventListener("click", () => openMovieModal(movie.imdbID, poster));
  return card;
}

async function handleSearch() {
  const q = searchInput.value.trim();
  clearResults();
  showStatus("");

  if (!q) {
    showStatus("Please enter a movie title.");
    return;
  }

  searchBtn.disabled = true;
  showStatus("Searching...");

  try {
    const movies = await searchMovies(q);
    if (!movies.length) {
      showStatus("No movies found.");
    } else {
      showStatus(`Found ${movies.length} movies`);
      movies.forEach((m) => movieContainer.appendChild(createCard(m)));
    }
  } catch (err) {
    console.error(err);
    showStatus("Error searching movies. Try again.");
  } finally {
    searchBtn.disabled = false;
  }
}

async function fetchMovieDetailsById(imdbID) {
  const url = `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&i=${encodeURIComponent(
    imdbID
  )}&plot=full`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Network error");
  const data = await res.json();
  if (data.Response === "False")
    throw new Error(data.Error || "Movie not found");
  return data;
}

function setModalBgImage(url) {
  modalBgEl.style.backgroundImage = `url('${url}')`;
}

function openMovieModal(imdbID, fallbackPoster) {
  showStatus("");
  modalEl.setAttribute("aria-hidden", "false");
  modalEl.classList.add("open");
  document.body.style.overflow = "hidden";

  // Loading state
  modalTitle.textContent = "Loading...";
  modalPlot.textContent = "";
  modalGenre.textContent = "";
  modalReleased.textContent = "";
  modalRating.textContent = "";
  modalActors.textContent = "";
  modalDirector.textContent = "";
  const placeholder = "https://via.placeholder.com/600x900?text=No+Image";
  modalPoster.src = fallbackPoster || placeholder;
  setModalBgImage(fallbackPoster || placeholder);

  fetchMovieDetailsById(imdbID)
    .then((data) => {
      const poster =
        data.Poster && data.Poster !== "N/A" ? data.Poster : placeholder;
      modalPoster.src = poster;
      setModalBgImage(poster);
      modalTitle.textContent = `${data.Title} (${data.Year})`;
      modalPlot.textContent =
        data.Plot && data.Plot !== "N/A" ? data.Plot : "Plot not available.";
      modalGenre.textContent = data.Genre || "-";
      modalReleased.textContent = data.Released || "-";
      modalRating.textContent =
        data.imdbRating && data.imdbRating !== "N/A"
          ? `${data.imdbRating}/10`
          : "-";
      modalActors.textContent = data.Actors || "-";
      modalDirector.textContent = data.Director || "-";
    })
    .catch((err) => {
      console.error(err);
      modalTitle.textContent = "Unable to load details";
      modalPlot.textContent = "Please try again later.";
    });
}

function closeMovieModal() {
  modalEl.classList.remove("open");
  modalEl.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

searchBtn.addEventListener("click", handleSearch);
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleSearch();
});

modalCloseBtn.addEventListener("click", closeMovieModal);
modalEl.addEventListener("click", (e) => {
  if (
    e.target.classList.contains("modal-backdrop") ||
    e.target.hasAttribute("data-close")
  ) {
    closeMovieModal();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modalEl.classList.contains("open")) {
    closeMovieModal();
  }
});

// Load 6 popular movies on homepage
async function loadPopularMovies() {
  const popularIds = [
    "tt1375666", // Inception
    "tt4154796", // Avengers: Endgame
    "tt0848228", // The Avengers
    "tt2488496", // Star Wars: The Force Awakens
    "tt1877830", // The Batman
    "tt10872600", // Spider-Man: No Way Home
    // Telugu additions
    "tt8178634", // RRR
    "tt4849438", // Baahubali 2: The Conclusion
    "tt9389998", // Pushpa: The Rise - Part 1
    "tt7294534", // Arjun Reddy
    // Bollywood additions
    "tt5074352", // Dangal
    "tt1187043", // 3 Idiots
    "tt2338151", // PK
    "tt3863552", // Bajrangi Bhaijaan
    "tt2395469", // Gully Boy
    "tt8108198" // Andhadhun
  ];
  try {
    clearResults();
    showStatus("Popular movies");
    const movies = await Promise.all(
      popularIds.map((id) => fetchMovieDetailsById(id).catch(() => null))
    );
    movies
      .filter(Boolean)
      .forEach((m) => movieContainer.appendChild(createCard(m)));
  } catch (e) {
    console.error(e);
  }
}

document.addEventListener("DOMContentLoaded", loadPopularMovies);
