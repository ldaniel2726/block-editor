import { localize } from '@/locales';
import { Download } from 'lucide-react';
import { useBlockEditorStore } from '@/store/useBlockEditorStore';
import { download } from '@/lib/download';

export default function Backup() {
  function backup() {
    const { blocks, pageSlug, selectedBlockId } = useBlockEditorStore.getState();
    const data = { version: 0, state: { blocks, pageSlug, selectedBlockId } };
    download('block-editor.json', 'application/json', JSON.stringify(data, null, 2));
  }
  return <button title={localize('JSON letöltése', 'Download JSON')} onClick={backup} className="flex items-center gap-1 p-2 text-sm">
    <Download size={16}/> JSON
  </button>;
}
