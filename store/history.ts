import { create } from 'zustand';
import { useBlockEditorStore as editor } from './useBlockEditorStore';

type Snapshot = Pick<ReturnType<typeof editor.getState>, 'blocks' | 'selectedBlockId' | 'pageSlug'>;
const snapshot = ({ blocks, selectedBlockId, pageSlug }: Snapshot) => ({ blocks, selectedBlockId, pageSlug });
const past: Snapshot[] = [];
const future: Snapshot[] = [];
let replaying = false;
export const useHistory = create(() => ({ canUndo: false, canRedo: false }));
const refresh = () => useHistory.setState({ canUndo: past.length > 0, canRedo: future.length > 0 });

export function connectHistory() {
  past.length = future.length = 0;
  refresh();
  return editor.subscribe((next, prev) => {
    if (replaying || (next.blocks === prev.blocks && next.pageSlug === prev.pageSlug)) return;
    past.push(snapshot(prev));
    if (past.length > 50) past.shift();
    future.length = 0;
    refresh();
  });
}

function restore(from: Snapshot[], to: Snapshot[]) {
  const state = from.pop();
  if (!state) return;
  to.push(snapshot(editor.getState()));
  replaying = true;
  try {
    editor.setState(state);
  } finally {
    replaying = false;
    refresh();
  }
}

export const undo = () => restore(past, future);
export const redo = () => restore(future, past);
