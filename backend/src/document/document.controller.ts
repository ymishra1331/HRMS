import {
  Controller,
  Post,
  Get,
  Param,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Body,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DocumentService } from './document.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('documents')
@ApiBearerAuth()
@Controller('employees/:id/documents')
@UseGuards(JwtAuthGuard)
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/documents',
        filename: (req, file, cb) => {
          const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, unique + extname(file.originalname));
        },
      }),
    }),
  )
  async create(
    @Req() req: any,
    @Param('id') employeeId: string,
    @UploadedFile() file,
    @Body() dto: CreateDocumentDto,
  ) {
    return this.documentService.create(
      req.user,
      employeeId,
      file,
      dto.fileType,
    );
  }

  @Get()
  async findAll(@Req() req: any, @Param('id') employeeId: string) {
    return this.documentService.findByEmployee(req.user, employeeId);
  }
}
