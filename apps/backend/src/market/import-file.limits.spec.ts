import { PayloadTooLargeException } from '@nestjs/common';
import {
  MAX_IMPORT_FILE_BYTES,
  assertImportFileWithinLimit,
} from './import-file.limits.js';

describe('assertImportFileWithinLimit', () => {
  it('allows files at or under the 10 Mo limit', () => {
    expect(() =>
      assertImportFileWithinLimit({
        size: MAX_IMPORT_FILE_BYTES,
        buffer: Buffer.alloc(0),
      }),
    ).not.toThrow();
  });

  it('rejects files over the limit with IMPORT_FILE_TOO_LARGE', () => {
    try {
      assertImportFileWithinLimit({
        size: MAX_IMPORT_FILE_BYTES + 1,
        buffer: Buffer.alloc(0),
      });
      expect.unreachable('expected PayloadTooLargeException');
    } catch (error) {
      expect(error).toBeInstanceOf(PayloadTooLargeException);
      expect((error as PayloadTooLargeException).getResponse()).toMatchObject({
        code: 'IMPORT_FILE_TOO_LARGE',
      });
    }
  });
});
