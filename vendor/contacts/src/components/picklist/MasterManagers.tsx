import React from 'react';
import { GenericPicklistManager } from './GenericPicklistManager';

export const OrganisationGroupsManager: React.FC = () => (
  <GenericPicklistManager label="Organisation Groups" endpoint="/contacts/organisation-groups" />
);

export const IndustriesManager: React.FC = () => (
  <GenericPicklistManager label="Industries" endpoint="/contacts/industries" />
);

export const BusinessCategoriesManager: React.FC = () => (
  <GenericPicklistManager label="Business Categories" endpoint="/contacts/business-categories" />
);

export const ConstitutionTypesManager: React.FC = () => (
  <GenericPicklistManager label="Constitution Types" endpoint="/contacts/constitution-types" />
);

export const OrganisationCategoriesManager: React.FC = () => (
  <GenericPicklistManager label="Organisation Categories" endpoint="/contacts/organisation-categories" />
);

export const OrganisationTypesManager: React.FC = () => (
  <GenericPicklistManager label="Organisation Types" endpoint="/contacts/organisation-types" />
);

export const AddressTypesManager: React.FC = () => (
  <GenericPicklistManager label="Address Types" endpoint="/contacts/address-types" />
);

export const DocumentTypesManager: React.FC = () => (
  <GenericPicklistManager label="Document Types" endpoint="/contacts/document-types" />
);

export const ContactTypesManager: React.FC = () => (
  <GenericPicklistManager label="Contact Types" endpoint="/contacts/contact-types" />
);

export const ContactDesignationsManager: React.FC = () => (
  <GenericPicklistManager label="Designations" endpoint="/contacts/contact-designations" />
);

