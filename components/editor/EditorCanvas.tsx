import React from 'react';
import { useBlockEditorStore, BlockInstance, getBlockConfigByType } from '@/store/useBlockEditorStore';
import { useEditorSettingsStore } from '@/store/useEditorSettingsStore'; // Added
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2 } from 'lucide-react'; // For drag handle and delete icon

// SortableItem wrapper for each block
const SortableBlockItem: React.FC<{ block: BlockInstance }> = ({ block }) => {
  const { isPreviewMode } = useEditorSettingsStore();
  const { selectBlock, selectedBlockId, removeBlock } = useBlockEditorStore();
  const blockConfig = getBlockConfigByType(block.type);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging && !isPreviewMode ? 0.5 : 1,
    border: !isPreviewMode && selectedBlockId === block.id ? '2px solid hsl(var(--primary))' : '2px solid transparent',
    padding: '8px',
    margin: '4px 0',
    position: 'relative',
  };

  if (!blockConfig) {
    // For unknown blocks, don't apply sortable attributes if in preview mode
    return <div style={style} ref={setNodeRef} {...(!isPreviewMode ? attributes : {})} className="border-red-500 p-4">Unknown block type: {block.type}</div>;
  }

  const BlockComponent = blockConfig.render;

  if (isPreviewMode) {
    return <BlockComponent {...block.props} />;
  }

  // Editor mode rendering (with wrapper, drag handle, controls)
  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...attributes} 
      onClick={() => selectBlock(block.id)} 
      className={`bg-card shadow rounded relative group`}
    >
      {/* Drag Handle */}
      <div 
        {...listeners} 
        className={`absolute top-0 left-0 p-2 cursor-grab z-50 bg-transparent transition-opacity ${selectedBlockId === block.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
      >
        <GripVertical size={20} className="text-black" />
      </div>
      
      {/* Block Controls (e.g., delete) */}
      {(selectedBlockId === block.id || isDragging) && (
        <div className="absolute top-1 right-1 z-10">
          <button 
            onClick={(e) => { e.stopPropagation(); removeBlock(block.id); }}
            className="bg-destructive text-destructive-foreground p-1 rounded-full hover:bg-destructive/80 text-xs w-5 h-5 flex items-center justify-center"
            aria-label="Delete block"
          >
            <Trash2 size={12} />
          </button>
        </div>
      )}

      <BlockComponent {...block.props} />
    </div>
  );
};

const EditorCanvas: React.FC = () => {
  const { deviceDimensions, isPreviewMode } = useEditorSettingsStore();
  const { blocks, selectBlock } = useBlockEditorStore(); // Removed moveBlock, will use arrayMove and setState

  const sensors = useSensors(
    useSensor(PointerSensor, {
      // Require the mouse to move by 10 pixels before activating
      // Allows onClick to function on items without dragging
      activationConstraint: {
        distance: 10,
      },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    if (isPreviewMode) return; // Don't allow reordering in preview mode

    const { active, over } = event;

    if (!over) {
      // Dropped outside a valid target
      return;
    }

    const activeIdStr = String(active.id);
    const overIdStr = String(over.id);

    if (activeIdStr !== overIdStr) {
      const oldIndex = blocks.findIndex((b) => b.id === activeIdStr);
      const newIndex = blocks.findIndex((b) => b.id === overIdStr);

      if (oldIndex === -1 || newIndex === -1) {
        console.error('Block not found during drag operation');
        return;
      }
      const newBlocksOrder = arrayMove(blocks, oldIndex, newIndex);
      useBlockEditorStore.setState({ blocks: newBlocksOrder, selectedBlockId: activeIdStr });
    } else {
      // If dropped in the same place, still select it (if not in preview mode, handled by the top check)
      selectBlock(activeIdStr);
    }
  };

  const dndContextId = React.useId(); // Stable ID for DndContext

  return (
    <div className="bg-background p-4 min-h-screen flex flex-col items-center justify-start w-full"> {/* Outer container for centering viewport */}
      <div 
        style={{
          width: deviceDimensions.width,
          height: deviceDimensions.height,
          overflowY: 'auto', // Allow scrolling within the viewport
          transition: 'width 0.3s ease-in-out, height 0.3s ease-in-out', // Smooth transition for resize
        }}
        className="bg-card shadow-lg mx-auto max-w-full" // Viewport styling
      >
      <DndContext id={dndContextId} sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={blocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
          {blocks.length > 0 ? (
            blocks.map(block => <SortableBlockItem key={block.id} block={block} />)
            // Removed extra closing div from original structure, DndContext is closed below
          ) : (
            <div className="text-center text-gray-500 py-10">
              <p>Editor is empty. Add some blocks to get started!</p>
            </div>
          )}
        </SortableContext>
      </DndContext>
      </div> {/* Closing viewport div */}
    </div>
  );
};

export default EditorCanvas;
