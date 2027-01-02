import {configuredScanner} from './malware-scan';
import {ready} from './host-store';

export type FinbuksRuntimeMode = 'LAB' | 'PILOT' | 'PRODUCTION';
export type UploadQuarantineMode = 'BLOCK' | 'MANUAL_REVIEW' | 'SCANNER';

export type RuntimeReadiness = {
  mode: FinbuksRuntimeMode;
  real_data_mode: boolean;
  host_auth_server_ready: boolean;
  host_auth_client_ready: boolean;
  host_ledger_configured: boolean;
  storage_ready: boolean;
  release_gate_approved: boolean;
  pilot_release_gate_approved: boolean;
  production_release_gate_approved: boolean;
  upload_quarantine_mode: UploadQuarantineMode;
  upload_scanner_verified: boolean;
  upload_quarantine_ready: boolean;
  tenant_isolation_required: boolean;
  real_data_allowed_by_config: boolean;
  blockers: string[];
};

export function runtimeMode(): FinbuksRuntimeMode {
  const raw = String(process.env.FINCLOSE_RUNTIME_MODE || 'LAB').trim().toUpperCase();
  if (raw === 'PILOT' || raw === 'PRODUCTION') return raw;
  return 'LAB';
}

export function isRealDataMode() {
  return runtimeMode() !== 'LAB';
}

export function uploadQuarantineMode(): UploadQuarantineMode {
  const raw = String(process.env.FINCLOSE_UPLOAD_QUARANTINE_MODE || 'BLOCK').trim().toUpperCase();
  if (raw === 'MANUAL_REVIEW' || raw === 'SCANNER') return raw;
  return 'BLOCK';
}

function pilotReleaseGateApproved() {
  return String(process.env.FINCLOSE_PILOT_RELEASE_GATE || '').trim().toUpperCase() === 'APPROVED';
}

function productionReleaseGateApproved() {
  return String(process.env.FINCLOSE_PRODUCTION_RELEASE_GATE || '').trim().toUpperCase() === 'APPROVED';
}

function releaseGateApproved(mode: FinbuksRuntimeMode) {
  if (mode === 'PILOT') return pilotReleaseGateApproved();
  if (mode === 'PRODUCTION') return productionReleaseGateApproved();
  return false;
}

export function runtimeReadiness(): RuntimeReadiness {
  const mode = runtimeMode();
  const realDataMode = mode !== 'LAB';
  const hostAuthServerReady=ready();
  const hostAuthClientReady=hostAuthServerReady;
  const localStoreLedgerConfigured=hostAuthServerReady;
  const storageReady=hostAuthServerReady;
  const pilotApproved = pilotReleaseGateApproved();
  const productionApproved = productionReleaseGateApproved();
  const releaseApproved = releaseGateApproved(mode);
  const quarantineMode = uploadQuarantineMode();
  const uploadScannerVerified = configuredScanner() !== null && String(process.env.FINCLOSE_UPLOAD_SCANNER_VERIFIED || '').trim().toUpperCase() === 'YES';
  const pilotQuarantineReady = quarantineMode === 'MANUAL_REVIEW' || (quarantineMode === 'SCANNER' && uploadScannerVerified);
  const productionQuarantineReady = quarantineMode === 'SCANNER' && uploadScannerVerified;
  const uploadQuarantineReady = mode === 'PRODUCTION' ? productionQuarantineReady : pilotQuarantineReady;
  const blockers: string[] = [];

  if (realDataMode) {
    // Prelaunch deployment has no customer records to migrate. Do not enable
    // production on configuration alone before operational controls are verified.
    blockers.push('HOST_RECOVERY_AND_SCHEDULED_RETENTION_SIGNOFF_REQUIRED');
    if (!hostAuthServerReady) blockers.push('HOST_AUTH_SERVER_NOT_CONFIGURED');
    if (!hostAuthClientReady) blockers.push('HOST_AUTH_CLIENT_NOT_CONFIGURED');
    if (!localStoreLedgerConfigured) blockers.push('HOST_LEDGER_NOT_CONFIGURED');
    if (!storageReady) blockers.push('HOST_STORAGE_NOT_CONFIGURED');
    if (!releaseApproved) blockers.push(mode === 'PILOT' ? 'PILOT_RELEASE_GATE_NOT_APPROVED' : 'PRODUCTION_RELEASE_GATE_NOT_APPROVED');
    if (quarantineMode === 'SCANNER' && !uploadScannerVerified) blockers.push('UPLOAD_SCANNER_NOT_VERIFIED');
    if (mode === 'PRODUCTION' && quarantineMode !== 'SCANNER') blockers.push('PRODUCTION_REQUIRES_VERIFIED_UPLOAD_SCANNER');
    if (!uploadQuarantineReady) blockers.push('REAL_DATA_UPLOAD_QUARANTINE_NOT_CONFIGURED');
  }

  return {
    mode,
    real_data_mode: realDataMode,
    host_auth_server_ready: hostAuthServerReady,
    host_auth_client_ready: hostAuthClientReady,
    host_ledger_configured: localStoreLedgerConfigured,
    storage_ready: storageReady,
    release_gate_approved: releaseApproved,
    pilot_release_gate_approved: pilotApproved,
    production_release_gate_approved: productionApproved,
    upload_quarantine_mode: quarantineMode,
    upload_scanner_verified: uploadScannerVerified,
    upload_quarantine_ready: uploadQuarantineReady,
    tenant_isolation_required: realDataMode,
    real_data_allowed_by_config: realDataMode && blockers.length === 0,
    blockers
  };
}

export function assertRealDataRuntimeReady() {
  const readiness = runtimeReadiness();
  if (!readiness.real_data_mode) return readiness;
  if (!readiness.real_data_allowed_by_config) {
    const error = new Error(`real-data runtime is blocked: ${readiness.blockers.join(', ')}`);
    (error as Error & { status?: number }).status = 503;
    throw error;
  }
  return readiness;
}

export function publicRuntimeProfile() {
  const readiness = runtimeReadiness();
  return {
    mode: readiness.mode,
    real_data_mode: readiness.real_data_mode,
    real_data_allowed_by_config: readiness.real_data_allowed_by_config,
    blockers: readiness.blockers,
    release_gate_approved: readiness.release_gate_approved,
    pilot_release_gate_approved: readiness.pilot_release_gate_approved,
    production_release_gate_approved: readiness.production_release_gate_approved,
    upload_quarantine_mode: readiness.upload_quarantine_mode,
    upload_scanner_verified: readiness.upload_scanner_verified,
    upload_quarantine_ready: readiness.upload_quarantine_ready,
    auth_mode: readiness.real_data_mode ? 'HOST_ACCOUNT_SESSION' : 'LAB_ACCOUNT_SESSION',
    ledger: readiness.host_ledger_configured ? 'HOST_SQLITE_CONFIGURED' : 'HOST_SQLITE_REQUIRED'
  };
}
