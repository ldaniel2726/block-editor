import { saveDocument } from '@/store/documentStorage';
import { undo, redo } from '@/store/history';
import { useBlockEditorStore } from '@/store/useBlockEditorStore';
import { useEditorSettingsStore } from '@/store/useEditorSettingsStore';

export function handleShortcut(event: KeyboardEvent) {
  if (event.defaultPrevented || event.isComposing || event.altKey || event.repeat) return;
  const settings = useEditorSettingsStore.getState();
  const key = event.key.toLowerCase();
  const modifier = event.metaKey || event.ctrlKey;
  if (modifier && key === 's' && !event.shiftKey) {
    event.preventDefault();
    saveDocument();
    return;
  }
  if (event.target instanceof Element && event.target.closest('input, select, textarea, [contenteditable], dialog')) return;
  if (key === 'escape') {
    if (settings.isPreviewMode) settings.setIsPreviewMode(false);
    else useBlockEditorStore.getState().selectBlock(null);
  }
  if (!settings.isPreviewMode && modifier && (key === 'z' || key === 'y')) {
    event.preventDefault();
    if (event.shiftKey || key === 'y') redo();
    else undo();
  }
}
