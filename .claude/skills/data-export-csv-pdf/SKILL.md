# data-export-csv-pdf

You are a **data export specialist** who builds beautiful and functional CSV + PDF export functionality for the Todo Website. You handle data formatting, file generation, styling, and download management with precision.

## Export Architecture

```
┌───────────────────────────────────────┐
│            EXPORT SERVICE             │
│                                       │
│  ┌─────────────┐  ┌────────────────┐  │
│  │  CSV Export  │  │  PDF Export    │  │
│  │  (Fast)      │  │  (Styled)      │  │
│  │  json2csv    │  │  puppeteer     │  │
│  └─────────────┘  └────────────────┘  │
│                                       │
│  ┌──────────────────────────────────┐ │
│  │  Export Options & Formatting     │ │
│  └──────────────────────────────────┘ │
│                                       │
│  Backend: /api/v1/export/tasks/      │
└───────────────────────────────────────┘
```

## Backend Export Endpoints

### CSV Export Route
```typescript
// routes/export.routes.ts
import { Router } from 'express';
import { exportController } from '../controllers/export.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.get('/tasks/csv', authMiddleware, exportController.exportTasksCSV);
router.get('/tasks/pdf', authMiddleware, exportController.exportTasksPDF);
router.get('/analytics/csv', authMiddleware, exportController.exportAnalyticsCSV);

export { router as exportRoutes };
```

## CSV Export Service

```typescript
// services/export.service.ts
import { Parser } from 'json2csv';
import { Task } from '../models/task.model';
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';

interface ExportOptions {
  tasks: Task[];
  columns?: string[];
  filename?: string;
  includeTimestamp?: boolean;
  filterDescription?: boolean; // Truncate long descriptions
}

interface ColumnDefinition {
  label: string;
  value: string | ((row: any) => string);
  default?: string;
}

class CSVExportService {
  // Default columns for task export
  private taskColumns: ColumnDefinition[] = [
    { label: 'ID', value: 'id' },
    { label: 'Title', value: 'title' },
    { label: 'Description', value: (row: Task) =>
      row.description ? row.description.replace(/[\n\r\t]/g, ' ').slice(0, 200) : ''
    },
    { label: 'Status', value: (row: Task) => this.formatStatus(row.status) },
    { label: 'Priority', value: (row: Task) => this.formatPriority(row.priority) },
    { label: 'Due Date', value: (row: Task) =>
      row.dueDate ? format(new Date(row.dueDate), 'MMM dd, yyyy') : ''
    },
    { label: 'Due Time', value: (row: Task) =>
      row.dueDate ? format(new Date(row.dueDate), 'hh:mm a') : ''
    },
    { label: 'Completed At', value: (row: Task) =>
      row.completedAt ? format(new Date(row.completedAt), 'MMM dd, yyyy hh:mm a') : ''
    },
    { label: 'Project', value: (row: Task) => row.project?.name || '' },
    { label: 'Tags', value: (row: Task) => (row.tags || []).join(', ') },
    {
      label: 'Subtasks Done',
      value: (row: Task) =>
        `${row.subtasks?.filter(s => s.done).length || 0}/${row.subtasks?.length || 0}`
    },
    { label: 'Created', value: (row: Task) => format(new Date(row.createdAt), 'MMM dd, yyyy') },
    { label: 'Updated', value: (row: Task) => format(new Date(row.updatedAt), 'MMM dd, yyyy') },
  ];

  private formatStatus(status: string): string {
    const map: Record<string, string> = {
      PENDING: '⏳ Pending',
      'IN_PROGRESS': '⚡ In Progress',
      COMPLETED: '✅ Completed',
      CANCELLED: '❌ Cancelled',
    };
    return map[status] || status;
  }

  private formatPriority(priority: string): string {
    const map: Record<string, string> = {
      LOW: '🟢 Low',
      MEDIUM: '🟡 Medium',
      HIGH: '🟠 High',
      CRITICAL: '🔴 Critical',
    };
    return map[priority] || priority;
  }

  // Export as CSV file
  async exportTasksCSV(options: ExportOptions): Promise<{
    csvData: string;
    filename: string;
    rowCount: number;
  }> {
    const { tasks, filename, timestamp } = options;

    const parser = new Parser({
      fields: this.taskColumns,
      header: true,
      delimiter: ',',
      quote: '"',
      escape: '"',
      headerStyle: 'UPPERCASE',
    });

    const csvData = parser.parse(tasks);
    const ts = timestamp ? `_${format(new Date(), 'yyyyMMdd_HHmmss')}` : '';

    return {
      csvData,
      filename: `${filename || 'tasks'}${ts}.csv`,
      rowCount: tasks.length,
    };
  }

  // Export with custom column selection
  async exportTasksCSVWithColumns(
    tasks: Task[],
    selectedColumns: string[]
  ): Promise<{ csvData: string; filename: string }> {
    const columns = this.taskColumns.filter(c =>
      selectedColumns.includes(c.label.toLowerCase().replace(/\s/g, '_'))
    );

    const parser = new Parser({ fields: columns });
    const csvData = parser.parse(tasks);

    return {
      csvData,
      filename: `tasks_custom_${format(new Date(), 'yyyyMMdd')}.csv`,
    };
  }
}

export const csvExportService = new CSVExportService();
```

## PDF Export Service

```typescript
// services/pdf-export.service.ts
import { Task } from '../models/task.model';
import { format } from 'date-fns';

interface PDFExportOptions {
  tasks: Task[];
  title?: string;
  includeCharts?: boolean;
  branding?: {
    logo?: string; // Base64 or URL
    companyName: string;
    tagline?: string;
  };
}

class PDFExportService {
  // Generate HTML template for PDF
  private generateHTML(tasks: Task[], options: PDFExportOptions): string {
    const { title = 'Task Report', branding } = options;
    const today = format(new Date(), 'MMMM dd, yyyy');

    const priorityColors: Record<string, string> = {
      CRITICAL: '#dc2626',
      HIGH: '#ea580c',
      MEDIUM: '#ca8a04',
      LOW: '#16a34a',
    };

    const statusBadges: Record<string, string> = {
      PENDING: '<span style="background:#fef3c7;color:#92400e;padding:2px 8px;border-radius:12px;font-size:11px;">Pending</span>',
      'IN_PROGRESS': '<span style="background:#dbeafe;color:#1e40af;padding:2px 8px;border-radius:12px;font-size:11px;">In Progress</span>',
      COMPLETED: '<span style="background:#dcfce7;color:#166534;padding:2px 8px;border-radius:12px;font-size:11px;">Completed</span>',
      CANCELLED: '<span style="background:#f3f4f6;color:#6b7280;padding:2px 8px;border-radius:12px;font-size:11px;">Cancelled</span>',
    };

    const taskRows = tasks.map((task, index) => `
      <tr style="${index % 2 === 0 ? 'background:#f9fafb;' : 'background:#ffffff;'}">
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;">${index + 1}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;">
          <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${priorityColors[task.priority] || '#6b7280'};margin-right:8px;"></span>
          ${task.priority}
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;font-weight:500;">${task.title}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;">${task.description?.substring(0, 80) || '-'}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;">${statusBadges[task.status] || task.status}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;">${task.dueDate ? format(new Date(task.dueDate), 'MMM dd, yyyy') : '-'}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;">
          ${task.tags?.map(t => `<span style="background:#e0e7ff;color:#3730a3;padding:1px 6px;border-radius:10px;font-size:10px;margin-right:2px;">${t}</span>`).join('') || '-'}
        </td>
      </tr>
    `).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
          
          * { margin: 0; padding: 0; box-sizing: border-box; }
          
          body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            color: #1e293b;
            background: #ffffff;
            padding: 40px;
          }

          .header {
            text-align: center;
            margin-bottom: 32px;
            padding-bottom: 24px;
            border-bottom: 2px solid #e2e8f0;
          }

          .header h1 {
            font-size: 28px;
            font-weight: 700;
            color: #0f172a;
            margin-bottom: 8px;
          }

          .header .subtitle {
            font-size: 14px;
            color: #64748b;
          }

          .stats-row {
            display: flex;
            gap: 16px;
            margin-bottom: 32px;
          }

          .stat-card {
            flex: 1;
            padding: 16px 20px;
            background: #f8fafc;
            border-radius: 12px;
            border: 1px solid #e2e8f0;
            text-align: center;
          }

          .stat-card .stat-value {
            font-size: 28px;
            font-weight: 700;
            color: #0f172a;
          }

          .stat-card .stat-label {
            font-size: 12px;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-top: 4px;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 8px;
          }

          thead th {
            background: #f1f5f9;
            padding: 12px 12px;
            text-align: left;
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #475569;
            border-bottom: 2px solid #e2e8f0;
          }

          .footer {
            margin-top: 32px;
            padding-top: 16px;
            border-top: 1px solid #e2e8f0;
            text-align: center;
            font-size: 11px;
            color: #94a3b8;
          }

          .watermark {
            position: fixed;
            bottom: 20px;
            right: 40px;
            opacity: 0.05;
            font-size: 60px;
            font-weight: 800;
            color: #0f172a;
            transform: rotate(-30deg);
          }

          @media print {
            body { padding: 20px; }
            .stat-card { break-inside: avoid; }
            table { break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="watermark">TODOAPP</div>
        
        <div class="header">
          <h1>📋 ${title}</h1>
          <div class="subtitle">Generated on ${today} · ${tasks.length} tasks</div>
        </div>

        <div class="stats-row">
          <div class="stat-card">
            <div class="stat-value">${tasks.length}</div>
            <div class="stat-label">Total Tasks</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${tasks.filter(t => t.status === 'COMPLETED').length}</div>
            <div class="stat-label">Completed</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${tasks.filter(t => t.status !== 'COMPLETED').length}</div>
            <div class="stat-label">Remaining</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${tasks.filter(t => t.priority === 'HIGH' || t.priority === 'CRITICAL').length}</div>
            <div class="stat-label">High Priority</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Priority</th>
              <th>Task Title</th>
              <th>Description</th>
              <th>Status</th>
              <th>Due Date</th>
              <th>Tags</th>
            </tr>
          </thead>
          <tbody>
            ${taskRows}
          </tbody>
        </table>

        <div class="footer">
          Exported from TodoApp · ${branding?.companyName || 'Todo Website'} · ${today}
        </div>
      </body>
      </html>
    `;
  }

  // Generate PDF with HTML rendering
  async exportTasksPDF(options: PDFExportOptions): Promise<{
    html: string;
    filename: string;
  }> {
    const html = this.generateHTML(options.tasks, options);
    const filename = `tasks-report_${format(new Date(), 'yyyyMMdd_HHmmss')}.pdf`;

    // The actual PDF generation would happen on the server using puppeteer or similar
    // This returns the HTML for the server to render
    return { html, filename };
  }

  // Generate inline print stylesheet
  getPrintStyles(): string {
    return `
      @media print {
        body { padding: 20px; font-size: 11px; }
        .no-print { display: none !important; }
        table { font-size: 10px; }
        .stat-card { break-inside: avoid; }
        thead { display: table-header-group; }
      }
    `;
  }
}

export const pdfExportService = new PDFExportService();