import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Settings, ChevronRight, ClipboardList } from 'lucide-react';
import { api } from '../lib/api';
import type { Campaign, Adset } from '../lib/types';
import './Sidebar.css';

interface SidebarProps {
  selectedAdsetId: string | null;
  onAdsetSelect: (adset: Adset, campaign: Campaign) => void;
  onHistoryClick: () => void;
}

// ─── Status dot ──────────────────────────────────────────────────────────────

function StatusDot({ status }: { status: string }) {
  const cls = status === 'ACTIVE' ? 'active' : status === 'PAUSED' ? 'paused' : 'archived';
  return <span className={`status-dot ${cls}`} aria-label={status} />;
}

// ─── Skeleton rows ────────────────────────────────────────────────────────────

function SkeletonRows() {
  return (
    <>
      {[60, 80, 70, 55].map((w, i) => (
        <div className="skeleton-row" key={i} aria-hidden="true">
          <span className="skeleton skeleton-dot" />
          <span className="skeleton skeleton-line" style={{ width: `${w}%` }} />
        </div>
      ))}
    </>
  );
}

// ─── Adset list for an expanded campaign ──────────────────────────────────────

interface AdsetListProps {
  campaign: Campaign;
  selectedAdsetId: string | null;
  onAdsetSelect: (adset: Adset, campaign: Campaign) => void;
}

function AdsetList({ campaign, selectedAdsetId, onAdsetSelect }: AdsetListProps) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['adsets', campaign.id],
    queryFn: () => api.campaigns.adsets(campaign.id),
    staleTime: 60_000,
  });

  if (isLoading) {
    return (
      <div className="adset-list">
        {[50, 70, 40].map((w, i) => (
          <div className="adset-loading" key={i} aria-hidden="true">
            <span
              className="skeleton skeleton-line"
              style={{ width: `${w}%`, display: 'block', height: '11px' }}
            />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="adset-list">
        <div className="sidebar-error" style={{ margin: '4px 10px 4px 22px' }}>
          <span className="sidebar-error-text">Errore nel caricamento degli adset.</span>
          <button className="sidebar-retry-btn" onClick={() => refetch()}>
            Riprova
          </button>
        </div>
      </div>
    );
  }

  const adsets = data?.adsets ?? [];

  if (adsets.length === 0) {
    return (
      <div className="adset-list">
        <div style={{ padding: '4px 12px 6px 28px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
            Nessun adset
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="adset-list">
      {adsets.map((adset) => (
        <div
          key={adset.id}
          className={`adset-row${selectedAdsetId === adset.id ? ' selected' : ''}`}
          onClick={() => onAdsetSelect(adset, campaign)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onAdsetSelect(adset, campaign);
            }
          }}
          aria-selected={selectedAdsetId === adset.id}
        >
          <StatusDot status={adset.status} />
          <span className="adset-name">{adset.name}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Campaign row ─────────────────────────────────────────────────────────────

interface CampaignRowProps {
  campaign: Campaign;
  selectedAdsetId: string | null;
  onAdsetSelect: (adset: Adset, campaign: Campaign) => void;
}

function CampaignRow({ campaign, selectedAdsetId, onAdsetSelect }: CampaignRowProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      <div
        className="campaign-row"
        onClick={() => setExpanded((v) => !v)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setExpanded((v) => !v);
          }
        }}
        aria-expanded={expanded}
      >
        <span className={`campaign-chevron${expanded ? ' expanded' : ''}`}>
          <ChevronRight size={14} strokeWidth={2.5} />
        </span>
        <StatusDot status={campaign.status} />
        <span className="campaign-name" title={campaign.name}>
          {campaign.name}
        </span>
      </div>

      {expanded && (
        <AdsetList
          campaign={campaign}
          selectedAdsetId={selectedAdsetId}
          onAdsetSelect={onAdsetSelect}
        />
      )}
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

export function Sidebar({ selectedAdsetId, onAdsetSelect, onHistoryClick }: SidebarProps) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['campaigns'],
    queryFn: () => api.campaigns.list(),
    staleTime: 60_000,
  });

  return (
    <aside className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <span className="sidebar-logo">
          Easy <span>Meta</span> Ads
        </span>
        <button
          className="sidebar-settings-btn"
          onClick={() => {
            /* TODO: open settings/credentials modal */
          }}
          title="Impostazioni"
          aria-label="Apri impostazioni"
        >
          <Settings size={16} strokeWidth={2} />
        </button>
      </div>

      {/* Campaign tree */}
      <div className="sidebar-tree" role="tree" aria-label="Campagne">
        {isLoading && <SkeletonRows />}

        {isError && (
          <div className="sidebar-error">
            <span className="sidebar-error-text">
              Impossibile caricare le campagne. Controlla la connessione e le credenziali.
            </span>
            <button className="sidebar-retry-btn" onClick={() => refetch()}>
              Riprova
            </button>
          </div>
        )}

        {!isLoading && !isError && (data?.campaigns ?? []).length === 0 && (
          <div className="sidebar-empty">
            <span className="sidebar-empty-title">Nessuna campagna trovata</span>
            <span className="sidebar-empty-desc">
              Crea campagne su Meta Ads Manager
            </span>
          </div>
        )}

        {!isLoading &&
          !isError &&
          (data?.campaigns ?? []).map((campaign) => (
            <CampaignRow
              key={campaign.id}
              campaign={campaign}
              selectedAdsetId={selectedAdsetId}
              onAdsetSelect={onAdsetSelect}
            />
          ))}
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <button className="sidebar-history-btn" onClick={onHistoryClick}>
          <ClipboardList size={15} strokeWidth={2} />
          Storico Ads
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
