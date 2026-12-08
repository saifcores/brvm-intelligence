import type { ImportBatchResult } from './import.service.js';

export function mapImportBatchResponse(result: ImportBatchResult) {
  return {
    id: result.id,
    fileName: result.fileName,
    contentChecksum: result.contentChecksum,
    status: result.status,
    acceptedCount: result.acceptedCount,
    rejectedCount: result.rejectedCount,
    importedAt: result.importedAt.toISOString(),
    alreadyProcessed: result.alreadyProcessed,
    dataSource: result.dataSource,
    issues: result.issues,
  };
}
