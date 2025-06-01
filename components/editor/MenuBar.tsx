import React from 'react';
import { Editor } from '@tiptap/react';
import { Bold, Italic, Strikethrough, Pilcrow, Heading1, Heading2, Heading3, Code, List, ListOrdered, Quote } from 'lucide-react';

interface MenuBarProps {
  editor: Editor | null;
  className?: string;
}

const MenuBar: React.FC<MenuBarProps> = ({ editor, className }) => {
  if (!editor) {
    return null;
  }

  const iconSize = 18;
  const buttonClass = (isActive?: boolean) => 
    `p-1.5 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors ${isActive ? 'bg-zinc-200 dark:bg-zinc-700 text-green-500' : 'text-zinc-700 dark:text-zinc-300'}`;

  return (
    <div className={`flex items-center flex-wrap gap-1 p-2 border-b border-input bg-zinc-900 text-gray-100 rounded-t-md ${className || ''}`}>
      <button
        onClick={() => editor.chain().focus().toggleBold().run()}
        disabled={!editor.can().chain().focus().toggleBold().run()}
        className={buttonClass(editor.isActive('bold'))}
        title="Bold"
      >
        <Bold size={iconSize} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleItalic().run()}
        disabled={!editor.can().chain().focus().toggleItalic().run()}
        className={buttonClass(editor.isActive('italic'))}
        title="Italic"
      >
        <Italic size={iconSize} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleStrike().run()}
        disabled={!editor.can().chain().focus().toggleStrike().run()}
        className={buttonClass(editor.isActive('strike'))}
        title="Strikethrough"
      >
        <Strikethrough size={iconSize} />
      </button>
      <button
        onClick={() => editor.chain().focus().setParagraph().run()}
        className={buttonClass(editor.isActive('paragraph'))}
        title="Paragraph"
      >
        <Pilcrow size={iconSize} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        className={buttonClass(editor.isActive('heading', { level: 1 }))}
        title="Heading 1"
      >
        <Heading1 size={iconSize} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={buttonClass(editor.isActive('heading', { level: 2 }))}
        title="Heading 2"
      >
        <Heading2 size={iconSize} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        className={buttonClass(editor.isActive('heading', { level: 3 }))}
        title="Heading 3"
      >
        <Heading3 size={iconSize} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        className={buttonClass(editor.isActive('codeBlock'))}
        title="Code Block"
      >
        <Code size={iconSize} />
      </button>
      {/* bullet points */}
      <button
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={buttonClass(editor.isActive('bulletList'))}
        title="Bullet List"
      >
        <List size={iconSize} />
      </button>
      {/* numbered list */}
      <button
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={buttonClass(editor.isActive('orderedList'))}
        title="Numbered List"
      >
        <ListOrdered size={iconSize} />
      </button>
      {/* blockquote */}
      <button
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        className={buttonClass(editor.isActive('blockquote'))}
        title="Blockquote"
      >
        <Quote size={iconSize} />
      </button>
      {/* Add more buttons for other commands like lists, blockquotes, code blocks, etc. */}
    </div>
  );
};

export default MenuBar;
