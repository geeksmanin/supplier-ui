import { useState, useEffect } from 'react';
import { useToast } from '@geeksman/core-ui';
import { fetchCatalogueProducts } from './useCatalogueMasterApi';
import { fetchCatalogueAttributes, createCatalogueVariant } from './useQuickVariantCreate';

export interface UseVariantCreateDrawerOptions {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newVariantId?: string) => void;
  editingVariant?: any;
  preselectedProductId?: string;
  onSaveVariant?: (id: string | null, payload: any) => void;
}

export const useVariantCreateDrawer = ({
  isOpen,
  onClose,
  onSuccess,
  editingVariant,
  preselectedProductId,
  onSaveVariant,
}: UseVariantCreateDrawerOptions) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const [productId, setProductId] = useState('');
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');
  const [barcodes, setBarcodes] = useState('');
  const [weight, setWeight] = useState(0);
  const [dimensions, setDimensions] = useState('');
  const [selectedAttrs, setSelectedAttrs] = useState<Array<{ attributeId: string; valueId: string }>>([]);
  const [isBatchTrackingEnabled, setIsBatchTrackingEnabled] = useState(false);
  const [isExpiryEnabled, setIsExpiryEnabled] = useState(false);
  const [isSerialTrackingEnabled, setIsSerialTrackingEnabled] = useState(false);
  const [minOrderQuantity, setMinOrderQuantity] = useState(0);
  const [orderMultiple, setOrderMultiple] = useState(1);
  const [externalId, setExternalId] = useState('');
  const [externalSource, setExternalSource] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [mediaMetadata, setMediaMetadata] = useState<any>(null);
  const [isPricelistManaged, setIsPricelistManaged] = useState(false);
  const [isBatchLevelPricingEnabled, setIsBatchLevelPricingEnabled] = useState(false);
  const [imagePaths, setImagePaths] = useState<string[]>([]);
  const [mrp, setMrp] = useState(0);
  const [salePrice, setSalePrice] = useState(0);
  const [packings, setPackings] = useState<Array<{ name: string; size: number; is_default: boolean; remarks: string }>>([]);

  const [productsList, setProductsList] = useState<any[]>([]);
  const [attributesList, setAttributesList] = useState<any[]>([]);

  useEffect(() => {
    if (!isOpen) return;

    fetchCatalogueProducts({ limit: 100 })
      .then((res) => {
        if (res.data?.data) {
          setProductsList(res.data.data.map((p: any) => ({ value: String(p.id), label: p.name })));
        }
      })
      .catch(console.error);

    fetchCatalogueAttributes(100)
      .then((res) => {
        if (res.data?.data) setAttributesList(res.data.data);
      })
      .catch(console.error);

    if (editingVariant) {
      setProductId(editingVariant.productId || '');
      setName(editingVariant.name || '');
      setSku(editingVariant.sku || '');
      setDescription(editingVariant.description || '');
      setBarcodes(editingVariant.barcodes ? editingVariant.barcodes.join(', ') : '');
      setWeight(editingVariant.weight || 0);
      setDimensions(editingVariant.dimensions || '');
      setSelectedAttrs(
        editingVariant.attributes
          ? editingVariant.attributes.map((a: any) => ({ attributeId: a.attributeId, valueId: a.attributeValueId }))
          : []
      );
      setIsBatchTrackingEnabled(!!editingVariant.isBatchTrackingEnabled);
      setIsExpiryEnabled(!!editingVariant.isExpiryEnabled);
      setIsSerialTrackingEnabled(!!editingVariant.isSerialTrackingEnabled);
      setMinOrderQuantity(editingVariant.minOrderQuantity || 0);
      setOrderMultiple(editingVariant.orderMultiple || 1);
      setExternalId(editingVariant.externalId || '');
      setExternalSource(editingVariant.externalSource || '');
      setVideoUrl(editingVariant.videoUrl || '');
      setMediaMetadata(editingVariant.mediaMetadata || null);
      setIsPricelistManaged(!!editingVariant.isPricelistManaged);
      setIsBatchLevelPricingEnabled(!!editingVariant.isBatchLevelPricingEnabled);
      setImagePaths(editingVariant.imagePaths || []);
      setMrp(editingVariant.mrp || 0);
      setSalePrice(editingVariant.salePrice || 0);
      setPackings(editingVariant.packings || []);
    } else {
      setProductId(preselectedProductId || '');
      setName('');
      setSku('');
      setDescription('');
      setBarcodes('');
      setWeight(0);
      setDimensions('');
      setSelectedAttrs([]);
      setIsBatchTrackingEnabled(false);
      setIsExpiryEnabled(false);
      setIsSerialTrackingEnabled(false);
      setMinOrderQuantity(0);
      setOrderMultiple(1);
      setExternalId('');
      setExternalSource('');
      setVideoUrl('');
      setMediaMetadata(null);
      setIsPricelistManaged(false);
      setIsBatchLevelPricingEnabled(false);
      setImagePaths([]);
      setMrp(0);
      setSalePrice(0);
      setPackings([]);
    }
  }, [isOpen, editingVariant, preselectedProductId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) {
      showToast('Please select a Product', 'error');
      return;
    }

    const payload = {
      product_id: productId,
      name,
      sku_code: sku,
      description,
      barcodes: barcodes ? barcodes.split(',').map((s) => s.trim()).filter(Boolean) : [],
      image_paths: imagePaths,
      weight,
      dimensions,
      attributes: selectedAttrs.reduce((acc: any, attr) => {
        if (attr.attributeId && attr.valueId) acc[attr.attributeId] = attr.valueId;
        return acc;
      }, {}),
      is_batch_tracking_enabled: isBatchTrackingEnabled,
      is_expiry_enabled: isBatchTrackingEnabled && isExpiryEnabled,
      is_serial_tracking_enabled: isSerialTrackingEnabled,
      min_order_quantity: minOrderQuantity,
      order_multiple: orderMultiple,
      external_id: externalId || null,
      external_source: externalSource || null,
      video_url: videoUrl || null,
      media_metadata: mediaMetadata,
      is_pricelist_managed: isPricelistManaged,
      is_batch_level_pricing_enabled: isBatchLevelPricingEnabled,
      mrp: Number(mrp),
      sale_price: Number(salePrice),
      packings,
      status: 'Active',
    };

    if (onSaveVariant) {
      onSaveVariant(editingVariant ? editingVariant.id : null, payload);
      onClose();
      return;
    }

    setLoading(true);
    try {
      const res = await createCatalogueVariant(payload);
      if (res.data?.data?.id) {
        showToast('Variant created successfully', 'success');
        onSuccess(String(res.data.data.id));
        onClose();
      }
    } catch (err: any) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to save variant', 'error');
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    productId, setProductId,
    name, setName,
    sku, setSku,
    description, setDescription,
    barcodes, setBarcodes,
    weight, setWeight,
    dimensions, setDimensions,
    selectedAttrs, setSelectedAttrs,
    isBatchTrackingEnabled, setIsBatchTrackingEnabled,
    isExpiryEnabled, setIsExpiryEnabled,
    isSerialTrackingEnabled, setIsSerialTrackingEnabled,
    minOrderQuantity, setMinOrderQuantity,
    orderMultiple, setOrderMultiple,
    externalId, setExternalId,
    externalSource, setExternalSource,
    videoUrl, setVideoUrl,
    mediaMetadata, setMediaMetadata,
    isPricelistManaged, setIsPricelistManaged,
    isBatchLevelPricingEnabled, setIsBatchLevelPricingEnabled,
    imagePaths, setImagePaths,
    mrp, setMrp,
    salePrice, setSalePrice,
    packings, setPackings,
    productsList,
    attributesList,
    handleSubmit,
  };
};
