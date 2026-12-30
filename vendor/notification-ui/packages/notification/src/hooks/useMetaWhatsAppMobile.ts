import { useState, useEffect, useCallback, useMemo } from 'react';
import { useToast } from '@geeksman/core-ui';
import { metaWaGet, metaWaPost } from '../components/metaWhatsapp/api';

export interface MetaWhatsAppTestPayload {
  account_id: string;
  recipient_phone: string;
  message_type: 'TEMPLATE' | 'SESSION_TEXT' | 'SESSION_MEDIA';
  template_name: string;
  template_params: string;
  dynamic_url_param: string;
  text_content: string;
  media_url: string;
}

export function useMetaWhatsAppMobile() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'accounts' | 'contacts' | 'logs'>('accounts');
  const [accounts, setAccounts] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [sendLoading, setSendLoading] = useState(false);
  const [displayCount] = useState(10);

  const [testPayload, setTestPayload] = useState<MetaWhatsAppTestPayload>({
    account_id: '',
    recipient_phone: '',
    message_type: 'TEMPLATE',
    template_name: 'hello_world',
    template_params: '',
    dynamic_url_param: '',
    text_content: '',
    media_url: '',
  });

  const fetchData = useCallback(async () => {
    try {
      if (activeTab === 'accounts') {
        const res = await metaWaGet('/meta-whatsapp/accounts');
        setAccounts(res.data?.data || []);
      } else if (activeTab === 'contacts') {
        const res = await metaWaGet('/meta-whatsapp/contacts?limit=100');
        setContacts(res.data?.data || []);
      } else {
        const res = await metaWaGet('/meta-whatsapp/logs?limit=100');
        setLogs(res.data?.data || []);
      }
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to fetch WhatsApp data', 'error');
    }
  }, [activeTab, showToast]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleSendTestMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendLoading(true);
    try {
      const paramsArray = testPayload.template_params
        ? testPayload.template_params.split(',').map((s) => s.trim())
        : [];

      const body = {
        account_id: testPayload.account_id,
        recipient_phone: testPayload.recipient_phone,
        template_name: testPayload.template_name,
        template_params: paramsArray,
        payment_url: testPayload.dynamic_url_param?.trim() || undefined,
        text_content: testPayload.text_content,
        media_url: testPayload.media_url,
        force_template: testPayload.message_type === 'TEMPLATE',
      };

      const res = await metaWaPost('/meta-whatsapp/send', body);
      showToast(`WhatsApp message sent! (WAMID: ${res.data?.data?.wamid || 'OK'})`, 'success');
      setIsTestModalOpen(false);
      if (activeTab === 'logs') void fetchData();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to send test message', 'error');
    } finally {
      setSendLoading(false);
    }
  };

  const filteredAccounts = useMemo(
    () =>
      accounts.filter(
        (acc) =>
          acc.connection_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          acc.phone_number?.includes(searchQuery)
      ),
    [accounts, searchQuery]
  );

  return {
    activeTab,
    setActiveTab,
    contacts,
    logs,
    searchQuery,
    setSearchQuery,
    isFilterDrawerOpen,
    setIsFilterDrawerOpen,
    isModalOpen,
    setIsModalOpen,
    isTestModalOpen,
    setIsTestModalOpen,
    sendLoading,
    displayCount,
    testPayload,
    setTestPayload,
    filteredAccounts,
    handleSendTestMessage,
  };
}
