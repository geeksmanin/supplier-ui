import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AgentContext, getCurrentUser, useToast } from '@geeksman/core-ui';
import { staffTicketingAgentConfig } from './staffAgentConfig';
import { StaffTicketAgentView } from './StaffTicketAgentView';

export const StaffSupportTicketsPage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const currentUser = useMemo(() => getCurrentUser(), []);

  const context: AgentContext = useMemo(
    () => ({
      agentId: staffTicketingAgentConfig.id,
      tenantCode: currentUser?.tenantCode || '',
      businessCode: (currentUser as any)?.businessCode || '',
      userEmail: currentUser?.userEmail || '',
      currentUserId: currentUser?.userId || '',
      userName: currentUser?.userName || '',
      navigate,
      showToast: (msg: string, type: 'info' | 'success' | 'error' = 'info') => {
        if (toast && typeof (toast as any)[type] === 'function') {
          (toast as any)[type](msg);
        } else if (toast?.showToast) {
          toast.showToast(msg, type);
        }
      },
    }),
    [currentUser, navigate, toast]
  );

  return (
    <div style={{ width: '100%', height: '100%', minHeight: 0, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <StaffTicketAgentView agent={staffTicketingAgentConfig} context={context} />
    </div>
  );
};
