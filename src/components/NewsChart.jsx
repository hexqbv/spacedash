import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { FaTimes } from 'react-icons/fa';

/**
 * NewsChart — Interactive Pie chart showing news distribution by category
 */
export default function NewsChart({ news, activeFilter, onFilterChange }) {
  const categoriesData = [
    { name: 'Technology', value: news.filter(n => n.category === 'technology').length },
    { name: 'Science', value: news.filter(n => n.category === 'science').length },
  ];
  
  const COLORS = ['#6c5ce7', '#00b894'];

  const handleChartClick = (data) => {
    if (data && data.name) {
      onFilterChange(data.name.toLowerCase());
    }
  };

  return (
    <div className="chart-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h4>News Distribution by Category</h4>
        {activeFilter && (
          <button 
            className="refresh-btn" 
            onClick={() => onFilterChange(null)}
            style={{ fontSize: '0.75rem', padding: '4px 8px' }}
          >
            Clear Filter: {activeFilter}
          </button>
        )}
      </div>
      
      <div style={{ height: '300px' }}>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={categoriesData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
              onClick={handleChartClick}
              style={{ cursor: 'pointer' }}
            >
              {categoriesData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[index % COLORS.length]} 
                  stroke={activeFilter === entry.name.toLowerCase() ? 'var(--text-primary)' : 'none'}
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ 
                borderRadius: '8px', 
                border: 'none', 
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                background: 'var(--bg-card)',
                color: 'var(--text-primary)'
              }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '10px' }}>
        Tip: Click a slice to filter articles
      </p>
    </div>
  );
}
