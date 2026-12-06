export default function DataTable({
  columns,
  rows,
  rowKey = 'id',
  emptyMessage = 'Nothing here yet.',
}) {
  return (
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
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center text-muted">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row[rowKey]} className="border-b border-muted/10 last:border-0">
                {columns.map((c) => (
                  <td key={c.key} className={`px-4 py-3 text-ink ${c.className ?? ''}`}>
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