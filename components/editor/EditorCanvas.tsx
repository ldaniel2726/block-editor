import React from 'react';
import { useBlockEditorStore, BlockInstance, getBlockConfigByType } from '@/store/useBlockEditorStore';
import { useEditorSettingsStore } from '@/store/useEditorSettingsStore';
import { DndContext, PointerSensor, useSensor, useSensors, DragEndEvent, DragStartEvent, DragOverlay, rectIntersection } from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2 } from 'lucide-react';

// SortableItem wrapper for each block
// Component to render the content of the DragOverlay
const ActiveDragOverlayContent: React.FC<{ block: BlockInstance }> = ({ block }) => {
  console.log('[ActiveDragOverlayContent] Rendering for block:', JSON.stringify(block, null, 2)); // Added log
  const blockConfig = getBlockConfigByType(block.type);
  if (!blockConfig) {
    return <div className="p-4 bg-red-100 border border-red-500 rounded shadow-lg">Unknown Block Type in Overlay</div>;
  }
  const BlockComponent = blockConfig.render;
  const overlayProps = { ...block.props }; // Simplified props for overlay

  // Original styling for the ghost element:
  return (
    <div 
      className="opacity-75 bg-white rounded shadow-xl p-2" 
      style={{ cursor: 'grabbing' }}
    >
      <BlockComponent {...overlayProps} id={block.id} />
    </div>
  );
};

const SortableBlockItem: React.FC<{ block: BlockInstance }> = ({ block }) => {
  const { isPreviewMode } = useEditorSettingsStore();
  const { selectBlock, selectedBlockId, removeBlock } = useBlockEditorStore();
  const blockConfig = getBlockConfigByType(block.type);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
    data: {
      blockId: block.id,
      parentId: block.parentId,
      isGridContainer: block.type === 'grid',
      // We can add childBlockIds here if the item being dragged IS a grid, 
      // though 'over.data' will be more relevant for the drop target grid.
      childIds: block.type === 'grid' ? block.props.childBlockIds : undefined 
    }
  });

  const baseStyle: React.CSSProperties = {
    transition,
    position: 'relative', // This should be fine as `style` is React.CSSProperties
    cursor: isDragging ? 'grabbing' : 'grab',
    border: selectedBlockId === block.id ? '2px solid #3b82f6' : isDragging ? '2px dashed #9ca3af' : '1px solid transparent',
    padding: '4px', // Add some padding around the block content
    margin: '2px 0', // Add some margin between sortable items
    borderRadius: '4px',
    backgroundColor: selectedBlockId === block.id ? '#eff6ff' : 'transparent', // Highlight if selected
  };

  const dynamicStyles: React.CSSProperties = {
    ...transform ? { transform: CSS.Transform.toString(transform) } : {},
    opacity: isDragging ? 0.5 : 1,
  };

  const combinedStyles = { ...baseStyle, ...dynamicStyles };

  if (!blockConfig) {
    // For unknown blocks, don't apply sortable attributes if in preview mode
    return <div style={combinedStyles} ref={setNodeRef} {...(!isPreviewMode ? attributes : {})} className="border-red-500 p-4">Unknown block type: {block.type}</div>;
  }

  const BlockComponent = blockConfig.render;
  const { blocks: allBlocks } = useBlockEditorStore.getState(); // Get all blocks for child resolution

  let renderedChildren: React.ReactNode = null;
  if (block.type === 'grid' && block.props.childBlockIds) {
    const childBlocks = allBlocks.filter(b => block.props.childBlockIds.includes(b.id))
                             .sort((a, b) => block.props.childBlockIds.indexOf(a.id) - block.props.childBlockIds.indexOf(b.id)); // Ensure order is maintained
    renderedChildren = (
      <SortableContext items={block.props.childBlockIds} strategy={verticalListSortingStrategy}>
        {childBlocks.map(childBlock => <SortableBlockItem key={childBlock.id} block={childBlock} />)}
      </SortableContext>
    );
  }

  if (isPreviewMode) {
    // In preview mode, GridBlock should also receive its children for rendering
    return <BlockComponent {...block.props} id={block.id}>{renderedChildren}</BlockComponent>;
  }

  // Editor mode rendering (with wrapper, drag handle, controls)
  return (
    <div 
      ref={setNodeRef} 
      style={combinedStyles} 
      {...attributes} 
      onClick={(e) => { e.stopPropagation(); selectBlock(block.id); }} 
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

      <BlockComponent {...block.props} id={block.id}>{renderedChildren}</BlockComponent>
    </div>
  );
};

const EditorCanvas: React.FC = () => {
  const { deviceDimensions, isPreviewMode } = useEditorSettingsStore();
  // Get all blocks from the store, and specific actions we'll need in handleDragEnd
  const { blocks: allBlocksFromStore, selectBlock, updateBlockProps: storeUpdateBlockProps } = useBlockEditorStore();
  const [activeDraggedBlock, setActiveDraggedBlock] = React.useState<BlockInstance | null>(null);

  // Memoize top-level blocks for rendering to prevent unnecessary recalculations
  const topLevelBlocksToRender = React.useMemo(() => allBlocksFromStore.filter(b => !b.parentId), [allBlocksFromStore]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      // Require the mouse to move by 10 pixels before activating
      // Allows onClick to function on items without dragging
      activationConstraint: {
        distance: 10,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    console.log('[DragStart] Active ID:', active.id); // Added log
    const block = allBlocksFromStore.find(b => b.id === active.id);
    if (block) {
      console.log('[DragStart] Found block to drag:', JSON.stringify(block, null, 2)); // Added log
      setActiveDraggedBlock(block);
      selectBlock(block.id); // Also select the block when dragging starts
    } else {
      console.warn('[DragStart] Block not found for active.id:', active.id); // Added log
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (isPreviewMode) return;
    const { active, over } = event;

    console.log('DragEnd Event:', event);
    console.log('Active raw data:', JSON.stringify(active.data.current, null, 2));
    if (over) {
      console.log('Over raw data:', JSON.stringify(over.data.current, null, 2));
    }

    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    // Extract custom data passed to useSortable
    // Note: active.data.current and over.data.current can be undefined if not a SortableBlockItem or if data wasn't set.
    const activeData = active.data.current as { blockId: string, parentId?: string, isGridContainer?: boolean, childIds?: string[] } | undefined;
    const overData = over.data.current as { blockId: string, parentId?: string, isGridContainer?: boolean, childIds?: string[] } | undefined;

    console.log(`Explicit activeData.parentId: ${activeData?.parentId}, blockId: ${activeData?.blockId}`);
    console.log(`Explicit overData.parentId: ${overData?.parentId}, blockId: ${overData?.blockId}, isGridContainer: ${overData?.isGridContainer}`);

    // Fetch the latest global blocks state directly for manipulation
    const currentGlobalBlocks = useBlockEditorStore.getState().blocks;

    // Scenario 1: Reordering top-level blocks
    console.log(`Scenario 1 check: activeId=${activeId}, overId=${overId}, activeParent=${activeData?.parentId}, overParent=${overData?.parentId}, overIsGridContainer=${overData?.isGridContainer}`);
    if (activeData && overData && !activeData.parentId && !overData.parentId && !overData.isGridContainer && activeId !== overId) {
      const currentTopLevelBlocks = currentGlobalBlocks.filter(b => !b.parentId);
      const oldIdx = currentTopLevelBlocks.findIndex(b => b.id === activeId);
      const newIdx = currentTopLevelBlocks.findIndex(b => b.id === overId);

      if (oldIdx !== -1 && newIdx !== -1) {
        const reorderedTopLevelBlocks = arrayMove(currentTopLevelBlocks, oldIdx, newIdx);
        const childBlocks = currentGlobalBlocks.filter(b => b.parentId); // Preserve all child blocks
        const newGlobalBlocksOrder = [...reorderedTopLevelBlocks, ...childBlocks];
        useBlockEditorStore.setState({ blocks: newGlobalBlocksOrder, selectedBlockId: activeId });
      }
      return;
    }

    // Scenario 2: Reordering child blocks within the same GridBlock
    console.log(`Scenario 2 check: activeId=${activeId}, overId=${overId}, activeParent=${activeData?.parentId}, overParent=${overData?.parentId}, parentIdsMatch=${activeData?.parentId === overData?.parentId}`);
    if (activeData && overData && activeData.parentId && activeData.parentId === overData.parentId && activeId !== overId) {
      const parentId = activeData.parentId;
      const parentBlock = currentGlobalBlocks.find(b => b.id === parentId);

      if (parentBlock && parentBlock.type === 'grid' && parentBlock.props.childBlockIds) {
        const currentChildIds = [...parentBlock.props.childBlockIds];
        const oldChildIndex = currentChildIds.indexOf(activeId);
        const newChildIndex = currentChildIds.indexOf(overId);

        if (oldChildIndex !== -1 && newChildIndex !== -1) {
          const reorderedChildIds = arrayMove(currentChildIds, oldChildIndex, newChildIndex);
          storeUpdateBlockProps(parentId, { ...parentBlock.props, childBlockIds: reorderedChildIds });
          useBlockEditorStore.setState(state => ({ ...state, selectedBlockId: activeId }));
        }
      }
      return;
    }

    // Scenario 3: Moving a top-level block INTO a GridBlock
    console.log(`Scenario 3 check: activeId=${activeId}, overId=${overId}, activeParent=${activeData?.parentId}, overIsGridContainer=${overData?.isGridContainer}, overParent=${overData?.parentId}`);
    if (activeData && overData && !activeData.parentId && activeId !== overId) {
      let targetGridId: string | undefined = undefined;
      let targetGridBlockInstance: BlockInstance | undefined = undefined;
      let insertionIndex: number = -1; // Where to insert in childBlockIds

      // Sub-scenario 3a: Dropping directly onto a GridBlock container
      if (overData.isGridContainer) {
        targetGridId = overData.blockId; 
        targetGridBlockInstance = currentGlobalBlocks.find(b => b.id === targetGridId);
        if (targetGridBlockInstance && targetGridBlockInstance.props.childBlockIds) {
          // Check if 'over' is a placeholder or the grid itself when empty
          // For now, assume dropping on grid container means append or use specific logic if 'over' is a placeholder ID
          insertionIndex = targetGridBlockInstance.props.childBlockIds.length; // Append to end
        }
      }
      // Sub-scenario 3b: Dropping onto a child block within a GridBlock (making activeId a sibling)
      else if (overData.parentId) {
        targetGridId = overData.parentId; 
        targetGridBlockInstance = currentGlobalBlocks.find(b => b.id === targetGridId);
        if (targetGridBlockInstance && targetGridBlockInstance.props.childBlockIds) {
          const overBlockIndexInParent = targetGridBlockInstance.props.childBlockIds.indexOf(overId);
          if (overBlockIndexInParent !== -1) {
            insertionIndex = overBlockIndexInParent + 1; // Insert after the 'over' block
          } else {
            insertionIndex = targetGridBlockInstance.props.childBlockIds.length; // Fallback: append
          }
        }
      }

      if (targetGridId && targetGridBlockInstance && insertionIndex !== -1) {
        const activeBlock = currentGlobalBlocks.find(b => b.id === activeId);
        if (activeBlock) {
          // Prevent dragging a grid into itself or its own children (simple check)
          if (activeBlock.type === 'grid' && (activeId === targetGridId || targetGridBlockInstance.parentId === activeId)) {
            console.warn("Cannot drag a grid into itself or its own children.");
            selectBlock(activeId);
            return;
          }

          const newChildIds = [...(targetGridBlockInstance.props.childBlockIds || [])];
          newChildIds.splice(insertionIndex, 0, activeId);

          const newBlocksState = currentGlobalBlocks.map(b => {
            if (b.id === activeId) {
              return { ...b, parentId: targetGridId };
            }
            if (b.id === targetGridId) {
              return { ...b, props: { ...b.props, childBlockIds: newChildIds } };
            }
            return b;
          });
          useBlockEditorStore.setState({ blocks: newBlocksState, selectedBlockId: activeId });
          return;
        }
      }
    }

    // Scenario 4: Moving a block OUT of a GridBlock to the top level
    console.log(`Scenario 4 check: activeId=${activeId}, overId=${overId}, activeParent=${activeData?.parentId}, overParent=${overData?.parentId}, overIsGridContainer=${overData?.isGridContainer}`);
    // activeData and activeData.parentId are confirmed by the if condition below
    // overData can be null, so overData?.parentId and overData?.isGridContainer are appropriate.
    if (activeData && activeData.parentId && activeId !== overId) { // active is a child
      // Scenario 4: Moving a block OUT of a GridBlock to the top level.
      // This scenario only completes and returns if the target is a valid top-level, non-grid area.
      // Otherwise, it allows control to flow to Scenario 5 (e.g., if dropping onto another grid).

      // Check if dropping onto a non-grid top-level item OR onto the canvas itself
      if (!overData || (!overData.parentId && !overData.isGridContainer)) {
        console.log('Scenario 4 ACTION: Moving block OUT of grid to top level.');

        const blockBeingMoved = currentGlobalBlocks.find(b => b.id === activeId);
        // Ensure it's genuinely a child block according to its current state in the store
        if (!blockBeingMoved || !blockBeingMoved.parentId) {
          console.error("Drag out: Active block is not a child or not found in current store state for Scenario 4 action.");
          selectBlock(activeId);
          return; // Critical error, stop processing.
        }
        const oldParentId = blockBeingMoved.parentId;

        let updatedMovedBlock: BlockInstance | null = null;
        const blocksWithPreliminaryUpdates = currentGlobalBlocks.map(b => {
          if (b.id === activeId) {
            updatedMovedBlock = { ...b, parentId: undefined }; // Detach from parent
            return updatedMovedBlock;
          }
          if (b.id === oldParentId) {
            // Remove from old parent's children
            return { ...b, props: { ...b.props, childBlockIds: b.props.childBlockIds?.filter((id: string) => id !== activeId) || [] }};
          }
          return b;
        });

        if (!updatedMovedBlock) { // Should have been set from the map operation above
          console.error("Drag out: Failed to prepare the block for moving in Scenario 4 action.");
          return; // Critical error, stop processing.
        }

        // Filter blocks for ordering: topLevel (excluding the one just moved, initially) and children
        const currentTopLevelBlocks = blocksWithPreliminaryUpdates.filter(b => !b.parentId && b.id !== activeId);
        const currentChildBlocks = blocksWithPreliminaryUpdates.filter(b => b.parentId); // Children of other grids, or updated old parent's remaining children
        
        console.log('Scenario 4 (Action): currentTopLevelBlocks:', currentTopLevelBlocks);
        console.log('Scenario 4 (Action): currentChildBlocks:', currentChildBlocks);

        let insertionPoint = currentTopLevelBlocks.findIndex(b => b.id === overId);
        if (insertionPoint !== -1) {
          insertionPoint++; // Insert AFTER the 'over' block
        } else {
          // If overId (target) is not found in top-level, append to end.
          insertionPoint = currentTopLevelBlocks.length;
        }
        currentTopLevelBlocks.splice(insertionPoint, 0, updatedMovedBlock);
        const finalOrderedBlocks = [...currentTopLevelBlocks, ...currentChildBlocks];
        
        useBlockEditorStore.setState({ blocks: finalOrderedBlocks, selectedBlockId: activeId });
        return; // Scenario 4 successfully handled the event.
      }
      // If not dropping onto a valid top-level non-grid target (e.g., dropping onto another grid),
      // Scenario 4 does nothing here, allowing control to flow to Scenario 5.
    }

    // Scenario 5: Moving a block BETWEEN different GridBlocks
    console.log(`Scenario 5 check: activeId=${activeId}, overId=${overId}, activeParent=${activeData?.parentId}, overParent=${overData?.parentId}, overIsGridContainer=${overData?.isGridContainer}`);
    // activeData, activeData.parentId, and overData are confirmed by the if condition below
    if (activeData && activeData.parentId && overData && activeId !== overId) {
      console.log('Scenario 5 ENTERED: Attempting to move block BETWEEN grids.');
      const sourceGridId = activeData.parentId;
      let targetGridId: string | undefined = undefined;
      let targetGridBlockInstance: BlockInstance | undefined = undefined;
      let insertionIndexInTarget: number = -1;

      // Sub-scenario 5a: Dropping directly onto another GridBlock container
      if (overData.isGridContainer && overData.blockId !== sourceGridId) {
        targetGridId = overData.blockId;
        targetGridBlockInstance = currentGlobalBlocks.find(b => b.id === targetGridId);
        if (targetGridBlockInstance && targetGridBlockInstance.props.childBlockIds) {
          insertionIndexInTarget = targetGridBlockInstance.props.childBlockIds.length; // Append
        }
        console.log(`Scenario 5a determined targetGridId: ${targetGridId}, insertionIndex: ${insertionIndexInTarget}`);
      }
      // Sub-scenario 5b: Dropping onto a child block within another GridBlock
      else if (overData.parentId && overData.parentId !== sourceGridId) {
        targetGridId = overData.parentId;
        targetGridBlockInstance = currentGlobalBlocks.find(b => b.id === targetGridId);
        if (targetGridBlockInstance && targetGridBlockInstance.props.childBlockIds) {
          const overBlockIndexInTargetParent = targetGridBlockInstance.props.childBlockIds.indexOf(overId);
          if (overBlockIndexInTargetParent !== -1) {
            insertionIndexInTarget = overBlockIndexInTargetParent + 1; // Insert after the 'over' block
          } else {
            insertionIndexInTarget = targetGridBlockInstance.props.childBlockIds.length; // Fallback: append
          }
        }
        console.log(`Scenario 5b determined targetGridId (from over.parentId): ${targetGridId}, insertionIndex: ${insertionIndexInTarget}`);
      }

      if (targetGridId && sourceGridId !== targetGridId) {
        console.log(`Scenario 5 COMMIT: Moving block ${activeId} from ${sourceGridId} to ${targetGridId} at index ${insertionIndexInTarget}`);
        // Proceed with the move
        const newBlocksState = currentGlobalBlocks.map(b => {
          // 1. Remove activeId from sourceGrid's childBlockIds
          if (b.id === sourceGridId) {
            const newSourceChildIds = b.props.childBlockIds?.filter((id: string) => id !== activeId) || [];
            return { ...b, props: { ...b.props, childBlockIds: newSourceChildIds } };
          }
          // 2. Add activeId to targetGrid's childBlockIds
          if (b.id === targetGridId) {
            const newTargetChildIds = [...(b.props.childBlockIds || [])];
            // Ensure insertionIndexInTarget is valid
            const finalInsertionIndex = Math.max(0, Math.min(insertionIndexInTarget, newTargetChildIds.length));
            newTargetChildIds.splice(finalInsertionIndex, 0, activeId);
            return { ...b, props: { ...b.props, childBlockIds: newTargetChildIds } };
          }
          // 3. Update parentId of the moved block (activeId)
          if (b.id === activeId) {
            return { ...b, parentId: targetGridId };
          }
          return b;
        });
        useBlockEditorStore.setState({ blocks: newBlocksState, selectedBlockId: activeId });
        return;
      } else {
        console.log(`Scenario 5 ABORT: targetGridId invalid ('${targetGridId}') or same as sourceGridId ('${sourceGridId}').`);
      }
    }

    // Fallback: if only clicked on an item (activeId === overId), or if drag didn't result in reorder for above scenarios
    if (activeId === overId || (activeData && activeId === activeData.blockId)) {
      selectBlock(activeId);
    }
    setActiveDraggedBlock(null); // Clear the active dragged block state
  }; // End of handleDragEnd

  const dndContextId = React.useId(); // Stable ID for DndContext

  return (
    <div className="bg-background p-4 min-h-screen flex flex-col items-center justify-start w-full">
      <div
        style={{
          width: deviceDimensions.width,
          height: deviceDimensions.height,
          overflowY: 'auto',
          transition: 'width 0.3s ease-in-out, height 0.3s ease-in-out',
        }}
        className="bg-card shadow-lg mx-auto max-w-full"
      >
      <DndContext
        id={dndContextId}
        sensors={sensors}
        collisionDetection={rectIntersection} // Presuming rectIntersection is correct from previous steps
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={topLevelBlocksToRender.map(b => b.id)} strategy={verticalListSortingStrategy}>
          {topLevelBlocksToRender.length > 0 ? (
            topLevelBlocksToRender.map(block => <SortableBlockItem key={block.id} block={block} />)
          ) : (
            <div className="text-center text-gray-500 py-10">
              <p>Editor is empty. Add some blocks to get started!</p>
            </div>
          )}
        </SortableContext>
        <DragOverlay 
          dropAnimation={null} 
          style={{ zIndex: 9999 }} // Apply z-index directly to DragOverlay
        >
          {activeDraggedBlock ? <ActiveDragOverlayContent block={activeDraggedBlock} /> : null}
        </DragOverlay>
      </DndContext>
      </div> {/* Closing viewport div */}
    </div>
  );
};

export default EditorCanvas;
