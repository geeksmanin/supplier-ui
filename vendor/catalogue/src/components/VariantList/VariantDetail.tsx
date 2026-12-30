import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast, useMediaQuery, resolveMediaUrl } from '@geeksman/core-ui';
import { fetchCatalogueVariantById, deleteCatalogueVariant } from '../../services/catalogueService';
import { VariantDetailDesktop, VariantDetailDesktopProps } from './VariantDetail.desktop';
import { VariantDetailMobile } from './VariantDetail.mobile';

export * from './VariantDetail.desktop';
export { resolveMediaUrl };

export const VariantDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const [variant, setVariant] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState<string>('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchVariantDetails = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await fetchCatalogueVariantById(id);
      const data = res?.data;
      if (data) {
        setVariant(data);
        if (data.image_paths && data.image_paths.length > 0) {
          setActiveImage(data.image_paths[0]);
        }
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to fetch variant details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVariantDetails();
  }, [id]);

  const handleBack = () => {
    navigate(`/variants${window.location.search}`);
  };

  const handleEdit = () => {
    navigate(`/variants/${id}/edit${window.location.search}`);
  };

  const handleDelete = async () => {
    if (!id) return;
    try {
      setDeleting(true);
      await deleteCatalogueVariant(id);
      showToast('Variant deleted successfully', 'success');
      navigate(`/variants${window.location.search}`);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete variant', 'error');
    } finally {
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const viewProps: VariantDetailDesktopProps = {
    variant,
    loading,
    activeImage,
    setActiveImage,
    showDeleteConfirm,
    setShowDeleteConfirm,
    deleting,
    handleBack,
    handleEdit,
    handleDelete,
    resolveMediaUrl,
  };

  return isDesktop ? <VariantDetailDesktop {...viewProps} /> : <VariantDetailMobile {...viewProps} />;
};
