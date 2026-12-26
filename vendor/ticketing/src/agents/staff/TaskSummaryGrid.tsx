import React from 'react';
import './TaskAgent.css';

interface TaskSummaryGridProps {
  todayCount: number;
  pendingCount: number;
  shortCount: number;
  doneCount: number;
}

export const TaskSummaryGrid: React.FC<TaskSummaryGridProps> = ({
  todayCount,
  pendingCount,
  shortCount,
  doneCount,
}) => (
  <div data-testid="today-summary-cards" className="task-summary-grid">
    <div className="task-summary-card orange">
      <div className="task-summary-label">TODAY</div>
      <div className="task-summary-value">{todayCount}</div>
    </div>
    <div className="task-summary-card blue">
      <div className="task-summary-label">PENDING</div>
      <div className="task-summary-value">{pendingCount}</div>
    </div>
    <div className="task-summary-card amber">
      <div className="task-summary-label">SHORTAGES</div>
      <div className="task-summary-value">{shortCount}</div>
    </div>
    <div className="task-summary-card green">
      <div className="task-summary-label">DONE / CHECKED</div>
      <div className="task-summary-value">{doneCount}</div>
    </div>
  </div>
);
