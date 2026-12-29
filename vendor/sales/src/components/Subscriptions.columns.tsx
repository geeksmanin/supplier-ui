import React from 'react';
import { CustomerCell, SalesPersonCell, AssignedTeamCell, TeammateCell, formatSubscriptionProductName } from './SubscriptionCells';

export const getSubscriptionColumns = (ctx: any) => {
  const {
    currentPage, pageSize, organisations, teams, staffList, availableBranches,
    getStatusStyle, getDaysLeft, setHoveredSub, setMenuAnchor, onNavigate,
  } = ctx;

  const columns = [
    { 
      key: 'sno', 
      label: 'S.No.', 
      width: '50px', 
      minWidth: '50px',
      maxWidth: '50px',
      align: 'center' as const,
      headerAlign: 'center' as const,
      render: (_v: any, _r: any, idx: number) => (
        <div style={{ textAlign: 'center', width: '100%', fontWeight: 700 }}>
          {(currentPage - 1) * pageSize + idx + 1}
        </div>
      )
    },
    { 
      key: 'subscription_name', 
      label: 'Subscription Product', 
      sortable: true,
      width: '200px',
      minWidth: '170px',
      maxWidth: '220px',
      filterType: 'text' as const,
      filterPlaceholder: 'Filter product...',
      render: (val: string, row: any) => {
        const displayName = formatSubscriptionProductName(val, row);
  return columns;
};
