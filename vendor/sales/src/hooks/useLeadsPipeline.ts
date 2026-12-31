import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useToast, useRefreshOnVisible } from '@geeksman/core-ui';
import { useCRMLeads } from '@geeksman/contacts';
import { Lead, STAGES, LeadsPipelineSubProps } from '../components/LeadsPipeline.types';

export const useLeadsPipeline = (): LeadsPipelineSubProps => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const { fetchLeads: fetchLeadsApi, updateLead } = useCRMLeads();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const viewMode = (searchParams.get('view') as 'pipeline' | 'list') || 'pipeline';
  const searchQuery = searchParams.get('search') || '';
  const selectedStage = searchParams.get('stage') || 'ALL';
  const highlightedId = searchParams.get('highlightedId');

  const setViewMode = (mode: 'pipeline' | 'list') => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('view', mode);
      return next;
    });
  };

  const setSearchQuery = (query: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (query) {
        next.set('search', query);
      } else {
        next.delete('search');
      }
      return next;
    });
  };

  const setSelectedStage = (stageKey: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (stageKey && stageKey !== 'ALL') {
        next.set('stage', stageKey);
      } else {
        next.delete('stage');
      }
      return next;
    });
  };

  const loadLeads = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchLeadsApi();
      setLeads(Array.isArray(list) ? list : []);
    } catch {
      showToast('Failed to load leads list', 'error');
    } finally {
      setLoading(false);
    }
  }, [fetchLeadsApi, showToast]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  useRefreshOnVisible(() => {
    loadLeads();
  });

  useEffect(() => {
    if (highlightedId && leads.length > 0) {
      const timer = setTimeout(() => {
        const el = document.getElementById(`row-${highlightedId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('row-flash-highlight');
        }
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [highlightedId, leads]);

  const handleStageChange = useCallback(async (leadId: string, newStage: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await updateLead(leadId, { stage: newStage });
      setLeads(prev => prev.map(l => l.id === leadId ? { ...l, stage: newStage } : l));
      const stageLabel = STAGES.find(s => s.key === newStage)?.label || newStage;
      showToast(`Lead moved to ${stageLabel}`, 'success');
    } catch {
      showToast('Failed to update stage', 'error');
    }
  }, [updateLead, showToast]);

  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      const q = searchQuery.toLowerCase();
      const titleMatch = lead.title?.toLowerCase().includes(q);
      const companyMatch = lead.company?.toLowerCase().includes(q);
      const contactMatch = lead.contact_person?.toLowerCase().includes(q);
      const emailMatch = lead.email?.toLowerCase().includes(q);
      const phoneMatch = lead.phone?.toLowerCase().includes(q);
      const matchesSearch = !searchQuery || titleMatch || companyMatch || contactMatch || emailMatch || phoneMatch;

      const matchesStage = selectedStage === 'ALL' || lead.stage === selectedStage;
      return matchesSearch && matchesStage;
    });
  }, [leads, searchQuery, selectedStage]);

  return {
    leads,
    filteredLeads,
    loading,
    viewMode,
    setViewMode,
    searchQuery,
    setSearchQuery,
    selectedStage,
    setSelectedStage,
    onStageChange: handleStageChange,
    onNavigateNew: () => navigate(`/sales-leads/new${window.location.search}`),
    onNavigateDetail: (id: string) => navigate(`/sales-leads/${id}${window.location.search}`),
    onNavigateEdit: (id: string) => navigate(`/sales-leads/${id}/edit${window.location.search}`),
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
  };
};
