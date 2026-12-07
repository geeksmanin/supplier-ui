import { useState, useEffect } from 'react';
import { NavigateFunction } from 'react-router-dom';
import { apiClient, useToast, resolveMediaUrl } from '@geeksman/core-ui';
import { fetchCatalogueProductById } from './useCatalogueMasterApi';
import { Product, ProductDetailProps } from '../components/ProductList/ProductDetail.types';

export function useProductDetail(
  id: string | undefined,
  navigate: NavigateFunction
): ProductDetailProps {
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('details');

  // Addons states
  const [addons, setAddons] = useState<any[]>([]);
  const [addonsLoading, setAddonsLoading] = useState(false);
  const [showAddonDrawer, setShowAddonDrawer] = useState(false);
  const [addonSearchQuery, setAddonSearchQuery] = useState('');
  const [addonSearchResults, setAddonSearchResults] = useState<any[]>([]);
  const [selectedAddonIDs, setSelectedAddonIDs] = useState<string[]>([]);
  const [searchingAddons, setSearchingAddons] = useState(false);
  const [confirmUnlinkID, setConfirmUnlinkID] = useState<string | null>(null);

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      const res = await fetchCatalogueProductById(id);
      const data = res.data?.data;
      if (data) {
        setProduct(data);
        if (data.image_paths && data.image_paths.length > 0) {
          setActiveImage(data.image_paths[0]);
        }
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to fetch product details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchAddons = async () => {
    if (!id) return;
    try {
      setAddonsLoading(true);
      const res = await apiClient.get(`/catalogue/products/${id}/addons`);
      setAddons(res.data?.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setAddonsLoading(false);
    }
  };

  const searchAddonProducts = async () => {
    try {
      setSearchingAddons(true);
      const res = await apiClient.get('/catalogue/products', {
        params: { search: addonSearchQuery, limit: 20 }
      });
      const results = (res.data?.data || []).filter((p: any) =>
        p.product_type === 'addon' && !addons.some((a) => a.addon_product_id === p.id)
      );
      setAddonSearchResults(results);
    } catch {
      showToast('Failed to search products', 'error');
    } finally {
      setSearchingAddons(false);
    }
  };

  useEffect(() => {
    fetchProductDetails();
    fetchAddons();
  }, [id]);

  useEffect(() => {
    if (showAddonDrawer) {
      searchAddonProducts();
    }
  }, [showAddonDrawer, addonSearchQuery]);

  const handleBack = () => navigate(`/products${window.location.search}`);
  const handleEdit = () => navigate(`/products/${id}/edit${window.location.search}`);

  const handleLinkAddons = async () => {
    try {
      for (const addonId of selectedAddonIDs) {
        await apiClient.post(`/catalogue/products/${id}/addons`, {
          addon_product_id: addonId,
          display_order: 0
        });
      }
      showToast('Addons associated successfully', 'success');
      setSelectedAddonIDs([]);
      setShowAddonDrawer(false);
      fetchAddons();
    } catch {
      showToast('Failed to link addons', 'error');
    }
  };

  const handleUnlinkAddon = async (addonId: string) => {
    try {
      await apiClient.delete(`/catalogue/products/${id}/addons/${addonId}`);
      showToast('Addon disassociated successfully', 'success');
      fetchAddons();
    } catch {
      showToast('Failed to disassociate addon', 'error');
    } finally {
      setConfirmUnlinkID(null);
    }
  };

  return {
    product,
    loading,
    activeImage,
    setActiveImage,
    activeTab,
    setActiveTab,
    addons,
    addonsLoading,
    showAddonDrawer,
    setShowAddonDrawer,
    addonSearchQuery,
    setAddonSearchQuery,
    addonSearchResults,
    selectedAddonIDs,
    setSelectedAddonIDs,
    searchingAddons,
    confirmUnlinkID,
    setConfirmUnlinkID,
    handleBack,
    handleEdit,
    handleLinkAddons,
    handleUnlinkAddon,
    resolveMediaUrl
  };
}

