import React from 'react';

interface ActivityItem {
  id: string;
  user: string;
  action: string;
  entity: string;
  time: string;
}

interface ActivityFeedProps {
  items: ActivityItem[];
}

/**
 * A clean, linear-style timeline feed of recent system events (Audit Logs).
 */
export function ActivityFeed({ items }: ActivityFeedProps) {
  if (items.length === 0) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        No recent activity.
      </div>
    );
  }

  return (
    <div className="flow-root">
      <ul role="list" className="-mb-8">
        {items.map((item, itemIdx) => (
          <li key={item.id}>
            <div className="relative pb-8">
              {itemIdx !== items.length - 1 ? (
                <span className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-border/50" aria-hidden="true" />
              ) : null}
              <div className="relative flex space-x-3">
                <div>
                  <span className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center ring-8 ring-card">
                    <span className="text-primary text-xs font-medium">
                      {item.user.charAt(0).toUpperCase()}
                    </span>
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground mr-1">{item.user}</span>
                      {item.action}{' '}
                      <span className="font-medium text-foreground">{item.entity}</span>
                    </p>
                  </div>
                  <div className="whitespace-nowrap text-right text-sm text-muted-foreground">
                    <time dateTime={item.time}>{item.time}</time>
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
