import React from 'react';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { BlockComponentProps } from '@/blockConfig';
import SortableChildItem from '@/components/editor/SortableChildItem';
import Placeholder from '@/components/editor/Placeholder'; // Added
import { labels } from '@/locales'; // Added import
import { PlaceholderInfo } from '@/types'; // Imported from centralized types

// Props specific to this block
export interface ColumnsBlockProps {
  columns: number;
  gap: number;
  verticalAlign?: 'start' | 'center' | 'end' | 'stretch';
  childBlockIds: string[]; // Managed internally
  placeholderInfo?: PlaceholderInfo | null; // Added
}

const mapVerticalAlignToCss = (align?: 'start' | 'center' | 'end' | 'stretch'): React.CSSProperties['alignItems'] => {
  switch (align) {
    case 'start':
      return 'flex-start';
    case 'end':
      return 'flex-end';
    case 'center':
      return 'center';
    case 'stretch':
      return 'stretch';
    default:
      return 'flex-start'; // Default value
  }
};

// The actual component
const ColumnsBlock: React.FC<ColumnsBlockProps & BlockComponentProps> = (combinedProps) => {
  // Destructure with a default for columns right at the source
  const { 
    columns = 2, // Ensure columns defaults to 2 if not provided or undefined
    gap,
    verticalAlign,
    childBlockIds,
    blockId,
    isSelected,
    placeholderInfo // Added
  } = combinedProps;
  console.log('[ColumnsBlock] Effective props.columns:', columns); // Log effective columns prop

  const columnStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: `repeat(${columns > 0 ? columns : 1}, 1fr)`,
    gap: `${gap >= 0 ? gap : 0}px`,
    alignItems: mapVerticalAlignToCss(verticalAlign),
    border: isSelected ? '2px dashed #7c3aed' : '1px solid #e5e7eb',
    padding: '10px',
    minHeight: '100px', // So it's visible when empty
    backgroundColor: isSelected ? '#f5f3ff' : 'transparent',
  };

    // The parent div with `display: grid` and `gridTemplateColumns` will handle the column layout.
  // Children are rendered as a flat list within SortableContext.
  const showPlaceholderInThisBlock = placeholderInfo && placeholderInfo.targetParentId === blockId;

  return (
    <div style={columnStyle} data-block-id={blockId} data-block-type="columns">
      {(childBlockIds && childBlockIds.length > 0) || showPlaceholderInThisBlock ? (
        <SortableContext id={blockId} items={childBlockIds} strategy={verticalListSortingStrategy}>
          {(() => {
            const itemsToRender: React.JSX.Element[] = [];
            let placeholderHasBeenRendered = false;

            if (showPlaceholderInThisBlock) {
              if (childBlockIds.length === 0) {
                itemsToRender.push(
                  <Placeholder key={`placeholder-empty-${blockId}`} height={placeholderInfo.placeholderHeight} />
                );
                placeholderHasBeenRendered = true;
              } else {
                childBlockIds.forEach(childId => {
                  if (!placeholderHasBeenRendered && placeholderInfo.insertBeforeBlockId === childId) {
                    itemsToRender.push(
                      <Placeholder key={`placeholder-before-${childId}`} height={placeholderInfo.placeholderHeight} />
                    );
                    placeholderHasBeenRendered = true;
                  }
                  itemsToRender.push(
                    <SortableChildItem key={childId} blockId={childId} placeholderInfo={placeholderInfo} />
                  );
                });
                if (!placeholderHasBeenRendered) {
                  itemsToRender.push(
                    <Placeholder key={`placeholder-append-${blockId}`} height={placeholderInfo.placeholderHeight} />
                  );
                }
              }
            } else {
              childBlockIds.forEach(childId => {
                itemsToRender.push(
                  <SortableChildItem key={childId} blockId={childId} placeholderInfo={placeholderInfo} />
                );
              });
            }
            // Each item rendered here will naturally flow into the CSS grid defined by columnStyle
            return itemsToRender;
          })()}
        </SortableContext>
      ) : (
        <div style={{ gridColumn: `span ${columns > 0 ? columns : 1}` }}>
          <div data-editor-hint="" className="text-center text-gray-500 py-8 col-span-full">{labels.columnsNoChildren}</div>
        </div>
      )}
    </div>
  );
};

export default ColumnsBlock;
