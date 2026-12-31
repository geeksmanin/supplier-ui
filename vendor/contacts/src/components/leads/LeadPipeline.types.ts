import type React from 'react';

export interface Lead {
  id: string;
  title: string;
  description?: string;
  email?: string;
  phone?: string;
  company?: string;
  stage: string;
  value: number;
  status: string;
  rating?: string;
  probability?: number;
  expected_revenue?: number;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}

export interface LeadsProps {
  leads: Lead[];
  loading: boolean;
  viewMode: 'pipeline' | 'list';
  setViewMode: (mode: 'pipeline' | 'list') => void;
  showCreateModal: boolean;
  setShowCreateModal: (show: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;

  title: string;
  setTitle: (val: string) => void;
  description: string;
  setDescription: (val: string) => void;
  value: number;
  setValue: (val: number) => void;
  email: string;
  setEmail: (val: string) => void;
  phone: string;
  setPhone: (val: string) => void;
  company: string;
  setCompany: (val: string) => void;
  stage: string;
  setStage: (val: string) => void;
  organisations: any[];
  selectedOrgId: string;
  setSelectedOrgId: (val: string) => void;

  rating: string;
  setRating: (val: string) => void;
  probability: number;
  setProbability: (val: number) => void;
  contactPerson: string;
  setContactPerson: (val: string) => void;
  whatsApp: string;
  setWhatsApp: (val: string) => void;
  city: string;
  setCity: (val: string) => void;
  state: string;
  setState: (val: string) => void;
  country: string;
  setCountry: (val: string) => void;
  pincode: string;
  setPincode: (val: string) => void;
  utmSource: string;
  setUTMSource: (val: string) => void;
  utmMedium: string;
  setUTMMedium: (val: string) => void;
  utmCampaign: string;
  setUTMCampaign: (val: string) => void;
  ownerId: string;
  setOwnerId: (val: string) => void;
  staffList: any[];

  source: string;
  setSource: (val: string) => void;
  industry: string;
  setIndustry: (val: string) => void;
  businessType: string;
  setBusinessType: (val: string) => void;
  product: string;
  setProduct: (val: string) => void;
  media: string[];
  setMedia: React.Dispatch<React.SetStateAction<string[]>>;
  uploadingMedia: boolean;
  getMediaUrl: (path: string) => string;
  handleMediaUpload: (files: FileList | null) => Promise<void>;

  showDuplicateConfirm: boolean;
  setShowDuplicateConfirm: (val: boolean) => void;
  duplicateWarning: string;
  handleBypassDuplicate: () => Promise<void>;

  submitting: boolean;
  handleCreateLead: (e: React.FormEvent) => Promise<void>;
  filteredLeads: Lead[];
  onRefresh?: () => void;
  handleExportLeads: (format: 'csv' | 'xlsx') => Promise<void>;
  onNavigate?: (path: string) => void;
  showExportModal?: boolean;
  setShowExportModal?: (show: boolean) => void;
  exportFormat?: 'csv' | 'xlsx';
  setExportFormat?: (format: 'csv' | 'xlsx') => void;
  exporting?: boolean;
  onStartExport?: () => void;
}
