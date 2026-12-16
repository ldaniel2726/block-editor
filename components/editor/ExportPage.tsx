import { localize } from '@/locales';
import { useState } from 'react';
import { useBlockEditorStore } from '@/store/useBlockEditorStore';
import { download } from '@/lib/download';

export default function ExportPage() {
  const [failed, setFailed] = useState(false);
  const blocks = useBlockEditorStore(state => state.blocks);
  function exportPage() {
    const roots = document.querySelectorAll<HTMLElement>('[data-canvas] > [data-block-id]');
    const count = document.querySelectorAll('[data-canvas] [data-block-id]').length;
    if (!roots.length || count !== blocks.length) {
      setFailed(true);
      return;
    }
    const output = document.implementation.createHTMLDocument('Block Editor');
    output.documentElement.lang = document.documentElement.lang;
    output.head.insertAdjacentHTML('afterbegin', '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">');
    const style = output.createElement('style');
    for (const sheet of Array.from(document.styleSheets)) {
      if (sheet.href && new URL(sheet.href).origin !== location.origin) continue;
      for (const rule of Array.from(sheet.cssRules)) {
        if (rule.type !== CSSRule.FONT_FACE_RULE && rule.type !== CSSRule.IMPORT_RULE) {
          style.append(rule.cssText + '\n');
        }
      }
    }
    output.head.append(style);
    roots.forEach(node => output.body.append(node.cloneNode(true)));
    output.body.querySelectorAll('[data-editor-hint],script,iframe,object,embed').forEach(node => node.remove());
    output.body.querySelectorAll('*').forEach(node => {
      for (const attr of Array.from(node.attributes)) {
        if (/^(on|data-block-)/i.test(attr.name)) node.removeAttribute(attr.name);
      }
    });
    Array.from(output.links).forEach(link => {
      const href = link.getAttribute('href')?.trim() ?? '';
      if (!/^(#|\/|https?:|mailto:|tel:)/i.test(href)) link.removeAttribute('href');
    });
    setFailed(false);
    download('page.html', 'text/html', '<!doctype html>\n' + output.documentElement.outerHTML);
  }
  return <button title="HTML export" className="p-2 text-sm disabled:opacity-40" disabled={!blocks.length} onClick={exportPage}>
    {failed ? localize('Betöltés… Újra', 'Loading… Retry') : 'HTML ↓'}
  </button>;
}
