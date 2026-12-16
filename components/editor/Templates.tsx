import { useBlockEditorStore as editor, type BlockInstance } from '@/store/useBlockEditorStore';

const templates: Record<string, Pick<BlockInstance, 'type' | 'props'>[]> = {
  'Esemény': [
    { type: 'hero', props: { title: 'Budapest Design Meetup', subtitle: 'Szeptember 18. · Budapest', ctaText: '', ctaLink: '' } },
    { type: 'spacer', props: { height: 32 } },
    { type: 'text', props: { content: '<h2>Program</h2><p>18:00 Kapunyitás</p><p>18:30 Előadások</p><p>20:00 Beszélgetés</p>' } },
  ],
  'Portfólió': [
    { type: 'hero', props: { title: 'Válogatott munkák', subtitle: 'Webfejlesztés és design', ctaText: '', ctaLink: '' } },
    { type: 'divider', props: {} },
    { type: 'text', props: { content: '<h2>Rólam</h2><p>Bemutatkozás és elérhetőségek</p>' } },
  ],
};

export default function Templates() {
  return <details className="mb-3 text-sm">
    <summary className="cursor-pointer py-2">Sablon hozzáadása</summary>
    {Object.entries(templates).map(([name, parts]) => (
      <button key={name} className="block rounded p-2 w-full text-left hover:bg-zinc-800"
        onClick={() => {
          const items = parts.map(part => ({ ...structuredClone(part), id: crypto.randomUUID() }));
          editor.setState(state => ({ blocks: [...state.blocks, ...items], selectedBlockId: items[0].id }));
        }}>{name}</button>
    ))}
  </details>;
}
