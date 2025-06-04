import React from 'react';
import { useBlockEditorStore } from '@/store/useBlockEditorStore';
import { getBlockConfig } from '@/blockConfig';

interface BlockRendererProps {
  blockId: string;
}

const BlockRenderer: React.FC<BlockRendererProps> = ({ blockId }) => {
  const block = useBlockEditorStore((state) =>
    state.blocks.find((b) => b.id === blockId)
  );
  const selectedBlockId = useBlockEditorStore((state) => state.selectedBlockId);
  const selectBlock = useBlockEditorStore((state) => state.selectBlock); // Added for selection

  if (!block) {
    console.warn(`BlockRenderer: Block with id ${blockId} not found.`);
    // Optionally, render a placeholder or null if a block is deleted but still in a child list temporarily
    return null; 
  }

  const config = getBlockConfig(block.type);

  if (!config) {
    console.warn(`BlockRenderer: Config for block type ${block.type} not found.`);
    return <div className="p-2 text-xs text-red-500">Config not found for: {block.type}</div>;
  }

  const BlockComponent = config.render;
  const isSelected = block.id === selectedBlockId;

  const componentProps = {
    ...block.props,
    id: block.id, // Pass the block id itself as a prop, crucial for keying and selection
    isSelected: isSelected,
    // It's good practice to allow blocks to be selectable when rendered through BlockRenderer
    // However, direct selection handling might be complex here. 
    // For now, we rely on EditorCanvas to handle selection clicks on the top-level rendered block.
    // If deep selection is needed, this component might need to handle onClick and call selectBlock.
  };

  // The 'as any' cast is used here because TypeScript can't easily infer the specific props type 
  // for the dynamically chosen BlockComponent. This is a common pattern in highly dynamic renderers.
  // Ensure that TProps in BlockConfig and the actual component props are compatible.
  return (
    <div onClick={(e) => { e.stopPropagation(); selectBlock(block.id); }} className="block-wrapper">
        <BlockComponent {...componentProps as any} />
    </div>
  );
};

export default BlockRenderer;
