import { apiClient } from '@geeksman/core-ui';

export const getEnquiryById = (id: string | number) =>
  apiClient.get(`/sales/enquiries/${id}`);
