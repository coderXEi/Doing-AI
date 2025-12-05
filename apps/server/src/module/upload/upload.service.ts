import { Injectable, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { ResultData } from 'src/common/utils/result';
import { SysUploadEntity } from './entities/upload.entity';
import { ChunkFileDto, ChunkMergeFileDto } from './dto/index';
import { GenerateUUID } from 'src/common/utils/index';
import fs from 'node:fs';
import path from 'node:path';
import iconv from 'iconv-lite';
import COS from 'cos-nodejs-sdk-v5';
import Mime from 'mime-types';

@Injectable()
export class UploadService {
  private thunkDir: string;
  private cos = new COS({
    // Required parameters
    SecretId: this.config.get('cos.secretId'),
    SecretKey: this.config.get('cos.secretKey'),
    // Optional parameters
    FileParallelLimit: 3, // Control file upload concurrency
    ChunkParallelLimit: 8, // Control chunk upload concurrency for a single file, can set higher concurrency when uploading within the same region
    ChunkSize: 1024 * 1024 * 8, // Control chunk size in bytes, can set larger chunk size when uploading within the same region
  });
  private isLocal: boolean;
  constructor(
    @InjectRepository(SysUploadEntity)
    private readonly sysUploadEntityRep: Repository<SysUploadEntity>,
    @Inject(ConfigService)
    private config: ConfigService,
  ) {
    this.thunkDir = 'thunk';
    this.isLocal = this.config.get('app.file.isLocal');
  }

  /**
   * Single file upload
   * @param file
   * @returns
   */
  async singleFileUpload(file: Express.Multer.File) {
    const fileSize = (file.size / 1024 / 1024).toFixed(2);
    if (fileSize > this.config.get('app.file.maxSize')) {
      return ResultData.fail(500, `文件大小不能超过${this.config.get('app.file.maxSize')}MB`);
    }
    let res;
    if (this.isLocal) {
      res = await this.saveFileLocal(file);
    } else {
      const targetDir = this.config.get('cos.location');
      res = await this.saveFileCos(targetDir, file);
    }
    const uploadId = GenerateUUID();
    await this.sysUploadEntityRep.save({
      uploadId,
      ...res,
      ext: path.extname(res.newFileName),
      size: file.size,
    });
    return res;
  }

  /**
   * Get upload task ID
   * @returns
   */
  async getChunkUploadId() {
    const uploadId = GenerateUUID();
    return ResultData.ok({
      uploadId,
    });
  }

  /**
   * File chunk upload
   */
  async chunkFileUpload(file: Express.Multer.File, body: ChunkFileDto) {
    const rootPath = process.cwd();
    const baseDirPath = path.join(rootPath, this.config.get('app.file.location'));
    const chunckDirPath = path.join(baseDirPath, this.thunkDir, body.uploadId);
    if (!fs.existsSync(chunckDirPath)) {
      this.mkdirsSync(chunckDirPath);
    }
    const chunckFilePath = path.join(
      chunckDirPath,
      `${body.uploadId}${body.fileName}@${body.index}`,
    );
    if (fs.existsSync(chunckFilePath)) {
      return ResultData.ok();
    } else {
      fs.writeFileSync(chunckFilePath, file.buffer);
      return ResultData.ok();
    }
  }

  /**
   * Check if chunk file is uploaded
   * @param uploadId
   * @param index
   */
  async checkChunkFile(body) {
    const rootPath = process.cwd();
    const baseDirPath = path.join(rootPath, this.config.get('app.file.location'));
    const chunckDirPath = path.join(baseDirPath, this.thunkDir, body.uploadId);
    const chunckFilePath = path.join(
      chunckDirPath,
      `${body.uploadId}${body.fileName}@${body.index}`,
    );
    if (!fs.existsSync(chunckFilePath)) {
      return ResultData.fail(500, '文件不存在');
    } else {
      return ResultData.ok();
    }
  }

  /**
   * Recursively create directory (sync method)
   * @param dirname
   * @returns
   */
  mkdirsSync(dirname) {
    if (fs.existsSync(dirname)) {
      return true;
    } else {
      if (this.mkdirsSync(path.dirname(dirname))) {
        fs.mkdirSync(dirname);
        return true;
      }
    }
  }

  /**
   * File chunk merge
   */
  async chunkMergeFile(body: ChunkMergeFileDto) {
    const { uploadId, fileName } = body;
    const rootPath = process.cwd();
    const baseDirPath = path.join(rootPath, this.config.get('app.file.location'));
    const sourceFilesDir = path.join(baseDirPath, this.thunkDir, uploadId);

    if (!fs.existsSync(sourceFilesDir)) {
      return ResultData.fail(500, '文件不存在');
    }

    // Rename file
    const newFileName = this.getNewFileName(fileName);
    const targetFile = path.join(baseDirPath, newFileName);
    await this.thunkStreamMerge(sourceFilesDir, targetFile);
    // File relative path
    const relativeFilePath = targetFile.replace(baseDirPath, '');
    const url = path.join(this.config.get('app.file.domain'), fileName);
    const key = path.join('test', relativeFilePath);
    const data = {
      fileName: key,
      newFileName,
      url,
    };
    const stats = fs.statSync(targetFile);

    if (!this.isLocal) {
      this.uploadLargeFileCos(targetFile, key);
      data.url = path.join(this.config.get('cos.domain'), key);
      // Write upload record
      await this.sysUploadEntityRep.save({
        uploadId,
        ...data,
        ext: path.extname(data.newFileName),
        size: stats.size,
        status: '0',
      });
      return ResultData.ok(data);
    }
    await this.sysUploadEntityRep.save({
      uploadId,
      ...data,
      ext: path.extname(data.newFileName),
      size: stats.size,
    });
    return ResultData.ok(data);
  }

  /**
   * File merge
   * @param {string} sourceFiles Source files directory
   * @param {string} targetFile Target file path
   */
  async thunkStreamMerge(sourceFilesDir, targetFile) {
    const fileList = fs
      .readdirSync(sourceFilesDir)
      .filter((file) => fs.lstatSync(path.join(sourceFilesDir, file)).isFile())
      .sort((a, b) => Number.parseInt(a.split('@')[1]) - Number.parseInt(b.split('@')[1]))
      .map((name) => ({
        name,
        filePath: path.join(sourceFilesDir, name),
      }));

    const fileWriteStream = fs.createWriteStream(targetFile);
    let onResolve: (value) => void;
    const callbackPromise = new Promise((resolve) => {
      onResolve = resolve;
    });
    this.thunkStreamMergeProgress(fileList, fileWriteStream, sourceFilesDir, onResolve);
    return callbackPromise;
  }

  /**
   * Merge each chunk
   * @param {Array} fileList File data list
   * @param {WritableStream} fileWriteStream Final write stream
   * @param {string} sourceFilesDir Source files directory
   */
  thunkStreamMergeProgress(fileList, fileWriteStream, sourceFilesDir, onResolve) {
    if (!fileList.length) {
      // Delete temporary directory
      fs.rmdirSync(sourceFilesDir, { recursive: true });
      onResolve();
      return;
    }

    const { filePath: chunkFilePath } = fileList.shift();
    const currentReadStream = fs.createReadStream(chunkFilePath);

    // Pipe the result to the final generated file
    currentReadStream.pipe(fileWriteStream, { end: false });

    currentReadStream.on('end', () => {
      // After merging, enter the next loop
      this.thunkStreamMergeProgress(fileList, fileWriteStream, sourceFilesDir, onResolve);
    });
  }

  /**
   * Save file to local
   * @param file
   */
  async saveFileLocal(file: Express.Multer.File) {
    const rootPath = process.cwd();
    // File root directory
    const baseDirPath = path.join(rootPath, this.config.get('app.file.location'));

    // Decode file name
    const originalname = iconv.decode(Buffer.from(file.originalname, 'binary'), 'utf8');
    const ext = Mime.extension(file.mimetype);
    // Regenerate file name with timestamp
    const newFileName = `${this.getNewFileName(originalname)}.${ext}`;
    // File path
    const targetFile = path.join(baseDirPath, newFileName);
    // File directory
    const sourceFilesDir = path.dirname(targetFile);
    // File relative path
    const relativeFilePath = targetFile.replace(baseDirPath, '');

    if (!fs.existsSync(sourceFilesDir)) {
      this.mkdirsSync(sourceFilesDir);
    }
    fs.writeFileSync(targetFile, file.buffer);

    // Full file service path
    const fileName = path.join(this.config.get('app.file.serveRoot'), relativeFilePath);
    const url = path.join(this.config.get('app.file.domain'), fileName);
    return {
      fileName,
      newFileName,
      url,
    };
  }
  /**
   * Generate new file name
   * @param originalname
   * @returns
   */
  getNewFileName(originalname: string): string {
    if (!originalname) {
      return originalname;
    }
    const newFileNameArr = originalname.split('.');
    newFileNameArr[newFileNameArr.length - 1] =
      `${newFileNameArr[newFileNameArr.length - 1]}_${new Date().getTime()}`;
    return newFileNameArr.join('.');
  }

  /**
   *
   * @param targetFile
   * @param file
   * @returns
   */
  async saveFileCos(targetDir: string, file: Express.Multer.File) {
    // Decode file name
    const originalname = iconv.decode(Buffer.from(file.originalname, 'binary'), 'utf8');
    // Regenerate file name with timestamp
    const newFileName = this.getNewFileName(originalname);
    const targetFile = path.join(targetDir, newFileName);
    await this.uploadCos(targetFile, file.buffer);
    const url = path.join(this.config.get('cos.domain'), targetFile);
    return {
      fileName: targetFile,
      newFileName,
      url,
    };
  }

  /**
   * Upload normal file to COS
   * @param targetFile
   * @param uploadBody
   * @returns
   */
  async uploadCos(targetFile: string, buffer: COS.UploadBody) {
    const { statusCode } = await this.cosHeadObject(targetFile);
    if (statusCode !== 200) {
      // Does not exist
      const data = await this.cos.putObject({
        Bucket: this.config.get('cos.bucket'),
        Region: this.config.get('cos.region'),
        Key: targetFile,
        Body: buffer,
      });
      return path.dirname(data.Location);
    }
    return targetFile;
  }

  /**
   * Get chunk upload result
   * @param uploadId
   * @returns
   */
  async getChunkUploadResult(uploadId: string) {
    const data = await this.sysUploadEntityRep.findOne({
      where: { uploadId },
      select: ['status', 'fileName', 'newFileName', 'url'],
    });

    if (data) {
      return ResultData.ok({
        data,
        msg: data.status === '0' ? '上传成功' : '上传中',
      });
    } else {
      return ResultData.fail(500, '文件不存在');
    }
  }

  /**
   * Upload large file to COS
   * @param sourceFile
   * @param targetFile
   * @returns
   */
  async uploadLargeFileCos(sourceFile: string, targetFile: string) {
    const { statusCode } = await this.cosHeadObject(targetFile);
    if (statusCode !== 200) {
      // Does not exist
      await this.cos.uploadFile({
        Bucket: this.config.get('cos.bucket'),
        Region: this.config.get('cos.region'),
        Key: targetFile,
        FilePath: sourceFile,
        SliceSize:
          1024 *
          1024 *
          5 /* Threshold to trigger chunked upload, use chunked upload for files over 5MB, optional */,
        onProgress(progressData) {
          /* Optional */
          if (progressData.percent === 1) {
            this.sysUploadEntityRep.update({ filName: targetFile }, { status: 0 });
          }
        },
      });
    }
    // Delete local file
    fs.unlinkSync(sourceFile);
    return targetFile;
  }

  /**
   * Check if COS resource exists
   * @param directory
   * @param key
   * @returns
   */
  async cosHeadObject(targetFile: string) {
    try {
      return await this.cos.headObject({
        Bucket: this.config.get('cos.bucket'),
        Region: this.config.get('cos.region'),
        Key: targetFile,
      });
    } catch (error) {
      return error;
    }
  }

  /**
   * Get COS authorization
   * @returns
   */
  async getAuthorization(Key: string) {
    const authorization = COS.getAuthorization({
      SecretId: this.config.get('cos.secretId'),
      SecretKey: this.config.get('cos.secretKey'),
      Method: 'post',
      Key,
      Expires: 60,
    });
    return ResultData.ok({
      sign: authorization,
    });
  }
}
