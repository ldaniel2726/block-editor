import { localize } from '@/locales';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { blockConfig } from '@/blockConfig';
import { useBlockEditorStore as editor, type BlockInstance } from '@/store/useBlockEditorStore';

function move(block: BlockInstance, delta: number) {
  const { blocks } = editor.getState();
  const parent = blocks.find(item => item.id === block.parentId);
  const ids: string[] = parent ? [...parent.props.childBlockIds] : blocks.filter(b => !b.parentId).map(b => b.id);
  const index = ids.indexOf(block.id);
  const other = index + delta;
  if (index < 0 || !ids[other]) return;
  [ids[index], ids[other]] = [ids[other], ids[index]];
  if (parent) editor.getState().updateBlockProps(parent.id, { childBlockIds: ids });
  else {
    const next = [...blocks];
    const a = blocks.indexOf(block);
    const b = blocks.findIndex(item => item.id === ids[index]);
    [next[a], next[b]] = [next[b], next[a]];
    editor.setState({ blocks: next });
  }
}

export default function Layers() {
  const { blocks, selectedBlockId, selectBlock } = editor();
  const byId = new Map(blocks.map(block => [block.id, block]));
  const seen = new Set<string>();
  function rows(ids: string[], level = 0): React.ReactNode {
    return ids.map((id, i) => {
      const block = byId.get(id);
      if (!block || seen.has(id)) return null;
      seen.add(id);
      return <li key={id}>
        <div className="flex items-center py-1 text-sm" style={{ paddingLeft: Math.min(level, 4) * 10 }}>
          <button className="flex-1 truncate text-left aria-pressed:text-green-400" aria-pressed={selectedBlockId === id}
            onClick={() => {
              selectBlock(id);
              document.querySelector('main [data-block-id="' + CSS.escape(id) + '"]')?.scrollIntoView({ block: 'center' });
            }}>{i + 1}. {blockConfig[block.type].name}</button>
          <button title={localize('Feljebb', 'Move up')} className="p-1 disabled:opacity-25" disabled={!i} onClick={() => move(block, -1)}><ArrowUp size={15}/></button>
          <button title={localize('Lejjebb', 'Move down')} className="p-1 disabled:opacity-25" disabled={i === ids.length - 1} onClick={() => move(block, 1)}><ArrowDown size={15}/></button>
        </div>
        {block.props.childBlockIds?.length > 0 && <ol>{rows(block.props.childBlockIds, level + 1)}</ol>}
      </li>;
    });
  }
  return blocks.length ? <nav className="mt-5 border-t border-zinc-700 pt-4" aria-label={localize('Oldalszerkezet', 'Page outline')}>
    <h3 className="font-semibold mb-2">{localize('Oldalszerkezet', 'Page outline')}</h3>
    <ol>{rows(blocks.filter(block => !block.parentId).map(block => block.id))}</ol>
  </nav> : null;
}
