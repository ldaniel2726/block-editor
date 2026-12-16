import { create } from 'zustand';
import { blockConfig } from '@/blockConfig';
import { useBlockEditorStore } from './useBlockEditorStore';
import { useEditorSettingsStore } from './useEditorSettingsStore';

const key = 'block-editor-storage';
type SaveStatus = 'idle' | 'dirty' | 'saved' | 'error' | 'unreadable';
export const useSaveStatus = create<SaveStatus>(() => 'idle');

export function saveDocument() {
  if (useSaveStatus.getState() === 'unreadable') return;
  const { blocks, pageSlug, selectedBlockId } = useBlockEditorStore.getState();
  try {
    // Preserve the version-0 Zustand envelope used by existing drafts.
    const state = { blocks, pageSlug, selectedBlockId };
    localStorage.setItem(key, JSON.stringify({ state, version: 0 }));
    useSaveStatus.setState('saved');
  } catch {
    useSaveStatus.setState('error');
  }
}

export function isStoredBlock(block: unknown) {
  return block !== null && typeof block === 'object' &&
    'id' in block && typeof block.id === 'string' &&
    'type' in block && typeof block.type === 'string' &&
    Object.prototype.hasOwnProperty.call(blockConfig, block.type) &&
    'props' in block && block.props !== null && typeof block.props === 'object' &&
    !Array.isArray(block.props);
}

export function connectDocumentStorage() {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      const { state, version } = JSON.parse(raw);
      if (version !== 0 || !Array.isArray(state.blocks) || !state.blocks.every(isStoredBlock)) {
        throw new Error('Unsupported draft');
      }
      useBlockEditorStore.setState({
        blocks: state.blocks,
        pageSlug: state.pageSlug ?? 'default-page',
        selectedBlockId: state.selectedBlockId ?? null,
      });
    }
    useSaveStatus.setState('idle');
  } catch {
    // Do not overwrite an unreadable draft when the user edits the empty canvas.
    useSaveStatus.setState('unreadable');
  }

  // Subscribe to the whole store so drag-and-drop setState calls are covered too.
  const stopDocument = useBlockEditorStore.subscribe((next, prev) => {
    if (next.blocks === prev.blocks && next.pageSlug === prev.pageSlug) return;
    if (useSaveStatus.getState() === 'unreadable') return;
    if (useEditorSettingsStore.getState().isAutoSaveEnabled) saveDocument();
    else useSaveStatus.setState('dirty');
  });
  const stopSettings = useEditorSettingsStore.subscribe((next, prev) => {
    if (!prev.isAutoSaveEnabled && next.isAutoSaveEnabled && useSaveStatus.getState() === 'dirty') {
      saveDocument();
    }
  });
  return () => {
    stopDocument();
    stopSettings();
  };
}
