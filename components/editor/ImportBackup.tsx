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
      if (editor.getState().blocks.length && !confirm('Lecseréled az aktuális oldal tartalmát?')) return;
      editor.setState(draft);
    } catch { setFailed(true); }
  }
  return <div className="mb-4 border-b border-zinc-700 pb-3">
    <label>JSON importálása
      <input type="file" accept=".json,application/json" className="block w-full text-xs mt-1 file:rounded file:bg-zinc-700 file:p-2"
        onChange={event => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) void restore(file);
        }}/>
    </label>
    {failed && <p role="alert">Érvénytelen vagy túl nagy fájl (max. 5 MB).</p>}
  </div>;
}
