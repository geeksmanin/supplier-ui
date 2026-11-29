import React from 'react';
import { Button } from '../Button';
import { useImportWizard } from './useImportWizard';
import {
	ImportWizardHistoryView,
	ImportWizardUploadStep,
	ImportWizardMappingStep,
	ImportWizardPreviewStep,
	ImportWizardProgressStep,
} from './ImportWizardSteps';

interface ImportWizardProps {
	isOpen: boolean;
	onClose: () => void;
	entityType: string;
	onImportComplete?: () => void;
	directUpload?: boolean;
}

export const ImportWizard: React.FC<ImportWizardProps> = ({
	isOpen,
	onClose,
	entityType,
	onImportComplete,
	directUpload = false,
}) => {
	const w = useImportWizard({ isOpen, onClose, entityType, onImportComplete, directUpload });
	if (!isOpen) return null;

	return (
		<div style={{
			position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
			backgroundColor: 'rgba(15, 23, 42, 0.65)', display: 'flex',
			alignItems: 'center', justifyContent: 'center', zIndex: 9999, backdropFilter: 'blur(4px)',
		}}>
			<div style={{
				backgroundColor: '#ffffff', width: '90%', maxWidth: w.step === 3 ? '1200px' : '640px',
				maxHeight: '90vh', borderRadius: '12px',
				boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
				display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid #e2e8f0',
				fontFamily: 'system-ui, -apple-system, sans-serif', position: 'relative'
			}}>
				{w.isSubmitting && (
					<div style={{
						position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
						backgroundColor: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(2px)',
						display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
						zIndex: 1000, gap: '12px'
					}}>
						<div style={{ border: '4px solid #f3f3f3', borderTop: '4px solid #2563eb', borderRadius: '50%', width: '40px', height: '40px', animation: 'spin 1s linear infinite' }} />
						<span style={{ fontSize: '0.9rem', color: '#1e293b', fontWeight: 600 }}>Validating and processing spreadsheet data...</span>
					</div>
				)}

				<div style={{ padding: '16px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc' }}>
					<div>
						<h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#1e293b' }}>
							Import {entityType.charAt(0).toUpperCase() + entityType.slice(1)}
						</h3>
						<span style={{ fontSize: '0.8rem', color: '#64748b' }}>
							{w.showHistory ? 'Import history log and reports' : `Step ${w.step} of 3: ${w.step === 1 ? 'Upload File' : w.step === 2 ? 'Map Columns' : 'Preview & Validate'}`}
						</span>
					</div>
					<div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
						{w.step === 1 && (
							<Button
								variant="secondary"
								onClick={() => {
									if (w.showHistory) w.setShowHistory(false);
									else { w.setShowHistory(true); w.fetchHistory(); }
								}}
							>
								{w.showHistory ? 'Back to Import' : 'View History'}
							</Button>
						)}
						<button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#94a3b8' }}>
							&times;
						</button>
					</div>
				</div>

				<div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
					{w.loadingSpec && (
						<div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center', justifyContent: 'center', padding: '60px 0' }}>
							<div style={{ border: '4px solid #f3f3f3', borderTop: '4px solid #2563eb', borderRadius: '50%', width: '40px', height: '40px', animation: 'spin 1s linear infinite' }} />
							<span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 500 }}>Loading template configuration...</span>
						</div>
					)}

					{w.step === 1 && !w.loadingSpec && (w.showHistory ? (
						<ImportWizardHistoryView
							loadingHistory={w.loadingHistory}
							historyJobs={w.historyJobs}
							onBackToImport={() => w.setShowHistory(false)}
							onDownloadErrorSheet={w.handleDownloadErrorSheet}
						/>
					) : (
						<ImportWizardUploadStep
							showGuidelines={w.showGuidelines}
							setShowGuidelines={w.setShowGuidelines}
							onDownloadTemplate={w.handleDownloadTemplate}
							file={w.file}
							imagesZipFile={w.imagesZipFile}
							onFileChange={w.handleFileChange}
							onImagesZipChange={w.handleImagesZipChange}
							onProceed={w.handleProceed}
						/>
					))}

					{w.step === 2 && w.templateSpec && (
						<ImportWizardMappingStep
							templateSpec={w.templateSpec}
							mappings={w.mappings}
							sheetHeaders={w.sheetHeaders}
							isSubmitting={w.isSubmitting}
							onMapChange={w.handleMapChange}
							onBack={() => w.setStep(1)}
							onValidate={w.handleValidate}
						/>
					)}

					{w.step === 3 && w.templateSpec && (
						<ImportWizardPreviewStep
							templateSpec={w.templateSpec}
							activePreviewSheet={w.activePreviewSheet}
							previewData={w.previewData}
							validationErrors={w.validationErrors}
							isSubmitting={w.isSubmitting}
							getMappedPayload={w.getMappedPayload}
							onSelectSheet={(name, data) => { w.setActivePreviewSheet(name); w.setPreviewData(data); }}
							onPreviewDataChange={w.handlePreviewDataChange}
							onBack={() => w.setStep(2)}
							onValidate={w.handleValidate}
							onCommit={w.handleCommitImport}
						/>
					)}

					{w.step === 4 && (
						<ImportWizardProgressStep
							activeJobId={w.activeJobId}
							importProgress={w.importProgress}
							onDownloadErrorSheet={w.handleDownloadErrorSheet}
							onClose={() => { onClose(); if (onImportComplete) onImportComplete(); }}
						/>
					)}
				</div>
			</div>
		</div>
	);
};
