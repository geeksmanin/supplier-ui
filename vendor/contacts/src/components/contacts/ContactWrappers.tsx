import React from 'react';
import { ContactList } from './ContactList';

export const SupplierList: React.FC = () => {
  return (
    <ContactList
      role="SUPPLIER"
      label="Suppliers"
      endpoint="/contacts/suppliers"
      codePrefix="SUPP"
    />
  );
};

export const VendorList: React.FC = () => {
  return (
    <ContactList
      role="VENDOR"
      label="Vendors"
      endpoint="/contacts/vendors"
      codePrefix="VEND"
    />
  );
};

export const StaffList: React.FC = () => {
  return (
    <ContactList
      role="EMPLOYEE"
      label="Staff"
      endpoint="/contacts/employees"
      codePrefix="EMP"
    />
  );
};
