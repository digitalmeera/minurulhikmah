import React, { useId, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import {
  BulkEntityType,
  BulkImportResult,
  downloadExcelRows,
  getTemplateRowsForEntity,
  parseExcelBuffer,
} from '../../utils/excelBulkLogic';

interface AdminBulkToolbarProps<T> {
  title: string;
  subtitle: string;
  totalCount: number;
  entity: BulkEntityType;
  sheetName: string;
  filePrefix: string;
  addLabel?: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onAdd?: () => void;
  getExportRows: () => Record<string, string | number | boolean>[];
  parseImportedRows: (rawRows: Record<string, string>[]) => BulkImportResult<T>;
  onApplyImport: (items: T[], mode: 'append' | 'replace') => void;
  getPreviewTitle: (item: T) => string;
  getPreviewSubtitle: (item: T) => string;
}

export function AdminBulkToolbar<T>({
  title,
  subtitle,
  totalCount,
  entity,
  sheetName,
  filePrefix,
  addLabel,
  searchQuery,
  onSearchChange,
  onAdd,
  getExportRows,
  parseImportedRows,
  onApplyImport,
  getPreviewTitle,
  getPreviewSubtitle,
}: AdminBulkToolbarProps<T>) {
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const [importFileName, setImportFileName] = useState('');
  const [importResult, setImportResult] = useState<BulkImportResult<T> | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const handleExport = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadExcelRows(getExportRows(), sheetName, `${filePrefix}-${stamp}.xlsx`);
  };

  const handleDownloadTemplate = () => {
    downloadExcelRows(
      getTemplateRowsForEntity(entity),
      `${sheetName}-Template`,
      `template-${filePrefix}.xlsx`
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFileName(file.name);
    try {
      const buffer = await file.arrayBuffer();
      const rawRows = parseExcelBuffer(buffer);
      if (rawRows.length === 0) {
        setImportResult({
          items: [],
          skipped: 0,
          errors: ['File tidak memiliki baris data. Gunakan template Excel yang tersedia.'],
        });
      } else {
        setImportResult(parseImportedRows(rawRows));
      }
      setImportModalOpen(true);
    } catch {
      setImportError('Gagal membaca file. Pastikan format file .xlsx, .xls, atau .csv valid.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const confirmImport = () => {
    if (!importResult || importResult.items.length === 0) return;
    onApplyImport(importResult.items, importMode);
    setImportModalOpen(false);
    setImportResult(null);
  };

  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-extrabold text-[#0d5728]">{title}</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#0d5728] text-xs font-bold tabular-nums">
                {totalCount} Data
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-[#0d5728] text-xs font-bold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Excel</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#157a37]" />
              <span>Template Excel</span>
            </button>

            <label
              htmlFor={fileInputId}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold cursor-pointer transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import Masal</span>
              <input
                ref={fileInputRef}
                id={fileInputId}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {onAdd && (
              <button
                type="button"
                onClick={onAdd}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#157a37] hover:bg-[#0d5728] text-white text-xs font-bold shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>{addLabel || 'Tambah Data'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-slate-100">
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label={`Cari ${title}`}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={`Cari ${title.toLowerCase()}...`}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-2 focus:outline-[#157a37]"
            />
          </div>
          {importError && (
            <div className="text-xs font-semibold text-red-600 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{importError}</span>
            </div>
          )}
        </div>
      </div>

      {/* Modal Pratinjau Import Masal */}
      {importModalOpen && importResult && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Konfirmasi Import Masal ${title}`}
        >
          <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-emerald-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#0d5728]">
                <FileSpreadsheet className="w-5 h-5 text-[#157a37]" />
                <div>
                  <h3 className="text-base font-extrabold">Pratinjau Import Masal</h3>
                  <p className="text-xs text-slate-500 truncate max-w-sm">{importFileName}</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup dialog import"
                onClick={() => setImportModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-xs text-emerald-800 font-semibold">Baris Valid Siap Diimpor</div>
                  <div className="text-2xl font-extrabold text-[#0d5728] tabular-nums">
                    {importResult.items.length}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-600 font-semibold">Baris Dilewati</div>
                  <div className="text-2xl font-extrabold text-slate-800 tabular-nums">
                    {importResult.skipped}
                  </div>
                </div>
              </div>

              {importResult.items.length > 0 && (
                <>
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-700">Mode Import Data:</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label
                        className={`p-3 rounded-xl border text-xs cursor-pointer flex items-start gap-2 ${
                          importMode === 'append'
                            ? 'border-[#157a37] bg-emerald-50/70'
                            : 'border-slate-200'
                        }`}
                      >
                        <input
                          type="radio"
                          name="import-mode"
                          checked={importMode === 'append'}
                          onChange={() => setImportMode('append')}
                          className="mt-0.5"
                        />
                        <div>
                          <div className="font-bold text-slate-900">Tambahkan ke Data Saat Ini</div>
                          <div className="text-[11px] text-slate-500">
                            Data lama tetap dipertahankan.
                          </div>
                        </div>
                      </label>
                      <label
                        className={`p-3 rounded-xl border text-xs cursor-pointer flex items-start gap-2 ${
                          importMode === 'replace'
                            ? 'border-[#157a37] bg-emerald-50/70'
                            : 'border-slate-200'
                        }`}
                      >
                        <input
                          type="radio"
                          name="import-mode"
                          checked={importMode === 'replace'}
                          onChange={() => setImportMode('replace')}
                          className="mt-0.5"
                        />
                        <div>
                          <div className="font-bold text-slate-900">Ganti Seluruh Data</div>
                          <div className="text-[11px] text-slate-500">
                            Menimpa daftar dengan isi file Excel.
                          </div>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-slate-700">
                      Pratinjau ({Math.min(5, importResult.items.length)} baris pertama):
                    </div>
                    <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                      {importResult.items.slice(0, 5).map((item, i) => (
                        <div key={i} className="px-3.5 py-2 flex items-center gap-2.5 text-xs">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#157a37] shrink-0" />
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-slate-900 truncate">
                              {getPreviewTitle(item)}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {getPreviewSubtitle(item)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {importResult.errors.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                  <div className="font-bold">Catatan Validasi:</div>
                  {importResult.errors.slice(0, 4).map((err, i) => (
                    <div key={i}>• {err}</div>
                  ))}
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={importResult.items.length === 0}
                onClick={confirmImport}
                className="px-4 py-2 rounded-xl bg-[#157a37] hover:bg-[#0d5728] disabled:opacity-50 text-white text-xs font-bold"
              >
                Impor {importResult.items.length} Data Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
