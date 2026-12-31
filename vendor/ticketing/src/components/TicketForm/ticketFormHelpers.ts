import type {
  CreateTicketPayload,
  TicketStatus,
  TicketUser,
  UpdateTicketPayload,
} from '../../types/ticket';
import type { TenantUser } from '../../types/user';

export const toAssignedTo = (user: TenantUser | undefined): TicketUser | undefined => {
  if (!user?.id) return undefined;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    employee_id: user.employee_id,
  };
};

export const resolveTicketType = (ticketType: string, referenceType: string, fallback?: string): string | undefined => {
  if (ticketType) return ticketType;
  if (
    referenceType === 'purchase_order' ||
    referenceType === 'purchase' ||
    referenceType === 'rfq' ||
    referenceType === 'po'
  ) {
    return 'purchase_order';
  }
  if (referenceType === 'sales_order' || referenceType === 'order') {
    return 'order_chat';
  }
  if (referenceType === 'enquiry' || referenceType === 'quotation') {
    return 'enquiry';
  }
  return fallback;
};

export interface TicketPayloadInput {
  title: string;
  description: string;
  status: TicketStatus;
  selectedOrgId: string;
  callerId: string;
  callerName: string;
  callerPhone: string;
  callerEmail: string;
  callerDesignation: string;
  ticketType: string;
  referenceType: string;
  referenceId: string;
  selectedQueryTypeId: string;
  selectedSubqueryTypeId: string;
  level: string;
  selectedBrandIds: string[];
  subscriptionId: string;
  subscriptionName: string;
  assigneeId: string;
  teamId: string;
  imageUrls: string[];
  assignedUser: TenantUser | undefined;
}

export const buildCreateTicketPayload = (input: TicketPayloadInput): CreateTicketPayload => ({
  title: input.title.trim(),
  description: input.description.trim(),
  status: input.status,
  owner_id: input.selectedOrgId || undefined,
  owner_type: input.selectedOrgId ? 'customer' : undefined,
  caller_id: input.callerId || undefined,
  caller_name: input.callerName.trim() || undefined,
  caller_phone: input.callerPhone.trim() || undefined,
  caller_email: input.callerEmail.trim() || undefined,
  caller_designation: input.callerDesignation.trim() || undefined,
  ticket_type: resolveTicketType(input.ticketType, input.referenceType),
  query_type_id: input.selectedQueryTypeId || undefined,
  subquery_type_id: input.selectedSubqueryTypeId || undefined,
  level: input.level || undefined,
  reference_type: input.referenceType || undefined,
  reference_id: input.referenceId.trim() || undefined,
  brand_ids: input.selectedBrandIds,
  subscription_id:
    input.referenceType === 'subscription' ? input.subscriptionId || input.referenceId || undefined : undefined,
  subscription_name: input.subscriptionName || undefined,
  assigned_to: toAssignedTo(input.assignedUser),
  assigned_staff_id: input.assigneeId || undefined,
  assigned_team_id: input.teamId || undefined,
  images: input.imageUrls.map((url) => ({ url })),
});

export const buildUpdateTicketPayload = (input: TicketPayloadInput): UpdateTicketPayload => ({
  title: input.title.trim(),
  description: input.description.trim(),
  status: input.status,
  ticket_type: resolveTicketType(input.ticketType, input.referenceType, 'general'),
  owner_id: input.selectedOrgId || undefined,
  owner_type: input.selectedOrgId ? 'customer' : undefined,
  caller_id: input.callerId || undefined,
  caller_name: input.callerName.trim() || undefined,
  caller_phone: input.callerPhone.trim() || undefined,
  caller_email: input.callerEmail.trim() || undefined,
  caller_designation: input.callerDesignation.trim() || undefined,
  query_type_id: input.selectedQueryTypeId || undefined,
  subquery_type_id: input.selectedSubqueryTypeId || undefined,
  level: input.level || undefined,
  reference_type: input.referenceType || undefined,
  reference_id: input.referenceId.trim() || undefined,
  brand_ids: input.selectedBrandIds,
  assigned_to: toAssignedTo(input.assignedUser),
  assigned_staff_id: input.assigneeId || undefined,
  assigned_team_id: input.teamId || undefined,
  images: input.imageUrls.map((url) => ({ url })),
});

export const extractPastedImageFiles = (items: DataTransferItemList | undefined): File[] => {
  if (!items) return [];
  const imageFiles: File[] = [];
  for (let i = 0; i < items.length; i++) {
    if (items[i].type.includes('image')) {
      const file = items[i].getAsFile();
      if (file) imageFiles.push(file);
    }
  }
  return imageFiles;
};

export const uploadPastedTicketImages = async (
  imageFiles: File[],
  existingUrls: string[],
  uploadMedia: (file: File) => Promise<any>
): Promise<string[]> => {
  const nextUrls = [...existingUrls];
  for (const file of imageFiles) {
    const renamed = new File([file], file.name || `screenshot_${Date.now()}.png`, { type: file.type });
    const result = await uploadMedia(renamed);
    const url = result?.url || result?.upload_id;
    if (url) nextUrls.push(String(url));
  }
  return nextUrls;
};
