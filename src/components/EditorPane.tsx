import React, { useEffect, useMemo, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { setContent, formatContent, minifyContent, undo, redo, setValidationErrors, setJsonPathQuery, setJsonPathResult, setToastMessage } from '../store/editorSlice';
import { ApiFetcher } from './ApiFetcher';
import { AlignLeft, Minimize2, Trash2, AlertCircle, Undo2, Redo2, ShieldAlert, Upload, Download, FileJson, Table, Search, CheckCircle2 } from 'lucide-react';
import Ajv from 'ajv';
import Editor from '@monaco-editor/react';
import YAML from 'yaml';
import Papa from 'papaparse';
import { JSONPath } from 'jsonpath-plus';

export const EditorPane: React.FC = () => {
  const { content, error, past, future, schemaContent, validationErrors, jsonPathQuery, jsonPathResult } = useSelector((state: RootState) => state.editor);
  const theme = useSelector((state: RootState) => state.theme.mode);
  const dispatch = useDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ajv = useMemo(() => new Ajv({ allErrors: true }), []);

  useEffect(() => {
    if (error) {
      dispatch(setValidationErrors([]));
      return;
    }

    try {
      const parsedContent = JSON.parse(content);
      const parsedSchema = JSON.parse(schemaContent);
      
      const validate = ajv.compile(parsedSchema);
      const valid = validate(parsedContent);

      if (!valid && validate.errors) {
        const errors = validate.errors.map(err => 
          `${err.instancePath || 'root'} ${err.message}`
        );
        dispatch(setValidationErrors(errors));
      } else {
        dispatch(setValidationErrors([]));
      }
    } catch (e) {
      // If schema is invalid or content is invalid JSON, we don't show schema errors here
      dispatch(setValidationErrors([]));
    }
  }, [content, schemaContent, error, ajv, dispatch]);

  useEffect(() => {
    if (jsonPathQuery.trim() && !error) {
      try {
        const parsed = JSON.parse(content);
        const result = JSONPath({ path: jsonPathQuery, json: parsed });
        dispatch(setJsonPathResult(JSON.stringify(result, null, 2)));
      } catch (e) {
        dispatch(setJsonPathResult(null));
      }
    } else {
      dispatch(setJsonPathResult(null));
    }
  }, [jsonPathQuery, content, error, dispatch]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        dispatch(setContent(result));
        dispatch(setToastMessage('File loaded successfully'));
      };
      reader.readAsText(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.json';
    a.click();
    URL.revokeObjectURL(url);
    dispatch(setToastMessage('File downloaded'));
  };

  const convertToYaml = () => {
    if (error) return dispatch(setToastMessage('Fix JSON errors before converting'));
    try {
      const yamlStr = YAML.stringify(JSON.parse(content));
      const blob = new Blob([yamlStr], { type: 'text/yaml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'data.yaml';
      a.click();
      URL.revokeObjectURL(url);
      dispatch(setToastMessage('Exported as YAML'));
    } catch (e) {
      dispatch(setToastMessage('Failed to convert to YAML'));
    }
  };

  const convertToCsv = () => {
    if (error) return dispatch(setToastMessage('Fix JSON errors before converting'));
    try {
      const parsed = JSON.parse(content);
      // Ensure it's an array of objects for CSV
      const dataToConvert = Array.isArray(parsed) ? parsed : [parsed];
      const csvStr = Papa.unparse(dataToConvert);
      const blob = new Blob([csvStr], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'data.csv';
      a.click();
      URL.revokeObjectURL(url);
      dispatch(setToastMessage('Exported as CSV'));
    } catch (e) {
      dispatch(setToastMessage('Failed to convert to CSV'));
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 transition-colors">
      <div className="flex flex-col border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/20">
        {/* Top Toolbar */}
        <div className="flex items-center justify-between p-3 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 uppercase tracking-wider">Input JSON</h2>
            {validationErrors.length > 0 && !error && (
              <span className="flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded-md" title="JSON does not match schema">
                <ShieldAlert className="w-3.5 h-3.5" /> Invalid Schema
              </span>
            )}
            {validationErrors.length === 0 && !error && content.trim() && (
              <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded-md" title="JSON matches schema">
                <CheckCircle2 className="w-3.5 h-3.5" /> Valid Schema
              </span>
            )}
            <div className="w-px h-4 bg-zinc-300 dark:bg-zinc-700"></div>
            <div className="flex items-center bg-zinc-100 dark:bg-zinc-800/50 rounded-md p-0.5">
              <button
                onClick={() => dispatch(undo())}
                disabled={past.length === 0}
                className="p-1.5 text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-700 rounded transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                title="Undo"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => dispatch(redo())}
                disabled={future.length === 0}
                className="p-1.5 text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-700 rounded transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                title="Redo"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => dispatch(formatContent())}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-md transition-colors"
              title="Format JSON"
            >
              <AlignLeft className="w-3.5 h-3.5" /> Format
            </button>
            <button
              onClick={() => dispatch(minifyContent())}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-md transition-colors"
              title="Minify JSON"
            >
              <Minimize2 className="w-3.5 h-3.5" /> Minify
            </button>
            <div className="w-px h-4 bg-zinc-300 dark:bg-zinc-700 mx-1"></div>
            <button
              onClick={() => dispatch(setContent(''))}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
              title="Clear Editor"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          </div>
        </div>

        {/* Secondary Toolbar: I/O and Tools */}
        <div className="flex flex-col gap-3 p-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            {/* Import / Export Group */}
            <div className="flex items-center gap-2">
              <input type="file" accept=".json" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700 rounded-md transition-colors shadow-sm"
                title="Import JSON File"
              >
                <Upload className="w-3.5 h-3.5" /> Import
              </button>
              
              <div className="flex items-center rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 shadow-sm overflow-hidden">
                <div className="px-3 py-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 border-r border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50">
                  Export
                </div>
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors border-r border-zinc-200 dark:border-zinc-700"
                  title="Download JSON File"
                >
                  <Download className="w-3.5 h-3.5" /> JSON
                </button>
                <button
                  onClick={convertToYaml}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors border-r border-zinc-200 dark:border-zinc-700"
                  title="Export as YAML"
                >
                  <FileJson className="w-3.5 h-3.5" /> YAML
                </button>
                <button
                  onClick={convertToCsv}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors"
                  title="Export as CSV"
                >
                  <Table className="w-3.5 h-3.5" /> CSV
                </button>
              </div>
            </div>

            {/* API Fetcher */}
            <div className="flex-1 max-w-md">
              <ApiFetcher />
            </div>
          </div>

          {/* JSONPath Query */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -tranzinc-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={jsonPathQuery}
              onChange={(e) => dispatch(setJsonPathQuery(e.target.value))}
              placeholder="JSONPath Query (e.g., $.users[?(@.age > 18)])"
              className="w-full pl-9 pr-4 py-2 text-sm bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 rounded-md outline-none transition-all text-zinc-800 dark:text-zinc-200 shadow-sm"
            />
          </div>
        </div>
      </div>

      <div className="relative flex-1 overflow-hidden flex flex-col">
        <div className="flex-1 min-h-0">
          <Editor
            height="100%"
            defaultLanguage="json"
            value={content}
            onChange={(value) => dispatch(setContent(value || ''))}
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
        </div>

        {jsonPathResult && (
          <div className="h-1/3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 flex flex-col">
            <div className="px-4 py-2 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
              <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase">JSONPath Result</span>
              <button onClick={() => dispatch(setJsonPathQuery(''))} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              <pre className="text-xs font-mono text-zinc-800 dark:text-zinc-200">{jsonPathResult}</pre>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute bottom-4 left-4 right-4 bg-red-100 dark:bg-red-900/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg flex items-start gap-3 shadow-lg z-10">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
};
