import { create, StateCreator } from 'zustand';
// Import the actual blockConfig object and necessary types
import { blockConfig, type BlockConfig } from '@/blockConfig'; 
import { produce } from 'immer';

// Generate a unique ID for blocks
const generateId = () => Math.random().toString(36).substr(2, 9);

// Define a union type for valid block types based on blockConfig keys
export type BlockType = keyof typeof blockConfig;

export interface BlockInstance {
  id: string;
  type: BlockType; // Use the strongly-typed BlockType
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  props: Record<string, any>; // This remains 'any' for now
  parentId?: string; // ID of the parent GridBlock, if any
}

interface BlockEditorState {
  blocks: BlockInstance[];
  selectedBlockId: string | null;
  pageSlug: string; // Example: for saving/loading pages by slug

  // Actions
  setPageSlug: (slug: string) => void;
  addBlock: (type: BlockType, insertAtIndex?: number) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  updateBlockProps: (id: string, newProps: Record<string, any>) => void; // newProps remains 'any'
  selectBlock: (id: string | null) => void;
  removeBlock: (id: string) => void;
  moveBlock: (id: string, direction: 'up' | 'down') => void;
  resetBlocks: (blocks?: BlockInstance[]) => void;
}

const editorStateCreator: StateCreator<BlockEditorState> = (set) => ({
  blocks: [],
  selectedBlockId: null,
  pageSlug: 'default-page',

  setPageSlug: (slug: string) => set({ pageSlug: slug }),

  addBlock: (type: BlockType, insertAtIndex?: number) => {
    const config = blockConfig[type]; // No cast needed, type is BlockType
    // config will be correctly typed BlockConfig<SpecificProps> based on type

    const newBlock: BlockInstance = {
      id: generateId(),
      type,
      // Use the defaultProps from the block's configuration directly.
      // This ensures all defaults, including non-field ones like childBlockIds, are set.
      props: { ...(config.defaultProps || {}) }, 
      parentId: undefined, // Initialize parentId
    };

    set(produce((state: BlockEditorState) => {
      if (insertAtIndex !== undefined && insertAtIndex >= 0 && insertAtIndex <= state.blocks.length) {
        state.blocks.splice(insertAtIndex, 0, newBlock);
      } else {
        state.blocks.push(newBlock);
      }
      state.selectedBlockId = newBlock.id; // Auto-select new block
    }));
  },

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  updateBlockProps: (id: string, newProps: Record<string, any>) => {
    console.log(`useBlockEditorStore: Updating block '${id}' with props:`, newProps);
    set(produce((state: BlockEditorState) => {
      const blockIndex = state.blocks.findIndex(b => b.id === id);
      if (blockIndex !== -1) {
        state.blocks[blockIndex] = {
          ...state.blocks[blockIndex],
          props: {
            ...state.blocks[blockIndex].props,
            ...newProps,
          },
        };
      }
    }));
  },

  selectBlock: (id: string | null) => set({ selectedBlockId: id }),

  removeBlock: (id: string) =>
    set(produce((state: BlockEditorState) => {
      const removed = new Set([id]);
      const children = new Map<string, string[]>();
      for (const block of state.blocks) {
        if (!block.parentId) continue;
        const siblings = children.get(block.parentId) ?? [];
        siblings.push(block.id);
        children.set(block.parentId, siblings);
      }
      // Set iteration visits new entries once, even in a malformed cyclic draft.
      for (const parent of removed) {
        for (const child of children.get(parent) ?? []) removed.add(child);
      }
      state.blocks = state.blocks.filter(b => !removed.has(b.id));
      for (const block of state.blocks) {
        const ids = block.props.childBlockIds;
        if (Array.isArray(ids)) block.props.childBlockIds = ids.filter(child => !removed.has(child));
      }
      if (state.selectedBlockId && removed.has(state.selectedBlockId)) {
        state.selectedBlockId = null;
      }
    })),

  moveBlock: (id: string, direction: 'up' | 'down') => 
    set(produce((state: BlockEditorState) => {
      const index = state.blocks.findIndex(b => b.id === id);
      if (index === -1) return; // Block not found

      const newIndex = direction === 'up' ? index - 1 : index + 1;

      // Check if the new index is valid
      if (newIndex < 0 || newIndex >= state.blocks.length) return;

      const item = state.blocks[index];
      state.blocks.splice(index, 1); // Remove item from old position
      state.blocks.splice(newIndex, 0, item); // Insert item at new position
    })),

  resetBlocks: (blocks: BlockInstance[] = []) => set({ blocks, selectedBlockId: null }),
});

export const useBlockEditorStore = create<BlockEditorState>(editorStateCreator);

// Helper to get block config (ensuring it's typed if found)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getBlockConfigByType = (type: BlockType): BlockConfig<any> | undefined => {
  // type is BlockType, so blockConfig[type] is correctly typed.
  // We use BlockConfig<any> as a general return type here for simplicity.
  return blockConfig[type];
};
