import { useEffect } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  $insertNodes,
  COMMAND_PRIORITY_EDITOR,
  createCommand,
  type LexicalCommand,
} from 'lexical';
import { $createTableNode, TableNode } from './TableNode';
import { $wrapNodeInElement } from '@lexical/utils';
import { $createParagraphNode } from 'lexical';

export const INSERT_TABLE_COMMAND: LexicalCommand<{
  rows?: number;
  cols?: number;
}> = createCommand('INSERT_TABLE_COMMAND');

export function TablePlugin(): null {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    if (!editor.hasNodes([TableNode])) {
      throw new Error('TablePlugin: TableNode not registered on editor');
    }

    return editor.registerCommand(
      INSERT_TABLE_COMMAND,
      (payload) => {
        const { rows = 2, cols = 2 } = payload || {};
        
        // Create empty table data
        const emptyData = Array(rows).fill(null).map(() => 
          Array(cols).fill('')
        );
        
        const columns = Array(cols).fill(null).map((_, index) => ({
          title: `Column ${index + 1}`,
          width: 120,
        }));
        
        const tableData = {
          data: emptyData,
          columns,
          minDimensions: [cols, rows] as [number, number],
        };
        
        const tableNode = $createTableNode(JSON.stringify(tableData));
        
        // Insert the table node
        $insertNodes([tableNode]);
        
        // Wrap it in a paragraph if needed
        if (tableNode.isAttached()) {
          $wrapNodeInElement(tableNode, $createParagraphNode);
        }
        
        return true;
      },
      COMMAND_PRIORITY_EDITOR
    );
  }, [editor]);

  return null;
}
