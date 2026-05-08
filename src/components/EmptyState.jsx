// src/components/EmptyState.jsx
import React from 'react';
import { FaInbox } from 'react-icons/fa';

export default function EmptyState({ message, icon: Icon = FaInbox, action }) {
  return (
    <div className="empty-state">
      <Icon className="empty-state-icon" />
      <p>{message || 'No data available'}</p>
      {action && (
        <button className="btn-primary" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  );
}
