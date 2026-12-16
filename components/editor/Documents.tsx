import { localize } from '@/locales';
import ImportBackup from './ImportBackup';
import { useState } from 'react';
import { Files, Trash2 } from 'lucide-react';
import { useBlockEditorStore as editor } from '@/store/useBlockEditorStore';
import { isStoredBlock } from '@/store/documentStorage';

const prefix = 'block-editor-copy:';
export default function Documents() {
  const [name, setName] = useState('');
  const [names, setNames] = useState<string[]>([]);
  const [error, setError] = useState(false);
  function safely(action: () => void) {
    try {
      action();
      setNames(Object.keys(localStorage).filter(key => key.startsWith(prefix)).map(key => key.slice(prefix.length)).sort());
      setError(false);
    } catch { setError(true); }
  }
  function save() {
    const title = name.trim();
    if (!title) return;
    const key = prefix + title;
    if (localStorage.getItem(key) !== null && !confirm(localize('Felülírod a mentett példányt?', 'Overwrite the saved copy?'))) return;
    const { blocks } = editor.getState();
    localStorage.setItem(key, JSON.stringify(blocks));
    setName('');
  }
  function open(title: string) {
    const blocks = JSON.parse(localStorage.getItem(prefix + title) ?? 'null');
    if (!Array.isArray(blocks) || !blocks.every(isStoredBlock)) throw new Error();
    if (editor.getState().blocks.length && !confirm(localize('Lecseréled az aktuális oldal tartalmát?', 'Replace the current page?'))) return;
    editor.setState({ blocks, pageSlug: title, selectedBlockId: null });
    setName(title);
  }
  return (
    <details className="static" onToggle={event => { if (event.currentTarget.open) safely(() => {}); }}>
      <summary className="cursor-pointer flex items-center gap-1 p-2 text-sm"><Files size={17}/> {localize('Fájl', 'File')}</summary>
      <div className="absolute left-2 top-full w-72 max-w-[95%] max-h-[70vh] overflow-auto rounded-lg bg-zinc-900 text-zinc-100 shadow-xl p-4 text-sm">
        <ImportBackup />
        <h3 className="font-semibold mb-2">{localize('Helyi másolatok', 'Local copies')}</h3>
        <form className="flex gap-2" onSubmit={event => { event.preventDefault(); safely(save); }}>
          <input aria-label={localize('Másolat neve', 'Copy name')} placeholder={localize('Másolat neve', 'Copy name')} className="min-w-0 flex-1 p-2 rounded bg-zinc-800" maxLength={70} value={name} onChange={event => setName(event.target.value)} />
          <button disabled={!name.trim()} className="bg-green-700 rounded px-2 disabled:opacity-50">{localize('Mentés másként', 'Save as')}</button>
        </form>
        {error && <p role="alert">{localize('A művelet nem sikerült.', 'The operation failed.')}</p>}
        {names.map(title => <div key={title} className="flex justify-between gap-2 pt-2">
          <button className="truncate hover:underline" onClick={() => safely(() => open(title))}>{title}</button>
          <button aria-label={localize('Törlés: ', 'Delete ') + title} onClick={() => safely(() => {
            if (confirm(localize('Törlöd a mentett példányt?', 'Delete the saved copy?'))) localStorage.removeItem(prefix + title);
          })}><Trash2 size={16}/></button>
        </div>)}
      </div>
    </details>
  );
}
