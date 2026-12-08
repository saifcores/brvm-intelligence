export class ImportFileRejectedError extends Error {
  readonly code = 'IMPORT_FILE_REJECTED' as const;

  constructor(message: string) {
    super(message);
    this.name = 'ImportFileRejectedError';
  }
}
