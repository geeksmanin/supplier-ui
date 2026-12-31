import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useToast } from '@geeksman/core-ui';
import {
  WhatsAppAccount,
  WhatsAppTemplate,
  WhatsAppContact,
  WhatsAppLog,
  MetaWhatsAppTab,
  MetaTestPayload,
  NewMetaTemplateForm,
  MetaAccountFormData,
  MetaWhatsAppDesktopProps,
} from '../components/metaWhatsapp/types';
import {
  metaWaGet,
  metaWaPost,
  metaWaPut,
  deleteMetaTemplate,
  uploadTemplateSample,
  uploadMediaFile,
} from '../components/metaWhatsapp/api';
import { extractTemplateVariables } from '../components/metaWhatsapp/templateUtils';

const generateVerifyToken = () => `wh_v_${Date.now().toString(36)}`;

export const useMetaWhatsAppDesktop = (options?: { enabled?: boolean }): MetaWhatsAppDesktopProps => {
  const enabled = options?.enabled !== false;
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<MetaWhatsAppTab>('accounts');
  const [accounts, setAccounts] = useState<WhatsAppAccount[]>([]);
  const [templates, setTemplates] = useState<WhatsAppTemplate[]>([]);
  const [contacts, setContacts] = useState<WhatsAppContact[]>([]);
  const [logs, setLogs] = useState<WhatsAppLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [templateSearch, setTemplateSearch] = useState('');
  const [templatePage, setTemplatePage] = useState(1);
  const [templatePageSize, setTemplatePageSize] = useState(10);

  const [contactSearch, setContactSearch] = useState('');
  const [contactPage, setContactPage] = useState(1);
  const [contactPageSize, setContactPageSize] = useState(10);

  const [logSearch, setLogSearch] = useState('');
  const [logPage, setLogPage] = useState(1);
  const [logPageSize, setLogPageSize] = useState(10);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedAccountID, setSelectedAccountID] = useState<string>('');

  const [isTestModalOpen, setIsTestModalOpen] = useState<boolean>(false);
  const [sendLoading, setSendLoading] = useState<boolean>(false);
  const [uploadLoading, setUploadLoading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const templateHeaderFileInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingHeader, setIsDraggingHeader] = useState<boolean>(false);
  const [isDraggingSessionMedia, setIsDraggingSessionMedia] = useState<boolean>(false);

  const [testPayload, setTestPayload] = useState<MetaTestPayload>({
    account_id: '',
    recipient_phone: '',
    message_type: 'TEMPLATE',
    template_name: '',
    template_params: '',
    text_content: '',
    media_url: '',
    force_template: false,
  });

  const [templateVariableValues, setTemplateVariableValues] = useState<Record<string, string>>({});
  const [buttonVariableValues, setButtonVariableValues] = useState<Record<number, string>>({});

  const [isCreateTemplateModalOpen, setIsCreateTemplateModalOpen] = useState<boolean>(false);
  const [createTemplateLoading, setCreateTemplateLoading] = useState<boolean>(false);
  const [sampleUploading, setSampleUploading] = useState<boolean>(false);
  const [newTemplate, setNewTemplate] = useState<NewMetaTemplateForm>({
    account_id: '',
    name: '',
    category: 'UTILITY',
    language: 'en_US',
    header_type: 'NONE',
    header_text: '',
    sample_handle: '',
    button_type: 'NONE',
    button_text: '',
    button_url: '',
    body_text: '',
    footer_text: '',
  });

  const [templateToDelete, setTemplateToDelete] = useState<{ name: string; accountId?: string } | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState<boolean>(false);
  const [deleteLoading, setDeleteLoading] = useState<boolean>(false);

  const [formData, setFormData] = useState<MetaAccountFormData>({
    connection_name: '',
    phone_number: '',
    phone_number_id: '',
    waba_id: '',
    access_token: '',
    webhook_verify_token: generateVerifyToken(),
    webhook_secret: '',
    is_default: true,
  });

  const baseURL = typeof window !== 'undefined' ? window.location.origin : 'https://api.geeksman.com';
  const tenantCode =
    (typeof window !== 'undefined'
      ? localStorage.getItem('tenant_code') ||
        localStorage.getItem('workspace_code') ||
        localStorage.getItem('portal_tenant_code') ||
        localStorage.getItem('current_tenant_code') ||
        localStorage.getItem('active_tenant')
      : '') || 'platform';

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (activeTab === 'accounts') {
        const res = await metaWaGet('/meta-whatsapp/accounts');
        setAccounts(res.data?.data || []);
      } else if (activeTab === 'templates') {
        const res = await metaWaGet('/meta-whatsapp/templates');
        setTemplates(res.data?.data || []);
      } else if (activeTab === 'contacts') {
        const res = await metaWaGet('/meta-whatsapp/contacts?limit=500');
        setContacts(res.data?.data || []);
      } else if (activeTab === 'logs') {
        const res = await metaWaGet('/meta-whatsapp/logs?limit=500');
        setLogs(res.data?.data || []);
      }
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to fetch WhatsApp data', 'error');
    } finally {
      setLoading(false);
    }
  }, [activeTab, showToast]);

  useEffect(() => {
    if (!enabled) return;
    void fetchData();
  }, [enabled, fetchData]);

  useEffect(() => {
    if (!enabled) return;
    if (templates.length === 0) {
      metaWaGet('/meta-whatsapp/templates')
        .then((res) => setTemplates(res.data?.data || []))
        .catch(() => {});
    }
  }, [enabled, templates.length]);

  useEffect(() => {
    if (isTestModalOpen && testPayload.template_name === '') {
      const approved = templates.find((t) => t.status === 'APPROVED') || templates[0];
      if (approved) {
        setTestPayload((prev) => ({ ...prev, template_name: approved.name }));
      }
    }
  }, [isTestModalOpen, templates, testPayload.template_name]);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.name === testPayload.template_name),
    [templates, testPayload.template_name]
  );

  const parsedTemplate = useMemo(
    () => extractTemplateVariables(selectedTemplate?.components),
    [selectedTemplate]
  );

  useEffect(() => {
    if (parsedTemplate.bodyVariables.length > 0) {
      setTemplateVariableValues((prev) => {
        const next: Record<string, string> = {};
        parsedTemplate.bodyVariables.forEach((v) => {
          next[v] = prev[v] || '';
        });
        return next;
      });
    } else {
      setTemplateVariableValues({});
    }

    if (parsedTemplate.dynamicUrlButtons.length > 0) {
      setButtonVariableValues((prev) => {
        const next: Record<number, string> = {};
        parsedTemplate.dynamicUrlButtons.forEach((b) => {
          next[b.index] = prev[b.index] || '';
        });
        return next;
      });
    } else {
      setButtonVariableValues({});
    }
  }, [parsedTemplate.bodyVariables, parsedTemplate.dynamicUrlButtons]);

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (selectedAccountID) {
        await metaWaPut(`/meta-whatsapp/accounts/${selectedAccountID}`, formData);
        showToast('WhatsApp Connection updated successfully', 'success');
      } else {
        await metaWaPost('/meta-whatsapp/accounts', formData);
        showToast('Meta WhatsApp Business connected successfully', 'success');
      }
      setIsModalOpen(false);
      void fetchData();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to save WhatsApp account', 'error');
    }
  };

  const handleUploadMedia = async (file: File) => {
    setUploadLoading(true);
    try {
      const res = await uploadMediaFile(file, testPayload.account_id || undefined);
      const mediaID = res.data?.data?.media_url || '';
      setTestPayload((prev) => ({ ...prev, media_url: mediaID }));
      showToast(`Media uploaded to Meta successfully! (${file.name})`, 'success');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to upload media', 'error');
    } finally {
      setUploadLoading(false);
    }
  };

  const handleSendTestMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendLoading(true);
    try {
      const isTemplate = testPayload.message_type === 'TEMPLATE';
      let paramsArray: string[] = [];
      const namedParamsObj: Record<string, string> = {};
      let buttonsPayload: { type: string; index: number; text: string }[] | undefined;

      if (isTemplate) {
        if (parsedTemplate.headerFormat && parsedTemplate.headerFormat !== 'TEXT') {
          if (!testPayload.media_url.trim()) {
            showToast(
              `Template "${testPayload.template_name}" requires a header ${parsedTemplate.headerFormat}. Please attach a file or provide media_url.`,
              'error'
            );
            setSendLoading(false);
            return;
          }
        }

        if (parsedTemplate.bodyVariables.length > 0) {
          const missing = parsedTemplate.bodyVariables.filter((v) => !templateVariableValues[v]?.trim());
          if (missing.length > 0) {
            showToast(
              `Template "${testPayload.template_name}" requires all body variables. Missing: {{${missing.join('}}, {{')}}}`,
              'error'
            );
            setSendLoading(false);
            return;
          }
          paramsArray = parsedTemplate.bodyVariables.map((v) => templateVariableValues[v] || '');
          parsedTemplate.bodyVariables.forEach((v) => {
            if (templateVariableValues[v]) {
              namedParamsObj[v] = templateVariableValues[v].trim();
            }
          });
        } else if (testPayload.template_params) {
          paramsArray = testPayload.template_params.split(',').map((s) => s.trim());
        }

        if (parsedTemplate.dynamicUrlButtons.length > 0) {
          const missingBtn = parsedTemplate.dynamicUrlButtons.find(
            (b) => !buttonVariableValues[b.index]?.trim()
          );
          if (missingBtn) {
            showToast(
              `Button "${missingBtn.text}" requires a dynamic URL parameter (e.g. order ID/tracking ID).`,
              'error'
            );
            setSendLoading(false);
            return;
          }
          buttonsPayload = parsedTemplate.dynamicUrlButtons.map((b) => ({
            type: 'url',
            index: b.index,
            text: buttonVariableValues[b.index]?.trim() || '',
          }));
        }
      }

      const body = {
        account_id: testPayload.account_id,
        recipient_phone: testPayload.recipient_phone,
        template_name: isTemplate ? testPayload.template_name : '',
        template_params: paramsArray,
        named_params: Object.keys(namedParamsObj).length > 0 ? namedParamsObj : undefined,
        buttons: buttonsPayload,
        text_content: testPayload.text_content,
        media_url: testPayload.media_url,
        force_template: isTemplate,
      };

      const res = await metaWaPost('/meta-whatsapp/send', body);
      showToast(`WhatsApp message sent successfully! (WAMID: ${res.data?.data?.wamid || 'OK'})`, 'success');
      setIsTestModalOpen(false);
      if (activeTab === 'logs') void fetchData();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to send test WhatsApp message', 'error');
    } finally {
      setSendLoading(false);
    }
  };

  const handleUploadSample = async (file: File) => {
    setSampleUploading(true);
    try {
      const res = await uploadTemplateSample(file, newTemplate.account_id || accounts[0]?.id);
      const handle = (res.data as any)?.handle || (res.data as any)?.data?.handle;
      if (handle) {
        setNewTemplate((prev) => ({ ...prev, sample_handle: handle }));
        showToast('Sample file uploaded to Meta Resumable API successfully!', 'success');
      }
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to upload sample file to Meta', 'error');
    } finally {
      setSampleUploading(false);
    }
  };

  const handleConfirmDeleteTemplate = async () => {
    if (!templateToDelete) return;
    setDeleteLoading(true);
    try {
      await deleteMetaTemplate(templateToDelete.name, templateToDelete.accountId);
      showToast(`Template "${templateToDelete.name}" deleted from Meta and database`, 'success');
      setIsDeleteConfirmOpen(false);
      setTemplateToDelete(null);
      void fetchData();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to delete template', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTemplate.name.trim()) {
      showToast('Template name is required', 'error');
      return;
    }
    if (!newTemplate.body_text.trim()) {
      showToast('Body text is required', 'error');
      return;
    }

    setCreateTemplateLoading(true);
    try {
      const components: any[] = [];
      if (newTemplate.header_type === 'TEXT' && newTemplate.header_text.trim()) {
        components.push({ type: 'HEADER', format: 'TEXT', text: newTemplate.header_text.trim() });
      } else if (newTemplate.header_type === 'DOCUMENT' || newTemplate.header_type === 'IMAGE') {
        const headerComp: any = { type: 'HEADER', format: newTemplate.header_type };
        if (newTemplate.sample_handle.trim()) {
          headerComp.example = { header_handle: [newTemplate.sample_handle.trim()] };
        }
        components.push(headerComp);
      }

      components.push({ type: 'BODY', text: newTemplate.body_text.trim() });

      if (newTemplate.footer_text.trim()) {
        components.push({ type: 'FOOTER', text: newTemplate.footer_text.trim() });
      }

      if (newTemplate.button_type === 'URL' && newTemplate.button_text.trim() && newTemplate.button_url.trim()) {
        components.push({
          type: 'BUTTONS',
          buttons: [
            {
              type: 'URL',
              text: newTemplate.button_text.trim(),
              url: newTemplate.button_url.trim(),
              example: ['sample_token_123'],
            },
          ],
        });
      } else if (newTemplate.button_type === 'QUICK_REPLY' && newTemplate.button_text.trim()) {
        components.push({
          type: 'BUTTONS',
          buttons: [{ type: 'QUICK_REPLY', text: newTemplate.button_text.trim() }],
        });
      }

      const body = {
        account_id: newTemplate.account_id || accounts[0]?.id,
        name: newTemplate.name.toLowerCase().trim().replace(/[^a-z0-9_]/g, '_'),
        category: newTemplate.category,
        language: newTemplate.language || 'en_US',
        components,
      };

      const res = await metaWaPost('/meta-whatsapp/templates', body);
      const createdTpl = res.data?.data;
      showToast(
        `Template "${body.name}" submitted to Meta! Status: ${createdTpl?.status || 'PENDING'}. (UTILITY templates usually auto-approve in 1–5 min)`,
        'success'
      );
      setIsCreateTemplateModalOpen(false);
      void fetchData();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to create template on Meta', 'error');
    } finally {
      setCreateTemplateLoading(false);
    }
  };

  const handleSyncTemplates = async (accountID: string) => {
    try {
      await metaWaPost(`/meta-whatsapp/accounts/${accountID}/sync-templates`);
      showToast('WhatsApp templates synced successfully from Meta', 'success');
      const res = await metaWaGet('/meta-whatsapp/templates');
      setTemplates(res.data?.data || []);
      if (activeTab === 'templates') void fetchData();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to sync templates', 'error');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Webhook Callback URL copied to clipboard!', 'success');
  };

  const openNewAccountModal = () => {
    setSelectedAccountID('');
    setFormData({
      connection_name: '',
      phone_number: '',
      phone_number_id: '',
      waba_id: '',
      access_token: '',
      webhook_verify_token: generateVerifyToken(),
      webhook_secret: '',
      is_default: true,
    });
    setIsModalOpen(true);
  };

  const openEditAccountModal = (acc: WhatsAppAccount) => {
    setSelectedAccountID(acc.id);
    setFormData({
      connection_name: acc.connection_name,
      phone_number: acc.phone_number,
      phone_number_id: acc.phone_number_id,
      waba_id: acc.waba_id,
      access_token: acc.access_token,
      webhook_verify_token: acc.webhook_verify_token,
      webhook_secret: acc.webhook_secret || '',
      is_default: acc.is_default,
    });
    setIsModalOpen(true);
  };

  const openCreateTemplateModal = () => {
    setNewTemplate({
      account_id: accounts[0]?.id || '',
      name: '',
      category: 'UTILITY',
      language: 'en_US',
      header_type: 'NONE',
      header_text: '',
      sample_handle: '',
      button_type: 'NONE',
      button_text: '',
      button_url: '',
      body_text: '',
      footer_text: '',
    });
    setIsCreateTemplateModalOpen(true);
  };

  const filteredTemplates = useMemo(() => {
    const q = templateSearch.toLowerCase().trim();
    if (!q) return templates;
    return templates.filter((tpl) =>
      tpl.name?.toLowerCase().includes(q) ||
      tpl.category?.toLowerCase().includes(q) ||
      tpl.language?.toLowerCase().includes(q) ||
      tpl.status?.toLowerCase().includes(q)
    );
  }, [templates, templateSearch]);

  const filteredContacts = useMemo(() => {
    const q = contactSearch.toLowerCase().trim();
    if (!q) return contacts;
    return contacts.filter((ct) =>
      ct.phone_number?.toLowerCase().includes(q) ||
      ct.contact_name?.toLowerCase().includes(q) ||
      ct.status?.toLowerCase().includes(q)
    );
  }, [contacts, contactSearch]);

  const filteredLogs = useMemo(() => {
    const q = logSearch.toLowerCase().trim();
    if (!q) return logs;
    return logs.filter((lg) =>
      lg.recipient_phone?.toLowerCase().includes(q) ||
      lg.template_name?.toLowerCase().includes(q) ||
      lg.status?.toLowerCase().includes(q) ||
      lg.direction?.toLowerCase().includes(q) ||
      lg.message_type?.toLowerCase().includes(q)
    );
  }, [logs, logSearch]);

  return {
    activeTab,
    setActiveTab,
    accounts,
    templates,
    contacts,
    logs,
    filteredTemplates,
    filteredContacts,
    filteredLogs,
    loading,
    templateSearch,
    setTemplateSearch,
    templatePage,
    setTemplatePage,
    templatePageSize,
    setTemplatePageSize,
    contactSearch,
    setContactSearch,
    contactPage,
    setContactPage,
    contactPageSize,
    setContactPageSize,
    logSearch,
    setLogSearch,
    logPage,
    setLogPage,
    logPageSize,
    setLogPageSize,
    isModalOpen,
    setIsModalOpen,
    selectedAccountID,
    setSelectedAccountID,
    isTestModalOpen,
    setIsTestModalOpen,
    sendLoading,
    uploadLoading,
    fileInputRef,
    templateHeaderFileInputRef,
    isDraggingHeader,
    setIsDraggingHeader,
    isDraggingSessionMedia,
    setIsDraggingSessionMedia,
    testPayload,
    setTestPayload,
    templateVariableValues,
    setTemplateVariableValues,
    buttonVariableValues,
    setButtonVariableValues,
    selectedTemplate,
    parsedTemplate,
    isCreateTemplateModalOpen,
    setIsCreateTemplateModalOpen,
    createTemplateLoading,
    sampleUploading,
    newTemplate,
    setNewTemplate,
    templateToDelete,
    setTemplateToDelete,
    isDeleteConfirmOpen,
    setIsDeleteConfirmOpen,
    deleteLoading,
    formData,
    setFormData,
    baseURL,
    tenantCode,
    fetchData: () => { void fetchData(); },
    handleSaveAccount: (e) => { void handleSaveAccount(e); },
    handleUploadMedia: (file) => { void handleUploadMedia(file); },
    handleSendTestMessage: (e) => { void handleSendTestMessage(e); },
    handleUploadSample: (file) => { void handleUploadSample(file); },
    handleConfirmDeleteTemplate: () => { void handleConfirmDeleteTemplate(); },
    handleCreateTemplate: (e) => { void handleCreateTemplate(e); },
    handleSyncTemplates: (id) => { void handleSyncTemplates(id); },
    copyToClipboard,
    openNewAccountModal,
    openEditAccountModal,
    openCreateTemplateModal,
  };
};
