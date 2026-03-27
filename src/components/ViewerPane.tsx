import React, { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { setToastMessage, setSelectedPath } from '../store/editorSlice';
import { ChevronRight, ChevronDown, Copy, Check, AlertCircle } from 'lucide-react';
import { cn } from '../utils/cn';

interface JsonNodeProps {
  keyName: string | null;
  value: any;
  path: string;
  isLast: boolean;
  isRoot?: boolean;
}

const JsonNode: React.FC<JsonNodeProps> = ({ keyName, value, path, isLast, isRoot = false }) => {
  const [expanded, setExpanded] = useState(true);
  const selectedPath = useSelector((state: RootState) => state.editor.selectedPath);
  const dispatch = useDispatch();

  const type = typeof value;
  const isObject = value !== null && type === 'object';
  const isArray = Array.isArray(value);
  const isSelected = selectedPath === path && path !== '';

  const handleSelectPath = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (path) {
      dispatch(setSelectedPath(path));
    }
  };

  const renderValue = () => {
    if (value === null) return <span className="text-zinc-500 dark:text-zinc-400 italic">null</span>;
    if (type === 'boolean') return <span className="text-purple-600 dark:text-purple-400">{value ? 'true' : 'false'}</span>;
    if (type === 'number') return <span className="text-orange-600 dark:text-orange-400">{value}</span>;
    if (type === 'string') return <span className="text-emerald-600 dark:text-emerald-400">"{value}"</span>;
    return <span>{String(value)}</span>;
  };

  if (isObject) {
    const entries = Object.entries(value);
    const isEmpty = entries.length === 0;

    return (
      <div className={cn("font-mono text-sm leading-6", !isRoot && "ml-6")}>
        <div 
          className={cn(
            "flex items-start group rounded px-1 -ml-1 transition-colors",
            isSelected ? "bg-zinc-100 dark:bg-zinc-800/80" : "hover:bg-zinc-100 dark:hover:bg-zinc-800/50"
          )}
          onClick={handleSelectPath}
        >
          {!isEmpty && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setExpanded(!expanded);
              }}
              className="w-4 h-4 mt-1 -ml-4 flex items-center justify-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 shrink-0"
            >
              {expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            </button>
          )}
          
          <div className={cn("flex items-center flex-wrap cursor-pointer", isEmpty && "ml-4")}>
            {keyName !== null && (
              <span className="text-blue-600 dark:text-blue-400 font-medium">
                "{keyName}"
              </span>
            )}
            {keyName !== null && <span className="text-zinc-600 dark:text-zinc-400 mr-1">:</span>}
            <span className="text-zinc-600 dark:text-zinc-400">{isArray ? '[' : '{'}</span>
            
            {!expanded && !isEmpty && (
              <span className="text-zinc-400 dark:text-zinc-500 mx-2 italic">
                {isArray ? `${entries.length} items` : `${entries.length} keys`}
              </span>
            )}
            
            {(!expanded || isEmpty) && (
              <span className="text-zinc-600 dark:text-zinc-400">
                {isArray ? ']' : '}'}{!isLast && ','}
              </span>
            )}
          </div>
        </div>

        {expanded && !isEmpty && (
          <div>
            {entries.map(([k, v], i) => {
              const childPath = isRoot && keyName === null 
                ? (isArray ? `[${k}]` : k)
                : (isArray ? `${path}[${k}]` : `${path ? path + '.' : ''}${k}`);
                
              return (
                <JsonNode 
                  key={k} 
                  keyName={isArray ? null : k} 
                  value={v} 
                  path={childPath} 
                  isLast={i === entries.length - 1} 
                />
              );
            })}
            <div className="text-zinc-600 dark:text-zinc-400 pl-1">
              {isArray ? ']' : '}'}{!isLast && ','}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={cn("font-mono text-sm leading-6 flex items-start group", !isRoot && "ml-6")}>
      <div 
        className={cn(
          "flex items-center flex-wrap cursor-pointer rounded px-1 -ml-1 transition-colors",
          isSelected ? "bg-zinc-50 dark:bg-zinc-900/30" : "hover:bg-zinc-100 dark:hover:bg-zinc-800/50"
        )}
        onClick={handleSelectPath}
      >
        {keyName !== null && (
          <span className="text-blue-600 dark:text-blue-400 font-medium">
            "{keyName}"
          </span>
        )}
        {keyName !== null && <span className="text-zinc-600 dark:text-zinc-400 mr-1">:</span>}
        {renderValue()}
        {!isLast && <span className="text-zinc-600 dark:text-zinc-400">,</span>}
      </div>
    </div>
  );
};

export const ViewerPane: React.FC = () => {
  const { content, selectedPath, error } = useSelector((state: RootState) => state.editor);
  const dispatch = useDispatch();
  const [copied, setCopied] = useState(false);
  
  const parsedJson = useMemo(() => {
    if (!content.trim()) return null;
    try {
      return JSON.parse(content);
    } catch (e) {
      return undefined;
    }
  }, [content]);

  const handleCopyPath = () => {
    if (!selectedPath) return;
    navigator.clipboard.writeText(selectedPath);
    setCopied(true);
    dispatch(setToastMessage('Path copied to clipboard!'));
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-zinc-50 dark:bg-zinc-900/50">
      <div className="flex-1 overflow-auto p-6">
        {parsedJson === null ? (
          <div className="h-full flex items-center justify-center text-zinc-400 dark:text-zinc-500">
            Paste JSON to view tree
          </div>
        ) : parsedJson === undefined ? (
          <div className="h-full flex flex-col items-center justify-center text-red-500 dark:text-red-400 p-6 text-center">
            <AlertCircle className="w-10 h-10 mb-4 opacity-80" />
            <h3 className="text-lg font-semibold mb-2">Invalid JSON</h3>
            <code className="text-sm bg-red-100 dark:bg-red-900/30 px-4 py-2 rounded-lg max-w-full overflow-auto">
              {error || "Syntax error in JSON"}
            </code>
          </div>
        ) : (
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm min-h-full">
            <JsonNode keyName={null} value={parsedJson} path="" isLast={true} isRoot={true} />
          </div>
        )}
      </div>

      {/* Path Display Footer */}
      <div className="p-3 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center gap-3 shrink-0">
        <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
          Selected Path:
        </span>
        <div className="flex-1 flex items-center gap-2 overflow-hidden bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5">
          <code className="flex-1 text-sm font-mono text-zinc-800 dark:text-zinc-200 truncate">
            {selectedPath || <span className="text-zinc-400 italic">Click any element to get its path...</span>}
          </code>
          <button
            onClick={handleCopyPath}
            disabled={!selectedPath}
            className="shrink-0 p-1.5 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-md transition-colors disabled:opacity-50 disabled:hover:bg-transparent"
            title="Copy Path"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
