import React from 'react';
import { BlockComponentProps } from '@/blockConfig';
// BlockInstance and getBlockConfigByType are no longer directly used here.
// If specific types are needed from the store in the future, they can be re-imported.

export interface GridBlockProps {
  id: string; // Block instance ID
  columns: number;
  gap: number;
  verticalAlign: 'start' | 'center' | 'end';
  horizontalAlign: 'start' | 'center' | 'end' | 'stretch';
  childBlockIds: string[]; // IDs of child blocks, to be resolved by EditorCanvas
  children?: React.ReactNode; // Rendered child components, passed by EditorCanvas
}

const GridBlock: React.FC<GridBlockProps & BlockComponentProps> = ({ 
  // GridBlockProps (id is part of these, but we'll use blockId from BlockComponentProps for consistency)
  columns = 2,
  gap = 16, 
  verticalAlign = 'start',
  horizontalAlign = 'stretch',
  childBlockIds = [],
  children, // Rendered children passed from EditorCanvas

  // BlockComponentProps
  blockId, // Use this for data-block-id
  isSelected
}) => {
  // In a real scenario, we'd fetch the actual child BlockInstance objects using their IDs
  // from the global block store (useBlockEditorStore)
  // For now, this is a placeholder to illustrate structure.
  // const { blocks } = useBlockEditorStore();
  // const childBlocks = blocks.filter(b => childBlockIds.includes(b.id));

  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: `repeat(${columns}, 1fr)`,
    gap: `${gap}px`,
    alignItems: verticalAlign,
    justifyItems: horizontalAlign,
    padding: `${gap / 2}px`, // Add some padding for visual clarity
    minHeight: '100px', // Ensure the grid has some height even when empty in editor
    border: isSelected ? '2px dashed #7c3aed' : '1px dashed #ccc', // Conditional border for selection
    boxSizing: 'border-box', // Ensure border doesn't change element size
  };

  return (
    <div style={gridStyle} data-block-id={blockId} data-block-type="grid">
      {children}
      {!children && childBlockIds.length === 0 && (
        <div 
          className="col-span-full text-center text-gray-400 p-4 border border-dashed border-gray-300 rounded-md flex items-center justify-center"
          style={{ gridColumn: `span ${columns}` }} // Ensure placeholder spans all columns
        >
          Empty Grid: Drag blocks here or add new ones.
        </div>
      )}
      {/* If children are provided, they will be rendered here. 
          If no children are provided AND childBlockIds is empty, the placeholder is shown.
          If childBlockIds has items but children is not yet populated (e.g. during initial load or complex state update),
          it might appear empty until EditorCanvas provides the children. */}
    </div>
  );
};

export default GridBlock;
