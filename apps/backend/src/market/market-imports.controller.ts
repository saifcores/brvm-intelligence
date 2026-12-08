import {
  BadRequestException,
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { Response } from 'express';
import {
  instrumentIdParamSchema,
  listImportsQuerySchema,
  type ListImportsQuery,
} from './dto/market.schemas.js';
import { mapImportBatchResponse } from './import-batch.mapper.js';
import {
  assertImportFileWithinLimit,
  MAX_IMPORT_FILE_BYTES,
} from './import-file.limits.js';
import { ImportFileRejectedError } from './import-file-rejected.error.js';
import { ImportService } from './import.service.js';
import { MarketQueryService } from './market-query.service.js';

type UploadedCsvFile = {
  buffer: Buffer;
  originalname: string;
  mimetype?: string;
  size?: number;
};

@Controller('market/imports')
export class MarketImportsController {
  constructor(
    private readonly imports: ImportService,
    private readonly queries: MarketQueryService,
  ) {}

  @Post()
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMPORT_FILE_BYTES },
    }),
  )
  async createImport(
    @UploadedFile() file: UploadedCsvFile | undefined,
    @Res({ passthrough: true }) res: Response,
  ) {
    if (!file) {
      throw new BadRequestException({
        statusCode: 400,
        error: 'Bad Request',
        message: 'Champ fichier « file » manquant dans le multipart',
        code: 'IMPORT_FILE_REJECTED',
      });
    }

    if (!isCsvUpload(file)) {
      throw new BadRequestException({
        statusCode: 400,
        error: 'Bad Request',
        message: 'Seuls les fichiers CSV sont acceptés',
        code: 'IMPORT_FILE_REJECTED',
      });
    }

    assertImportFileWithinLimit(file);

    try {
      const result = await this.imports.importFile(
        file.buffer,
        file.originalname,
      );
      res.status(result.alreadyProcessed ? HttpStatus.OK : HttpStatus.CREATED);
      return mapImportBatchResponse(result);
    } catch (error) {
      if (error instanceof ImportFileRejectedError) {
        throw new BadRequestException({
          statusCode: 400,
          error: 'Bad Request',
          message: error.message,
          code: error.code,
        });
      }
      throw error;
    }
  }

  @Get()
  listImports(
    @Query({ schema: listImportsQuerySchema }) query: ListImportsQuery,
  ) {
    return this.queries.listImports(query.limit);
  }

  @Get(':id')
  getImport(@Param('id', { schema: instrumentIdParamSchema }) id: string) {
    return this.queries.getImport(id);
  }
}

function isCsvUpload(file: UploadedCsvFile): boolean {
  const name = file.originalname.toLowerCase();
  if (!name.endsWith('.csv')) {
    return false;
  }
  const mime = (file.mimetype ?? '').toLowerCase();
  return (
    mime === '' ||
    mime === 'text/csv' ||
    mime === 'application/csv' ||
    mime === 'application/vnd.ms-excel' ||
    mime === 'application/octet-stream'
  );
}
