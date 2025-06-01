import React from 'react';
import { useBlockEditorStore, type BlockType } from '@/store/useBlockEditorStore';
import { hu } from '@/locales/hu';
import { blockConfig } from '@/blockConfig';
import { PlusCircle } from 'lucide-react';

const BlockSelector: React.FC = () => {
  const { addBlock } = useBlockEditorStore();

  return (
    <div className="w-64 bg-zinc-900 p-4 text-gray-100 border-r border-zinc-950 h-screen overflow-y-auto">
      <h3 className="text-lg font-semibold mb-4">{hu.addBlocksTitle}</h3>
      <div className="space-y-2">
        {Object.entries(blockConfig).map(([type, config]) => (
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
    </div>
  );
};

export default BlockSelector;
