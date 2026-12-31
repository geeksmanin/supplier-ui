import React from 'react';
import { DataTable, ConfirmModal } from '@geeksman/core-ui';
import {
  META_BLUE,
  MetaBlueTickIcon,
  MetaWhatsAppDesktopProps,
} from './types';
import { metaStyles } from './MetaWhatsAppPage.desktop.styles';
import { getMetaTemplateColumns, getMetaContactColumns, getMetaLogColumns } from './MetaWhatsAppPage.columns';
import { MetaWhatsAppAccountsTab } from './MetaWhatsAppAccountsTab';
import { MetaWhatsAppTestModal } from './MetaWhatsAppTestModal';
import { MetaWhatsAppAccountModal } from './MetaWhatsAppAccountModal';
import { MetaWhatsAppCreateTemplateModal } from './MetaWhatsAppCreateTemplateModal';

export { extractTemplateVariables } from './templateUtils';
export type { DynamicUrlButtonDef } from './types';

export const MetaWhatsAppDesktop: React.FC<MetaWhatsAppDesktopProps> = (props) => {
  const {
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
    fetchData,
    handleSaveAccount,
    handleUploadMedia,
    handleSendTestMessage,
    handleUploadSample,
    handleConfirmDeleteTemplate,
    handleCreateTemplate,
    handleSyncTemplates,
    copyToClipboard,
    openNewAccountModal,
    openEditAccountModal,
    openCreateTemplateModal,
  } = props;

  const templateColumns = getMetaTemplateColumns({
    setTestPayload,
    setIsTestModalOpen,
    setTemplateToDelete,
    setIsDeleteConfirmOpen,
  });
  const contactColumns = getMetaContactColumns();
  const logColumns = getMetaLogColumns();

  const tabBtn = (tab: typeof activeTab, label: string) => (
    <button
      type="button"
      onClick={() => setActiveTab(tab)}
      style={{
        padding: '0.75rem 1rem',
        fontSize: '0.9rem',
        fontWeight: activeTab === tab ? 800 : 600,
        color: activeTab === tab ? META_BLUE : '#64748b',
        borderBottom: activeTab === tab ? `3px solid ${META_BLUE}` : 'none',
        background: 'none',
        borderTop: 'none',
        borderLeft: 'none',
        borderRight: 'none',
        cursor: 'pointer',
      }}
    >
      {label}
    </button>
  );

  return (
    <div style={metaStyles.page}>
      <div style={metaStyles.header}>
        <div style={metaStyles.headerLeft}>
          <div style={metaStyles.logoBox}>
            <MetaBlueTickIcon size={24} />
          </div>
          <div>
            <div style={metaStyles.titleRow}>
              <h1 style={metaStyles.title}>Meta Official WhatsApp Business</h1>
              <span style={metaStyles.officialBadge}>OFFICIAL CLOUD API</span>
            </div>
            <p style={metaStyles.subtitle}>
              Send automated Template Invoices, Challans &amp; 24h Session Messages via Meta Graph API
            </p>
          </div>
        </div>

        <div style={metaStyles.headerActions}>
          <button
            type="button"
            onClick={() => {
              if (accounts.length > 0) {
                setTestPayload((prev) => ({ ...prev, account_id: accounts[0].id }));
              }
              setIsTestModalOpen(true);
            }}
            style={metaStyles.testSendHeroBtn}
          >
            🚀 Send Test Message
          </button>
          <button type="button" onClick={openNewAccountModal} style={metaStyles.connectBtn}>
            + Connect Account
          </button>
        </div>
      </div>

      <div style={metaStyles.tabsBar}>
        {tabBtn('accounts', `📱 Connected Accounts (${accounts.length})`)}
        {tabBtn('templates', `📄 Message Templates (${templates.length})`)}
        {tabBtn('contacts', `👥 Contacts & 24h Window (${contacts.length})`)}
        {tabBtn('logs', `📊 Delivery Logs (${logs.length})`)}
      </div>

      {activeTab === 'accounts' && (
        <MetaWhatsAppAccountsTab
          accounts={accounts}
          loading={loading}
          baseURL={baseURL}
          tenantCode={tenantCode}
          onConnectNew={openNewAccountModal}
          onSyncTemplates={handleSyncTemplates}
          onEditAccount={openEditAccountModal}
          onTestAccount={(accountID) => {
            setTestPayload((prev) => ({ ...prev, account_id: accountID }));
            setIsTestModalOpen(true);
          }}
          onCopy={copyToClipboard}
        />
      )}

      {activeTab === 'templates' && (
        <div style={metaStyles.cardContainer}>
          <DataTable
            columns={templateColumns}
            data={filteredTemplates}
            searchVal={templateSearch}
            setSearchVal={setTemplateSearch}
            pageSize={templatePageSize}
            setPageSize={setTemplatePageSize}
            currentPage={templatePage}
            setCurrentPage={setTemplatePage}
            totalItems={filteredTemplates.length}
            loading={loading}
            onRefresh={fetchData}
            onRowClick={(row) => {
              setTestPayload((prev) => ({
                ...prev,
                message_type: 'TEMPLATE',
                template_name: row.name,
                account_id: row.account_id || prev.account_id,
              }));
              setIsTestModalOpen(true);
            }}
            searchPlaceholder="Search templates by name, category, language…"
            actionButton={
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button type="button" onClick={openCreateTemplateModal} style={metaStyles.primaryBtn}>
                  + Create Template
                </button>
                {accounts.length > 0 && (
                  <button type="button" onClick={() => handleSyncTemplates(accounts[0].id)} style={metaStyles.cancelBtn}>
                    🔄 Sync from Meta
                  </button>
                )}
              </div>
            }
          />
        </div>
      )}

      {activeTab === 'contacts' && (
        <div style={metaStyles.cardContainer}>
          <DataTable
            columns={contactColumns}
            data={filteredContacts}
            searchVal={contactSearch}
            setSearchVal={setContactSearch}
            pageSize={contactPageSize}
            setPageSize={setContactPageSize}
            currentPage={contactPage}
            setCurrentPage={setContactPage}
            totalItems={filteredContacts.length}
            loading={loading}
            onRefresh={fetchData}
            onRowClick={(row) => {
              setTestPayload((prev) => ({ ...prev, recipient_phone: row.phone_number }));
              setIsTestModalOpen(true);
            }}
            searchPlaceholder="Search contacts by phone, name, status…"
          />
        </div>
      )}

      {activeTab === 'logs' && (
        <div style={metaStyles.cardContainer}>
          <DataTable
            columns={logColumns}
            data={filteredLogs}
            searchVal={logSearch}
            setSearchVal={setLogSearch}
            pageSize={logPageSize}
            setPageSize={setLogPageSize}
            currentPage={logPage}
            setCurrentPage={setLogPage}
            totalItems={filteredLogs.length}
            loading={loading}
            onRefresh={fetchData}
            onRowClick={(row) => {
              setTestPayload((prev) => ({ ...prev, recipient_phone: row.recipient_phone }));
              setIsTestModalOpen(true);
            }}
            searchPlaceholder="Search delivery logs by phone, template, direction, status…"
          />
        </div>
      )}

      <MetaWhatsAppTestModal
        isOpen={isTestModalOpen}
        onClose={() => setIsTestModalOpen(false)}
        onSubmit={handleSendTestMessage}
        accounts={accounts}
        templates={templates}
        testPayload={testPayload}
        setTestPayload={setTestPayload}
        selectedTemplate={selectedTemplate}
        parsedTemplate={parsedTemplate}
        templateVariableValues={templateVariableValues}
        setTemplateVariableValues={setTemplateVariableValues}
        buttonVariableValues={buttonVariableValues}
        setButtonVariableValues={setButtonVariableValues}
        sendLoading={sendLoading}
        uploadLoading={uploadLoading}
        fileInputRef={fileInputRef}
        templateHeaderFileInputRef={templateHeaderFileInputRef}
        isDraggingHeader={isDraggingHeader}
        setIsDraggingHeader={setIsDraggingHeader}
        isDraggingSessionMedia={isDraggingSessionMedia}
        setIsDraggingSessionMedia={setIsDraggingSessionMedia}
        handleUploadMedia={handleUploadMedia}
      />

      <MetaWhatsAppAccountModal
        isOpen={isModalOpen}
        formData={formData}
        setFormData={setFormData}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveAccount}
      />

      <MetaWhatsAppCreateTemplateModal
        isOpen={isCreateTemplateModalOpen}
        onClose={() => setIsCreateTemplateModalOpen(false)}
        onSubmit={handleCreateTemplate}
        accounts={accounts}
        newTemplate={newTemplate}
        setNewTemplate={setNewTemplate}
        createTemplateLoading={createTemplateLoading}
        sampleUploading={sampleUploading}
        handleUploadSample={handleUploadSample}
      />

      <ConfirmModal
        isOpen={isDeleteConfirmOpen}
        title="Delete WhatsApp Template"
        message={`Are you sure you want to permanently delete template "${templateToDelete?.name}" from Meta WhatsApp Cloud API and your database? This action cannot be undone.`}
        confirmText={deleteLoading ? 'Deleting…' : 'Delete Template'}
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleConfirmDeleteTemplate}
        onCancel={() => {
          setIsDeleteConfirmOpen(false);
          setTemplateToDelete(null);
        }}
      />
    </div>
  );
};

export default MetaWhatsAppDesktop;
