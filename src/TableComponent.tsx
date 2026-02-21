import { useRef, useCallback, useMemo, useEffect } from "react";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { $getNodeByKey, type NodeKey } from "lexical";
import { $isTableNode, type TableData } from "./TableNode";
import { Spreadsheet } from "@jspreadsheet-ce/react";

interface TableComponentProps {
  nodeKey: NodeKey;
  tableData: string;
}

const TableComponent = ({ nodeKey, tableData }: TableComponentProps) => {
  const [editor] = useLexicalComposerContext();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const spreadsheetRef = useRef<any[] | null>(null);

  // Parse the table data - memoize to avoid re-parsing on every render
  const parsedData: TableData = useMemo(() => {
    try {
      const parsed = JSON.parse(tableData);
      console.log("parsedData success", parsed, tableData);
      return parsed;
    } catch (e) {
      // Default empty table with 3 columns and empty rows
      console.log("parsedData failed, using default", tableData, e);
      return {
        data: [],
        columns: [
          { title: "Column 1", width: 120 },
          { title: "Column 2", width: 120 },
          { title: "Column 3", width: 120 },
        ],
        minDimensions: [2, 2],
      };
    }
  }, [tableData]);

  const handleDataChange = useCallback(() => {
    console.log("handleDataChange called!");
    if (!spreadsheetRef.current?.[0]) return;

    const worksheet = spreadsheetRef.current[0];

    // Get the current data from jspreadsheet
    const currentData = worksheet.getData();

    // Get current headers explicitly (comma-separated string)
    const headersString = (worksheet.getHeaders as () => string)();
    const headersArray = headersString ? headersString.split(",") : [];
    const columns = worksheet.options.columns || [];

    const newTableData: TableData = {
      data: currentData,
      columns: columns.map(
        (
          col: { title?: string; width?: number; type?: string },
          index: number,
        ) => ({
          title: headersArray[index] || col.title, // Use current header if available
          width: col.width,
          type: col.type,
        }),
      ),
    };

    const serializedData = JSON.stringify(newTableData);

    editor.update(() => {
      const node = $getNodeByKey(nodeKey);
      if ($isTableNode(node)) {
        const writable = node.getWritable();
        writable.__tableData = serializedData;
      } else {
        console.error("Node not found or not a table node!", node);
      }
    });
  }, [editor, nodeKey]);

  // Update spreadsheet when tableData prop changes (e.g., when loading saved data)
  useEffect(() => {
    // Wait for the spreadsheet to be ready
    const checkAndUpdate = () => {
      console.log("Checking spreadsheet ref:", spreadsheetRef.current);

      if (!spreadsheetRef.current?.[0]) {
        console.log("Spreadsheet ref not ready yet, retrying...");
        setTimeout(checkAndUpdate, 100);
        return;
      }

      console.log("Spreadsheet ref is ready!", spreadsheetRef.current[0]);

      const worksheet = spreadsheetRef.current[0];

      // Only update if the data is different
      const currentData = JSON.stringify({
        data: worksheet.getData(),
        columns: worksheet.options.columns?.map((col: { title?: string; width?: number; type?: string }) => ({
          title: col.title,
          width: col.width,
          type: col.type,
        })),
      });

      if (currentData !== tableData) {
        console.log("Updating spreadsheet with new data");
        // Update the worksheet data
        worksheet.setData(parsedData.data);
        if (parsedData.columns) {
          parsedData.columns.forEach((col, index) => {
            if (col.title) {
              (worksheet.setHeader as (index: number, title: string) => void)(index, col.title);
            }
            if (col.width) {
              (worksheet.setWidth as (index: number, width: number) => void)(index, col.width);
            }
          });
        }
      }
    };

    checkAndUpdate();
  }, [tableData, parsedData]);

  console.log(
    "TableComponent rendering, nodeKey:",
    nodeKey,
    "dataLength:",
    tableData.length,
  );

  return (
    <div
      className="table-component-wrapper"
      style={{ margin: "10px 0", width: "100%" }}
    >
      <Spreadsheet
        ref={spreadsheetRef}
        allowRenameWorksheet={false}
        onevent={(eventName: string) => {
          if (eventName === "onload" || eventName === "oncreatecell") {
            return; // Skip initial load and cell creation events to avoid unnecessary updates
          }
          console.log(`Spreadsheet ${eventName} event fired!`);
          handleDataChange();
        }}
        worksheets={[
          {
            data: parsedData.data,
            columns: parsedData.columns,
            allowInsertRow: true,
            allowInsertColumn: true,
            allowDeleteRow: true,
            allowDeleteColumn: true,
            allowRenameColumn: true,
          },
        ]}
      />
    </div>
  );
};

export default TableComponent;
