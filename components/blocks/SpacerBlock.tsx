import React from 'react';
import { BlockComponentProps } from '@/blockConfig';

export interface SpacerBlockProps {
  height: number; // in pixels
}

const SpacerBlock: React.FC<SpacerBlockProps & BlockComponentProps> = (combinedProps) => {
  const {
    // From SpacerBlockProps
    height,

    // From BlockComponentProps
    blockId,
    isSelected,
  } = combinedProps;

  const spacerStyle: React.CSSProperties = {
    height: `${height >= 0 ? height : 20}px`, // Default to 20px if height is invalid
    width: '100%',
    backgroundColor: isSelected ? 'rgba(124, 58, 237, 0.1)' : 'transparent',
    border: isSelected ? '2px dashed #7c3aed' : '1px dashed #e5e7eb',
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: isSelected ? '#7c3aed' : '#cbd5e1',
    fontSize: '12px',
    userSelect: 'none',
  };

  return (
    <div style={spacerStyle} data-block-id={blockId} data-block-type="spacer">
      {isSelected ? `Spacer: ${height}px` : ''}
    </div>
  );
};

export default SpacerBlock;
