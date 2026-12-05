import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { useToast } from '../Toast/Toast';
import { downloadFile } from '../../utils/downloader';
import { registerNotificationConsumer } from '../../eventstream';
import { useImportService } from '../../hooks/useImportService';

export interface FieldSpec {
	name: string;
	type: string;
	required: boolean;
	description: string;
	options?: string[];
}

export interface SheetSpec {
	name: string;
	description: string;
	fields: FieldSpec[];
}

export interface TemplateSpec {
	entityType: string;
	description: string;
	sheets: SheetSpec[];
}

export interface ImportValidationError {
	sheet: string;
	row: number;
	column: string;
	value: string;
	message: string;
}

export interface UseImportWizardArgs {
	isOpen: boolean;
	onClose: () => void;
	entityType: string;
	onImportComplete?: () => void;
	directUpload?: boolean;
}

export function useImportWizard({
	isOpen,
	onClose,
	entityType,
	onImportComplete,
	directUpload = false,
}: UseImportWizardArgs) {
	const { showToast } = useToast();
	const { fetchImportHistory, validateImport, uploadImport, commitImport, fetchImportTemplate } = useImportService();
	const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
	const [templateSpec, setTemplateSpec] = useState<TemplateSpec | null>(null);
	const [loadingSpec, setLoadingSpec] = useState(false);
	const [file, setFile] = useState<File | null>(null);
	const [imagesZipFile, setImagesZipFile] = useState<File | null>(null);
	const [parsedSheetsData, setParsedSheetsData] = useState<Record<string, any[]>>({});
	const [sheetHeaders, setSheetHeaders] = useState<Record<string, string[]>>({});
	const [mappings, setMappings] = useState<Record<string, Record<string, string>>>({});
	const [activePreviewSheet, setActivePreviewSheet] = useState<string>('');
	const [previewData, setPreviewData] = useState<any[]>([]);
	const [validationErrors, setValidationErrors] = useState<ImportValidationError[]>([]);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [showGuidelines, setShowGuidelines] = useState(false);
	const [activeJobId, setActiveJobId] = useState<string>('');
	const [importProgress, setImportProgress] = useState<{
		processed: number;
		total: number;
		status: string;
		errors_count: number;
		error_sheet_link: string;
	} | null>(null);
	const [showHistory, setShowHistory] = useState(false);
	const [historyJobs, setHistoryJobs] = useState<any[]>([]);
	const [loadingHistory, setLoadingHistory] = useState(false);

	const fetchHistory = async () => {
		setLoadingHistory(true);
		try {
			const data = await fetchImportHistory();
			if (data) {
				setHistoryJobs(data);
			}
		} catch (err) {
			console.error("Failed to fetch import history:", err);
			showToast("Failed to fetch import history", "error");
		} finally {
			setLoadingHistory(false);
		}
	};

	useEffect(() => {
		if (!isOpen) {
			setStep(1);
			setFile(null);
			setImagesZipFile(null);
			setActiveJobId('');
			setImportProgress(null);
			setParsedSheetsData({});
			setSheetHeaders({});
			setMappings({});
			setValidationErrors([]);
			setShowHistory(false);
		}
	}, [isOpen]);

	useEffect(() => {
		if (!activeJobId) return;

		const handleNotification = (notification: any) => {
			if (notification && (notification.type === 'import_status' || notification.type === 'silent_sync')) {
				try {
					const metadata = typeof notification.metadata === 'string'
						? JSON.parse(notification.metadata)
						: notification.metadata;
					if (metadata && metadata.job_id === activeJobId) {
						setImportProgress(metadata);
						if (metadata.status === 'success' || metadata.status === 'partial' || metadata.status === 'failed') {
							showToast(`Background import status: ${metadata.status}`, metadata.status === 'failed' ? 'error' : 'success');
						}
					}
				} catch (err) {
					console.error("Failed to parse background import update:", err);
				}
			}
		};

		return registerNotificationConsumer('*', handleNotification);
	}, [activeJobId]);

	useEffect(() => {
		if (isOpen && entityType) {
			setLoadingSpec(true);
			fetchImportTemplate(entityType)
				.then((data: any) => {
					if (data) {
						setTemplateSpec({
							entityType: data.entity_type,
							description: data.description,
							sheets: (data.sheets || []).map((s: any) => ({
								name: s.name,
								description: s.description,
								fields: (s.fields || []).map((f: any) => ({
									name: f.name,
									type: f.type,
									required: f.required,
									description: f.description,
									options: f.options,
								})),
							})),
						});
					}
				})
				.catch((_err) => {
					showToast(`Failed to load import template for ${entityType}`, 'error');
				})
				.finally(() => setLoadingSpec(false));
		}
	}, [isOpen, entityType, fetchImportTemplate]);

	const handleDownloadTemplate = async () => {
		try {
			await downloadFile(`/import/templates/${entityType}`, `${entityType}_import_template.xlsx`);
			showToast('Template downloaded successfully', 'success');
		} catch (err) {
			console.error("Failed to download template:", err);
			showToast('Failed to download excel template', 'error');
		}
	};

	const handleImagesZipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const selectedFile = e.target.files?.[0];
		if (!selectedFile) return;
		setImagesZipFile(selectedFile);
	};

	const handleUploadBothFiles = async (sheet: File, zip: File | null) => {
		setIsSubmitting(true);
		try {
			const formData = new FormData();
			formData.append('entity_type', entityType);
			formData.append('file', sheet);
			if (zip) {
				formData.append('images_zip', zip);
			}

			const data = await uploadImport(formData);
			setActiveJobId(data?.job_id);
			setStep(4);
			showToast('Upload accepted. Starting background import...', 'success');
		} catch (_err) {
			showToast('Failed to upload files', 'error');
		} finally {
			setIsSubmitting(false);
		}
	};

	const parseSheetLocally = (selectedFile: File) => {
		const reader = new FileReader();
		reader.onload = (evt) => {
			try {
				const bstr = evt.target?.result;
				const wb = XLSX.read(bstr, { type: 'binary' });
				const sheetsData: Record<string, any[]> = {};
				const headersData: Record<string, string[]> = {};
				const initialMappings: Record<string, Record<string, string>> = {};

				wb.SheetNames.forEach((sheetName) => {
					const worksheet = wb.Sheets[sheetName];
					const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
					if (jsonData.length > 0) {
						const headers = jsonData[0].map(h => String(h).trim());
						const rows = jsonData.slice(1).map((row) => {
							const rowObj: Record<string, any> = {};
							headers.forEach((header, idx) => {
								if (header) {
									rowObj[header] = row[idx] !== undefined ? row[idx] : '';
								}
							});
							return rowObj;
						});
						sheetsData[sheetName] = rows;
						headersData[sheetName] = headers.filter(Boolean);
					}
				});

				setParsedSheetsData(sheetsData);
				setSheetHeaders(headersData);

				templateSpec?.sheets.forEach((sheetSpec) => {
					initialMappings[sheetSpec.name] = {};
					const headers = headersData[sheetSpec.name] || [];
					sheetSpec.fields.forEach((field) => {
						const matchedHeader = headers.find(h =>
							h.toLowerCase().replace(/[\s_-]/g, '') === field.name.toLowerCase().replace(/[\s_-]/g, '')
						);
						initialMappings[sheetSpec.name][field.name] = matchedHeader || '';
					});
				});

				setMappings(initialMappings);
				setStep(2);
				if (templateSpec && templateSpec.sheets.length > 0) {
					setActivePreviewSheet(templateSpec.sheets[0].name);
					setPreviewData(sheetsData[templateSpec.sheets[0].name] || []);
				}
			} catch (_err) {
				showToast('Error parsing Excel file', 'error');
			}
		};
		reader.readAsBinaryString(selectedFile);
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const selectedFile = e.target.files?.[0];
		if (!selectedFile) return;
		setFile(selectedFile);
	};

	const handleProceed = () => {
		if (!file) return;
		if (directUpload || imagesZipFile || file.size > 1024 * 1024) {
			handleUploadBothFiles(file, imagesZipFile);
		} else {
			parseSheetLocally(file);
		}
	};

	const handleMapChange = (sheetName: string, fieldName: string, headerName: string) => {
		setMappings(prev => ({
			...prev,
			[sheetName]: {
				...prev[sheetName],
				[fieldName]: headerName,
			}
		}));
	};

	const getMappedPayload = () => {
		const payload: Record<string, any[]> = {};
		templateSpec?.sheets.forEach((sheetSpec) => {
			const sheetRows = parsedSheetsData[sheetSpec.name] || [];
			const fieldMappings = mappings[sheetSpec.name] || {};
			payload[sheetSpec.name] = sheetRows.map((row) => {
				const rowObj: Record<string, any> = {};
				sheetSpec.fields.forEach((field) => {
					const mappedHeaderName = fieldMappings[field.name];
					rowObj[field.name] = mappedHeaderName ? row[mappedHeaderName] : '';
				});
				return rowObj;
			});
		});
		return payload;
	};

	const handleValidate = async () => {
		setIsSubmitting(true);
		try {
			const payload = getMappedPayload();
			const errs = ((await validateImport({ entity_type: entityType, payload })) || []) as ImportValidationError[];
			setValidationErrors(errs);

			if (templateSpec && templateSpec.sheets.length > 0) {
				const firstSheetName = templateSpec.sheets[0].name;
				setActivePreviewSheet(firstSheetName);
				setPreviewData(payload[firstSheetName] || []);
			}

			setStep(3);
			if (errs.length > 0) {
				showToast(`Found ${errs.length} validation errors. Please review and correct them.`, 'warning');
			} else {
				showToast('Validation passed with 0 errors.', 'success');
			}
		} catch (_err) {
			showToast('Validation request failed', 'error');
		} finally {
			setIsSubmitting(false);
		}
	};

	const handlePreviewDataChange = (newData: any[]) => {
		setPreviewData(newData);
		const fieldMappings = mappings[activePreviewSheet] || {};
		const sheetRows = [...(parsedSheetsData[activePreviewSheet] || [])];

		newData.forEach((row, idx) => {
			if (sheetRows[idx]) {
				templateSpec?.sheets.find(s => s.name === activePreviewSheet)?.fields.forEach(field => {
					const header = fieldMappings[field.name];
					if (header) {
						sheetRows[idx] = { ...sheetRows[idx], [header]: row[field.name] };
					}
				});
			}
		});

		setParsedSheetsData(prev => ({
			...prev,
			[activePreviewSheet]: sheetRows,
		}));
	};

	const handleCommitImport = async () => {
		setIsSubmitting(true);
		try {
			const payload = getMappedPayload();
			await commitImport({ entity_type: entityType, payload });
			showToast('Import completed successfully', 'success');
			if (onImportComplete) onImportComplete();
			onClose();
		} catch (_err) {
			showToast('Failed to commit import records', 'error');
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleDownloadErrorSheet = async (errorSheetKey: string) => {
		try {
			await downloadFile(`/import/download-error-sheet?key=${encodeURIComponent(errorSheetKey)}`, 'import_errors.xlsx');
		} catch (_err) {
			showToast('Failed to download error report', 'error');
		}
	};

	return {
		step,
		setStep,
		templateSpec,
		loadingSpec,
		file,
		imagesZipFile,
		sheetHeaders,
		mappings,
		activePreviewSheet,
		setActivePreviewSheet,
		previewData,
		setPreviewData,
		validationErrors,
		isSubmitting,
		showGuidelines,
		setShowGuidelines,
		activeJobId,
		importProgress,
		showHistory,
		setShowHistory,
		historyJobs,
		loadingHistory,
		fetchHistory,
		handleDownloadTemplate,
		handleImagesZipChange,
		handleFileChange,
		handleProceed,
		handleMapChange,
		getMappedPayload,
		handleValidate,
		handlePreviewDataChange,
		handleCommitImport,
		handleDownloadErrorSheet,
	};
}
