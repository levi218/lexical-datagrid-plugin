# LexicalDataGridPlugin - Quick Start

A standalone Lexical editor plugin for interactive data grids powered by jspreadsheet.

## Installation

```bash
npm install lexical-datagrid-plugin
```

Or for local development (from this repo):

```bash
npm install ./packages/LexicalDataGridPlugin
```

## Quick Setup

### 1. Import required CSS

In your app's entry file (e.g., `main.tsx` or `index.tsx`):

```tsx
import 'jspreadsheet-ce/dist/jspreadsheet.css';
import 'jsuites/dist/jsuites.css';
```

### 2. Add to Lexical Configuration

```tsx
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { TableNode } from 'lexical-datagrid-plugin';

const config = {
  namespace: 'MyEditor',
  nodes: [TableNode],
  onError: (error: Error) => console.error(error),
};

function MyEditor() {
  return (
    <LexicalComposer initialConfig={config}>
      {/* Your editor components */}
    </LexicalComposer>
  );
}
```

### 3. Add the Plugin

```tsx
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { TablePlugin } from 'lexical-datagrid-plugin';

function EditorPlugins() {
  return (
    <>
      <RichTextPlugin />
      <TablePlugin />
      {/* Other plugins */}
    </>
  );
}
```

### 4. Insert Tables

```tsx
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { INSERT_TABLE_COMMAND } from 'lexical-datagrid-plugin';

function ToolbarButton() {
  const [editor] = useLexicalComposerContext();

  const insertTable = () => {
    editor.dispatchCommand(INSERT_TABLE_COMMAND, {
      rows: 3,
      cols: 4,
    });
  };

  return <button onClick={insertTable}>Insert Table</button>;
}
```

## Features

- ✅ Inline editing with full spreadsheet functionality
- ✅ Add/remove rows and columns dynamically
- ✅ Rename columns
- ✅ Automatic state synchronization with Lexical
- ✅ Serialization support
- ✅ TypeScript support with full type definitions

## API Reference

### Components

- **`TablePlugin`**: The main plugin component (must be rendered inside LexicalComposer)

### Nodes

- **`TableNode`**: Lexical decorator node for tables
- **`$createTableNode(data?: string)`**: Factory function to create table nodes
- **`$isTableNode(node)`**: Type guard to check if a node is a TableNode

### Commands

- **`INSERT_TABLE_COMMAND`**: Dispatched to insert a new table
  - Payload: `{ rows?: number, cols?: number }`
  - Default: `{ rows: 2, cols: 2 }`

### Types

```typescript
type TableData = {
  data: string[][];
  columns?: Array<{
    title?: string;
    width?: number;
    type?: string;
  }>;
  minDimensions?: [number, number];
};

type SerializedTableNode = {
  tableData: string;
  type: 'jspreadsheet-table';
  version: number;
};
```

## Development

### Building

```bash
npm run build
```

Generates:
- `dist/index.js` - CommonJS
- `dist/index.mjs` - ES Module
- `dist/index.d.ts` - TypeScript definitions

### Watch Mode

```bash
npm run dev
```

Auto-rebuilds on file changes.

### Clean

```bash
npm run clean
```

## Requirements

- React 18+ or 19+
- Lexical 0.38+
- @lexical/react 0.38+
- @lexical/utils 0.38+

## License

MIT
