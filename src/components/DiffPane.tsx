import React, { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { setCompareContent, formatCompareContent, minifyCompareContent } from '../store/editorSlice';
import ReactDiffViewer, { DiffMethod } from 'react-diff-viewer-continued';
import { AlignLeft, Minimize2, Trash2, FileEdit, Eye, Columns, Rows, Filter } from 'lucide-react';
import { cn } from '../utils/cn';
import Editor from '@monaco-editor/react';

export const DiffPane: React.FC = () => {
  const { content, compareContent } = useSelector((state: RootState) => state.editor);
  const theme = useSelector((state: RootState) => state.theme.mode);
  const dispatch = useDispatch();
  const [viewMode, setViewMode] = useState<'input' | 'diff'>('diff');
  const [splitView, setSplitView] = useState(true);
  const [showDiffOnly, setShowDiffOnly] = useState(true);

  const { str1, str2 } = useMemo(() => {
    let s1 = content;
    let s2 = compareContent;
    try {
      s1 = JSON.stringify(JSON.parse(content || '{}'), null, 2);
    } catch (e) {}
    try {
      s2 = JSON.stringify(JSON.parse(compareContent || '{}'), null, 2);
    } catch (e) {}
    return { str1: s1, str2: s2 };
  }, [content, compareContent]);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-900">
      <div className="flex items-center justify-between p-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
        <div className="flex bg-zinc-200/50 dark:bg-zinc-800/50 p-1 rounded-lg">
          <button
            onClick={() => setViewMode('diff')}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
              viewMode === 'diff' ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm" : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
            )}
          >
            <Eye className="w-3.5 h-3.5" /> View Diff
          </button>
          <button
            onClick={() => setViewMode('input')}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
              viewMode === 'input' ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm" : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
            )}
          >
            <FileEdit className="w-3.5 h-3.5" /> Edit Compare JSON
          </button>
        </div>

        {viewMode === 'input' && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => dispatch(formatCompareContent())}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-md transition-colors"
            >
              <AlignLeft className="w-3.5 h-3.5" /> Format
            </button>
            <button
              onClick={() => dispatch(minifyCompareContent())}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-md transition-colors"
            >
              <Minimize2 className="w-3.5 h-3.5" /> Minify
            </button>
            <button
              onClick={() => dispatch(setCompareContent(''))}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          </div>
        )}

        {viewMode === 'diff' && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowDiffOnly(!showDiffOnly)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-md transition-colors"
            >
              <Filter className="w-3.5 h-3.5" />
              {showDiffOnly ? 'Show All Lines' : 'Show Context Only'}
            </button>
            <button
              onClick={() => setSplitView(!splitView)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-md transition-colors"
            >
              {splitView ? <Rows className="w-3.5 h-3.5" /> : <Columns className="w-3.5 h-3.5" />}
              {splitView ? 'Inline View' : 'Split View'}
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-hidden relative">
        {viewMode === 'input' ? (
          <Editor
            height="100%"
            defaultLanguage="json"
            value={compareContent}
            onChange={(value) => dispatch(setCompareContent(value || ''))}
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
        ) : (
          <div className="h-full overflow-auto bg-white dark:bg-[#0d1117] text-sm">
            <ReactDiffViewer
              oldValue={str1}
              newValue={str2}
              splitView={splitView}
              showDiffOnly={showDiffOnly}
              useDarkTheme={theme === 'dark'}
              compareMethod={DiffMethod.WORDS}
              styles={{
                variables: {
                  light: {
                    diffViewerColor: '#57606a',
                  },
                  dark: {
                    diffViewerBackground: '#0d1117',
                    diffViewerColor: '#8b949e',
                    addedBackground: '#2ea04326',
                    addedColor: '#3fb950',
                    removedBackground: '#f851491a',
                    removedColor: '#f85149',
                    wordAddedBackground: '#2ea0434d',
                    wordRemovedBackground: '#f851494d',
                    addedGutterBackground: '#2ea04326',
                    removedGutterBackground: '#f851491a',
                    gutterBackground: '#0d1117',
                    gutterBackgroundDark: '#0d1117',
                    highlightBackground: '#1f6feb33',
                    highlightGutterBackground: '#1f6feb33',
                    codeFoldGutterBackground: '#161b22',
                    codeFoldBackground: '#161b22',
                    emptyLineBackground: '#0d1117',
                    gutterColor: '#484f58',
                    addedGutterColor: '#c9d1d9',
                    removedGutterColor: '#c9d1d9',
                  }
                }
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};
