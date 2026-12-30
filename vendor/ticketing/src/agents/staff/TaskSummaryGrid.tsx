import React from 'react';
import './TaskAgent.css';

interface TaskSummaryGridProps {
  todayCount: number;
  openCount: number;
  workingCount: number;
  checkedCount: number;
}

export const TaskSummaryGrid: React.FC<TaskSummaryGridProps> = ({
  todayCount,
  openCount,
  workingCount,
  checkedCount,
}) => (
  <div data-testid="today-summary-cards" className="task-summary-grid">
    <div className="task-summary-card orange">
      <div className="task-summary-label">TODAY</div>
      <div className="task-summary-value">{todayCount}</div>
    </div>
    <div className="task-summary-card slate">
      <div className="task-summary-label">OPEN</div>
      <div className="task-summary-value">{openCount}</div>
    </div>
    <div className="task-summary-card blue">
      <div className="task-summary-label">WORKING</div>
      <div className="task-summary-value">{workingCount}</div>
    </div>
    <div className="task-summary-card green">
      <div className="task-summary-label">CHECKED</div>
      <div className="task-summary-value">{checkedCount}</div>
    </div>
  </div>
);
