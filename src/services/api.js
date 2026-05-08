/**
 * API Service - handles all external API calls with reliability and caching.
 */

// Global state for throttling
let lastISSPosition = null;
let lastISSFetchTime = 0;
const ISS_THROTTLE_MS = 20000; // 20 seconds

let lastNewsData = null;
let lastNewsFetchTime = 0;
const NEWS_THROTTLE_MS = 60000; // 60 seconds

/**
 * fetchISSPosition
 * Primary: N2YO (via local dev proxy /api/n2yo to avoid CORS)
 */
export async function fetchISSPosition() {
  const apiKey = import.meta.env.VITE_N2YO_API_KEY;
  console.log("N2YO key loaded:", apiKey ? "yes" : "no");
  
  // Guard against missing or placeholder key
  if (!apiKey || apiKey === 'your_n2yo_api_key_here') {
    return { error: 'N2YO API key missing or invalid. Add a real VITE_N2YO_API_KEY in .env' };
  }

  // Throttling logic
  const now = Date.now();
  if (lastISSPosition && (now - lastISSFetchTime < ISS_THROTTLE_MS)) {
    return lastISSPosition;
  }

  const url = `/api/n2yo/rest/v1/satellite/positions/25544/28.6139/77.2090/0/1/&apiKey=${apiKey}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`N2YO API responded with ${response.status}`);
    const data = await response.json();
    
    if (data && data.positions && data.positions.length > 0) {
      const pos = data.positions[0];
      const normalized = {
        latitude: pos.satlatitude,
        longitude: pos.satlongitude,
        timestamp: pos.timestamp,
        isPrimary: true
      };
      
      lastISSPosition = normalized;
      lastISSFetchTime = now;
      return normalized;
    }
    throw new Error('Invalid data format from N2YO');
  } catch (error) {
    console.error('ISS Fetch Error:', error);
    return lastISSPosition || { error: 'ISS data unavailable right now' };
  }
}

/**
 * fetchAstronauts
 * Returns demo astronaut data directly. The public astronaut API (open-notify.org)
 * is unreliable and causes ERR_CONNECTION_REFUSED, so we use static demo data.
 */
export async function fetchAstronauts() {
  return {
    count: 7,
    people: [
      { name: "Demo Astronaut 1", craft: "ISS" },
      { name: "Demo Astronaut 2", craft: "ISS" },
      { name: "Demo Astronaut 3", craft: "ISS" },
      { name: "Demo Astronaut 4", craft: "ISS" },
      { name: "Demo Astronaut 5", craft: "ISS" },
      { name: "Demo Astronaut 6", craft: "ISS" },
      { name: "Demo Astronaut 7", craft: "ISS" },
    ],
    error: null,
    isDemoData: true,
    message: "Demo astronaut data used because the public astronaut API is unavailable.",
  };
}

/**
 * fetchNews
 * Fetches from NewsData.io with 15-minute caching and robust normalization.
 */
const NEWS_CACHE_KEY = 'newsdata_cache_v1';
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

const SAMPLE_NEWS = [
  { title: "NASA's Webb Telescope Captures Stunning New Images", source: "SpaceNews", author: "Dr. Elena Smith", date: new Date().toISOString(), image: "", description: "The James Webb Space Telescope continues to unveil the mysteries of the deep universe.", url: "#", category: "science" },
  { title: "SpaceX Successfully Launches Latest Starlink Fleet", source: "TechCrunch", author: "John Doe", date: new Date().toISOString(), image: "", description: "Another batch of satellites joins the global broadband constellation.", url: "#", category: "technology" },
  { title: "Scientists Discover Water Ice in Deep Lunar Craters", source: "Science Daily", author: "Jane Roe", date: new Date().toISOString(), image: "", description: "New findings suggest significantly more water on the Moon than previously thought.", url: "#", category: "science" },
  { title: "New Quantum Computer Reaches Massive Stability Milestone", source: "Wired", author: "Alice Chen", date: new Date().toISOString(), image: "", description: "A major step forward in the race for practical quantum computation.", url: "#", category: "technology" },
  { title: "Mars Rover Perseverance Finds Organic Molecule Clues", source: "Phys.org", author: "Bob Vance", date: new Date().toISOString(), image: "", description: "Interesting geological samples point toward a complex past on the Red Planet.", url: "#", category: "science" },
  { title: "AI Model Breakthrough: More Efficient Language Processing", source: "The Verge", author: "Sarah Connor", date: new Date().toISOString(), image: "", description: "A new architecture reduces power consumption by 40% for large models.", url: "#", category: "technology" },
  { title: "First Direct Image of a Supermassive Black Hole Jet", source: "Nature", author: "Tim Berners", date: new Date().toISOString(), image: "", description: "High-resolution radio observations reveal the powerful jets in detail.", url: "#", category: "science" },
  { title: "Next-Gen Solid State Batteries Enter Testing Phase", source: "Reuters", author: "Mike Ross", date: new Date().toISOString(), image: "", description: "Potential for doubling electric vehicle range with improved safety features.", url: "#", category: "technology" },
  { title: "Global Ozone Layer Continues Steady Recovery", source: "BBC News", author: "Lisa Simpson", date: new Date().toISOString(), image: "", description: "Long-term monitoring shows the success of the Montreal Protocol continues.", url: "#", category: "science" },
  { title: "New Encryption Standard Designed to Resist Quantum Attacks", source: "CNET", author: "Harvey Specter", date: new Date().toISOString(), image: "", description: "Security experts finalize algorithms for the post-quantum era.", url: "#", category: "technology" }
];

export async function fetchNews() {
  const now = Date.now();
  
  // 1. Check in-memory throttle
  if (lastNewsData && (now - lastNewsFetchTime < NEWS_THROTTLE_MS)) {
    return lastNewsData;
  }

  // 2. Check localStorage cache
  const cached = localStorage.getItem(NEWS_CACHE_KEY);
  if (cached) {
    try {
      const { data, timestamp, isError } = JSON.parse(cached);
      if (now - timestamp < CACHE_DURATION) {
        if (!isError) {
          lastNewsData = data;
          lastNewsFetchTime = now;
          return data;
        }
      }
    } catch (e) {
      localStorage.removeItem(NEWS_CACHE_KEY);
    }
  }

  const apiKey = import.meta.env.VITE_NEWSDATA_API_KEY;
  if (!apiKey || apiKey === 'your_newsdata_api_key_here') {
    return { error: 'NewsData API key missing. Add VITE_NEWSDATA_API_KEY in .env and restart npm run dev.' };
  }

  const categories = ['technology', 'science'];
  const baseUrl = 'https://newsdata.io/api/1/latest';
  
  try {
    const fetchCategory = async (category) => {
      const url = `${baseUrl}?apikey=${apiKey}&country=in&language=en&category=${category}&size=5`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`NewsData error ${response.status}`);
      const data = await response.json();
      
      return (data.results || []).map(article => ({
        title: article.title || "No title",
        source: article.source_name || "Unknown Source",
        author: article.creator?.[0] || "Unknown Author",
        date: article.pubDate || new Date().toISOString(),
        image: article.image_url || "",
        description: article.description || "No description available",
        url: article.link || "#",
        category: category
      }));
    };

    const results = await Promise.all(categories.map(fetchCategory));
    const allArticles = results.flat();
    allArticles.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Save to cache
    localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify({
      data: allArticles,
      timestamp: now,
      isError: false
    }));

    lastNewsData = allArticles;
    lastNewsFetchTime = now;
    return allArticles;
  } catch (error) {
    console.error('NewsData Fetch Error:', error);
    
    // If cache exists but is expired, we still return it on error rather than falling back to samples immediately
    const staleCache = localStorage.getItem(NEWS_CACHE_KEY);
    if (staleCache) {
      const { data } = JSON.parse(staleCache);
      return data;
    }

    // Otherwise, return samples so the dashboard isn't empty
    return SAMPLE_NEWS;
  }
}
