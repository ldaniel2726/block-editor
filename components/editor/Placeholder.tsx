import React from 'react';

interface PlaceholderProps {
  height?: number;
  label?: string;
}

const Placeholder: React.FC<PlaceholderProps> = ({ height = 50, label = 'Drop here' }) => {
  return (
    <div
      style={{
        height: `${height}px`,
        width: '100%',
        backgroundColor: 'rgba(0, 123, 255, 0.08)',
        border: '2px dashed rgba(0, 123, 255, 0.4)',
        borderRadius: '4px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'rgba(0, 123, 255, 0.7)',
        fontSize: '0.9rem',
        margin: '4px 0',
      }}
    >
      {label}
    </div>
  );
};

export default Placeholder;
