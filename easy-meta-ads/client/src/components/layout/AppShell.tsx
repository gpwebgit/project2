import React from 'react';
import type { Campaign, Adset } from '../../lib/types';
import './AppShell.css';

interface AppShellProps {
  selectedCampaign: Campaign | null;
  selectedAdset: Adset | null;
  onCampaignSelect: (campaign: Campaign | null) => void;
  onAdsetSelect: (adset: Adset | null) => void;
  sidebar: React.ReactNode;
  children: React.ReactNode;
}

export default function AppShell({
  selectedCampaign,
  selectedAdset,
  onCampaignSelect,
  onAdsetSelect,
  sidebar,
  children,
}: AppShellProps) {
  return (
    <div className="app-shell">
      <aside className="sidebar-container">
        {sidebar}
      </aside>
      <main className="main-panel">
        <div className="main-panel-inner">
          {children}
        </div>
      </main>
    </div>
  );
}
