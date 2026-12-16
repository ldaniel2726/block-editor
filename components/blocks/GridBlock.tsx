import { localize } from '@/locales';
import { SortableContext, rectSortingStrategy } from '@dnd-kit/sortable';
import SortableChildItem from '@/components/editor/SortableChildItem';
import { useEditorSettingsStore } from '@/store/useEditorSettingsStore';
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
  const preview = useEditorSettingsStore(state => state.isPreviewMode);

  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: `repeat(${columns}, 1fr)`,
    gap: `${gap}px`,
    alignItems: verticalAlign,
    justifyItems: horizontalAlign,
    padding: `${gap / 2}px`, // Add some padding for visual clarity
    minHeight: '100px', // Ensure the grid has some height even when empty in editor
    border: preview ? 'none' : isSelected ? '2px dashed #7c3aed' : '1px dashed #ccc', // Conditional border for selection
    boxSizing: 'border-box', // Ensure border doesn't change element size
  };

  return (
    <div style={gridStyle} data-block-id={blockId} data-block-type="grid">
      {children ?? (childBlockIds.length > 0 ? (
        <SortableContext items={childBlockIds} id={blockId} strategy={rectSortingStrategy}>
          {childBlockIds.map(id => <SortableChildItem key={id} blockId={id} />)}
        </SortableContext>
      ) : !preview && (
        <div className="col-span-full p-4 text-center text-gray-500">{localize('Húzz ide egy blokkot.', 'Drag a block here.')}</div>
      ))}
    </div>
  );
};

export default GridBlock;
