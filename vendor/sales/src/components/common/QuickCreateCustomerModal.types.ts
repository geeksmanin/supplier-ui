export interface QuickCreateCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (createdOrg: any) => void;
}
