import { useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";

const tools = [
  ["Bold", (e) => e.toggleBold(), "bold"],
  ["Italic", (e) => e.toggleItalic(), "italic"],
  ["Underline", (e) => e.toggleUnderline(), "underline"],
  ["Heading 1", (e) => e.toggleHeading({ level: 1 }), "heading", { level: 1 }],
  ["Heading 2", (e) => e.toggleHeading({ level: 2 }), "heading", { level: 2 }],
  ["Bulleted list", (e) => e.toggleBulletList(), "bulletList"],
  ["Numbered list", (e) => e.toggleOrderedList(), "orderedList"],
];

export default function Editor({ doc, onChange }) {
  const [title, setTitle] = useState(doc.title);
  const titleRef = useRef(doc.title);
  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: doc.content,
    onUpdate: ({ editor }) => onChange(titleRef.current, editor.getHTML()),
  });
  if (!editor) return null;
  return (
    <>
      <input
        className="w-full border-b border-slate-300 bg-transparent py-2 text-2xl font-semibold"
        aria-label="Document title"
        maxLength={120}
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          titleRef.current = e.target.value;
          onChange(e.target.value, editor.getHTML());
        }}
      />
      <div className="my-3 flex flex-wrap gap-2">
        {tools.map(([label, cmd, name, attrs]) => (
          <button
            key={label}
            aria-pressed={editor.isActive(name, attrs)}
            className=" cursor-pointer rounded border border-slate-300 bg-white px-3 py-1 aria-pressed:bg-amber-200"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => cmd(editor.chain().focus()).run()}
          >
            {label}
          </button>
        ))}
      </div>
      <EditorContent editor={editor} className="bg-white p-6 md:p-12" />
    </>
  );
}
