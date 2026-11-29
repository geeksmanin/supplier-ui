import { useState, useEffect } from 'react';
import { useToast } from '@geeksman/core-ui';
import { useContacts } from '../../../hooks/useContacts';

export interface PhoneMatchedContact {
  id: string;
  code: string;
  display_name: string;
  phone: string;
  mobile: string;
  email: string;
  organisation_id: string;
  organisation_name: string;
  contact_type: string;
}

export interface PhoneMatchedOrg {
  id: string;
  code: string;
  name: string;
  status: string;
  phone: string;
  email: string;
  primary_contact_name: string;
  primary_contact_phone: string;
  linked_contacts_count: number;
}

export interface PhoneSearchResult {
  phone: string;
  contacts: PhoneMatchedContact[];
  organisations: PhoneMatchedOrg[];
  is_linked: boolean;
}

export interface PotentialLinkItem {
  organisation_id: string;
  organisation_name: string;
  organisation_code: string;
  contact_id: string;
  contact_name: string;
  contact_code: string;
  matched_phone: string;
  is_already_linked: boolean;
}

export interface AutoLinkPreviewReport {
  total_organisations_scanned: number;
  total_contacts_scanned: number;
  potential_links_count: number;
  already_linked_count: number;
  candidates: PotentialLinkItem[];
}

export interface AutoLinkByPhoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPhone?: string;
  onLinked?: () => void;
}

export function useAutoLinkByPhoneModal({
  isOpen,
  onClose,
  initialPhone = '',
  onLinked,
}: AutoLinkByPhoneModalProps) {
  const { showToast } = useToast();
  const { searchByPhone, executeAutoLink, getAutoLinkPreview } = useContacts();
  const [activeTab, setActiveTab] = useState<'single' | 'preview'>('single');
  const [phone, setPhone] = useState(initialPhone);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchResult, setSearchResult] = useState<PhoneSearchResult | null>(null);

  const [linking, setLinking] = useState(false);

  // Preview & Batch Pipeline State (8-Step Pipeline)
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewReport, setPreviewReport] = useState<AutoLinkPreviewReport | null>(null);
  const [executingLinkAll, setExecutingLinkAll] = useState(false);
  const [linkingPairKey, setLinkingPairKey] = useState<string | null>(null);
  const [filterUnlinkedOnly, setFilterUnlinkedOnly] = useState(true);
  const [candidateSearchFilter, setCandidateSearchFilter] = useState('');

  const performSearch = async (phoneNumber: string) => {
    const clean = phoneNumber.trim().replace(/\D/g, '');
    if (!clean || clean.length < 5) {
      showToast('Please enter a valid mobile number (at least 5 digits)', 'error');
      return;
    }

    setSearching(true);
    setHasSearched(true);
    try {
      const res = await searchByPhone(clean);
      if (res) {
        setSearchResult(res);
      } else {
        setSearchResult({
          phone: clean,
          contacts: [],
          organisations: [],
          is_linked: false,
        });
      }
    } catch (err: any) {
      showToast(err?.response?.data?.error || err.message || 'Error searching by phone', 'error');
      setSearchResult(null);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    if (initialPhone && isOpen) {
      setPhone(initialPhone);
      performSearch(initialPhone);
    }
  }, [initialPhone, isOpen]);

  const handleLinkSpecific = async (contactId: string, orgId: string) => {
    setLinking(true);
    try {
      const res = await executeAutoLink({
        pairs: [{ organisation_id: orgId, contact_id: contactId }],
      });
      if (res) {
        showToast('Successfully linked Contact to Organisation!', 'success');
        if (searchResult) {
          setSearchResult({
            ...searchResult,
            is_linked: true,
          });
        }
        if (onLinked) onLinked();
      }
    } catch (err: any) {
      showToast(err?.response?.data?.error || err.message || 'Failed to link records', 'error');
    } finally {
      setLinking(false);
    }
  };

  const handleGeneratePreview = async () => {
    setPreviewLoading(true);
    try {
      const res = await getAutoLinkPreview();
      if (res) {
        setPreviewReport(res);
        showToast(`Scanned ${res.total_organisations_scanned} orgs: found ${res.potential_links_count} potential links`, 'info');
      }
    } catch (err: any) {
      showToast(err?.response?.data?.error || err.message || 'Failed to generate auto-link preview', 'error');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleProceedLinkAll = async () => {
    if (!previewReport || !previewReport.candidates.length) return;
    const candidatesToLink = previewReport.candidates.filter(c => !c.is_already_linked);
    if (!candidatesToLink.length) {
      showToast('All matching candidates are already linked', 'info');
      return;
    }

    setExecutingLinkAll(true);
    try {
      const pairs = candidatesToLink.map(c => ({
        organisation_id: c.organisation_id,
        contact_id: c.contact_id,
      }));

      const res = await executeAutoLink({ pairs });
      if (res) {
        showToast(`Successfully linked ${pairs.length} records!`, 'success');
        setPreviewReport({
          ...previewReport,
          potential_links_count: 0,
          already_linked_count: previewReport.already_linked_count + pairs.length,
          candidates: previewReport.candidates.map(c => ({ ...c, is_already_linked: true })),
        });
        if (onLinked) onLinked();
      }
    } catch (err: any) {
      showToast(err?.response?.data?.error || err.message || 'Auto-link execution failed', 'error');
    } finally {
      setExecutingLinkAll(false);
    }
  };

  const handleLinkSingleCandidate = async (candidate: PotentialLinkItem) => {
    const key = `${candidate.organisation_id}:${candidate.contact_id}`;
    setLinkingPairKey(key);
    try {
      const res = await executeAutoLink({
        pairs: [{ organisation_id: candidate.organisation_id, contact_id: candidate.contact_id }],
      });
      if (res) {
        showToast(`Linked ${candidate.contact_name} to ${candidate.organisation_name}`, 'success');
        if (previewReport) {
          setPreviewReport({
            ...previewReport,
            potential_links_count: Math.max(0, previewReport.potential_links_count - 1),
            already_linked_count: previewReport.already_linked_count + 1,
            candidates: previewReport.candidates.map(c =>
              c.organisation_id === candidate.organisation_id && c.contact_id === candidate.contact_id
                ? { ...c, is_already_linked: true }
                : c
            ),
          });
        }
        if (onLinked) onLinked();
      }
    } catch (err: any) {
      showToast(err?.response?.data?.error || err.message || 'Failed to link record', 'error');
    } finally {
      setLinkingPairKey(null);
    }
  };

  const matchedContact = searchResult?.contacts?.[0];
  const matchedOrg = searchResult?.organisations?.[0];
  const canLink = Boolean(matchedContact && matchedOrg && !searchResult?.is_linked);

  const filteredCandidates = (previewReport?.candidates || []).filter(c => {
    if (filterUnlinkedOnly && c.is_already_linked) return false;
    if (candidateSearchFilter.trim()) {
      const q = candidateSearchFilter.toLowerCase();
      const matchName = c.organisation_name.toLowerCase().includes(q) || c.contact_name.toLowerCase().includes(q);
      const matchCode = c.organisation_code.toLowerCase().includes(q) || c.contact_code.toLowerCase().includes(q);
      const matchPhone = c.matched_phone.includes(q);
      return matchName || matchCode || matchPhone;
    }
    return true;
  });

  return {
    onClose,
    phone,
    setPhone,
    searching,
    hasSearched,
    searchResult,
    linking,
    activeTab,
    setActiveTab,
    previewLoading,
    previewReport,
    executingLinkAll,
    linkingPairKey,
    filterUnlinkedOnly,
    setFilterUnlinkedOnly,
    candidateSearchFilter,
    setCandidateSearchFilter,
    performSearch,
    handleLinkSpecific,
    handleGeneratePreview,
    handleProceedLinkAll,
    handleLinkSingleCandidate,
    matchedContact,
    matchedOrg,
    canLink,
    filteredCandidates,
  };
}

export type AutoLinkByPhoneModalReturn = ReturnType<typeof useAutoLinkByPhoneModal>;

