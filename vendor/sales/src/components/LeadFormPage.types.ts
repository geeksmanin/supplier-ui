export interface LeadFormData {
  contact_person: string;
  title: string;
  description: string;
  value: number;
  email: string;
  phone: string;
  whatsapp: string;
  company: string;
  customer_id: string;
  stage: string;
  priority: string;
  rating: string;
  source: string;
  expected_close_date: string;
  probability: number;
  industry: string;
  business_type: string;
  product: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  media: string[];
  business_code?: string;
  assigned_team_id?: string;
  assigned_to_id?: string;
}

export interface LeadFormPageProps {
  isEdit?: boolean;
}

export interface LeadFormSubProps {
  formData: LeadFormData;
  setFormData: React.Dispatch<React.SetStateAction<LeadFormData>>;
  updateField: (field: keyof LeadFormData, value: any) => void;
  organisations: any[];
  isEdit: boolean;
  isView: boolean;
  loading: boolean;
  saving: boolean;
  onSave: (e: React.FormEvent) => void;
  onCancel: () => void;
  uploadingMedia: boolean;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleRemoveMedia: (index: number) => void;
  hasDraft: boolean;
  draftTime: string | null;
  onRestoreDraft: () => void;
  onDismissDraft: () => void;
  onClearForm?: () => void;
  cameraInputRef: React.RefObject<HTMLInputElement>;
  galleryInputRef: React.RefObject<HTMLInputElement>;
}
