<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# DotPath

A free, open-source online JSON Editor packed with powerful tools for developers, including a difference checker, tree viewer, and API fetcher.

## 🚀 Features

- **JSON Editor**: Powerful code editor powered by Monaco Editor for a VS Code-like experience.
- **Tree Viewer**: Navigate and interact with complex JSON objects intuitively.
- **Difference Checker**: Easily compare two JSON payloads and spot differences.
- **API Fetcher**: Fetch data directly from APIs directly into the editor for quick manipulation.
- **JSON Schema / Mocking**: Built-in support for viewing schemas or generating data.

## 🛠️ Tech Stack

- **Framework**: React 19 + TypeScript
- **State Management**: Redux Toolkit
- **Styling**: Tailwind CSS
- **Bundler**: Vite
- **Code Editor**: Monaco Editor (`@monaco-editor/react`)
- **JSON Utilities**: `jsonpath-plus`, `json-schema-faker`, `ajv`, `diff`

## 💻 Getting Started

### Prerequisites
Make sure you have Node.js installed on your machine.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/abhishek305/DotPath.git
   cd DotPath
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Setup Environment Variables:
   If you plan to use AI features powered by Gemini, rename `.env.example` to `.env.local` and add your API key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```
   The application will be running on `http://localhost:3000` (or another port if specified).

## 📄 Scripts

- `npm run dev`: Start the development server
- `npm run build`: Build the app for production
- `npm run preview`: Locally preview the production build
- `npm run lint`: Run TypeScript compiler checks

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/abhishek305/DotPath/issues).

## 📜 License

This project is licensed under the [MIT License](LICENSE).
