import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { toggleTheme } from '../store/themeSlice';
import { Moon, Sun, Braces, Download } from 'lucide-react';

export const Header: React.FC = () => {
  const theme = useSelector((state: RootState) => state.theme.mode);
  const content = useSelector((state: RootState) => state.editor.content);
  const dispatch = useDispatch();

  const handleDownload = () => {
    const date = new Date();
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const filename = `editor-content-${yyyy}${mm}${dd}.json`;

    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 transition-colors">
      <div className="flex items-center gap-3">
        <div className="bg-zinc-800 dark:bg-zinc-200 p-2 rounded-lg">
          <Braces className="w-6 h-6 text-white dark:text-zinc-900" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white leading-tight">DotPath</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Format, View & Compare</p>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 rounded-lg text-sm font-medium transition-colors"
          title="Download JSON"
        >
          <Download className="w-4 h-4" />
          <span>Download</span>
        </button>
        <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-700"></div>
        <button
          onClick={() => dispatch(toggleTheme())}
          className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>
    </header>
  );
};
