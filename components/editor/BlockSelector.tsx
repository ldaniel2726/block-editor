import Layers from './Layers';
import React from 'react';
import { useBlockEditorStore, type BlockType } from '@/store/useBlockEditorStore';
import { labels, localize } from '@/locales';
import { blockConfig } from '@/blockConfig';
import Templates from './Templates';
import { PlusCircle } from 'lucide-react';

const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const BlockSelector: React.FC = () => {
  const { addBlock } = useBlockEditorStore();

  const [query, setQuery] = React.useState('');
  const choices = Object.entries(blockConfig).filter(([type, config]) =>
    normalize(config.name + ' ' + type).includes(normalize(query.trim()))
  );

  return (
    <div className="w-64 bg-zinc-900 p-4 text-gray-100 border-r border-zinc-950 h-screen overflow-y-auto">
      <h3 className="text-lg font-semibold mb-4">{labels.addBlocksTitle}</h3>
      <Templates />
      <input type="search" aria-label={localize('Blokk keresése', 'Search blocks')} placeholder={localize('Blokk keresése…', 'Search blocks…')}
        className="mb-3 w-full rounded border border-zinc-600 bg-zinc-800 px-3 py-2 text-sm"
        value={query} onChange={event => setQuery(event.target.value)}
        onKeyDown={event => { if (event.key === 'Escape') setQuery(''); }} />
      {!choices.length && <p className="text-sm text-zinc-300">{localize('Nincs találat.', 'No matching blocks.')}</p>}
      <div className="space-y-2">
        {choices.map(([type, config]) => (
          <button
            key={type}
            onClick={() => addBlock(type as BlockType)}
            className="w-full flex items-center p-3 bg-zinc-800 rounded-md shadow hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-150 ease-in-out"
          >
            <PlusCircle size={20} className="mr-3 text-green-600" />
            <span className="text-sm font-medium text-gray-100">{config.name} {/* This should now be the translated name from blockConfig */}</span>
          </button>
        ))}
      </div>
      <Layers />
    </div>
  );
};

export default BlockSelector;
