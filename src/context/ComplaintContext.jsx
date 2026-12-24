import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildComplaintRecord,
  buildNotificationRecord,
  loadComplaints,
  loadNotifications,
  resetMockData,
  saveComplaints,
  saveNotifications,
} from '../services/complaintService';
import { SAMPLE_NGO_ACTIVITIES } from '../data/sampleComplaints';
import { CURRENT_CITIZEN } from '../data/constants';
import { useAuth } from '../hooks/useAuth';

const NGO_STORAGE_KEY = 'cleanconnect_ngo_activities_v1';

function loadNgoActivities() {
  try {
    const raw = localStorage.getItem(NGO_STORAGE_KEY);
    if (!raw) return SAMPLE_NGO_ACTIVITIES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SAMPLE_NGO_ACTIVITIES;
  } catch {
    return SAMPLE_NGO_ACTIVITIES;
  }
}

export const ComplaintContext = createContext(null);

/**
 * ComplaintProvider
 * Centralizes shared complaints, lifecycle workflow transitions across all 5 roles,
 * notifications, and NGO community cleaning activities in browser localStorage.
 */
export function ComplaintProvider({ children }) {
  const { currentUser } = useAuth();
  const activeCitizen = currentUser || CURRENT_CITIZEN;

  const [complaints, setComplaints] = useState(() => loadComplaints());
  const [notifications, setNotifications] = useState(() => loadNotifications());
  const [ngoActivities, setNgoActivities] = useState(() => loadNgoActivities());
  const [activeComplaintId, setActiveComplaintId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pipelineStep, setPipelineStep] = useState(0);
  const [pipelineProgress, setPipelineProgress] = useState(0);

  const submittingRef = useRef(false);

  useEffect(() => {
    saveComplaints(complaints);
  }, [complaints]);

  useEffect(() => {
    saveNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem(NGO_STORAGE_KEY, JSON.stringify(ngoActivities));
    } catch {
      // Ignore storage quota errors
    }
  }, [ngoActivities]);

  const pushNotification = useCallback((complaintId, type, title, message, userId = 'USER001') => {
    const item = {
      id: `NOTIF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId,
      complaintId,
      type,
      title,
      message,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [item, ...prev]);
  }, []);

  const submitComplaint = useCallback(
    async (formValues) => {
      if (submittingRef.current) return null;
      submittingRef.current = true;
      setIsSubmitting(true);
      setPipelineStep(1);
      setPipelineProgress(20);

      try {
        await new Promise((resolve) => setTimeout(resolve, 420));
        setPipelineStep(2);
        setPipelineProgress(46);

        await new Promise((resolve) => setTimeout(resolve, 460));
        setPipelineStep(3);
        setPipelineProgress(76);

        await new Promise((resolve) => setTimeout(resolve, 440));
        setPipelineStep(4);
        setPipelineProgress(100);

        const baseRecord = buildComplaintRecord(formValues, complaints, activeCitizen);
        const newComplaint = {
          ...baseRecord,
          citizenName: activeCitizen?.name || CURRENT_CITIZEN.name,
          ngoAuthorized: false,
        };
        const newNotification = buildNotificationRecord(newComplaint, activeCitizen);

        await new Promise((resolve) => setTimeout(resolve, 260));

        setComplaints((prev) => [newComplaint, ...prev]);
        setNotifications((prev) => [newNotification, ...prev]);
        setActiveComplaintId(newComplaint.complaintId);
        return newComplaint;
      } finally {
        submittingRef.current = false;
        setIsSubmitting(false);
      }
    },
    [complaints, activeCitizen]
  );

  // Helper to update a single complaint & append an audit entry
  const mutateComplaint = useCallback((complaintId, updater) => {
    setComplaints((prev) =>
      prev.map((item) => (item.complaintId === complaintId ? updater(item) : item))
    );
  }, []);

  // --- MUNICIPAL AUTHORITY ACTIONS ---
  const verifyComplaint = useCallback(
    (complaintId, actorName = 'Municipal Authority') => {
      const now = new Date().toISOString();
      mutateComplaint(complaintId, (item) => ({
        ...item,
        status: 'verified',
        auditLog: [
          ...(item.auditLog || []),
          {
            id: `HIST-${Date.now()}`,
            oldStatus: item.status,
            newStatus: 'verified',
            updatedBy: actorName,
            remarks: 'Complaint verified and approved for cleaning staff assignment.',
            updatedAt: now,
          },
        ],
      }));
      pushNotification(
        complaintId,
        'verified',
        'Complaint Verified',
        `Complaint ${complaintId} has been verified by ${actorName}.`
      );
    },
    [mutateComplaint, pushNotification]
  );

  const rejectComplaint = useCallback(
    (complaintId, reason, actorName = 'Municipal Authority') => {
      const now = new Date().toISOString();
      const trimmedReason = (reason || 'Marked invalid or duplicate.').trim();
      mutateComplaint(complaintId, (item) => ({
        ...item,
        status: 'rejected',
        auditLog: [
          ...(item.auditLog || []),
          {
            id: `HIST-${Date.now()}`,
            oldStatus: item.status,
            newStatus: 'rejected',
            updatedBy: actorName,
            remarks: `Rejected: ${trimmedReason}`,
            updatedAt: now,
          },
        ],
      }));
      pushNotification(
        complaintId,
        'rejected',
        'Complaint Rejected',
        `Complaint ${complaintId} was rejected. Reason: ${trimmedReason}`
      );
    },
    [mutateComplaint, pushNotification]
  );

  const assignStaffToComplaint = useCallback(
    (complaintId, staffMember, actorName = 'Municipal Authority') => {
      if (!staffMember) return;
      const now = new Date().toISOString();
      mutateComplaint(complaintId, (item) => ({
        ...item,
        status: 'assigned',
        assignedStaff: {
          staffId: staffMember.id,
          name: staffMember.name,
          team: staffMember.ward || 'Cleaning Team',
          assignedAt: now,
          acceptedAt: null,
        },
        auditLog: [
          ...(item.auditLog || []),
          {
            id: `HIST-${Date.now()}`,
            oldStatus: item.status,
            newStatus: 'assigned',
            updatedBy: actorName,
            remarks: `Assigned to ${staffMember.name} (${staffMember.ward || 'Cleaning Team'}).`,
            updatedAt: now,
          },
        ],
      }));
      pushNotification(
        complaintId,
        'assigned',
        'Staff Assigned',
        `${staffMember.name} has been assigned to complaint ${complaintId}.`
      );
    },
    [mutateComplaint, pushNotification]
  );

  const approveAndResolveComplaint = useCallback(
    (complaintId, actorName = 'Municipal Authority') => {
      const now = new Date().toISOString();
      mutateComplaint(complaintId, (item) => ({
        ...item,
        status: 'resolved',
        completionEvidence: item.completionEvidence
          ? {
              ...item.completionEvidence,
              authorityVerificationStatus: 'Verified & Approved',
              verifiedBy: actorName,
              verifiedAt: now,
            }
          : null,
        auditLog: [
          ...(item.auditLog || []),
          {
            id: `HIST-${Date.now()}`,
            oldStatus: item.status,
            newStatus: 'resolved',
            updatedBy: actorName,
            remarks: 'After-cleaning evidence approved and complaint marked Resolved.',
            updatedAt: now,
          },
        ],
      }));
      pushNotification(
        complaintId,
        'resolved',
        'Complaint Resolved',
        `Completion evidence verified! Complaint ${complaintId} is now Resolved.`
      );
    },
    [mutateComplaint, pushNotification]
  );

  const toggleNgoAuthorization = useCallback(
    (complaintId, authorized, actorName = 'Municipal Authority') => {
      const now = new Date().toISOString();
      mutateComplaint(complaintId, (item) => ({
        ...item,
        ngoAuthorized: Boolean(authorized),
        auditLog: [
          ...(item.auditLog || []),
          {
            id: `HIST-${Date.now()}`,
            oldStatus: item.status,
            newStatus: item.status,
            updatedBy: actorName,
            remarks: authorized
              ? 'Authorized for NGO partner monitoring (citizen PII hidden).'
              : 'Removed NGO partner visibility authorization.',
            updatedAt: now,
          },
        ],
      }));
    },
    [mutateComplaint]
  );

  // --- CLEANING STAFF ACTIONS ---
  const staffAcceptTask = useCallback(
    (complaintId, actorName = 'Cleaning Staff') => {
      const now = new Date().toISOString();
      mutateComplaint(complaintId, (item) => ({
        ...item,
        assignedStaff: item.assignedStaff
          ? { ...item.assignedStaff, acceptedAt: now }
          : { staffId: 'USER003', name: actorName, team: 'Cleaning Team', assignedAt: now, acceptedAt: now },
        auditLog: [
          ...(item.auditLog || []),
          {
            id: `HIST-${Date.now()}`,
            oldStatus: item.status,
            newStatus: item.status,
            updatedBy: actorName,
            remarks: 'Cleaning staff accepted the assigned task.',
            updatedAt: now,
          },
        ],
      }));
    },
    [mutateComplaint]
  );

  const staffStartCleaning = useCallback(
    (complaintId, actorName = 'Cleaning Staff') => {
      const now = new Date().toISOString();
      mutateComplaint(complaintId, (item) => ({
        ...item,
        status: 'in_progress',
        assignedStaff: item.assignedStaff
          ? { ...item.assignedStaff, acceptedAt: item.assignedStaff.acceptedAt || now }
          : null,
        auditLog: [
          ...(item.auditLog || []),
          {
            id: `HIST-${Date.now()}`,
            oldStatus: item.status,
            newStatus: 'in_progress',
            updatedBy: actorName,
            remarks: 'Field crew arrived and started cleaning.',
            updatedAt: now,
          },
        ],
      }));
      pushNotification(
        complaintId,
        'in_progress',
        'Cleaning Started',
        `${actorName} has started cleaning work for complaint ${complaintId}.`
      );
    },
    [mutateComplaint, pushNotification]
  );

  const staffAddProgressNote = useCallback(
    (complaintId, note, actorName = 'Cleaning Staff') => {
      const trimmed = (note || '').trim();
      if (!trimmed) return;
      const now = new Date().toISOString();
      mutateComplaint(complaintId, (item) => ({
        ...item,
        auditLog: [
          ...(item.auditLog || []),
          {
            id: `HIST-${Date.now()}`,
            oldStatus: item.status,
            newStatus: item.status,
            updatedBy: actorName,
            remarks: `Progress update: ${trimmed}`,
            updatedAt: now,
          },
        ],
      }));
    },
    [mutateComplaint]
  );

  const submitCleaningEvidence = useCallback(
    (complaintId, { photo, remarks }, actorName = 'Cleaning Staff') => {
      const now = new Date().toISOString();
      mutateComplaint(complaintId, (item) => ({
        ...item,
        status: 'cleaning_completed',
        afterImages: photo
          ? [{ name: photo.name, sizeBytes: photo.sizeBytes, url: photo.url }]
          : item.afterImages,
        completionEvidence: {
          completedAt: now,
          remarks: (remarks || 'Site cleaned and inspected.').trim(),
          authorityVerificationStatus: 'Pending Authority Review',
          verifiedBy: null,
          verifiedAt: null,
        },
        auditLog: [
          ...(item.auditLog || []),
          {
            id: `HIST-${Date.now()}`,
            oldStatus: item.status,
            newStatus: 'cleaning_completed',
            updatedBy: actorName,
            remarks: `After-cleaning photo uploaded for authority review. Remarks: ${(remarks || 'Site cleaned.').trim()}`,
            updatedAt: now,
          },
        ],
      }));
      pushNotification(
        complaintId,
        'cleaning_completed',
        'Cleaning Completed',
        `After-cleaning photo uploaded for ${complaintId}. Awaiting authority verification.`
      );
    },
    [mutateComplaint, pushNotification]
  );

  // --- NGO ACTIVITIES ---
  const addNgoActivity = useCallback((activity) => {
    const newItem = {
      id: `ACT-${Date.now()}`,
      ...activity,
      status: activity.status || 'assigned',
    };
    setNgoActivities((prev) => [newItem, ...prev]);
  }, []);

  const toggleNgoActivityStatus = useCallback((activityId) => {
    setNgoActivities((prev) =>
      prev.map((item) =>
        item.id === activityId
          ? { ...item, status: item.status === 'completed' ? 'assigned' : 'completed' }
          : item
      )
    );
  }, []);

  const resetComplaintsToSample = useCallback(() => {
    const sample = resetMockData();
    setComplaints(sample.complaints);
    setNotifications(sample.notifications);
    setNgoActivities(SAMPLE_NGO_ACTIVITIES);
    setActiveComplaintId(sample.complaints[0]?.complaintId || null);
  }, []);

  const markNotificationRead = useCallback((notificationId) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === notificationId ? { ...item, isRead: true } : item))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
  }, []);

  const findComplaintByTrackingId = useCallback(
    (trackingId) => {
      const normalized = (trackingId || '').trim().toUpperCase();
      return complaints.find((item) => item.complaintId.toUpperCase() === normalized) || null;
    },
    [complaints]
  );

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications]
  );

  const value = useMemo(
    () => ({
      citizen: activeCitizen,
      complaints,
      notifications,
      ngoActivities,
      unreadCount,
      activeComplaintId,
      setActiveComplaintId,
      isSubmitting,
      pipelineStep,
      pipelineProgress,
      submitComplaint,
      verifyComplaint,
      rejectComplaint,
      assignStaffToComplaint,
      approveAndResolveComplaint,
      toggleNgoAuthorization,
      staffAcceptTask,
      staffStartCleaning,
      staffAddProgressNote,
      submitCleaningEvidence,
      addNgoActivity,
      toggleNgoActivityStatus,
      resetComplaintsToSample,
      markNotificationRead,
      markAllNotificationsRead,
      findComplaintByTrackingId,
    }),
    [
      activeCitizen,
      complaints,
      notifications,
      ngoActivities,
      unreadCount,
      activeComplaintId,
      isSubmitting,
      pipelineStep,
      pipelineProgress,
      submitComplaint,
      verifyComplaint,
      rejectComplaint,
      assignStaffToComplaint,
      approveAndResolveComplaint,
      toggleNgoAuthorization,
      staffAcceptTask,
      staffStartCleaning,
      staffAddProgressNote,
      submitCleaningEvidence,
      addNgoActivity,
      toggleNgoActivityStatus,
      resetComplaintsToSample,
      markNotificationRead,
      markAllNotificationsRead,
      findComplaintByTrackingId,
    ]
  );

  return <ComplaintContext.Provider value={value}>{children}</ComplaintContext.Provider>;
}
