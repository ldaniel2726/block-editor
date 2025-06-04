import React from 'react';
import { BlockComponentProps } from '@/blockConfig';

export interface DividerBlockProps {
  color: string;
  thickness: number; // in pixels
  style: 'solid' | 'dashed' | 'dotted';
  width?: string; // e.g., '50%', '100px', defaults to 100%
  marginTop: number; // in pixels
  marginBottom: number; // in pixels
}

const DividerBlock: React.FC<DividerBlockProps & BlockComponentProps> = (combinedProps) => {
  const {
    // From DividerBlockProps
    color,
    thickness,
    style,
    width,
    marginTop,
    marginBottom,

    // From BlockComponentProps
    blockId,
    isSelected,
  } = combinedProps;

  const wrapperStyle: React.CSSProperties = {
    width: '100%',
    paddingTop: `${marginTop >= 0 ? marginTop : 0}px`,
    paddingBottom: `${marginBottom >= 0 ? marginBottom : 0}px`,
    boxSizing: 'border-box',
    border: isSelected ? '2px dashed rgba(124, 58, 237, 0.3)' : 'none',
    // Adding a little padding when selected so the dashed border doesn't overlap the divider itself too much
    paddingLeft: isSelected ? '2px' : '0px',
    paddingRight: isSelected ? '2px' : '0px',
  };

  const dividerStyle: React.CSSProperties = {
    height: `${thickness >= 1 ? thickness : 1}px`,
    width: width || '100%',
    backgroundColor: style === 'solid' ? (color || '#cccccc') : 'transparent',
    borderTop: style !== 'solid' ? `${thickness >= 1 ? thickness : 1}px ${style} ${color || '#cccccc'}` : 'none',
    margin: '0 auto', // Center the divider if width is less than 100%
  };

  return (
    <div style={wrapperStyle} data-block-id={blockId} data-block-type="divider">
      <div style={dividerStyle}></div>
      {isSelected && (
        <div style={{ fontSize: '10px', color: '#7c3aed', textAlign: 'center', userSelect: 'none', paddingTop: '2px' }}>
          Divider
        </div>
      )}
    </div>
  );
};

export default DividerBlock;
