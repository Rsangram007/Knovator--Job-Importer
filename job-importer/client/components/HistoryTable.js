import { useState } from "react";

export default function HistoryTable({ logs }) {
  return (
    <div className='history-table-container'>
      <style jsx>{`
        .history-table-container {
          margin: 20px 0;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
            Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif;
        }

        .history-table {
          width: 100%;
          border-collapse: collapse;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          border-radius: 8px;
          overflow: hidden;
        }

        .history-table thead {
          background-color: #f8f9fa;
        }

        .history-table th {
          padding: 16px 12px;
          text-align: left;
          font-weight: 600;
          color: #495057;
          text-transform: uppercase;
          font-size: 12px;
          letter-spacing: 0.5px;
          border-bottom: 2px solid #dee2e6;
        }

        .history-table td {
          padding: 14px 12px;
          border-bottom: 1px solid #dee2e6;
          color: #495057;
        }

        .history-table tbody tr:hover {
          background-color: #f8f9fa;
        }

        .history-table tbody tr:last-child td {
          border-bottom: none;
        }

        .url-cell {
          max-width: 200px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          color: #007bff;
        }

        .status-cell {
          font-weight: 500;
        }

        .status-success {
          color: #28a745;
        }

        .status-failed {
          color: #dc3545;
        }

        .status-pending {
          color: #ffc107;
        }

        .numeric-cell {
          text-align: right;
          font-weight: 500;
        }

        .date-cell {
          min-width: 150px;
        }

        .empty-message {
          text-align: center;
          padding: 40px;
          color: #6c757d;
          font-style: italic;
        }

        .table-header {
          margin-bottom: 20px;
        }

        .table-title {
          font-size: 24px;
          font-weight: 600;
          color: #343a40;
          margin: 0;
        }

        .table-subtitle {
          color: #6c757d;
          margin: 5px 0 0 0;
          font-size: 14px;
        }
      `}</style>

      <div className='table-header'>
        <h2 className='table-title'>Import History</h2>
        <p className='table-subtitle'>Recent job import activities</p>
      </div>

      {logs && logs.length > 0 ? (
        <table className='history-table'>
          <thead>
            <tr>
              <th>Feed URL</th>
              <th className='date-cell'>Timestamp</th>
              <th className='numeric-cell'>Total Fetched</th>
              <th className='numeric-cell'>New</th>
              <th className='numeric-cell'>Updated</th>
              <th className='numeric-cell'>Failed</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log._id}>
                <td className='url-cell' title={log.feedUrl}>
                  {log.feedUrl}
                </td>
                <td className='date-cell'>
                  {new Date(log.timestamp).toLocaleString()}
                </td>
                <td className='numeric-cell'>{log.totalFetched || 0}</td>
                <td className='numeric-cell'>{log.newJobs || 0}</td>
                <td className='numeric-cell'>{log.updatedJobs || 0}</td>
                <td className='numeric-cell'>{log.failedJobs || 0}</td>
                <td className='status-cell'>
                  <span
                    className={`status-${
                      log.status?.toLowerCase() || "pending"
                    }`}
                  >
                    {log.status || "Pending"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className='empty-message'>
          No import history available. Trigger an import to see results here.
        </div>
      )}
    </div>
  );
}
