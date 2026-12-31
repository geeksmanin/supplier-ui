import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiClient, useToast } from '@geeksman/core-ui';
import { useCRMLeads } from '@geeksman/contacts';
import { Lead, CRMTask, CommunicationLog, LeadDetailSubProps, DETAIL_STAGES } from '../components/LeadDetail.types';

export const useLeadDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { fetchLeadById, updateLead, convertLead } = useCRMLeads();

  const [lead, setLead] = useState<Lead | null>(null);
  const [tasks, setTasks] = useState<CRMTask[]>([]);
  const [logs, setLogs] = useState<CommunicationLog[]>([]);
  const [loading, setLoading] = useState(true);

  const [logType, setLogType] = useState('Call');
  const [logMessage, setLogMessage] = useState('');
  const [savingLog, setSavingLog] = useState(false);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');
  const [savingTask, setSavingTask] = useState(false);

  const [converting, setConverting] = useState(false);

  const fetchDetails = useCallback(async () => {
    if (!id) return;
    try {
      const leadData = await fetchLeadById(id);
      setLead(leadData);

      const actRes = await apiClient.get(`/crm/leads/${id}/activities`);
      setTasks(actRes.data?.tasks || []);
      setLogs(actRes.data?.logs || []);
    } catch {
      showToast('Failed to load lead details', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, fetchLeadById, showToast]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const handleStageChange = async (newStage: string) => {
    if (!lead || !id) return;
    try {
      const updated = await updateLead(id, { stage: newStage });
      setLead(updated);
      const stageLabel = DETAIL_STAGES.find(s => s.key === newStage)?.label || newStage;
      showToast(`Stage updated to ${stageLabel}`, 'success');
      fetchDetails();
    } catch {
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
        message: logMessage.trim(),
      });
      setLogMessage('');
      showToast('Activity logged successfully', 'success');
      fetchDetails();
    } catch {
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
        status: 'PENDING',
      });
      setTaskTitle('');
      setTaskDueDate('');
      showToast('Follow-up task created', 'success');
      fetchDetails();
    } catch {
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
    } catch {
      showToast('Failed to update task', 'error');
    }
  };

  const handleConvertLead = async () => {
    if (!lead) return;
    setConverting(true);
    try {
      await convertLead(lead.id, {
        display_name: lead.contact_person || lead.title,
        organisation_name: lead.company || lead.title,
        email: lead.email,
        phone: lead.phone,
        create_enquiry: true,
      });
      showToast('Lead successfully converted into Customer & Enquiry!', 'success');
      fetchDetails();
    } catch (err: any) {
      showToast(err?.response?.data?.error || 'Failed to convert lead', 'error');
    } finally {
      setConverting(false);
    }
  };

  const subProps: LeadDetailSubProps | null = lead
    ? {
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
        onNavigateEdit: () => navigate(`/sales-leads/${lead.id}/edit${window.location.search}`),
      }
    : null;

  return {
    loading,
    lead,
    subProps,
    navigateBackToList: () => navigate('/sales-leads'),
  };
};
