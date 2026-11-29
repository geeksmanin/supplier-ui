import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiClient, useToast, useMediaQuery, Button } from '@geeksman/core-ui';
import { Lead, CRMTask, CommunicationLog, LeadDetailSubProps, DETAIL_STAGES } from './LeadDetail.types';
import { LeadDetailDesktop } from './LeadDetail.desktop';
import { LeadDetailMobile } from './LeadDetail.mobile';

export const LeadDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const [lead, setLead] = useState<Lead | null>(null);
  const [tasks, setTasks] = useState<CRMTask[]>([]);
  const [logs, setLogs] = useState<CommunicationLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Activity Log inputs
  const [logType, setLogType] = useState('Call');
  const [logMessage, setLogMessage] = useState('');
  const [savingLog, setSavingLog] = useState(false);

  // Task inputs
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');
  const [savingTask, setSavingTask] = useState(false);

  // Convert state
  const [converting, setConverting] = useState(false);

  const fetchDetails = useCallback(async () => {
    try {
      const res = await apiClient.get(`/crm/leads/${id}`);
      setLead(res.data?.data || res.data);

      const actRes = await apiClient.get(`/crm/leads/${id}/activities`);
      setTasks(actRes.data?.tasks || []);
      setLogs(actRes.data?.logs || []);
    } catch (err: any) {
      showToast('Failed to load lead details', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const handleStageChange = async (newStage: string) => {
    if (!lead) return;
    try {
      const res = await apiClient.put(`/crm/leads/${id}`, { stage: newStage });
      setLead(res.data?.data || res.data);
      const stageLabel = DETAIL_STAGES.find(s => s.key === newStage)?.label || newStage;
      showToast(`Stage updated to ${stageLabel}`, 'success');
      fetchDetails();
    } catch (err: any) {
      showToast('Failed to update stage', 'error');
    }
  };

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logMessage.trim() || !lead) return;

    setSavingLog(true);
    try {
      const targetCustomerID = lead.customer_id || lead.id;
      await apiClient.post('/crm/communication-logs', {
        customer_id: targetCustomerID,
        type: logType,
        message: logMessage.trim()
      });
      setLogMessage('');
      showToast('Activity logged successfully', 'success');
      fetchDetails();
    } catch (err: any) {
      showToast('Failed to log activity', 'error');
    } finally {
      setSavingLog(false);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !lead) return;

    setSavingTask(true);
    try {
      const targetCustomerID = lead.customer_id || lead.id;
      await apiClient.post('/crm/tasks', {
        customer_id: targetCustomerID,
        title: taskTitle.trim(),
        priority: taskPriority,
        category: 'FOLLOW_UP',
        due_date: taskDueDate ? new Date(taskDueDate).toISOString() : undefined,
        status: 'PENDING'
      });
      setTaskTitle('');
      setTaskDueDate('');
      showToast('Follow-up task created', 'success');
      fetchDetails();
    } catch (err: any) {
      showToast('Failed to create task', 'error');
    } finally {
      setSavingTask(false);
    }
  };

  const handleToggleTaskStatus = async (task: CRMTask) => {
    const nextStatus = task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    try {
      await apiClient.put(`/crm/tasks/${task.id}`, { status: nextStatus });
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: nextStatus } : t));
      showToast(nextStatus === 'COMPLETED' ? 'Task completed' : 'Task reopened', 'info');
    } catch (err) {
      showToast('Failed to update task', 'error');
    }
  };

  const handleConvertLead = async () => {
    if (!lead) return;
    setConverting(true);
    try {
      await apiClient.post(`/crm/leads/${lead.id}/convert`, {
        display_name: lead.contact_person || lead.title,
        organisation_name: lead.company || lead.title,
        email: lead.email,
        phone: lead.phone,
        create_enquiry: true
      });
      showToast('Lead successfully converted into Customer & Enquiry!', 'success');
      fetchDetails();
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Failed to convert lead', 'error');
    } finally {
      setConverting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b', fontFamily: 'Inter, system-ui, sans-serif' }}>
        Loading Lead workspace...
      </div>
    );
  }

  if (!lead) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: '#ef4444', fontFamily: 'Inter, system-ui, sans-serif' }}>
        Lead not found or has been deleted.
        <div style={{ marginTop: '1rem' }}>
          <Button onClick={() => navigate('/sales-leads')} variant="secondary">
            &larr; Back to Leads
          </Button>
        </div>
      </div>
    );
  }

  const subProps: LeadDetailSubProps = {
    lead,
    tasks,
    logs,
    logType,
    setLogType,
    logMessage,
    setLogMessage,
    savingLog,
    onAddLog: handleAddLog,
    taskTitle,
    setTaskTitle,
    taskDueDate,
    setTaskDueDate,
    taskPriority,
    setTaskPriority,
    savingTask,
    onAddTask: handleAddTask,
    onToggleTaskStatus: handleToggleTaskStatus,
    onStageChange: handleStageChange,
    converting,
    onConvertLead: handleConvertLead,
    onNavigateBack: () => navigate(`/sales-leads${window.location.search}`),
    onNavigateEdit: () => navigate(`/sales-leads/${lead.id}/edit${window.location.search}`)
  };

  return isDesktop ? (
    <LeadDetailDesktop {...subProps} />
  ) : (
    <LeadDetailMobile {...subProps} />
  );
};
