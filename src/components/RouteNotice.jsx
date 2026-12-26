import React from 'react';

export default function RouteNotice({ title, children }) {
  return (
    <div role="note" style={{ background: '#fff7e6', border: '1px solid #f0c36d', borderInlineStart: '4px solid #d9822b', borderRadius: 'var(--radius)', padding: '16px 20px', color: '#5c3a0a', lineHeight: 1.65 }}>
      {title && <strong style={{ display: 'block', marginBottom: 6, color: '#8a4b08' }}>{title}</strong>}
      {children}
    </div>
  );
}
