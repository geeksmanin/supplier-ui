import React, { useState, useCallback, useEffect } from 'react';
import { apiClient, useToast, fetchAllPaginated } from '@geeksman/core-ui';
import {
  SMSAccount,
  SMSTemplate,
  SMSMessageLog,
  SMSAccountFormState,
  SMSTemplateFormState,
  DEFAULT_YOURBULKSMS_URL,
  SYNCHX_OTP_TEMPLATE_PRESET,
} from '../components/sms/types';

export type SMSActiveTab = 'accounts' | 'templates' | 'send';

const emptyAccountForm = (): SMSAccountFormState => ({
  connection_name: '',
  provider: 'YOURBULKSMS',
  api_url: DEFAULT_YOURBULKSMS_URL,
  auth_key: '',
  sender_id: 'SYNCHX',
  route: '2',
  country: '0',
  is_default: true,
  is_active: true,
});

const emptyTemplateForm = (accountId = ''): SMSTemplateFormState => ({
  account_id: accountId,
  name: '',
  dlt_template_id: '',
  content: '',
  is_active: true,
});

export function useSMSGateway() {
  const { showToast } = useToast();
  const [accounts, setAccounts] = useState<SMSAccount[]>([]);
  const [templates, setTemplates] = useState<SMSTemplate[]>([]);
  const [logs, setLogs] = useState<SMSMessageLog[]>([]);
  const [activeTab, setActiveTab] = useState<SMSActiveTab>('accounts');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});
  const [accountsTotal, setAccountsTotal] = useState(0);
  const [templatesTotal, setTemplatesTotal] = useState(0);
  const [logsTotal, setLogsTotal] = useState(0);

  const [showAccountForm, setShowAccountForm] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [accountForm, setAccountForm] = useState<SMSAccountFormState>(emptyAccountForm);

  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [templateForm, setTemplateForm] = useState<SMSTemplateFormState>(() => emptyTemplateForm());

  const [sendAccountId, setSendAccountId] = useState('');
  const [sendTo, setSendTo] = useState('');
  const [sendTemplateId, setSendTemplateId] = useState('');
  const [sendOtpNum, setSendOtpNum] = useState('123456');
  const [sendMessage, setSendMessage] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<{ kind: 'account' | 'template'; id: string; label: string } | null>(
    null,
  );
  const [inspectLog, setInspectLog] = useState<SMSMessageLog | null>(null);

  const buildQueryParams = useCallback(
    (tab: SMSActiveTab) => {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', String(pageSize));
      if (search.trim()) params.set('search', search.trim());
      if (activeTab === tab) {
        Object.entries(columnFilters).forEach(([k, v]) => {
          if (v && v.trim()) params.set(k, v.trim());
        });
      }
      return params.toString();
    },
    [activeTab, columnFilters, page, pageSize, search],
  );

  const loadAll = useCallback(async () => {
    try {
      const [accRes, tmplRes, logRes] = await Promise.all([
        apiClient.get(`/notification/sms/accounts?${buildQueryParams('accounts')}`),
        apiClient.get(`/notification/sms/templates?${buildQueryParams('templates')}`),
        apiClient.get(`/notification/sms/logs?${buildQueryParams('send')}`),
      ]);
      const rawAccounts: SMSAccount[] = accRes.data?.data || [];
      setAccounts(
        rawAccounts.map((acc) => ({
          ...acc,
          status: acc.is_active ? (acc.is_default ? 'ACTIVE (DEFAULT)' : 'ACTIVE') : 'INACTIVE',
        })),
      );
      setAccountsTotal(accRes.data?.pagination_data?.total_results ?? rawAccounts.length);
      const rawTemplates: SMSTemplate[] = tmplRes.data?.data || [];
      setTemplates(rawTemplates);
      setTemplatesTotal(tmplRes.data?.pagination_data?.total_results ?? rawTemplates.length);
      const rawLogs: SMSMessageLog[] = logRes.data?.data || [];
      setLogs(rawLogs);
      setLogsTotal(logRes.data?.pagination_data?.total_results ?? rawLogs.length);
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to load SMS gateway data', 'error');
    }
  }, [buildQueryParams, showToast]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const openNewAccount = useCallback(() => {
    setEditingAccountId(null);
    setAccountForm(emptyAccountForm());
    setShowAccountForm(true);
  }, []);

  const openEditAccount = useCallback((acc: SMSAccount) => {
    setEditingAccountId(acc.id);
    setAccountForm({
      connection_name: acc.connection_name || '',
      provider: acc.provider || 'YOURBULKSMS',
      api_url: acc.api_url || DEFAULT_YOURBULKSMS_URL,
      auth_key: acc.auth_key || '',
      sender_id: acc.sender_id || '',
      route: acc.route || '2',
      country: acc.country || '0',
      is_default: Boolean(acc.is_default),
      is_active: Boolean(acc.is_active),
    });
    setShowAccountForm(true);
  }, []);

  const handleSaveAccount = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const run = async () => {
        try {
          if (editingAccountId) {
            await apiClient.put(`/notification/sms/accounts/${editingAccountId}`, accountForm);
            showToast('SMS gateway updated', 'success');
          } else {
            await apiClient.post('/notification/sms/accounts', accountForm);
            showToast('SMS gateway connected', 'success');
          }
          setShowAccountForm(false);
          setEditingAccountId(null);
          await loadAll();
        } catch (err: any) {
          showToast(err?.response?.data?.message || 'Failed to save SMS gateway', 'error');
        }
      };
      void run();
    },
    [accountForm, editingAccountId, loadAll, showToast],
  );

  const openNewTemplate = useCallback(() => {
    setEditingTemplateId(null);
    setTemplateForm(emptyTemplateForm(accounts[0]?.id || ''));
    setShowTemplateForm(true);
  }, [accounts]);

  const openEditTemplate = useCallback((tmpl: SMSTemplate) => {
    setEditingTemplateId(tmpl.id);
    setTemplateForm({
      account_id: tmpl.account_id || '',
      name: tmpl.name || '',
      dlt_template_id: tmpl.dlt_template_id || '',
      content: tmpl.content || '',
      is_active: Boolean(tmpl.is_active),
    });
    setShowTemplateForm(true);
  }, []);

  const handleLoadSynchxPreset = useCallback(() => {
    setTemplateForm((prev) => ({
      ...prev,
      account_id: prev.account_id || accounts[0]?.id || '',
      name: SYNCHX_OTP_TEMPLATE_PRESET.name,
      dlt_template_id: SYNCHX_OTP_TEMPLATE_PRESET.dlt_template_id,
      content: SYNCHX_OTP_TEMPLATE_PRESET.content,
    }));
  }, [accounts]);

  const handleSaveTemplate = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const run = async () => {
        try {
          if (editingTemplateId) {
            await apiClient.put(`/notification/sms/templates/${editingTemplateId}`, templateForm);
            showToast('DLT template updated', 'success');
          } else {
            await apiClient.post('/notification/sms/templates', templateForm);
            showToast('DLT template saved', 'success');
          }
          setShowTemplateForm(false);
          setEditingTemplateId(null);
          await loadAll();
        } catch (err: any) {
          showToast(err?.response?.data?.message || 'Failed to save DLT template', 'error');
        }
      };
      void run();
    },
    [editingTemplateId, loadAll, showToast, templateForm],
  );

  const handleSendTest = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const run = async () => {
        try {
          await apiClient.post('/notification/sms/send', {
            account_id: sendAccountId || undefined,
            to: sendTo,
            template_id: sendTemplateId || undefined,
            message: sendTemplateId ? undefined : sendMessage,
            variables: sendOtpNum ? { num: sendOtpNum } : undefined,
          });
          showToast('SMS dispatched successfully', 'success');
          await loadAll();
        } catch (err: any) {
          showToast(err?.response?.data?.message || 'Failed to send SMS', 'error');
          await loadAll();
        }
      };
      void run();
    },
    [loadAll, sendAccountId, sendMessage, sendOtpNum, sendTemplateId, sendTo, showToast],
  );

  const handleConfirmDelete = useCallback(() => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    const run = async () => {
      try {
        if (target.kind === 'account') {
          await apiClient.delete(`/notification/sms/accounts/${target.id}`);
          showToast('SMS gateway deleted', 'success');
        } else {
          await apiClient.delete(`/notification/sms/templates/${target.id}`);
          showToast('DLT template deleted', 'success');
        }
        setDeleteTarget(null);
        await loadAll();
      } catch (err: any) {
        showToast(err?.response?.data?.message || 'Failed to delete item', 'error');
      }
    };
    void run();
  }, [deleteTarget, loadAll, showToast]);

  const refreshAll = useCallback(() => {
    void loadAll();
  }, [loadAll]);

  const makeExportAll = useCallback(
    (tab: SMSActiveTab, endpoint: string, mapRow?: (row: any) => any) =>
      async (onProgress?: any) =>
        fetchAllPaginated(
          async (pg, lim) => {
            const params = new URLSearchParams();
            params.set('page', String(pg));
            params.set('limit', String(lim));
            if (search.trim()) params.set('search', search.trim());
            if (activeTab === tab) {
              Object.entries(columnFilters).forEach(([k, v]) => {
                if (v && v.trim()) params.set(k, v.trim());
              });
            }
            const res = await apiClient.get(`${endpoint}?${params.toString()}`);
            const raw = res.data?.data || [];
            return {
              items: mapRow ? raw.map(mapRow) : raw,
              total: res.data?.pagination_data?.total_results,
            };
          },
          200,
          50000,
          onProgress,
        ),
    [activeTab, columnFilters, search],
  );

  const exportAllAccounts = useCallback(
    (onProgress?: any) =>
      makeExportAll('accounts', '/notification/sms/accounts', (acc: SMSAccount) => ({
        ...acc,
        status: acc.is_active ? (acc.is_default ? 'ACTIVE (DEFAULT)' : 'ACTIVE') : 'INACTIVE',
      }))(onProgress),
    [makeExportAll],
  );

  const exportAllTemplates = useCallback(
    (onProgress?: any) => makeExportAll('templates', '/notification/sms/templates')(onProgress),
    [makeExportAll],
  );

  const exportAllLogs = useCallback(
    (onProgress?: any) => makeExportAll('send', '/notification/sms/logs')(onProgress),
    [makeExportAll],
  );

  const handleTabChange = useCallback((tab: SMSActiveTab) => {
    setActiveTab(tab);
    setPage(1);
    setColumnFilters({});
  }, []);

  return {
    accounts,
    templates,
    logs,
    accountsTotal,
    templatesTotal,
    logsTotal,
    activeTab,
    setActiveTab: handleTabChange,
    search,
    setSearch,
    page,
    setPage,
    pageSize,
    setPageSize,
    columnFilters,
    setColumnFilters,
    showAccountForm,
    setShowAccountForm,
    editingAccountId,
    accountForm,
    setAccountForm,
    openNewAccount,
    openEditAccount,
    handleSaveAccount,
    showTemplateForm,
    setShowTemplateForm,
    editingTemplateId,
    templateForm,
    setTemplateForm,
    openNewTemplate,
    openEditTemplate,
    handleLoadSynchxPreset,
    handleSaveTemplate,
    sendAccountId,
    setSendAccountId,
    sendTo,
    setSendTo,
    sendTemplateId,
    setSendTemplateId,
    sendOtpNum,
    setSendOtpNum,
    sendMessage,
    setSendMessage,
    handleSendTest,
    deleteTarget,
    setDeleteTarget,
    handleConfirmDelete,
    inspectLog,
    setInspectLog,
    refreshAll,
    exportAllAccounts,
    exportAllTemplates,
    exportAllLogs,
  };
}

export type SMSGatewayViewProps = ReturnType<typeof useSMSGateway>;
