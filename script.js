const quotes = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain", category: "Focus" },
  { text: "Do not wait for the perfect moment. Take the moment and make it perfect.", author: "Unknown", category: "Courage" },
  { text: "Creativity is intelligence having fun.", author: "Albert Einstein", category: "Creativity" },
  { text: "It always seems impossible until it is done.", author: "Nelson Mandela", category: "Courage" },
  { text: "Almost everything will work again if you unplug it for a few minutes, including you.", author: "Anne Lamott", category: "Calm" },
  { text: "You can do anything, but not everything.", author: "David Allen", category: "Focus" },
  { text: "The details are not the details. They make the design.", author: "Charles Eames", category: "Creativity" },
  { text: "Act as if what you do makes a difference. It does.", author: "William James", category: "Courage" },
  { text: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci", category: "Creativity" },
  { text: "Nothing is particularly hard if you divide it into small jobs.", author: "Henry Ford", category: "Focus" },
  { text: "Within you, there is a stillness and a sanctuary to which you can retreat at any time.", author: "Hermann Hesse", category: "Calm" },
  { text: "The best way out is always through.", author: "Robert Frost", category: "Courage" },
];

const quoteTextEl = document.querySelector("#quote-text");
const quoteAuthorEl = document.querySelector("#quote-author");
const quoteCategoryEl = document.querySelector("#quote-category");
const categoryListEl = document.querySelector("#category-list");
const favoriteButtonEl = document.querySelector("#favorite-button");
const favoriteCountEl = document.querySelector("#favorite-count");
const favoritesListEl = document.querySelector("#favorites-list");
const newQuoteButtonEl = document.querySelector("#new-quote");
const copyQuoteButtonEl = document.querySelector("#copy-quote");
const shareQuoteButtonEl = document.querySelector("#share-quote");
const toastEl = document.querySelector("#toast");

const storageKey = "random-quote-generator:favorites";
const categories = ["All", ...new Set(quotes.map((quote) => quote.category))];

const loadFavorites = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(saved)
      ? saved.filter((quote) => (
        typeof quote.text === "string"
        && typeof quote.author === "string"
        && typeof quote.category === "string"
      ))
      : [];
  } catch {
    return [];
  }
};

let activeCategory = "All";
let currentQuote = quotes[Math.floor(Math.random() * quotes.length)];
let favorites = loadFavorites();
let toastTimer;

const quoteId = (quote) => `${quote.text}::${quote.author}`;
const getQuoteText = (quote) => `"${quote.text}" - ${quote.author}`;

const showToast = (message) => {
  window.clearTimeout(toastTimer);
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");
  toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), 2200);
};

const saveFavorites = () => {
  localStorage.setItem(storageKey, JSON.stringify(favorites));
};

const getPool = () => (
  activeCategory === "All"
    ? quotes
    : quotes.filter((quote) => quote.category === activeCategory)
);

const isFavorite = (quote) => favorites.some((favorite) => quoteId(favorite) === quoteId(quote));

const renderQuote = () => {
  quoteTextEl.textContent = currentQuote.text;
  quoteAuthorEl.textContent = currentQuote.author;
  quoteCategoryEl.textContent = currentQuote.category;

  const saved = isFavorite(currentQuote);
  favoriteButtonEl.classList.toggle("is-saved", saved);
  favoriteButtonEl.setAttribute("aria-label", saved ? "Remove quote from favorites" : "Save quote to favorites");
  favoriteButtonEl.title = saved ? "Remove favorite" : "Save favorite";
  favoriteButtonEl.querySelector("span").textContent = saved ? "★" : "☆";
};

const renderCategories = () => {
  categoryListEl.replaceChildren();

  categories.forEach((category) => {
    const count = category === "All" ? quotes.length : quotes.filter((quote) => quote.category === category).length;
    const button = document.createElement("button");
    const countEl = document.createElement("span");

    button.className = "category-option";
    button.type = "button";
    button.dataset.category = category;
    button.setAttribute("role", "option");
    button.setAttribute("aria-selected", category === activeCategory);
    button.classList.toggle("is-active", category === activeCategory);
    button.append(category);

    countEl.textContent = count;
    button.append(countEl);
    categoryListEl.append(button);
  });
};

const renderFavorites = () => {
  favoriteCountEl.textContent = `${favorites.length} saved`;
  favoritesListEl.replaceChildren();

  if (!favorites.length) {
    const emptyState = document.createElement("p");
    emptyState.className = "empty-state";
    emptyState.textContent = "Saved quotes will appear here.";
    favoritesListEl.append(emptyState);
    return;
  }

  favorites.forEach((quote) => {
    const button = document.createElement("button");
    const textEl = document.createElement("strong");
    const authorEl = document.createElement("span");

    button.className = "favorite-item";
    button.type = "button";
    button.dataset.quoteId = quoteId(quote);
    textEl.textContent = quote.text;
    authorEl.textContent = quote.author;

    button.append(textEl, authorEl);
    favoritesListEl.append(button);
  });
};

const render = () => {
  renderQuote();
  renderCategories();
  renderFavorites();
};

const pickRandomQuote = () => {
  const pool = getPool();
  const availableQuotes = pool.length > 1
    ? pool.filter((quote) => quoteId(quote) !== quoteId(currentQuote))
    : pool;
  const nextIndex = Math.floor(Math.random() * availableQuotes.length);
  currentQuote = availableQuotes[nextIndex];
  renderQuote();
};

const toggleFavorite = () => {
  if (isFavorite(currentQuote)) {
    favorites = favorites.filter((quote) => quoteId(quote) !== quoteId(currentQuote));
    showToast("Removed from favorites");
  } else {
    favorites = [currentQuote, ...favorites];
    showToast("Saved to favorites");
  }

  saveFavorites();
  render();
};

const copyQuote = async () => {
  try {
    await navigator.clipboard.writeText(getQuoteText(currentQuote));
    showToast("Quote copied");
  } catch {
    showToast("Copy is unavailable in this browser");
  }
};

const shareQuote = async () => {
  const shareData = {
    title: "Random Quote Generator",
    text: getQuoteText(currentQuote),
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }

  await copyQuote();
};

categoryListEl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  activeCategory = button.dataset.category;
  pickRandomQuote();
  renderCategories();
});

favoritesListEl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-quote-id]");
  if (!button) return;

  const selectedQuote = favorites.find((quote) => quoteId(quote) === button.dataset.quoteId);
  if (!selectedQuote) return;

  activeCategory = "All";
  currentQuote = selectedQuote;
  render();
});

newQuoteButtonEl.addEventListener("click", pickRandomQuote);
favoriteButtonEl.addEventListener("click", toggleFavorite);
copyQuoteButtonEl.addEventListener("click", copyQuote);
shareQuoteButtonEl.addEventListener("click", shareQuote);

document.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() === "n") pickRandomQuote();
});

render();
