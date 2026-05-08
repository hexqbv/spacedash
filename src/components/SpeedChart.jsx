import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import { formatTimestamp } from '../utils/helpers';
import Skeleton from './Skeleton';
import EmptyState from './EmptyState';
import { FaChartLine } from 'react-icons/fa';

/**
 * SpeedChart — displays the last 30 ISS speed measurements.
 * Expects data as [{ timestamp: number, speed: number }]
 */
export default function SpeedChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="chart-card" id="speed-chart">
        <h4>ISS Speed Over Time</h4>
        <div style={{ padding: '40px' }}>
          <Skeleton height="200px" />
        </div>
      </div>
    );
  }

  if (data.length < 5) {
    return (
      <div className="chart-card" id="speed-chart">
        <h4>ISS Speed Over Time</h4>
        <EmptyState 
          message="Collecting speed data... Need at least 5 data points to show trend." 
          icon={FaChartLine}
        />
      </div>
    );
  }

  // Transform data for recharts
  const chartData = data.map(item => ({
    time: formatTimestamp(Math.floor(item.timestamp / 1000)), // convert ms to seconds
    speed: Number(item.speed.toFixed(2))
  }));

  return (
    <div className="chart-card" id="speed-chart">
      <h4>ISS Speed Over Time</h4>
      <div style={{ height: '300px' }}>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="time" tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} />
            <YAxis 
              label={{ value: 'km/h', angle: -90, position: 'insideLeft', fill: 'var(--text-secondary)' }} 
              tick={{ fill: 'var(--text-secondary)' }}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-md)',
                background: 'var(--bg-card)',
                color: 'var(--text-primary)'
              }}
            />
            <Legend />
            <Line type="monotone" dataKey="speed" name="Speed (km/h)" stroke="var(--accent)" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
