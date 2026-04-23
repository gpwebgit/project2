import React from 'react';
import './Breadcrumb.css';

interface BreadcrumbProps {
  campaignName: string | null;
  adsetName: string | null;
  action?: string;
}

export default function Breadcrumb({ campaignName, adsetName, action }: BreadcrumbProps) {
  const segments: Array<{ label: string; active: boolean }> = [];

  if (campaignName) {
    segments.push({ label: campaignName, active: false });
  }

  if (adsetName) {
    segments.push({ label: adsetName, active: false });
  }

  if (action) {
    segments.push({ label: action, active: true });
  }

  // Mark the last segment as active if none has been explicitly set
  if (segments.length > 0 && !segments.some((s) => s.active)) {
    segments[segments.length - 1].active = true;
  }

  if (segments.length === 0) {
    return (
      <nav className="breadcrumb" aria-label="breadcrumb">
        <span className="breadcrumb-segment--empty">—</span>
      </nav>
    );
  }

  return (
    <nav className="breadcrumb" aria-label="breadcrumb">
      {segments.map((segment, index) => (
        <React.Fragment key={index}>
          {index > 0 && (
            <span className="breadcrumb-chevron" aria-hidden="true">›</span>
          )}
          <span
            className={segment.active ? 'breadcrumb-segment--active' : 'breadcrumb-segment'}
            title={segment.label}
          >
            {segment.label}
          </span>
        </React.Fragment>
      ))}
    </nav>
  );
}
