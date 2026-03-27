import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { setContent, setError } from '../store/editorSlice';
import { DownloadCloud, Loader2 } from 'lucide-react';

export const ApiFetcher: React.FC = () => {
  const [url, setUrl] = useState('https://jsonplaceholder.typicode.com/users/1');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const handleFetch = async () => {
    if (!url) return;
    setLoading(true);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      dispatch(setContent(JSON.stringify(data, null, 2)));
    } catch (e: any) {
      dispatch(setError(`Failed to fetch API: ${e.message}`));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2 bg-white dark:bg-zinc-800 p-1 rounded-md border border-zinc-200 dark:border-zinc-700 w-full shadow-sm focus-within:border-zinc-500 focus-within:ring-1 focus-within:ring-zinc-500 transition-all">
      <input
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Enter public REST API URL..."
        className="flex-1 bg-transparent border-none outline-none text-sm px-3 py-1 text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400"
      />
      <button
        onClick={handleFetch}
        disabled={loading}
        className="flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-900 dark:bg-zinc-200 dark:hover:bg-white text-white dark:text-zinc-900 px-3 py-1.5 rounded text-xs font-medium transition-colors disabled:opacity-50"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <DownloadCloud className="w-4 h-4" />}
        Fetch
      </button>
    </div>
  );
};
