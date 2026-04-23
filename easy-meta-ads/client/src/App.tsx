import { useEffect, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from './lib/api';
import type { Campaign, Adset } from './lib/types';
import AppShell from './components/layout/AppShell';
import Breadcrumb from './components/layout/Breadcrumb';
import Sidebar from './components/Sidebar';
import SetupPage from './pages/SetupPage';
import AdForm from './components/AdForm';

// ─── Types ────────────────────────────────────────────────────────────────────

type View = 'main' | 'history';

// ─── App ──────────────────────────────────────────────────────────────────────

function App() {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [currentView, setCurrentView] = useState<View>('main');
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [selectedAdset, setSelectedAdset] = useState<Adset | null>(null);

  // ── Fetch health on mount ─────────────────────────────────────────────────

  useEffect(() => {
    api.health
      .get()
      .then((data) => setConfigured(data.configured))
      .catch(() => setConfigured(false));
  }, []);

  // ── Event handlers ────────────────────────────────────────────────────────

  function handleAdsetSelect(adset: Adset, campaign: Campaign) {
    setSelectedAdset(adset);
    setSelectedCampaign(campaign);
    setCurrentView('main');
  }

  function handleHistoryClick() {
    setCurrentView('history');
    setSelectedAdset(null);
  }

  // ── Loading ───────────────────────────────────────────────────────────────

  if (configured === null) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          background: '#F0F2F5',
        }}
      >
        <div style={{ textAlign: 'center', color: '#65676B', fontFamily: 'system-ui' }}>
          <div>Caricamento...</div>
        </div>
      </div>
    );
  }

  // ── Setup ─────────────────────────────────────────────────────────────────

  if (!configured) {
    return <SetupPage onConfigured={() => setConfigured(true)} />;
  }

  // ── Main panel content ────────────────────────────────────────────────────

  let mainContent: React.ReactNode;

  if (currentView === 'history') {
    mainContent = (
      <>
        <Breadcrumb campaignName={null} adsetName={null} action="Storico Ads" />
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flex: 1,
            padding: '48px 24px',
            color: '#65676B',
            fontFamily: 'system-ui',
            fontSize: '14px',
          }}
        >
          Storico Ads — Coming in Phase 5
        </div>
      </>
    );
  } else if (selectedAdset && selectedCampaign) {
    mainContent = (
      <>
        <Breadcrumb
          campaignName={selectedCampaign.name}
          adsetName={selectedAdset.name}
          action="Nuova Ad"
        />
        <div style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
          <AdForm
            adsetId={selectedAdset.id}
            adsetName={selectedAdset.name}
            campaignName={selectedCampaign.name}
            onSuccess={(adId) => {
              toast.success(`Ad ${adId} creata con successo`);
            }}
          />
        </div>
      </>
    );
  } else {
    mainContent = (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          flex: 1,
          gap: '12px',
          padding: '48px 24px',
          color: '#65676B',
          fontFamily: 'system-ui',
          textAlign: 'center',
        }}
      >
        <ClipboardList size={40} strokeWidth={1.5} style={{ color: '#BCC0C4' }} />
        <p style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#1C1E21' }}>
          Seleziona un adset
        </p>
        <p style={{ margin: 0, fontSize: '14px', maxWidth: '320px', lineHeight: '1.5' }}>
          Scegli una campagna e un adset dalla sidebar per iniziare a creare la tua ad.
        </p>
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <AppShell
      selectedCampaign={selectedCampaign}
      selectedAdset={selectedAdset}
      onCampaignSelect={(campaign) => setSelectedCampaign(campaign)}
      onAdsetSelect={(adset) => setSelectedAdset(adset)}
      sidebar={
        <Sidebar
          selectedAdsetId={selectedAdset?.id ?? null}
          onAdsetSelect={handleAdsetSelect}
          onHistoryClick={handleHistoryClick}
        />
      }
    >
      {mainContent}
    </AppShell>
  );
}

export default App;
