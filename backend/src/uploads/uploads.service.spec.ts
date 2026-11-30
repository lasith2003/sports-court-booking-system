import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UploadsService, UploadedFile } from './uploads.service';
import * as fs from 'fs';

jest.mock('fs', () => {
  const originalFs = jest.requireActual('fs');
  return {
    ...originalFs,
    existsSync: jest.fn().mockReturnValue(true),
    mkdirSync: jest.fn(),
    promises: {
      writeFile: jest.fn().mockResolvedValue(undefined),
    },
  };
});

describe('UploadsService', () => {
  let service: UploadsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UploadsService,
        {
          provide: ConfigService,
          useValue: { get: jest.fn().mockReturnValue('') },
        },
      ],
    }).compile();

    service = module.get<UploadsService>(UploadsService);
  });

  it('should throw 400 if no file is provided', async () => {
    await expect(
      service.saveFile(null as any, 'http://localhost:3001'),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw 400 if file type is not allowed', async () => {
    const invalidFile: UploadedFile = {
      fieldname: 'file',
      originalname: 'malicious.exe',
      encoding: '7bit',
      mimetype: 'application/x-msdownload',
      size: 1024,
      buffer: Buffer.from('test'),
    };

    await expect(
      service.saveFile(invalidFile, 'http://localhost:3001'),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw 400 if file exceeds 5MB limit', async () => {
    const largeFile: UploadedFile = {
      fieldname: 'file',
      originalname: 'huge.jpg',
      encoding: '7bit',
      mimetype: 'image/jpeg',
      size: 6 * 1024 * 1024, // 6MB
      buffer: Buffer.from('large'),
    };

    await expect(
      service.saveFile(largeFile, 'http://localhost:3001'),
    ).rejects.toThrow(BadRequestException);
  });

  it('should save valid image file and return public URL', async () => {
    const validFile: UploadedFile = {
      fieldname: 'file',
      originalname: 'court.png',
      encoding: '7bit',
      mimetype: 'image/png',
      size: 1024 * 200, // 200KB
      buffer: Buffer.from('image_bytes'),
    };

    const result = await service.saveFile(validFile, 'http://localhost:3001');

    expect(result.url).toMatch(/^http:\/\/localhost:3001\/uploads\/img-/);
    expect(result.filename).toMatch(/^img-.*\.png$/);
    expect(fs.promises.writeFile).toHaveBeenCalled();
  });
});
