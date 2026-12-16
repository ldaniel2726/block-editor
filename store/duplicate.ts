import { useBlockEditorStore as editor } from './useBlockEditorStore';

export function duplicate(id: string) {
  const { blocks } = editor.getState();
  const index = blocks.findIndex(block => block.id === id);
  if (index < 0) return;
  const root = blocks[index];
  const ids = new Map<string, string>([[id, crypto.randomUUID()]]);
  for (const source of ids.keys()) {
    for (const block of blocks) {
      if (block.parentId === source && !ids.has(block.id)) ids.set(block.id, crypto.randomUUID());
    }
  }
  const copies = structuredClone(blocks.filter(block => ids.has(block.id)));
  for (const block of copies) {
    block.id = ids.get(block.id)!;
    if (block.parentId) block.parentId = ids.get(block.parentId) ?? block.parentId;
    if (block.props.childBlockIds) {
      block.props.childBlockIds = block.props.childBlockIds.map((child: string) => ids.get(child)).filter(Boolean);
    }
  }
  const copy = ids.get(id)!;
  const next = blocks.map(block => {
    if (block.id !== root.parentId) return block;
    const children = [...block.props.childBlockIds];
    children.splice(children.indexOf(id) + 1, 0, copy);
    return { ...block, props: { ...block.props, childBlockIds: children } };
  });
  next.splice(index + 1, 0, ...copies);
  editor.setState({ blocks: next, selectedBlockId: copy });
}
