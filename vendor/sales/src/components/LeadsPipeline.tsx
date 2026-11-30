import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient, useToast, useMediaQuery, useRefreshOnVisible } from '@geeksman/core-ui';
import { Lead, STAGES, LeadsPipelineSubProps } from './LeadsPipeline.types';
import { LeadsPipelineDesktop } from './LeadsPipeline.desktop';
import { LeadsPipelineMobile } from './LeadsPipeline.mobile';

export const LeadsPipeline: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Sync View Mode and Search with URL Query Params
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

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/crm/leads');
      setLeads(res.data?.data || res.data || []);
    } catch (err: any) {
      showToast('Failed to load leads list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  useRefreshOnVisible(() => {
    fetchLeads();
  });

  // Row flash highlight for newly created or edited lead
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
      await apiClient.put(`/crm/leads/${leadId}`, { stage: newStage });
      setLeads(prev => prev.map(l => l.id === leadId ? { ...l, stage: newStage } : l));
      const stageLabel = STAGES.find(s => s.key === newStage)?.label || newStage;
      showToast(`Lead moved to ${stageLabel}`, 'success');
    } catch (err) {
      showToast('Failed to update stage', 'error');
    }
  }, [showToast]);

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

  const subProps: LeadsPipelineSubProps = {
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
    setPageSize
  };

  return isDesktop ? (
    <LeadsPipelineDesktop {...subProps} />
  ) : (
    <LeadsPipelineMobile {...subProps} />
  );
};
