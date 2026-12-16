import { localize } from '@/locales';
import { useState } from 'react';
import { readBackup } from '@/lib/readBackup';
import { useBlockEditorStore as editor } from '@/store/useBlockEditorStore';

export default function ImportBackup() {
  const [failed, setFailed] = useState(false);
  async function restore(file: File) {
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error();
      const draft = readBackup(await file.text());
      setFailed(false);
      if (editor.getState().blocks.length && !confirm(localize('Lecseréled az aktuális oldal tartalmát?', 'Replace the current page?'))) return;
      editor.setState(draft);
    } catch { setFailed(true); }
  }
  return <div className="mb-4 border-b border-zinc-700 pb-3">
    <label>{localize('JSON importálása', 'Import JSON')}
      <input type="file" accept=".json,application/json" className="block w-full text-xs mt-1 file:rounded file:bg-zinc-700 file:p-2"
        onChange={event => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) void restore(file);
        }}/>
    </label>
    {failed && <p role="alert">{localize('Érvénytelen vagy túl nagy fájl (max. 5 MB).', 'Invalid file or file larger than 5 MB.')}</p>}
  </div>;
}
