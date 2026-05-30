import {
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import Quill from "quill";
import "quill/dist/quill.snow.css";

/* ========= TYPES ========= */

export interface TextEditorHandle {
  clear: () => void;
}

interface TextEditorProps {
  value?: string;
  onChange: (value: string) => void;
}

/* ========= COMPONENT ========= */

const TextEditor = forwardRef<TextEditorHandle, TextEditorProps>(
  ({ value, onChange }, ref) => {
    const editorRef = useRef<HTMLDivElement | null>(null);
    const quillRef = useRef<Quill | null>(null);
    const isUpdatingRef = useRef<boolean>(false);

    /* ========= Expose clear() ========= */
    useImperativeHandle(ref, () => ({
      clear: () => {
        if (quillRef.current) {
          quillRef.current.setText("");
        }
      },
    }));

    /* ========= INIT QUILL ========= */
    useEffect(() => {
      if (quillRef.current || !editorRef.current) return;

      quillRef.current = new Quill(editorRef.current, {
        theme: "snow",
        modules: {
          toolbar: [
            [{ header: [1, 2, false] }],
            ["bold", "italic", "underline"],
            [{ list: "ordered" }, { list: "bullet" }],
            ["clean"],
          ],
        },
      });

      quillRef.current.on("text-change", () => {
        if (isUpdatingRef.current) return;

        onChange(quillRef.current!.root.innerHTML);
      });
    }, [onChange]);

    /* ========= SYNC VALUE ========= */
    useEffect(() => {
      if (!quillRef.current) return;
      if (value === undefined || value === null) return;

      const editorHTML = quillRef.current.root.innerHTML;

      if (editorHTML !== value) {
        isUpdatingRef.current = true;
        quillRef.current.root.innerHTML = value || "";
        isUpdatingRef.current = false;
      }
    }, [value]);

    return <div ref={editorRef} />;
  }
);

export default TextEditor;
