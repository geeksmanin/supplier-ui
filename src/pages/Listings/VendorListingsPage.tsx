import { useVendorListings } from '../../hooks/useVendorListings';
import { VendorListingListDesktop } from '../../components/listings/VendorListingList.desktop';
import { VendorListingListMobile } from '../../components/listings/VendorListingList.mobile';

export function VendorListingsPage() {
  const { isDesktop, ...props } = useVendorListings();
  return isDesktop ? <VendorListingListDesktop {...props} /> : <VendorListingListMobile {...props} />;
}
