import { useVendorListingForm } from '../hooks/useVendorListingForm';
import { VendorListingFormView } from './VendorListingFormView';

export function VendorListingForm() {
  const props = useVendorListingForm();
  return <VendorListingFormView {...props} />;
}
