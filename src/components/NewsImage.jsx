import React, { useState } from 'react';

/**
 * NewsImage — handles image loading errors by showing a local CSS placeholder.
 */
export default function NewsImage({ src, alt }) {
  const [error, setError] = useState(false);

  if (!src || error) {
    return (
      <div className="news-image-placeholder">
        <span>No Image Available</span>
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt={alt} 
      onError={() => setError(true)} 
    />
  );
}
