import React, { useMemo, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Contacts3DIcon } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { RefreshCw, Award, Users, User, UserCheck, Ban, Trash2, Calendar, Building2, Key, Info, MoreVertical, Eye, Edit3 } from 'lucide-react';

import { formatSubscriptionProductName } from '../utils/subscriptionPlan';

const isUUID = (str: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str || '');

export const CustomerOrganisationCell: React.FC<{
  val: string;
  row: any;
  organisations: any[];
}> = ({ val, row, organisations }) => {
  const navigate = useNavigate();

  const orgNameFromRow = row?.customer_name || row?.customerName || row?.organisation_name || row?.organisationName || row?.customer?.name || row?.organisation?.name;

  const matched = useMemo(() => {
    if (!val) return null;
    return (organisations || []).find((o: any) => 
      String(o.id) === String(val) || 
      String(o.customer_id) === String(val) ||
      String(o.uuid) === String(val) ||
      String(o.organisation_id) === String(val) ||
      String(o.code) === String(val)
    );
  }, [organisations, val]);

  const initialName = orgNameFromRow || matched?.name || matched?.display_name || matched?.organisation_name || matched?.company_name;

  if (initialName) {
    const targetOrgId = matched?.id || matched?.uuid || val;
    return (
      <div
        onClick={(e) => {
          e.stopPropagation();
          if (targetOrgId) navigate(`/contacts-organisations/${targetOrgId}/360`);
        }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          cursor: 'pointer',
          color: '#2563eb',
          fontWeight: 700,
          textDecoration: 'none'
        }}
        onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
        onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
        title={`Navigate to organisation ${initialName}`}
      >
        <Contacts3DIcon size={18} style={{ flexShrink: 0 }} />
        <span>{initialName}</span>
      </div>
    );
  }

  if (!val || isUUID(val)) {
    return <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Unassigned</span>;
  }

  return <span>{val}</span>;
};

export const CompetitorCell: React.FC<{
  val: string;
  row: any;
  organisations: any[];
}> = ({ val, row, organisations }) => {
  const navigate = useNavigate();
  const compNameFromRow = row?.competitor_name || row?.competitorName;

  const matched = useMemo(() => {
    if (!val) return null;
    return (organisations || []).find((o: any) => 
      String(o.id) === String(val) || 
      String(o.uuid) === String(val) ||
      String(o.customer_id) === String(val) ||
      String(o.organisation_id) === String(val) ||
      String(o.code) === String(val) ||
      (val && o.name && String(o.name).toLowerCase() === String(val).toLowerCase())
    );
  }, [organisations, val]);

  const initialName = compNameFromRow || matched?.name || matched?.display_name || matched?.company_name;

  if (initialName && initialName !== '-') {
    const targetOrgId = matched?.id || matched?.uuid || val;
    const canNavigate = targetOrgId && (!isUUID(val) || matched);
    return (
      <div
        onClick={(e) => {
          e.stopPropagation();
          if (canNavigate && targetOrgId) {
            navigate(`/contacts-organisations/${targetOrgId}/360`);
          }
        }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          cursor: canNavigate ? 'pointer' : 'default',
          color: canNavigate ? '#2563eb' : '#334155',
          fontWeight: 700,
          textDecoration: 'none'
        }}
        onMouseEnter={(e) => {
          if (canNavigate) e.currentTarget.style.textDecoration = 'underline';
        }}
        onMouseLeave={(e) => {
          if (canNavigate) e.currentTarget.style.textDecoration = 'none';
        }}
        title={canNavigate ? `Navigate to competitor ${initialName}` : initialName}
      >
        <Contacts3DIcon size={18} style={{ flexShrink: 0 }} />
        <span>{initialName}</span>
      </div>
    );
  }

  if (!val || isUUID(val) || val === '-') {
    return <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>-</span>;
  }

  return (
    <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>
      {val}
    </span>
  );
};

export const SalesPersonCell: React.FC<{ val: string; row: any }> = ({ val, row }) => {
  const displayName = row?.sales_person_name || row?.salesPersonName || val || '-';
  return <span style={{ fontSize: '0.8rem', color: '#334155', fontWeight: 600 }}>{displayName}</span>;
};

export const AssignedTeamCell: React.FC<{
  val: string;
  row: any;
  teams: any[];
}> = ({ val, row, teams }) => {
  const teamNameFromRow = row?.assigned_team_name || row?.assignedTeamName;
  const foundTeam = (teams || []).find((t: any) => String(t.id) === String(val));
  const displayName = teamNameFromRow || foundTeam?.name || foundTeam?.team_name || (val ? `Team #${val.substring(0, 6)}` : null);

  if (!displayName) {
    return <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontStyle: 'italic' }}>Unassigned</span>;
  }

  return (
    <span style={{
      fontSize: '0.78rem',
      color: '#4338ca',
      backgroundColor: '#eef2ff',
      border: '1px solid #e0e7ff',
      padding: '2px 8px',
      borderRadius: '6px',
      fontWeight: 600,
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px'
    }}>
      <Users size={12} />
      {displayName}
    </span>
  );
};

export const AssignedStaffCell: React.FC<{
  val: string;
  row: any;
  staffList: any[];
}> = ({ val, row, staffList }) => {
  const staffNameFromRow = row?.assigned_staff_name || row?.assignedStaffName;
  const foundStaff = (staffList || []).find((s: any) => String(s.id) === String(val) || String(s.contact_id) === String(val));
  const displayName = staffNameFromRow || (foundStaff ? (foundStaff.display_name || `${foundStaff.first_name || ''} ${foundStaff.last_name || ''}`.trim() || foundStaff.name) : (val ? `Teammate #${val.substring(0, 6)}` : null));

  if (!displayName) {
    return <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontStyle: 'italic' }}>Unassigned</span>;
  }

  return (
    <span style={{
      fontSize: '0.78rem',
      color: '#0369a1',
      backgroundColor: '#f0f9ff',
      border: '1px solid #e0f2fe',
      padding: '2px 8px',
      borderRadius: '6px',
      fontWeight: 600,
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px'
    }}>
      <User size={12} />
      {displayName}
    </span>
  );
};

