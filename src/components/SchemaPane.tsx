import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { setSchemaContent, formatSchemaContent, minifySchemaContent, setContent, setToastMessage } from '../store/editorSlice';
import { AlignLeft, Minimize2, Trash2, AlertCircle, Wand2, ShieldAlert } from 'lucide-react';
import Editor from '@monaco-editor/react';
import { generate } from 'json-schema-faker';

export const SchemaPane: React.FC = () => {
  const { schemaContent, schemaError, validationErrors, error } = useSelector((state: RootState) => state.editor);
  const theme = useSelector((state: RootState) => state.theme.mode);
  const dispatch = useDispatch();

  const handleGenerateMock = async () => {
    if (schemaError) {
      dispatch(setToastMessage('Fix schema errors before generating mock data'));
      return;
    }
    try {
      const schema = JSON.parse(schemaContent);
      const mock = await generate(schema, { alwaysFakeOptionals: true });
      dispatch(setContent(JSON.stringify(mock, null, 2)));
      dispatch(setToastMessage('Mock data generated successfully'));
    } catch (e) {
      dispatch(setToastMessage('Failed to generate mock data'));
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-900">
      <div className="flex items-center justify-between p-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
        <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 uppercase tracking-wider px-2">JSON Schema</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={handleGenerateMock}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors"
          >
            <Wand2 className="w-3.5 h-3.5" /> Generate Mock
          </button>
          <div className="w-px h-4 bg-zinc-300 dark:bg-zinc-700 mx-1"></div>
          <button
            onClick={() => dispatch(formatSchemaContent())}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-md transition-colors"
          >
            <AlignLeft className="w-3.5 h-3.5" /> Format
          </button>
          <button
            onClick={() => dispatch(minifySchemaContent())}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-md transition-colors"
          >
            <Minimize2 className="w-3.5 h-3.5" /> Minify
          </button>
          <button
            onClick={() => dispatch(setSchemaContent(''))}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative">
        <Editor
          height="100%"
          defaultLanguage="json"
          value={schemaContent}
          onChange={(value) => dispatch(setSchemaContent(value || ''))}
          theme={theme === 'dark' ? 'vs-dark' : 'light'}
          options={{
            minimap: { enabled: false },
            formatOnPaste: true,
            fontSize: 13,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            scrollBeyondLastLine: false,
            wordWrap: 'on',
          }}
        />
        {schemaError && (
          <div className="absolute bottom-4 left-4 right-4 bg-red-100 dark:bg-red-900/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg flex items-start gap-3 shadow-lg">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="text-sm font-medium">{schemaError}</p>
          </div>
        )}
        {!schemaError && validationErrors.length > 0 && !error && (
          <div className="absolute bottom-4 left-4 right-4 bg-amber-100 dark:bg-amber-900/50 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 px-4 py-3 rounded-lg flex items-start gap-3 shadow-lg z-10 max-h-40 overflow-y-auto">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="flex flex-col gap-1">
              <p className="text-sm font-semibold mb-1">Input JSON does not match schema:</p>
              <ul className="list-disc pl-4 text-sm font-medium">
                {validationErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
