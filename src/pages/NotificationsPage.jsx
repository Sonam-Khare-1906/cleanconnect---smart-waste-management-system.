import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCheck } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { STATUS_STYLES } from '../data/constants';
import { formatDateTime } from '../utils/validation';
import { useComplaints } from '../hooks/useComplaints';

const EVENT_LABELS = {
  submitted: 'Complaint Submitted',
  verified: 'Complaint Verified',
  assigned: 'Staff Assigned',
  in_progress: 'Cleaning Started',
  cleaning_completed: 'Cleaning Completed',
  resolved: 'Complaint Resolved',
  rejected: 'Complaint Rejected',
};

/**
 * In-app notifications page (SRS FR-10).
 * Supports all 7 lifecycle alert types, unread filtering, and mark-as-read actions.
 */
export function NotificationsPage() {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } =
    useComplaints();
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'unread'

  const displayed = useMemo(() => {
    if (filterMode === 'unread') {
      return notifications.filter((item) => !item.isRead);
    }
    return notifications;
  }, [notifications, filterMode]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            Notifications
          </h1>
          <p className="text-sm text-[#475569] tabular-nums">
            {unreadCount} unread · {notifications.length} total alerts across complaint lifecycle
            events
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="inline-flex items-center rounded-lg bg-slate-100 p-1 gap-1">
            {[
              { id: 'all', label: 'All' },
              { id: 'unread', label: `Unread (${unreadCount})` },
            ].map((tab) => {
              const isActive = filterMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <Button
            variant="secondary"
            onClick={markAllNotificationsRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck className="w-4 h-4" aria-hidden="true" />
            Mark all read
          </Button>
        </div>
      </div>

      <Card>
        {displayed.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#475569]">
            {filterMode === 'unread' ? 'All notifications are read.' : 'No notifications yet.'}
          </p>
        ) : (
          <ul className="divide-y divide-slate-200">
            {displayed.map((item) => {
              const eventTitle = item.title || EVENT_LABELS[item.type] || 'Status Update';
              const statusStyle = STATUS_STYLES[item.type] || STATUS_STYLES.submitted;

              return (
                <li
                  key={item.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 first:pt-0 last:pb-0 ${
                    item.isRead ? 'opacity-80' : ''
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] tabular-nums">
                      <span className={`font-semibold ${statusStyle.textClass}`}>
                        {eventTitle}
                      </span>
                      <span aria-hidden="true">·</span>
                      <Link
                        to={`/complaints/${encodeURIComponent(item.complaintId)}`}
                        className="font-mono font-medium text-[#0F766E] hover:underline"
                      >
                        {item.complaintId}
                      </Link>
                      <span aria-hidden="true">·</span>
                      <span>{formatDateTime(item.createdAt)}</span>
                      {!item.isRead && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#0F172A]">Unread</span>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-[#0F172A] leading-relaxed">{item.message}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to={`/complaints/${encodeURIComponent(item.complaintId)}`}
                      className="text-xs font-medium text-[#0F766E] hover:underline px-2 py-1.5"
                    >
                      View
                    </Link>
                    {!item.isRead && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => markNotificationRead(item.id)}
                      >
                        Mark read
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
