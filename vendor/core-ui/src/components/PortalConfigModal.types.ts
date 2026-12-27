export interface PortalConfigModalViewProps {
  tenantCode: string;
  setTenantCode: (val: string) => void;
  backendUrl: string;
  setBackendUrl: (val: string) => void;
  overrideBackendUrl: boolean;
  setOverrideBackendUrl: (val: boolean) => void;
  onClose: () => void;
  onSave: () => void;
}
