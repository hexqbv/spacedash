// src/components/ErrorCard.jsx
import React from 'react';
import { FaExclamationTriangle, FaSyncAlt } from 'react-icons/fa';

export default function ErrorCard({ error, onRetry }) {
  return (
    <div className="error-card">
      <FaExclamationTriangle className="error-card-icon" />
      <h4>Something went wrong</h4>
      <p>{error || 'An unexpected error occurred while fetching data.'}</p>
      {onRetry && (
        <button className="refresh-btn" onClick={onRetry}>
          <FaSyncAlt /> Retry
        </button>
      )}
    </div>
  );
}
