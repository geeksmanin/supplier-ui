import React from 'react';
import { ContactList } from '../contacts/ContactList';

export const CustomerList: React.FC = () => {
  return (
    <ContactList
      role="CUSTOMER"
      label="Customers"
      endpoint="/contacts/customers"
      codePrefix="CUST"
    />
  );
};
