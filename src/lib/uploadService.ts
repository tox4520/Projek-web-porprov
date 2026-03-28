import { promises as fs } from 'fs';
import path from 'path';
import { googleDriveService, isGoogleDriveConfigured } from './googleDrive';

export interface UploadResult {
  success: boolean;
  filePath?: string;
  fileId?: string;
  webViewLink?: string;
  webContentLink?: string;
  error?: string;
}

export interface DeleteResult {
  success: boolean;
  error?: string;
}

class UploadService {
  private uploadDir = '/home/z/my-project/public/uploads';

  /**
   * Upload a file (to Google Drive if configured, otherwise local storage)
   */
  async uploadFile(
    fileBuffer: Buffer,
    fileName: string,
    menuName: string,
    kabupaten: string,
    mimeType: string = 'application/octet-stream',
    subfolder?: string
  ): Promise<UploadResult> {
    try {
      // Try Google Drive first if configured
      if (isGoogleDriveConfigured()) {
        try {
          const result = await googleDriveService.uploadFile(
            fileBuffer,
            fileName,
            menuName,
            kabupaten,
            mimeType
          );

          // Also save to local storage as backup
          await this.saveLocal(fileBuffer, fileName, menuName, kabupaten, subfolder);

          return {
            success: true,
            filePath: `/uploads/${menuName}/${kabupaten}${subfolder ? '/' + subfolder : ''}/${fileName}`,
            fileId: result.fileId,
            webViewLink: result.webViewLink,
            webContentLink: result.webContentLink,
          };
        } catch (driveError) {
          console.warn('Google Drive upload failed, falling back to local storage:', driveError);
          // Fall through to local storage
        }
      }

      // Local storage fallback
      const localPath = await this.saveLocal(fileBuffer, fileName, menuName, kabupaten, subfolder);
      return {
        success: true,
        filePath: localPath,
      };
    } catch (error) {
      console.error('Error uploading file:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Save file to local storage
   */
  private async saveLocal(
    fileBuffer: Buffer,
    fileName: string,
    menuName: string,
    kabupaten: string,
    subfolder?: string
  ): Promise<string> {
    // Build the full path
    const fullPath = subfolder
      ? path.join(this.uploadDir, menuName, kabupaten, subfolder, fileName)
      : path.join(this.uploadDir, menuName, kabupaten, fileName);

    // Create directories if they don't exist
    const dirPath = path.dirname(fullPath);
    await fs.mkdir(dirPath, { recursive: true });

    // Write file
    await fs.writeFile(fullPath, fileBuffer);

    // Return relative path for web access
    const relativePath = fullPath.replace(this.uploadDir, '');
    return `/uploads${relativePath}`;
  }

  /**
   * Delete a file (from Google Drive if configured, and local storage)
   */
  async deleteFile(filePath: string, fileId?: string): Promise<DeleteResult> {
    try {
      // Delete from Google Drive if file ID is provided and configured
      if (fileId && isGoogleDriveConfigured()) {
        try {
          await googleDriveService.deleteFile(fileId);
        } catch (driveError) {
          console.warn('Failed to delete from Google Drive:', driveError);
        }
      }

      // Delete from local storage
      const fullPath = path.join('/home/z/my-project/public', filePath);
      try {
        await fs.unlink(fullPath);
      } catch (localError) {
        console.warn('Failed to delete from local storage:', localError);
      }

      return { success: true };
    } catch (error) {
      console.error('Error deleting file:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get file URL (prefer Google Drive link if available)
   */
  getFileUrl(filePath: string, webViewLink?: string, webContentLink?: string): string {
    // Prefer webContentLink for direct downloads, fallback to webViewLink
    if (webContentLink) {
      return webContentLink;
    }
    if (webViewLink) {
      return webViewLink;
    }
    // Fallback to local path
    return filePath;
  }
}

// Export singleton instance
export const uploadService = new UploadService();
