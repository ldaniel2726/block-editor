import React from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import MenuBar from './MenuBar';

interface RichTextEditorProps {
  content: string;
  onChange: (newContent: string) => void;
  className?: string;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({ content, onChange, className }) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // Configure StarterKit options here if needed
        // For example, to disable some default extensions:
        // heading: false,
        // blockquote: false,
      }),
    ],
    content: content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  if (!editor) {
    return null;
  }

  return (
    <div className={`tiptap-editor-wrapper border border-input rounded-md border-zinc-600 ${className || ''}`}>
      <MenuBar editor={editor} />
      <EditorContent editor={editor} className="p-2 focus:outline-none prose dark:prose-invert max-w-none" />
    </div>
  );
};

export default RichTextEditor;
