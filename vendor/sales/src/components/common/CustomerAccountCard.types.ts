import React from 'react';

export interface CustomerAccountCardProps {
  formData: any;
  updateField: (field: string, value: any) => void;
  organisations: any[];
  setOrganisations?: React.Dispatch<React.SetStateAction<any[]>>;
  isView?: boolean;
}
