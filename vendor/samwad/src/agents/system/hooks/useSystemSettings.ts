import { useState, useMemo, useCallback } from 'react';
import {
  useBranch,
  getCurrentUser,
  useToast,
  apiClient,
} from '@geeksman/core-ui';
import { performSamwadLogout } from '../../../utils/logoutHelper';
import {
  useSamwadSettings,
  SamwadDisplaySettings,
} from '../../../hooks/useSamwadSettings';
import {
  getAvailableAgentsMeta,
  setVisibleAgentIds,
  getVisibleAgentIds,
  AvailableAgentMeta,
} from '../../registry';
import { useSamwadUpdater } from '../../../hooks/useSamwadUpdater';

export interface UseSystemSettingsReturn {
  currentUser: any;
  tenantCode: string;
  activeBranch?: string;
  availableBranches?: Array<{ code: string; name: string; is_head_office?: boolean }>;
  isMultiBranch?: boolean;
  handleBranchSwitch: (code: string) => string;
  settings: SamwadDisplaySettings;
  updateSettings: (updates: Partial<SamwadDisplaySettings>) => void;
  resetDefaults: () => void;
  userBio: string;
  setUserBio: (val: string) => void;
  isBioSaving: boolean;
  saveUserBio: () => Promise<boolean>;
  isCheckingUpdate: boolean;
  checkForUpdates: () => Promise<boolean>;
  agentsList: AvailableAgentMeta[];
  toggleAgent: (slug: string) => void;
  handleLogout: (clearWorkspaceData?: boolean) => void;
}

export function useSystemSettings(): UseSystemSettingsReturn {
  const { showToast } = useToast();
  const { checkForUpdates: checkOtaUpdates, applyUpdate } = useSamwadUpdater();
  const currentUser = getCurrentUser();
  const { activeBranch, availableBranches, isMultiBranch, setActiveBranch } = useBranch();
  const { settings, updateSettings, resetDefaults } = useSamwadSettings();

  const [userBio, setUserBio] = useState(() => {
    return (
      (currentUser as any)?.bio ||
      (typeof window !== 'undefined' ? localStorage.getItem('samwad_user_bio') : '') ||
      'Available for operational dispatch'
    );
  });
  const [isBioSaving, setIsBioSaving] = useState(false);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);

  const tenantCode = (currentUser?.tenantCode || 'default').toUpperCase();
  const agentsList = useMemo(() => getAvailableAgentsMeta(tenantCode), [tenantCode]);

  const handleBranchSwitch = useCallback(
    (code: string): string => {
      if (code === activeBranch) return code;
      setActiveBranch(code);
      const branchName = availableBranches?.find((b) => b.code === code)?.name || code;
      showToast(`Switched operating branch to ${branchName}`, 'success');
      return branchName;
    },
    [activeBranch, availableBranches, setActiveBranch, showToast]
  );

  const saveUserBio = useCallback(async (): Promise<boolean> => {
    setIsBioSaving(true);
    const trimmed = userBio.trim();
    try {
      localStorage.setItem('samwad_user_bio', trimmed);

      // Attempt backend persistence if user ID is known
      const userId = currentUser?.userId;
      if (userId) {
        try {
          await apiClient.put(`/users/${userId}`, {
            bio: trimmed,
            name: currentUser?.userName,
            email: currentUser?.userEmail,
          });
        } catch (apiErr) {
          // Soft-fallback: localStorage persists client-side even if backend user endpoint has strict schema
          console.debug('[useSystemSettings] Backend bio sync notice:', apiErr);
        }
      }

      showToast('Profile bio updated', 'success');
      return true;
    } catch {
      showToast('Failed to save bio', 'error');
      return false;
    } finally {
      setIsBioSaving(false);
    }
  }, [userBio, currentUser, showToast]);

  const toggleAgent = useCallback(
    (agentSlug: string) => {
      const currentAllowed = getVisibleAgentIds(tenantCode);
      const isCurrentlyActive = currentAllowed.some((a) => {
        const clean = a.replace(/^(agent-|thr-agent-|thr-)/, '');
        return clean === agentSlug || a === agentSlug;
      });

      let updated: string[];
      if (isCurrentlyActive) {
        if (agentSlug === 'stock' || agentSlug === 'system') {
          showToast(`Cannot disable core ${agentSlug} agent`, 'warning');
          return;
        }
        updated = currentAllowed.filter((a) => {
          const clean = a.replace(/^(agent-|thr-agent-|thr-)/, '');
          return clean !== agentSlug && a !== agentSlug;
        });
        showToast(`Disabled ${agentSlug} assistant`, 'info');
      } else {
        updated = [...currentAllowed, agentSlug, `agent-${agentSlug}`];
        showToast(`Enabled ${agentSlug} assistant`, 'success');
      }
      setVisibleAgentIds(updated, tenantCode);
    },
    [tenantCode, showToast]
  );

  const checkForUpdates = useCallback(async (): Promise<boolean> => {
    setIsCheckingUpdate(true);
    try {
      const hasUpdate = await checkOtaUpdates(false, true);
      if (hasUpdate) {
        showToast('New version found! Reloading...', 'success');
        applyUpdate();
        return true;
      }
      showToast('You are running the latest version of Samvad', 'success');
      return true;
    } catch {
      showToast('Failed to check for updates', 'error');
      return false;
    } finally {
      setIsCheckingUpdate(false);
    }
  }, [checkOtaUpdates, applyUpdate, showToast]);

  const handleLogout = useCallback(async (clearWorkspaceData = false) => {
    await performSamwadLogout({ clearWorkspaceData });
    window.location.reload();
  }, []);

  return {
    currentUser,
    tenantCode,
    activeBranch,
    availableBranches,
    isMultiBranch,
    handleBranchSwitch,
    settings,
    updateSettings,
    resetDefaults,
    userBio,
    setUserBio,
    isBioSaving,
    saveUserBio,
    isCheckingUpdate,
    checkForUpdates,
    agentsList,
    toggleAgent,
    handleLogout,
  };
}
