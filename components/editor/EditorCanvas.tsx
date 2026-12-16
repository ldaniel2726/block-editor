import React from 'react';
import { useBlockEditorStore, BlockInstance, getBlockConfigByType } from '@/store/useBlockEditorStore';
import { useEditorSettingsStore } from '@/store/useEditorSettingsStore';
import { DndContext, PointerSensor, useSensor, useSensors, DragEndEvent, DragStartEvent, DragOverlay, rectIntersection } from '@dnd-kit/core'; // Removed 'Active' import
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
// CSS import removed as it's unused
// GripVertical and Trash2 are now in SortableChildItem
import SortableChildItem from './SortableChildItem';
import Placeholder from './Placeholder'; // Corrected import
import { PlaceholderInfo } from '@/types'; // Ensured path
import { labels } from "@/locales";
// ScrollArea import removed as it's unused

// Component to render the content of the DragOverlay
// 'active' prop removed as it's unused in the component body
const ActiveDragOverlayContent: React.FC<{ block: BlockInstance | null, dynamicStyle: React.CSSProperties }> = ({ block, dynamicStyle }) => {
  if (!block) {
    // If block is null, render nothing or a placeholder for the overlay
    return null; 
  }
  console.log('[ActiveDragOverlayContent] Rendering for block:', JSON.stringify(block, null, 2));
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
      style={{ cursor: 'grabbing', ...dynamicStyle, transition: 'transform 0.2s ease-out, box-shadow 0.2s ease-out' }}
    >
      <BlockComponent {...overlayProps} id={block.id} />
    </div>
  );
};

const EditorCanvas: React.FC = () => {
  const { deviceDimensions, isPreviewMode } = useEditorSettingsStore();
  const { 
    blocks: allBlocksFromStore, 
    selectBlock, 
    updateBlockProps: storeUpdateBlockProps // This is used in handleDragEnd
    // setBlocks removed as it's not used and doesn't exist on the store type
  } = useBlockEditorStore();
  const [activeDraggedBlock, setActiveDraggedBlock] = React.useState<BlockInstance | null>(null);
  const [overlayDepthStyle, setOverlayDepthStyle] = React.useState<React.CSSProperties>({});
  const [placeholderInfo, setPlaceholderInfo] = React.useState<PlaceholderInfo | null>(null);
  // activeDragStartEvent state removed as it's no longer used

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
    // setActiveDragStartEvent(event); // Removed as activeDragStartEvent state is removed
    console.log('[DragStart] Active ID:', active.id);
    const block = allBlocksFromStore.find(b => b.id === active.id);
    if (block) {
      console.log('[DragStart] Found block to drag:', JSON.stringify(block, null, 2));
      setActiveDraggedBlock(block);
      selectBlock(block.id);
    } else {
      console.warn('[DragStart] Block not found for active.id:', active.id);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setPlaceholderInfo(null); // Clear placeholder on drag end
    setOverlayDepthStyle({}); // Reset overlay style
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
    const activeData = active.data.current as { blockId: string, parentId?: string, isParentContainer?: boolean, childIds?: string[] } | undefined;
    const overData = over.data.current as { blockId: string, parentId?: string, isParentContainer?: boolean, childIds?: string[] } | undefined;

    console.log(`Explicit activeData.parentId: ${activeData?.parentId}, blockId: ${activeData?.blockId}`);
    console.log(`Explicit overData.parentId: ${overData?.parentId}, blockId: ${overData?.blockId}, isParentContainer: ${overData?.isParentContainer}`);

    // Fetch the latest global blocks state directly for manipulation
    const currentGlobalBlocks = useBlockEditorStore.getState().blocks;

    // A block cannot contain itself, directly or through another layout.
    const visited = new Set([activeId]);
    let target = currentGlobalBlocks.find(block => block.id === overId);
    while (target) {
      if (visited.has(target.id)) return;
      visited.add(target.id);
      const parent = target.parentId;
      target = parent ? currentGlobalBlocks.find(block => block.id === parent) : undefined;
    }

    // Scenario 1: Reordering top-level blocks
    console.log(`Scenario 1 check: activeId=${activeId}, overId=${overId}, activeParent=${activeData?.parentId}, overParent=${overData?.parentId}, overIsParentContainer=${overData?.isParentContainer}`);
    if (activeData && overData && !activeData.parentId && !overData.parentId && !overData.isParentContainer && activeId !== overId) {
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

      if (parentBlock && ['grid', 'container', 'columns'].includes(parentBlock.type) && parentBlock.props.childBlockIds) {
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
    console.log(`Scenario 3 check: activeId=${activeId}, overId=${overId}, activeParent=${activeData?.parentId}, overIsParentContainer=${overData?.isParentContainer}, overParent=${overData?.parentId}`);
    if (activeData && overData && !activeData.parentId && activeId !== overId) {
      let targetGridId: string | undefined = undefined;
      let targetGridBlockInstance: BlockInstance | undefined = undefined;
      let insertionIndex: number = -1; // Where to insert in childBlockIds

      // Sub-scenario 3a: Dropping directly onto a GridBlock container
      if (overData.isParentContainer) {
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
    console.log(`Scenario 4 check: activeId=${activeId}, overId=${overId}, activeParent=${activeData?.parentId}, overParent=${overData?.parentId}, overIsParentContainer=${overData?.isParentContainer}`);
    // activeData and activeData.parentId are confirmed by the if condition below
    // overData can be null, so overData?.parentId and overData?.isGridContainer are appropriate.
    if (activeData && activeData.parentId && activeId !== overId) { // active is a child
      // Scenario 4: Moving a block OUT of a GridBlock to the top level.
      // This scenario only completes and returns if the target is a valid top-level, non-grid area.
      // Otherwise, it allows control to flow to Scenario 5 (e.g., if dropping onto another grid).

      // Check if dropping onto a non-grid top-level item OR onto the canvas itself
      if (!overData || (!overData.parentId && !overData.isParentContainer)) {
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
    console.log(`Scenario 5 check: activeId=${activeId}, overId=${overId}, activeParent=${activeData?.parentId}, overParent=${overData?.parentId}, overIsParentContainer=${overData?.isParentContainer}`);
    // activeData, activeData.parentId, and overData are confirmed by the if condition below
    if (activeData && activeData.parentId && overData && activeId !== overId) {
      console.log('Scenario 5 ENTERED: Attempting to move block BETWEEN grids.');
      const sourceGridId = activeData.parentId;
      let targetGridId: string | undefined = undefined;
      let targetGridBlockInstance: BlockInstance | undefined = undefined;
      let insertionIndexInTarget: number = -1;

      // Sub-scenario 5a: Dropping directly onto another GridBlock container
      if (overData.isParentContainer && overData.blockId !== sourceGridId) {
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

  const handleDragCancel = () => {
    setPlaceholderInfo(null); // Clear placeholder on drag cancel
    setActiveDraggedBlock(null);
    setOverlayDepthStyle({}); // Reset overlay style
  };

  const handleDragMove = (event: import('@dnd-kit/core').DragMoveEvent) => {
    const { active, over } = event;
    const currentBlocks = useBlockEditorStore.getState().blocks; // Get current blocks for parent check

    if (!active || !over) {
      setOverlayDepthStyle({});
      return;
    }

    const activeData = active.data.current as { parentId?: string | null, blockId: string };
    if (!activeData) {
      setOverlayDepthStyle({});
      return;
    }
    const draggedItemParentId = activeData.parentId;
    console.log('[DragMove] Active Item:', active.id, 'Active Parent ID:', draggedItemParentId, 'Active Data:', JSON.stringify(activeData));

    let effectiveTargetParentId: string | null | undefined = undefined;
    const overData = over.data.current as { parentId?: string | null, blockId: string, isParentContainer?: boolean };
    console.log('[DragMove] Raw overData:', over.data.current);
    console.log('[DragMove] Parsed overData.parentId:', overData?.parentId, 'Parsed overData.isParentContainer:', overData?.isParentContainer, 'Parsed overData.blockId:', overData?.blockId);

    if (overData) { // Hovering over a sortable item
      if (overData.isParentContainer) {
        effectiveTargetParentId = overData.blockId; // Dropping into this container item
      } else {
        effectiveTargetParentId = overData.parentId; // Dropping into the same container as this item
      }
    } else { // Hovering over a droppable SortableContext area (not an item)
      if (over.id === 'root-canvas-context') { 
        effectiveTargetParentId = null; // Target is the root canvas
      } else {
        const containerBlock = currentBlocks.find(b => b.id === over.id);
        if (containerBlock && ['grid', 'container', 'columns'].includes(containerBlock.type)) {
          effectiveTargetParentId = containerBlock.id;
        } else {
          setOverlayDepthStyle({}); 
          return;
        }
      }
    }
    console.log('[DragMove] Over Item/Context:', over.id, 'Effective Target Parent ID:', effectiveTargetParentId, 'Over Data:', JSON.stringify(overData));

    if (draggedItemParentId !== effectiveTargetParentId) {
      setOverlayDepthStyle({
        transform: 'scale(0.95)',
        boxShadow: 'rgba(0, 0, 0, 0.3) 0px 8px 24px',
        transition: 'transform 0.2s ease-out, boxShadow 0.2s ease-out',
      });
    } else {
      setOverlayDepthStyle({
        transform: 'scale(1)', // Reset scale
        boxShadow: 'none', // Reset shadow
        transition: 'transform 0.2s ease-out, boxShadow 0.2s ease-out'
      });
    }

    // Logic to set placeholderInfo
    let newPlaceholder: PlaceholderInfo | null = null;
    if (active && over) {
      const activeRect = active.rect.current.initial;
      // Ensure active.data.current exists and has blockId before trying to get element for height.
      // For now, using a fixed or activeRect height is safer.
      const placeholderHeight = activeRect?.height ?? 60; // Default height

      const overId = String(over.id);
      type DndDataType = {
          blockId: string;
          parentId?: string | null;
          isParentContainer?: boolean;
          sortable?: { index: number; containerId: string }; // Provided by dnd-kit sortable
      };
      const overData = over.data.current as DndDataType | undefined;
    const activeData = active.data.current as DndDataType | undefined;

    let pTargetParentId: string | null | undefined = undefined; 
    let pInsertBeforeBlockId: string | undefined = undefined;

      if (overId === 'root-canvas-context') {
        pTargetParentId = null; // Root canvas
        // If dragging over a specific item in the root, overData might be populated by that item
        if (overData?.blockId && (overData.parentId === null || overData.parentId === undefined)) {
            // This simple logic places it before the item being hovered over.
            // More complex logic could check top/bottom half of the item.
            pInsertBeforeBlockId = overData.blockId;
        }
      } else if (overData?.blockId) { // Hovering over a specific block or a container
        if (overData.isParentContainer) { // Target is ON the container block itself
          pTargetParentId = overData.blockId;
          // Placeholder will be at the end of this container's children, so no insertBeforeBlockId needed here.
          // It will be appended if no child is directly under the cursor.
        } else { // Target is near another child item (not the container itself)
          pTargetParentId = overData.parentId;
          pInsertBeforeBlockId = overData.blockId; // Insert before the item we are over
        }
      }
      
      // Prevent placeholder if dragging an item onto itself without changing logical position
      if (activeData?.blockId === pInsertBeforeBlockId && activeData?.parentId === pTargetParentId) {
          newPlaceholder = null; 
      } else if (pTargetParentId !== undefined) { // A valid parent target was identified
        newPlaceholder = {
          targetParentId: pTargetParentId,
          insertBeforeBlockId: pInsertBeforeBlockId,
          placeholderHeight: placeholderHeight,
        };
      }
    }
    setPlaceholderInfo(newPlaceholder);
  };

  return (
    <div className="bg-background p-4 min-h-screen flex flex-col items-center justify-start w-full">
      <div
        style={{
          width: deviceDimensions.width,
          height: deviceDimensions.height,
          overflowY: 'auto',
          transition: 'width 0.3s ease-in-out, height 0.3s ease-in-out',
        }}
        data-canvas="" className="bg-card shadow-lg mx-auto max-w-full"
      >
      <DndContext
        sensors={sensors}
        collisionDetection={rectIntersection}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragMove={handleDragMove}
        onDragCancel={handleDragCancel}
      >
        <SortableContext id="root-canvas-context" items={topLevelBlocksToRender.map(b => b.id)} strategy={verticalListSortingStrategy}>
          {(() => {
            const itemsToRender: React.JSX.Element[] = [];
            let placeholderRenderedForRoot = false;

            if (placeholderInfo && placeholderInfo.targetParentId === null) {
              // Logic for rendering items with placeholder at root level
              if (topLevelBlocksToRender.length === 0) {
                // If canvas is empty, just render the placeholder
                itemsToRender.push(
                  <Placeholder key="placeholder-empty-root" height={placeholderInfo.placeholderHeight} />
                );
                placeholderRenderedForRoot = true; // Consider it rendered
              } else {
                topLevelBlocksToRender.forEach(block => {
                  if (!placeholderRenderedForRoot && placeholderInfo.insertBeforeBlockId === block.id) {
                    itemsToRender.push(
                      <Placeholder key={`placeholder-before-${block.id}`} height={placeholderInfo.placeholderHeight} />
                    );
                    placeholderRenderedForRoot = true;
                  }
                  itemsToRender.push(
                    <SortableChildItem key={block.id} blockId={block.id} placeholderInfo={placeholderInfo} />
                  );
                });
                if (!placeholderRenderedForRoot) { // Append if not inserted before any item
                  itemsToRender.push(
                    <Placeholder key="placeholder-root-append" height={placeholderInfo.placeholderHeight} />
                  );
                }
              }
            } else {
              // No placeholder for root, or placeholder is for a nested context, or no placeholder active
              topLevelBlocksToRender.forEach(block => {
                itemsToRender.push(
                  <SortableChildItem key={block.id} blockId={block.id} placeholderInfo={placeholderInfo} />
                );
              });
            }

            if (itemsToRender.length > 0) {
              return itemsToRender;
            } else if (topLevelBlocksToRender.length === 0 && (!placeholderInfo || placeholderInfo.targetParentId !== null)) {
               // Canvas is empty and no placeholder for root (placeholder might be for a child context not rendered here)
                return (
                  <div className="text-center text-gray-500 py-12">{labels.editorIsEmpty}</div>
                );
            }
            return itemsToRender; // Fallback, should be covered by above logic
          })()}
        </SortableContext>
        <DragOverlay 
          dropAnimation={null} 
          style={{ zIndex: 9999 }} // Apply z-index directly to DragOverlay
        >
          {activeDraggedBlock ? (
            <ActiveDragOverlayContent block={activeDraggedBlock} dynamicStyle={overlayDepthStyle} />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div> {/* Closing viewport div */}
  </div>
  );
};

export default EditorCanvas;
