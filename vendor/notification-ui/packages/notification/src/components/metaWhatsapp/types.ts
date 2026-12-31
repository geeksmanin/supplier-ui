import React from 'react';

export const META_BLUE = '#1877F2';
export const WHATSAPP_GREEN = '#25D366';

export interface WhatsAppAccount {
  id: string;
  connection_name: string;
  phone_number: string;
  phone_number_id: string;
  waba_id: string;
  access_token: string;
  webhook_verify_token: string;
  webhook_secret?: string;
  is_default: boolean;
  is_active: boolean;
  status: string;
  quality_rating: string;
  messaging_limit: string;
  created_at: string;
}

export interface WhatsAppTemplate {
  id: string;
  account_id: string;
  name: string;
  language: string;
  category: string;
  status: string;
  components: string;
}

export interface WhatsAppContact {
  id: string;
  phone_number: string;
  contact_name?: string;
  status: 'VALID' | 'NOT_ON_WHATSAPP' | 'OPTED_OUT';
  last_inbound_at?: string;
  created_at: string;
}

export interface WhatsAppLog {
  id: string;
  account_id: string;
  wamid: string;
  recipient_phone: string;
  direction: 'OUTBOUND' | 'INBOUND';
  message_type: 'TEMPLATE' | 'SESSION_TEXT' | 'SESSION_MEDIA';
  template_name?: string;
  content?: string;
  media_url?: string;
  status: 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';
  error_code?: string;
  error_details?: string;
  created_at: string;
}

export interface ParsedTemplateButton {
  type: string;
  text?: string;
  url?: string;
  phone_number?: string;
}

export interface ParsedTemplateNamedParam {
  param_name: string;
  example?: string;
}

export interface ParsedTemplateComponent {
  type: string;
  format?: string;
  text?: string;
  example?: {
    header_handle?: string[];
    body_text?: string[][];
    body_text_named_params?: ParsedTemplateNamedParam[];
  };
  buttons?: ParsedTemplateButton[];
}

export interface DynamicUrlButtonDef {
  index: number;
  text: string;
  url: string;
  variableName: string;
  prefix: string;
}

export interface ParsedTemplateSummary {
  headerText: string;
  headerFormat: string;
  bodyText: string;
  footerText: string;
  bodyVariables: string[];
  headerVariables: string[];
  dynamicUrlButtons: DynamicUrlButtonDef[];
}

export type MetaWhatsAppTab = 'accounts' | 'templates' | 'contacts' | 'logs';

export interface MetaTestPayload {
  account_id: string;
  recipient_phone: string;
  message_type: 'TEMPLATE' | 'SESSION_TEXT' | 'SESSION_MEDIA';
  template_name: string;
  template_params: string;
  text_content: string;
  media_url: string;
  force_template: boolean;
}

export interface NewMetaTemplateForm {
  account_id: string;
  name: string;
  category: string;
  language: string;
  header_type: string;
  header_text: string;
  sample_handle: string;
  button_type: string;
  button_text: string;
  button_url: string;
  body_text: string;
  footer_text: string;
}

export interface MetaAccountFormData {
  connection_name: string;
  phone_number: string;
  phone_number_id: string;
  waba_id: string;
  access_token: string;
  webhook_verify_token: string;
  webhook_secret: string;
  is_default: boolean;
}

export interface MetaWhatsAppDesktopProps {
  activeTab: MetaWhatsAppTab;
  setActiveTab: (tab: MetaWhatsAppTab) => void;
  accounts: WhatsAppAccount[];
  templates: WhatsAppTemplate[];
  contacts: WhatsAppContact[];
  logs: WhatsAppLog[];
  filteredTemplates: WhatsAppTemplate[];
  filteredContacts: WhatsAppContact[];
  filteredLogs: WhatsAppLog[];
  loading: boolean;
  templateSearch: string;
  setTemplateSearch: (val: string) => void;
  templatePage: number;
  setTemplatePage: (val: number) => void;
  templatePageSize: number;
  setTemplatePageSize: (val: number) => void;
  contactSearch: string;
  setContactSearch: (val: string) => void;
  contactPage: number;
  setContactPage: (val: number) => void;
  contactPageSize: number;
  setContactPageSize: (val: number) => void;
  logSearch: string;
  setLogSearch: (val: string) => void;
  logPage: number;
  setLogPage: (val: number) => void;
  logPageSize: number;
  setLogPageSize: (val: number) => void;
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  selectedAccountID: string;
  setSelectedAccountID: (id: string) => void;
  isTestModalOpen: boolean;
  setIsTestModalOpen: (open: boolean) => void;
  sendLoading: boolean;
  uploadLoading: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  templateHeaderFileInputRef: React.RefObject<HTMLInputElement | null>;
  isDraggingHeader: boolean;
  setIsDraggingHeader: (val: boolean) => void;
  isDraggingSessionMedia: boolean;
  setIsDraggingSessionMedia: (val: boolean) => void;
  testPayload: MetaTestPayload;
  setTestPayload: React.Dispatch<React.SetStateAction<MetaTestPayload>>;
  templateVariableValues: Record<string, string>;
  setTemplateVariableValues: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  buttonVariableValues: Record<number, string>;
  setButtonVariableValues: React.Dispatch<React.SetStateAction<Record<number, string>>>;
  selectedTemplate: WhatsAppTemplate | undefined;
  parsedTemplate: ParsedTemplateSummary;
  isCreateTemplateModalOpen: boolean;
  setIsCreateTemplateModalOpen: (open: boolean) => void;
  createTemplateLoading: boolean;
  sampleUploading: boolean;
  newTemplate: NewMetaTemplateForm;
  setNewTemplate: React.Dispatch<React.SetStateAction<NewMetaTemplateForm>>;
  templateToDelete: { name: string; accountId?: string } | null;
  setTemplateToDelete: (val: { name: string; accountId?: string } | null) => void;
  isDeleteConfirmOpen: boolean;
  setIsDeleteConfirmOpen: (open: boolean) => void;
  deleteLoading: boolean;
  formData: MetaAccountFormData;
  setFormData: React.Dispatch<React.SetStateAction<MetaAccountFormData>>;
  baseURL: string;
  tenantCode: string;
  fetchData: () => void;
  handleSaveAccount: (e: React.FormEvent) => void;
  handleUploadMedia: (file: File) => void;
  handleSendTestMessage: (e: React.FormEvent) => void;
  handleUploadSample: (file: File) => void;
  handleConfirmDeleteTemplate: () => void;
  handleCreateTemplate: (e: React.FormEvent) => void;
  handleSyncTemplates: (accountID: string) => void;
  copyToClipboard: (text: string) => void;
  openNewAccountModal: () => void;
  openEditAccountModal: (acc: WhatsAppAccount) => void;
  openCreateTemplateModal: () => void;
}

export const MetaBlueTickIcon: React.FC<{ size?: number }> = ({ size = 18 }) =>
  React.createElement(
    'svg',
    { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', title: 'Meta Official Business Verified' },
    React.createElement('path', {
      d: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z',
      fill: META_BLUE,
    })
  );
