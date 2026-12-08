import React from 'react';
import { Link } from 'react-router-dom';
import { FolderSearch } from 'lucide-react';
import { Button } from './Button';

export const EmptyState = ({
  icon: Icon = FolderSearch,
  title = 'No items found',
  description = 'There are currently no records matching your criteria.',
  actionLabel,
  onAction,
  actionUrl,
  className = 'py-12'
}) => {
  return (
    <div className={`flex flex-col items-center justify-center text-center p-8 bg-white border border-slate-200/80 rounded-2xl shadow-sm ${className}`}>
      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 mb-4">
        <Icon className="w-6 h-6" />
      </div>
      <h4 className="text-base font-semibold text-slate-900 mb-1">{title}</h4>
      <p className="text-sm text-slate-500 max-w-sm mb-6">{description}</p>
      {actionLabel && actionUrl && (
        <Link to={actionUrl}>
          <Button variant="primary" size="sm">
            {actionLabel}
          </Button>
        </Link>
      )}
      {actionLabel && onAction && !actionUrl && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
