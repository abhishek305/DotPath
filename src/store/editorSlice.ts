import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface EditorState {
  content: string;
  compareContent: string;
  schemaContent: string;
  rightPaneTab: 'viewer' | 'diff' | 'schema' | 'code';
  error: string | null;
  schemaError: string | null;
  validationErrors: string[];
  jsonPathQuery: string;
  jsonPathResult: string | null;
  toastMessage: string | null;
  selectedPath: string | null;
  past: string[];
  future: string[];
}

const initialJson = {
  name: "DotPath",
  version: "1.0.0",
  features: ["Editor", "Viewer", "Diff Checker", "API Fetcher"],
  settings: {
    theme: "dark",
    indent: 2
  }
};

const compareJson = {
  name: "DotPath Pro",
  version: "1.0.0",
  features: ["Editor", "Viewer", "Diff Checker", "API Fetcher", "Cloud Sync"],
  settings: {
    theme: "light",
    indent: 4
  }
};

const defaultSchema = {
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "version": { "type": "string" },
    "features": {
      "type": "array",
      "items": { "type": "string" }
    },
    "settings": {
      "type": "object",
      "properties": {
        "theme": { "type": "string", "enum": ["light", "dark"] },
        "indent": { "type": "number" }
      },
      "required": ["theme"]
    }
  },
  "required": ["name", "version"]
};

const initialState: EditorState = {
  content: JSON.stringify(initialJson, null, 2),
  compareContent: JSON.stringify(compareJson, null, 2),
  schemaContent: JSON.stringify(defaultSchema, null, 2),
  rightPaneTab: 'viewer',
  error: null,
  schemaError: null,
  validationErrors: [],
  jsonPathQuery: '',
  jsonPathResult: null,
  toastMessage: null,
  selectedPath: null,
  past: [],
  future: [],
};

let lastSaveTime = 0;

const editorSlice = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    setContent: (state, action: PayloadAction<string>) => {
      if (state.content !== action.payload) {
        const now = Date.now();
        if (Math.abs(state.content.length - action.payload.length) > 1 || now - lastSaveTime > 1000) {
          state.past.push(state.content);
          if (state.past.length > 50) state.past.shift();
          state.future = [];
          lastSaveTime = now;
        }
        state.content = action.payload;
        if (!action.payload.trim()) {
          state.error = null;
          return;
        }
        try {
          JSON.parse(action.payload);
          state.error = null;
        } catch (e: any) {
          state.error = e.message;
        }
      }
    },
    setCompareContent: (state, action: PayloadAction<string>) => {
      state.compareContent = action.payload;
    },
    setSchemaContent: (state, action: PayloadAction<string>) => {
      state.schemaContent = action.payload;
      if (!action.payload.trim()) {
        state.schemaError = null;
        return;
      }
      try {
        JSON.parse(action.payload);
        state.schemaError = null;
      } catch (e: any) {
        state.schemaError = e.message;
      }
    },
    setValidationErrors: (state, action: PayloadAction<string[]>) => {
      state.validationErrors = action.payload;
    },
    setJsonPathQuery: (state, action: PayloadAction<string>) => {
      state.jsonPathQuery = action.payload;
    },
    setJsonPathResult: (state, action: PayloadAction<string | null>) => {
      state.jsonPathResult = action.payload;
    },
    setRightPaneTab: (state, action: PayloadAction<'viewer' | 'diff' | 'schema' | 'code'>) => {
      state.rightPaneTab = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setToastMessage: (state, action: PayloadAction<string | null>) => {
      state.toastMessage = action.payload;
    },
    setSelectedPath: (state, action: PayloadAction<string | null>) => {
      state.selectedPath = action.payload;
    },
    formatContent: (state) => {
      try {
        const formatted = JSON.stringify(JSON.parse(state.content), null, 2);
        if (formatted !== state.content) {
          state.past.push(state.content);
          if (state.past.length > 50) state.past.shift();
          state.future = [];
          state.content = formatted;
        }
        state.error = null;
      } catch (e) {
        state.error = "Invalid JSON: Cannot format";
      }
    },
    minifyContent: (state) => {
      try {
        const minified = JSON.stringify(JSON.parse(state.content));
        if (minified !== state.content) {
          state.past.push(state.content);
          if (state.past.length > 50) state.past.shift();
          state.future = [];
          state.content = minified;
        }
        state.error = null;
      } catch (e) {
        state.error = "Invalid JSON: Cannot minify";
      }
    },
    formatCompareContent: (state) => {
      try {
        state.compareContent = JSON.stringify(JSON.parse(state.compareContent), null, 2);
        state.error = null;
      } catch (e) {
        state.error = "Invalid Compare JSON: Cannot format";
      }
    },
    minifyCompareContent: (state) => {
      try {
        state.compareContent = JSON.stringify(JSON.parse(state.compareContent));
        state.error = null;
      } catch (e) {
        state.error = "Invalid Compare JSON: Cannot minify";
      }
    },
    formatSchemaContent: (state) => {
      try {
        state.schemaContent = JSON.stringify(JSON.parse(state.schemaContent), null, 2);
        state.schemaError = null;
      } catch (e) {
        state.schemaError = "Invalid Schema JSON: Cannot format";
      }
    },
    minifySchemaContent: (state) => {
      try {
        state.schemaContent = JSON.stringify(JSON.parse(state.schemaContent));
        state.schemaError = null;
      } catch (e) {
        state.schemaError = "Invalid Schema JSON: Cannot minify";
      }
    },
    undo: (state) => {
      if (state.past.length > 0) {
        state.future.push(state.content);
        state.content = state.past.pop() as string;
        try {
          JSON.parse(state.content);
          state.error = null;
        } catch (e: any) {
          state.error = e.message;
        }
      }
    },
    redo: (state) => {
      if (state.future.length > 0) {
        state.past.push(state.content);
        state.content = state.future.pop() as string;
        try {
          JSON.parse(state.content);
          state.error = null;
        } catch (e: any) {
          state.error = e.message;
        }
      }
    }
  }
});

export const { 
  setContent, 
  setCompareContent, 
  setSchemaContent,
  setValidationErrors,
  setJsonPathQuery,
  setJsonPathResult,
  setRightPaneTab, 
  setError, 
  setToastMessage,
  setSelectedPath,
  formatContent, 
  minifyContent,
  formatCompareContent,
  minifyCompareContent,
  formatSchemaContent,
  minifySchemaContent,
  undo,
  redo
} = editorSlice.actions;

export default editorSlice.reducer;
