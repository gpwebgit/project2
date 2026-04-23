import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import './SetupPage.css';

interface SetupPageProps {
  onConfigured: () => void;
}

interface FormFields {
  accessToken: string;
  adAccountId: string;
  appId: string;
  appSecret: string;
  pageId: string;
}

interface FormErrors {
  accessToken?: string;
  adAccountId?: string;
  appId?: string;
  appSecret?: string;
  pageId?: string;
}

type ConnectionStatus =
  | { type: 'success'; userName: string; accountName: string; currency: string }
  | { type: 'error'; message: string }
  | null;

const EMPTY_FORM: FormFields = {
  accessToken: '',
  adAccountId: '',
  appId: '',
  appSecret: '',
  pageId: '',
};

export default function SetupPage({ onConfigured }: SetupPageProps) {
  const [fields, setFields] = useState<FormFields>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Pre-fill fields from existing credentials on mount
  useEffect(() => {
    api.auth.getCredentials().then((creds) => {
      if (creds.configured) {
        setFields({
          accessToken: creds.accessToken || '',
          adAccountId: creds.adAccountId || '',
          appId: creds.appId || '',
          appSecret: creds.appSecret || '',
          pageId: creds.pageId || '',
        });
      }
    }).catch(() => {
      // No existing credentials — keep empty form
    });
  }, []);

  function handleChange(field: keyof FormFields) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      setFields((prev) => ({ ...prev, [field]: e.target.value }));
      // Clear field error on change
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };
  }

  function validate(): boolean {
    const next: FormErrors = {};
    const required: (keyof FormFields)[] = [
      'accessToken',
      'adAccountId',
      'appId',
      'appSecret',
      'pageId',
    ];
    for (const key of required) {
      if (!fields[key].trim()) {
        next[key] = 'Campo obbligatorio';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleTest() {
    if (!validate()) return;
    setIsTesting(true);
    setConnectionStatus(null);
    try {
      const result = await api.auth.testConnection({
        accessToken: fields.accessToken,
        adAccountId: fields.adAccountId,
        appId: fields.appId,
        appSecret: fields.appSecret,
        pageId: fields.pageId,
      });
      if (result.success && result.user && result.account) {
        setConnectionStatus({
          type: 'success',
          userName: result.user.name,
          accountName: result.account.name,
          currency: result.account.currency,
        });
      } else {
        setConnectionStatus({
          type: 'error',
          message: result.error || 'Connessione fallita',
        });
      }
    } catch (err) {
      setConnectionStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Errore sconosciuto',
      });
    } finally {
      setIsTesting(false);
    }
  }

  async function handleSave() {
    if (!validate()) return;
    setIsSaving(true);
    setConnectionStatus(null);
    try {
      await api.auth.saveCredentials({
        accessToken: fields.accessToken,
        adAccountId: fields.adAccountId,
        appId: fields.appId,
        appSecret: fields.appSecret,
        pageId: fields.pageId,
      });
    } catch (err) {
      setConnectionStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Salvataggio fallito',
      });
      setIsSaving(false);
      return;
    }

    // Test after save
    try {
      const result = await api.auth.testConnection({
        accessToken: fields.accessToken,
        adAccountId: fields.adAccountId,
        appId: fields.appId,
        appSecret: fields.appSecret,
        pageId: fields.pageId,
      });
      if (result.success && result.user && result.account) {
        setConnectionStatus({
          type: 'success',
          userName: result.user.name,
          accountName: result.account.name,
          currency: result.account.currency,
        });
        setTimeout(() => {
          onConfigured();
        }, 1000);
      } else {
        setConnectionStatus({
          type: 'error',
          message: result.error || 'Test connessione fallito',
        });
      }
    } catch (err) {
      setConnectionStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Test connessione fallito',
      });
    } finally {
      setIsSaving(false);
    }
  }

  const isLoading = isTesting || isSaving;

  return (
    <div className="setup-page">
      <div className="setup-card">
        <div className="setup-header">
          <h1 className="setup-title">Easy Meta Ads</h1>
          <p className="setup-subtitle">
            Configura le credenziali Meta API per iniziare
          </p>
        </div>

        <div className="setup-divider" />

        <form
          className="setup-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleSave();
          }}
          noValidate
        >
          {/* Access Token */}
          <div className="form-group">
            <label htmlFor="accessToken">Access Token *</label>
            <input
              id="accessToken"
              type="password"
              value={fields.accessToken}
              onChange={handleChange('accessToken')}
              placeholder="EAABc..."
              className={errors.accessToken ? 'input-error' : ''}
              autoComplete="off"
              disabled={isLoading}
            />
            {errors.accessToken && (
              <span className="error-text">{errors.accessToken}</span>
            )}
          </div>

          {/* Ad Account ID */}
          <div className="form-group">
            <label htmlFor="adAccountId">Ad Account ID *</label>
            <input
              id="adAccountId"
              type="text"
              value={fields.adAccountId}
              onChange={handleChange('adAccountId')}
              placeholder="act_XXXXXXXXXX"
              className={errors.adAccountId ? 'input-error' : ''}
              autoComplete="off"
              disabled={isLoading}
            />
            {errors.adAccountId ? (
              <span className="error-text">{errors.adAccountId}</span>
            ) : (
              <span className="help-text">
                Formato: act_ seguito dai numeri
              </span>
            )}
          </div>

          {/* App ID */}
          <div className="form-group">
            <label htmlFor="appId">App ID *</label>
            <input
              id="appId"
              type="text"
              value={fields.appId}
              onChange={handleChange('appId')}
              placeholder=""
              className={errors.appId ? 'input-error' : ''}
              autoComplete="off"
              disabled={isLoading}
            />
            {errors.appId && (
              <span className="error-text">{errors.appId}</span>
            )}
          </div>

          {/* App Secret */}
          <div className="form-group">
            <label htmlFor="appSecret">App Secret *</label>
            <input
              id="appSecret"
              type="password"
              value={fields.appSecret}
              onChange={handleChange('appSecret')}
              placeholder=""
              className={errors.appSecret ? 'input-error' : ''}
              autoComplete="off"
              disabled={isLoading}
            />
            {errors.appSecret && (
              <span className="error-text">{errors.appSecret}</span>
            )}
          </div>

          {/* Page ID */}
          <div className="form-group">
            <label htmlFor="pageId">Page ID *</label>
            <input
              id="pageId"
              type="text"
              value={fields.pageId}
              onChange={handleChange('pageId')}
              placeholder=""
              className={errors.pageId ? 'input-error' : ''}
              autoComplete="off"
              disabled={isLoading}
            />
            {errors.pageId ? (
              <span className="error-text">{errors.pageId}</span>
            ) : (
              <span className="help-text">ID della tua Pagina Facebook</span>
            )}
          </div>

          {/* Actions */}
          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={handleTest}
              disabled={isLoading}
            >
              {isTesting ? (
                <>
                  <span className="spinner" />
                  Verifica in corso...
                </>
              ) : (
                'Testa connessione'
              )}
            </button>

            <button
              type="submit"
              className="btn-primary"
              disabled={isLoading}
            >
              {isSaving ? (
                <>
                  <span className="spinner" />
                  Verifica in corso...
                </>
              ) : (
                'Salva e continua'
              )}
            </button>
          </div>
        </form>

        {/* Connection status */}
        {connectionStatus && (
          <div
            className={`status-box ${
              connectionStatus.type === 'success' ? 'status-success' : 'status-error'
            }`}
          >
            {connectionStatus.type === 'success' ? (
              <>
                <span className="status-icon">✓</span>
                Connesso come <strong>{connectionStatus.userName}</strong> —
                Account: {connectionStatus.accountName} ({connectionStatus.currency})
              </>
            ) : (
              <>
                <span className="status-icon">✗</span>
                Errore: {connectionStatus.message}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
