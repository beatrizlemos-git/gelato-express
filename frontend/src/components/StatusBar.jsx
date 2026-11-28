import React from 'react';

export default function StatusBar({ status }) {
  const items = [
    { label: 'MS Produtos (:3001)', online: status.produtos },
    { label: 'MS Pedidos (:3002)', online: status.pedidos }
  ];

  return (
    <div className="status-bar">
      {items.map((item) => (
        <span key={item.label} className={`badge ${item.online ? 'online' : 'offline'}`}>
          <span className="dot" />
          {item.label}: {item.online ? 'Online' : 'Offline'}
        </span>
      ))}
    </div>
  );
}
