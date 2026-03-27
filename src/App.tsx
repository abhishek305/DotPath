import React, { useEffect } from 'react';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { store, RootState } from './store';
import { Header } from './components/Header';
import { EditorPane } from './components/EditorPane';
import { ViewerPane } from './components/ViewerPane';
import { DiffPane } from './components/DiffPane';
import { SchemaPane } from './components/SchemaPane';
import { CodePane } from './components/CodePane';
import { Toast } from './components/Toast';
import { setRightPaneTab } from './store/editorSlice';
import { FileJson, GitCompare, FileCode2, Code2 } from 'lucide-react';
import { cn } from './utils/cn';

const MainLayout: React.FC = () => {
  const theme = useSelector((state: RootState) => state.theme.mode);
  const rightPaneTab = useSelector((state: RootState) => state.editor.rightPaneTab);
  const dispatch = useDispatch();

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div className="flex flex-col h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans transition-colors">
      <Header />
      
      <main className="flex-1 flex overflow-hidden">
        {/* Left Pane: Editor */}
        <section className="w-1/2 h-full flex flex-col min-w-[300px]">
          <EditorPane />
        </section>

        {/* Right Pane: Viewer / Diff */}
        <section className="w-1/2 h-full flex flex-col bg-white dark:bg-zinc-900 min-w-[300px]">
          <div className="flex items-center gap-1 p-2 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
            <button
              onClick={() => dispatch(setRightPaneTab('viewer'))}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                rightPaneTab === 'viewer' 
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm" 
                  : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50"
              )}
            >
              <FileJson className="w-4 h-4" /> Tree Viewer
            </button>
            <button
              onClick={() => dispatch(setRightPaneTab('diff'))}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                rightPaneTab === 'diff' 
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm" 
                  : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50"
              )}
            >
              <GitCompare className="w-4 h-4" /> Diff Checker
            </button>
            <button
              onClick={() => dispatch(setRightPaneTab('schema'))}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                rightPaneTab === 'schema' 
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm" 
                  : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50"
              )}
            >
              <FileCode2 className="w-4 h-4" /> Schema
            </button>
            <button
              onClick={() => dispatch(setRightPaneTab('code'))}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                rightPaneTab === 'code' 
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm" 
                  : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50"
              )}
            >
              <Code2 className="w-4 h-4" /> Code Gen
            </button>
          </div>
          
          <div className="flex-1 overflow-hidden">
            {rightPaneTab === 'viewer' && <ViewerPane />}
            {rightPaneTab === 'diff' && <DiffPane />}
            {rightPaneTab === 'schema' && <SchemaPane />}
            {rightPaneTab === 'code' && <CodePane />}
          </div>
        </section>
      </main>

      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <Provider store={store}>
      <MainLayout />
    </Provider>
  );
}

