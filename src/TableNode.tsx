import {
  DecoratorNode,
  type DOMConversionMap,
  type DOMConversionOutput,
  type DOMExportOutput,
  type LexicalNode,
  type NodeKey,
  type SerializedLexicalNode,
  type Spread,
} from 'lexical';
import { Suspense, lazy, type ComponentType } from 'react';

interface TableComponentProps {
  nodeKey: NodeKey;
  tableData: string;
}

const TableComponent = lazy(() => import('./TableComponent')) as ComponentType<TableComponentProps>;

export type TableData = {
  data: string[][];
  columns?: Array<{
    title?: string;
    width?: number;
    type?: string;
  }>;
  minDimensions?: [number, number];
};

export type SerializedTableNode = Spread<
  {
    tableData: string; // JSON stringified TableData
  },
  SerializedLexicalNode
>;

function convertTableElement(
  domNode: HTMLElement
): null | DOMConversionOutput {
  const tableDataStr = domNode.getAttribute('data-table-data');
  if (tableDataStr) {
    const node = $createTableNode(tableDataStr);
    return { node };
  }
  return null;
}

export class TableNode extends DecoratorNode<React.JSX.Element> {
  __tableData: string;

  static getType(): string {
    return 'jspreadsheet-table';
  }

  static clone(node: TableNode): TableNode {
    return new TableNode(node.__tableData, node.__key);
  }

  static importJSON(serializedNode: SerializedTableNode): TableNode {
    return $createTableNode(serializedNode.tableData);
  }

  constructor(tableData = '{"data":[[""]], "minDimensions": [2, 2]}', key?: NodeKey) {
    super(key);
    this.__tableData = tableData;
  }

  exportJSON(): SerializedTableNode {
    return {
      tableData: this.__tableData,
      type: 'jspreadsheet-table',
      version: 1,
    };
  }

  static importDOM(): DOMConversionMap | null {
    return {
      div: (domNode: HTMLElement) => {
        if (!domNode.hasAttribute('data-table-data')) {
          return null;
        }
        return {
          conversion: convertTableElement,
          priority: 2,
        };
      },
    };
  }

  exportDOM(): DOMExportOutput {
    const element = document.createElement('div');
    element.setAttribute('data-table-data', this.__tableData);
    element.setAttribute('data-lexical-table', 'true');
    return { element };
  }

  createDOM(): HTMLElement {
    const div = document.createElement('div');
    div.style.display = 'block';
    div.style.width = '100%';
    div.style.margin = '10px 0';
    return div;
  }

  updateDOM(): false {
    return false;
  }

  getTableData(): string {
    return this.__tableData;
  }

  setTableData(tableData: string): void {
    const self = this.getWritable();
    self.__tableData = tableData;
  }

  decorate(): React.JSX.Element {
    return (
      <Suspense fallback={<div>Loading table...</div>}>
        <TableComponent
          nodeKey={this.getKey()}
          tableData={this.__tableData}
        />
      </Suspense>
    );
  }
}

export function $createTableNode(tableData?: string): TableNode {
  return new TableNode(tableData);
}

export function $isTableNode(
  node: LexicalNode | null | undefined
): node is TableNode {
  return node instanceof TableNode;
}
