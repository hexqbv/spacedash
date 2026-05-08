import { useState, useEffect, useCallback, useRef } from 'react';
import Navbar from './components/Navbar';
import StatsCards from './components/StatsCards';
import ISSTracker from './components/ISSTracker';
import NewsSection from './components/NewsSection';
import NewsChart from './components/NewsChart';
import SpeedChart from './components/SpeedChart';
import Chatbot from './components/Chatbot';
import { ToastProvider, useToast } from './components/ToastContext';
import { fetchISSPosition, fetchAstronauts, fetchNews } from './services/api';
import { getSavedTheme, saveTheme } from './utils/helpers';
import './styles/index.css';

function AppContent() {
  const { showToast } = useToast();
  const [theme, setTheme] = useState(getSavedTheme());
  const [activeSection, setActiveSection] = useState('dashboard');
  const [speedData, setSpeedData] = useState([]);
  const lastRefreshRef = useRef(0);
  
  // Dashboard Data
  const [issData, setIssData] = useState(null);
  const [issError, setIssError] = useState(null);
  const [astronauts, setAstronauts] = useState(null);
  const [news, setNews] = useState([]);
  const [loadingNews, setLoadingNews] = useState(false);
  const [newsError, setNewsError] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState(null);
  const [locationName, setLocationName] = useState('');

  // Apply theme on load
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    saveTheme(newTheme);
  };

  // Fetch ISS position only (called on interval and manual refresh)
  const fetchISS = useCallback(async (isManual = false) => {
    const now = Date.now();
    // Manual refresh throttle (5 seconds)
    if (isManual && now - lastRefreshRef.current < 5000) {
      showToast('Please wait before refreshing again', 'info');
      return;
    }
    if (isManual) lastRefreshRef.current = now;

    const iss = await fetchISSPosition();
    
    // Handle ISS data or error
    if (iss && !iss.error) {
      setIssData(iss);
      setIssError(null);
      if (isManual) showToast('ISS data refreshed', 'success');
    } else {
      const errorMsg = iss?.error || 'Could not connect to ISS tracking services.';
      setIssError(errorMsg);
      if (isManual) showToast(errorMsg, 'error');
    }
  }, [showToast]);

  // Load astronauts once on mount (demo data, no API call)
  useEffect(() => {
    fetchAstronauts().then(astro => {
      if (astro) setAstronauts(astro);
    });
  }, []);

  // Fetch News
  const handleFetchNews = useCallback(async (isManual = false) => {
    setLoadingNews(true);
    setNewsError(null);
    try {
      const data = await fetchNews();
      setNews(data);
      if (isManual) showToast('News refreshed', 'success');
    } catch (err) {
      setNewsError('Failed to load news. Check your API key or connection.');
      showToast('Failed to load news', 'error');
    } finally {
      setLoadingNews(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchISS();
    handleFetchNews();
    
    // Auto refresh ISS every 30 seconds (astronauts NOT included)
    const interval = setInterval(() => fetchISS(false), 30000);
    return () => clearInterval(interval);
  }, [fetchISS, handleFetchNews]);

  const filteredNews = categoryFilter 
    ? news.filter(article => article.category === categoryFilter)
    : news;

  return (
    <div className="app-container">
      <Navbar 
        theme={theme} 
        toggleTheme={toggleTheme} 
        activeSection={activeSection} 
        onNavClick={setActiveSection} 
      />

      <main className="main-content" id="dashboard">
        <StatsCards 
          issData={issData} 
          astronauts={astronauts} 
          newsCount={news.length} 
          loading={!issData && !issError}
        />

        <div className="charts-grid" id="charts">
          <NewsChart 
            news={news} 
            activeFilter={categoryFilter} 
            onFilterChange={setCategoryFilter} 
          />
          
          <div className="chart-card">
            <h4>Astronaut Distribution</h4>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px', textAlign: 'center', padding: '20px' }}>
              {astronauts ? (
                <div>
                  <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--accent)' }}>{astronauts.count}</div>
                  <div style={{ color: 'var(--text-secondary)' }}>Total Humans in Space</div>
                  {astronauts.isDemo && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '5px' }}>(Demo Data)</div>}
                </div>
              ) : (
                <div style={{ color: 'var(--text-muted)' }}>Loading...</div>
              )}
            </div>
          </div>
        </div>

        <ISSTracker 
          issData={issData} 
          astronauts={astronauts} 
          onRefresh={() => fetchISS(true)}
          loading={!issData && !issError}
          error={issError}
          theme={theme}
          onSpeedUpdate={setSpeedData}
          locationName={locationName}
          onLocationUpdate={setLocationName}
        />

        <SpeedChart data={speedData} />

        <NewsSection 
          news={filteredNews} 
          onRefresh={() => handleFetchNews(true)} 
          loading={loadingNews} 
          error={newsError}
          activeFilter={categoryFilter}
          onClearFilter={() => setCategoryFilter(null)}
        />
      </main>

      <Chatbot 
        dashboardData={{ 
          iss: { 
            ...issData, 
            speed: speedData.length > 0 ? speedData[speedData.length - 1].speed : null,
            locationName,
            trackedCount: speedData.length
          }, 
          news, 
          astronauts 
        }} 
      />
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}

export default App;
