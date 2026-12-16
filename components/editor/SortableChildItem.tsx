import { localize } from '@/locales';
import React from 'react';
import { useBlockEditorStore, getBlockConfigByType } from '@/store/useBlockEditorStore'; // Removed BlockInstance, storeUpdateBlockProps
import { useEditorSettingsStore } from '@/store/useEditorSettingsStore';
import { useSortable } from '@dnd-kit/sortable'; // Removed SortableContext, verticalListSortingStrategy
import { CSS } from '@dnd-kit/utilities';
import { duplicate } from '@/store/duplicate';
import { Copy, GripVertical, Trash2 } from 'lucide-react';
import { PlaceholderInfo } from '@/types'; // Imported from centralized types

interface SortableChildItemProps {
  blockId: string;
  placeholderInfo?: PlaceholderInfo | null; // Make optional, as not all items need it directly
}

const SortableChildItem: React.FC<SortableChildItemProps> = ({ blockId, placeholderInfo }) => {
  // Call hooks unconditionally at the top
  const { selectBlock, selectedBlockId, removeBlock, blocks: allBlocksFromStore } = useBlockEditorStore();
  const { isPreviewMode } = useEditorSettingsStore();
  
  // Find the block. It might be undefined initially or if blockId is invalid.
  const block = allBlocksFromStore.find(b => b.id === blockId);

  // Setup useSortable. If block is undefined, provide default/disabled values or handle accordingly.
  // dnd-kit's useSortable needs a stable id. If blockId can change or be invalid, 
  // ensure useSortable is robust or conditionally rendered (though the hook itself must be top-level).
  // For now, we assume blockId is valid for an existing item if this component renders.
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: blockId, // Use blockId directly as it's stable for this instance
    data: {
      blockId: block?.id, // block might be undefined here if not found yet
      parentId: block?.parentId,
      isParentContainer: block ? ['grid', 'container', 'columns'].includes(block.type) : false,
      childIds: block && ['grid', 'container', 'columns'].includes(block.type) && block.props.childBlockIds ? block.props.childBlockIds : undefined
    },
    disabled: !block, // Disable sorting if block is not found
  });

  // Early return if block is not found (after hooks)
  if (!block) {
    console.error(`[SortableChildItem] Block with id "${blockId}" not found.`);
    // Render a minimal div that can still be part of the sortable context if needed, or just an error.
    // If setNodeRef is used, it should be on a DOM element.
    return (
      <div ref={setNodeRef} style={{transition, transform: CSS.Transform.toString(transform)}} {...attributes} {...listeners} className="border-red-500 p-4 text-xs">
        Error: Block not found (id: {blockId})
      </div>
    );
  }

  // Now 'block' is guaranteed to exist for the rest of the component logic
  const blockConfig = getBlockConfigByType(block.type);

  // 4. Early return if blockConfig is not found (after useSortable so dnd-kit doesn't break)
  if (!blockConfig) {
    return (
      <div ref={setNodeRef} style={{ transition, transform: CSS.Transform.toString(transform) }} {...attributes} {...listeners} className="border-red-500 p-4 text-xs">
        Unknown block type: {block.type}
      </div>
    );
  }

  const baseStyle: React.CSSProperties = {
    transition,
    position: 'relative',
    cursor: isDragging ? 'grabbing' : 'grab',
    border: selectedBlockId === block.id ? '2px solid #3b82f6' : isDragging ? '2px dashed #9ca3af' : '1px solid transparent',
    padding: '4px',
    margin: '2px 0',
    borderRadius: '4px',
    backgroundColor: selectedBlockId === block.id ? '#eff6ff' : 'transparent',
  };

  const dynamicStyles: React.CSSProperties = {
    ...transform ? { transform: CSS.Transform.toString(transform) } : {},
    opacity: isDragging ? 0.5 : 1,
  };

  const combinedStyles = { ...baseStyle, ...dynamicStyles };
  const BlockComponent = blockConfig.render;

  // Removed the 'renderedChildren' logic as it's no longer used here.

  if (isPreviewMode) {
    return <BlockComponent {...block.props} blockId={block.id} isSelected={false} placeholderInfo={placeholderInfo} />;
  }

  return (
    <div 
      ref={setNodeRef} 
      style={combinedStyles} 
      {...attributes} 
      onClick={(e) => { e.stopPropagation(); selectBlock(block.id); }} 
      className={`bg-card shadow rounded relative group`}
      data-block-id={block.id}
      data-block-type={block.type}
    >
      <div 
        {...listeners} 
        className={`absolute top-1/2 -translate-y-1/2 left-0 p-1 cursor-grab z-10 bg-transparent transition-opacity ${selectedBlockId === block.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
        style={{ touchAction: 'none' }}
      >
        <GripVertical size={18} className="text-gray-500" />
      </div>
      
      {(selectedBlockId === block.id || isDragging) && (
        <div className="absolute top-1 right-1 z-10 flex gap-1">
          <button title={localize('Másolat készítése', 'Duplicate block')} aria-label={localize('Másolat készítése', 'Duplicate block')}
            className="flex items-center justify-center bg-zinc-800 text-white w-5 h-5 rounded-full"
            onClick={event => { event.stopPropagation(); duplicate(block.id); }}>
            <Copy size={12} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); removeBlock(block.id); }}
            className="bg-destructive text-destructive-foreground p-1 rounded-full hover:bg-destructive/80 text-xs w-5 h-5 flex items-center justify-center"
            aria-label="Delete block"
          >
            <Trash2 size={12} />
          </button>
        </div>
      )}
      <BlockComponent {...block.props} blockId={block.id} isSelected={selectedBlockId === block.id} placeholderInfo={placeholderInfo} />
    </div>
  );
};

export default SortableChildItem;
