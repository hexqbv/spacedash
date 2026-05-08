import { useState, useMemo } from 'react';
import { FaNewspaper, FaSyncAlt, FaSearch, FaSortAmountDown, FaSortAmountUp, FaTimes, FaInbox } from 'react-icons/fa';
import { formatDate } from '../utils/helpers';
import Skeleton from './Skeleton';
import ErrorCard from './ErrorCard';
import EmptyState from './EmptyState';
import NewsImage from './NewsImage';

/**
 * NewsSection — displays articles with search, sort, and skeletons
 */
export default function NewsSection({ news, onRefresh, loading, error, activeFilter, onClearFilter }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date'); // 'date' or 'source'
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc' or 'desc'



  // Filter and Sort Logic
  const filteredAndSortedNews = useMemo(() => {
    let result = [...news];

    // Search
    if (searchTerm) {
      const lowSearch = searchTerm.toLowerCase();
      result = result.filter(article => 
        (article.title && article.title.toLowerCase().includes(lowSearch)) ||
        (article.source && article.source.toLowerCase().includes(lowSearch)) ||
        (article.description && article.description.toLowerCase().includes(lowSearch))
      );
    }

    // Sort
    result.sort((a, b) => {
      let valA, valB;
      if (sortBy === 'date') {
        valA = new Date(a.date || 0);
        valB = new Date(b.date || 0);
      } else {
        valA = (a.source || '').toLowerCase();
        valB = (b.source || '').toLowerCase();
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [news, searchTerm, sortBy, sortOrder]);

  const toggleSortOrder = () => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');

  return (
    <div className="card" id="news">
      <div className="card-header" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '15px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>
            <FaNewspaper style={{ color: 'var(--accent)' }} /> Latest Space & Tech News
            {activeFilter && (
              <span className="filter-badge">
                {activeFilter}
                <FaTimes style={{ marginLeft: '5px', cursor: 'pointer' }} onClick={onClearFilter} />
              </span>
            )}
          </h3>
          <button className="refresh-btn" onClick={onRefresh} disabled={loading}>
            <span className={loading ? 'spinning' : ''}>🔄</span> Refresh
          </button>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <FaSearch style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search news..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div style={{ display: 'flex', gap: '5px' }}>
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="date">Sort by Date</option>
              <option value="source">Sort by Source</option>
            </select>
            <button 
              onClick={toggleSortOrder}
              className="refresh-btn"
              style={{ padding: '8px' }}
              title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
            >
              {sortOrder === 'asc' ? <FaSortAmountUp /> : <FaSortAmountDown />}
            </button>
          </div>
        </div>
      </div>

      <div className="card-body">
        {error ? (
          <ErrorCard error={error} onRetry={onRefresh} />
        ) : loading && news.length === 0 ? (
          <div className="news-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="news-card">
                <Skeleton height="180px" borderRadius="var(--radius-sm) var(--radius-sm) 0 0" />
                <div className="news-body">
                  <Skeleton height="24px" width="80%" />
                  <Skeleton height="16px" width="100%" />
                  <Skeleton height="16px" width="100%" />
                  <Skeleton height="32px" width="40%" style={{ marginTop: '10px' }} />
                </div>
              </div>
            ))}
          </div>
        ) : filteredAndSortedNews.length > 0 ? (
          <div className="news-grid">
            {filteredAndSortedNews.map((article, index) => (
              <div className="news-card" key={index}>
                <div style={{ position: 'relative' }}>
                  <NewsImage
                    src={article.image}
                    alt={article.title}
                  />
                  <span className="category-tag">{article.category}</span>
                </div>
                <div className="news-body">
                  <h4>{article.title}</h4>
                  <p>{article.description}</p>
                  <div className="news-meta">
                    <span>{article.source} • {formatDate(article.date)}</span>
                    <a href={article.url} target="_blank" rel="noopener noreferrer" className="btn-text">
                      Read More
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState 
            message={searchTerm ? "No news articles found matching your search." : "No news articles available."}
            icon={FaInbox}
          />
        )}
      </div>
    </div>
  );
}

