import React from 'react';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { BlockComponentProps } from '@/blockConfig';
import { PlaceholderInfo } from '@/types';

import SortableChildItem from '@/components/editor/SortableChildItem';
import Placeholder from '@/components/editor/Placeholder'; 
import { labels } from '@/locales';

export interface ContainerBlockProps {
  backgroundColor?: string;
  backgroundImageUrl?: string;
  backgroundSize?: 'cover' | 'contain' | 'auto';
  backgroundPosition?: string;
  backgroundRepeat?: 'no-repeat' | 'repeat' | 'repeat-x' | 'repeat-y';
  paddingTop?: number;
  paddingBottom?: number;
  paddingLeft?: number;
  paddingRight?: number;
  maxWidth?: string;
  minHeight?: string;
  verticalAlign?: 'start' | 'center' | 'end'; // For content alignment within the container
  horizontalAlign?: 'start' | 'center' | 'end' | 'stretch'; // For content alignment
  childBlockIds: string[]; // Managed internally
  placeholderInfo?: PlaceholderInfo | null; // Added
}

const mapAlignToCss = (align?: 'start' | 'center' | 'end' | 'stretch'): React.CSSProperties['alignItems'] | React.CSSProperties['justifyContent'] => {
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
      return 'flex-start';
  }
};

const ContainerBlock: React.FC<ContainerBlockProps & BlockComponentProps> = (combinedProps) => {
  const {
    // From ContainerBlockProps
    backgroundColor,
    backgroundImageUrl,
    backgroundSize,
    backgroundPosition,
    backgroundRepeat,
    paddingTop,
    paddingBottom,
    paddingLeft,
    paddingRight,
    maxWidth,
    minHeight,
    verticalAlign,
    horizontalAlign,
    childBlockIds,

    // From BlockComponentProps
    blockId,
    isSelected,
    placeholderInfo, // Added
  } = combinedProps;

  // childrenOfThisBlock is no longer needed as we iterate childBlockIds directly for BlockRenderer

  const containerStyle: React.CSSProperties = {
    backgroundColor: backgroundColor || 'transparent',
    backgroundImage: backgroundImageUrl ? `url(${backgroundImageUrl})` : undefined,
    backgroundSize: backgroundSize || 'auto',
    backgroundPosition: backgroundPosition || 'center center',
    backgroundRepeat: backgroundRepeat || 'no-repeat',
    paddingTop: paddingTop ? `${paddingTop}px` : undefined,
    paddingBottom: paddingBottom ? `${paddingBottom}px` : undefined,
    paddingLeft: paddingLeft ? `${paddingLeft}px` : undefined,
    paddingRight: paddingRight ? `${paddingRight}px` : undefined,
    maxWidth: maxWidth || 'none',
    minHeight: minHeight || '100px', // Default min height to make it visible
    border: isSelected ? '2px dashed #7c3aed' : '1px solid #e5e7eb',
    display: 'flex', // Using flex for alignment of children
    flexDirection: 'column', // Default to column, can be overridden by children or specific layout logic
    alignItems: mapAlignToCss(horizontalAlign) as React.CSSProperties['alignItems'],
    justifyContent: mapAlignToCss(verticalAlign) as React.CSSProperties['justifyContent'],
    boxSizing: 'border-box',
    position: 'relative', // For potential absolute positioning of children or overlays
  };

  const showPlaceholderInThisContainer = placeholderInfo && placeholderInfo.targetParentId === blockId;

  return (
    <div style={containerStyle} data-block-id={blockId} data-block-type="container">
      { (childBlockIds && childBlockIds.length > 0) || showPlaceholderInThisContainer ? (
        <SortableContext id={blockId} items={childBlockIds} strategy={verticalListSortingStrategy}>
          <div className="children-container p-4 min-h-[50px]">
            {(() => {
              const itemsToRender: React.JSX.Element[] = [];
              let placeholderHasBeenRendered = false;

              if (showPlaceholderInThisContainer) {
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
              return itemsToRender;
            })()}
          </div>
        </SortableContext>
      ) : (
        <div data-editor-hint="" className="text-center text-gray-500 py-8">{labels.containerNoChildren}</div>
      )}
    </div>
  );
};

export default ContainerBlock;
