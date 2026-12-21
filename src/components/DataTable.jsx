// Generic table for the admin website. It only displays data: the parent
// passes in the column definitions and the rows, and handles loading,
// errors and any actions itself.
//
// Each column looks like:
//   { key: 'name', header: 'Name', className: 'w-32', render: (row) => ... }
// key picks the field to show, header is the column title, className is
// optional extra styling, and render is optional for custom cell content
// such as badges or buttons.
export default function DataTable({
  columns,
  rows,
  // Which field uniquely identifies a row. Used as the React key.
  rowKey = 'id',
  emptyMessage = 'Nothing here yet.',
}) {
  return (
    // Scrolls sideways on narrow screens instead of breaking the layout.
    <div className="overflow-x-auto rounded-xl bg-card shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-muted/20 text-xs uppercase text-muted">
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={`px-4 py-3 font-medium ${c.className ?? ''}`}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {/* No rows: one cell spanning every column shows the message. */}
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center text-muted">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              // The last row has no bottom border, so the table's rounded
              // edge looks clean.
              <tr key={row[rowKey]} className="border-b border-muted/10 last:border-0">
                {columns.map((c) => (
                  <td key={c.key} className={`px-4 py-3 text-ink ${c.className ?? ''}`}>
                    {/* A custom render function wins. Otherwise the raw
                        field value is shown. */}
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}