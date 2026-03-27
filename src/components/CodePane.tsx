import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import Editor from '@monaco-editor/react';
import JsonToTS from 'json-to-ts';
import { Copy } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { setToastMessage } from '../store/editorSlice';

export const CodePane: React.FC = () => {
  const { content, error } = useSelector((state: RootState) => state.editor);
  const theme = useSelector((state: RootState) => state.theme.mode);
  const dispatch = useDispatch();

  const generatedCode = useMemo(() => {
    if (error || !content.trim()) return '// Fix JSON errors to generate code';
    try {
      const obj = JSON.parse(content);
      const interfaces = JsonToTS(obj);
      return interfaces.join('\n\n');
    } catch (e) {
      return '// Failed to generate code';
    }
  }, [content, error]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedCode);
    dispatch(setToastMessage('Code copied to clipboard'));
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-900">
      <div className="flex items-center justify-between p-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
        <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 uppercase tracking-wider px-2">TypeScript Interfaces</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-md transition-colors"
          >
            <Copy className="w-3.5 h-3.5" /> Copy Code
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative">
        <Editor
          height="100%"
          defaultLanguage="typescript"
          value={generatedCode}
          theme={theme === 'dark' ? 'vs-dark' : 'light'}
          options={{
            readOnly: true,
            minimap: { enabled: false },
            fontSize: 13,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            scrollBeyondLastLine: false,
            wordWrap: 'on',
          }}
        />
      </div>
    </div>
  );
};
