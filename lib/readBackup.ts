import { blockConfig, type FieldDefinition } from '@/blockConfig';
import { isStoredBlock } from '@/store/documentStorage';
import type { BlockInstance } from '@/store/useBlockEditorStore';

function check(value: unknown): asserts value {
  if (!value) throw new Error('Invalid document');
}

function validateProps(props: Record<string, unknown>, fields: Record<string, FieldDefinition>, layout = false) {
  check(props && typeof props === 'object' && !Array.isArray(props));
  for (const [key, value] of Object.entries(props)) {
    if (layout && key === 'childBlockIds') {
      check(Array.isArray(value) && value.every(id => typeof id === 'string'));
      continue;
    }
    if (key === '_tempId' || key === 'id') {
      check(typeof value === 'string' || typeof value === 'number');
      continue;
    }
    check(Object.hasOwn(fields, key));
    const field = fields[key];
    if (field.type === 'group') {
      validateProps(value as Record<string, unknown>, field.fields);
    } else if (field.type === 'repeater') {
      check(Array.isArray(value) && value.length <= 500);
      for (const item of value) validateProps(item, field.fields);
    } else if (field.type === 'number') {
      check(typeof value === 'number' && Number.isFinite(value));
    } else if (field.type === 'select') {
      check(field.options.some(option => String(option.value) === String(value)));
    } else {
      check(typeof value === 'string');
      if (value && (field.type === 'image' || /link|url/i.test(key))) {
        check(/^(https?:|mailto:|tel:)/.test(new URL(value, location.href).protocol));
      }
    }
  }
}

export function readBackup(source: string) {
  const { version, state } = JSON.parse(source);
  check(version === 0 && Array.isArray(state.blocks) && state.blocks.length <= 1000);
  const blocks: BlockInstance[] = state.blocks;
  const byId = new Map<string, BlockInstance>();
  for (const block of blocks) {
    check(isStoredBlock(block) && block.id && !byId.has(block.id));
    check(block.parentId === undefined || (typeof block.parentId === 'string' && block.parentId));
    const layout = ['container', 'columns', 'grid'].includes(block.type);
    validateProps(block.props, blockConfig[block.type].fields, layout);
    if (layout) block.props.childBlockIds ??= [];
    byId.set(block.id, block);
  }
  const seen = new Set<string>();
  function visit(block: BlockInstance, depth: number) {
    check(depth < 40 && !seen.has(block.id));
    seen.add(block.id);
    for (const id of block.props.childBlockIds ?? []) {
      const child = byId.get(id);
      check(child && child.parentId === block.id);
      visit(child, depth + 1);
    }
  }
  for (const root of blocks) if (!root.parentId) visit(root, 0);
  check(seen.size === blocks.length);
  return {
    blocks,
    pageSlug: typeof state.pageSlug === 'string' ? state.pageSlug : 'default-page',
    selectedBlockId: byId.has(state.selectedBlockId) ? state.selectedBlockId : null,
  };
}
