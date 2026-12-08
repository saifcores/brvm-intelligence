import { PayloadTooLargeException } from '@nestjs/common';

export const MAX_IMPORT_FILE_BYTES = 10 * 1024 * 1024;

export function assertImportFileWithinLimit(file: {
  size?: number;
  buffer: Buffer;
}): void {
  const size =
    typeof file.size === 'number' ? file.size : file.buffer.byteLength;
  if (size > MAX_IMPORT_FILE_BYTES) {
    throw new PayloadTooLargeException({
      statusCode: 413,
      error: 'Payload Too Large',
      message: `Le CSV dépasse la limite de ${MAX_IMPORT_FILE_BYTES} octets`,
      code: 'IMPORT_FILE_TOO_LARGE',
    });
  }
}
