import { google } from 'googleapis';
import { Readable } from 'stream';

// Google Drive folder structure
export interface DriveFolderStructure {
  mainFolderId: string;
  subFolderId: string;
}

class GoogleDriveService {
  private driveClient: any;
  private folderCache: Map<string, string> = new Map();
  private subFolderCache: Map<string, Map<string, string>> = new Map();

  constructor() {
    this.initializeDriveClient();
  }

  private initializeDriveClient() {
    // Check if Google credentials are available
    const credentials = {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      project_id: process.env.GOOGLE_PROJECT_ID,
    };

    if (!credentials.client_email || !credentials.private_key) {
      console.warn('Google Drive credentials not configured. File uploads will use local storage only.');
      return;
    }

    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/drive'],
    });

    this.driveClient = google.drive({ version: 'v3', auth });
  }

  private isConfigured(): boolean {
    return !!this.driveClient;
  }

  /**
   * Get or create a folder by name in a parent folder
   */
  private async getOrCreateFolder(folderName: string, parentId?: string): Promise<string> {
    if (!this.isConfigured()) {
      throw new Error('Google Drive is not configured');
    }

    try {
      // First, try to find existing folder
      const query = parentId
        ? `name='${folderName}' and '${parentId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`
        : `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`;

      const searchResponse = await this.driveClient.files.list({
        q: query,
        fields: 'files(id, name)',
        pageSize: 1,
      });

      if (searchResponse.data.files && searchResponse.data.files.length > 0) {
        return searchResponse.data.files[0].id!;
      }

      // Folder doesn't exist, create it
      const fileMetadata = {
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
        parents: parentId ? [parentId] : undefined,
      };

      const createResponse = await this.driveClient.files.create({
        requestBody: fileMetadata,
        fields: 'id',
      });

      return createResponse.data.id!;
    } catch (error) {
      console.error('Error getting/creating folder:', error);
      throw error;
    }
  }

  /**
   * Get or create folder structure: Main folder (menu) -> Sub folder (kabupaten)
   */
  async getFolderStructure(menuName: string, kabupaten: string): Promise<DriveFolderStructure> {
    if (!this.isConfigured()) {
      throw new Error('Google Drive is not configured');
    }

    const cacheKey = `${menuName}:${kabupaten}`;

    // Check cache for subfolder
    if (this.subFolderCache.has(menuName) && this.subFolderCache.get(menuName)!.has(kabupaten)) {
      const mainFolderId = this.folderCache.get(menuName)!;
      const subFolderId = this.subFolderCache.get(menuName)!.get(kabupaten)!;
      return { mainFolderId, subFolderId };
    }

    try {
      // Get or create main folder
      let mainFolderId: string;
      if (this.folderCache.has(menuName)) {
        mainFolderId = this.folderCache.get(menuName)!;
      } else {
        mainFolderId = await this.getOrCreateFolder(menuName);
        this.folderCache.set(menuName, mainFolderId);

        // Initialize subfolder cache for this menu
        if (!this.subFolderCache.has(menuName)) {
          this.subFolderCache.set(menuName, new Map());
        }
      }

      // Get or create subfolder
      let subFolderId = this.subFolderCache.get(menuName)!.get(kabupaten);
      if (!subFolderId) {
        subFolderId = await this.getOrCreateFolder(kabupaten, mainFolderId);
        this.subFolderCache.get(menuName)!.set(kabupaten, subFolderId);
      }

      return { mainFolderId, subFolderId };
    } catch (error) {
      console.error('Error creating folder structure:', error);
      throw error;
    }
  }

  /**
   * Upload a file to Google Drive
   */
  async uploadFile(
    fileBuffer: Buffer,
    fileName: string,
    menuName: string,
    kabupaten: string,
    mimeType: string = 'application/octet-stream'
  ): Promise<{ fileId: string; webViewLink: string; webContentLink: string }> {
    if (!this.isConfigured()) {
      throw new Error('Google Drive is not configured');
    }

    try {
      // Get folder structure
      const { subFolderId } = await this.getFolderStructure(menuName, kabupaten);

      // Create a readable stream from buffer
      const stream = new Readable();
      stream.push(fileBuffer);
      stream.push(null);

      // Upload file
      const fileMetadata = {
        name: fileName,
        parents: [subFolderId],
      };

      const media = {
        mimeType,
        body: stream,
      };

      const response = await this.driveClient.files.create({
        requestBody: fileMetadata,
        media: media,
        fields: 'id, webViewLink, webContentLink',
      });

      // Make the file publicly accessible
      await this.driveClient.permissions.create({
        fileId: response.data.id!,
        requestBody: {
          role: 'reader',
          type: 'anyone',
        },
      });

      return {
        fileId: response.data.id!,
        webViewLink: response.data.webViewLink!,
        webContentLink: response.data.webContentLink!,
      };
    } catch (error) {
      console.error('Error uploading file to Google Drive:', error);
      throw error;
    }
  }

  /**
   * Delete a file from Google Drive
   */
  async deleteFile(fileId: string): Promise<void> {
    if (!this.isConfigured()) {
      console.warn('Google Drive is not configured, skipping file deletion');
      return;
    }

    try {
      await this.driveClient.files.delete({
        fileId: fileId,
      });
    } catch (error) {
      console.error('Error deleting file from Google Drive:', error);
      throw error;
    }
  }

  /**
   * Get file info from Google Drive
   */
  async getFileInfo(fileId: string): Promise<any> {
    if (!this.isConfigured()) {
      throw new Error('Google Drive is not configured');
    }

    try {
      const response = await this.driveClient.files.get({
        fileId: fileId,
        fields: 'id, name, webViewLink, webContentLink, mimeType, size',
      });
      return response.data;
    } catch (error) {
      console.error('Error getting file info from Google Drive:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const googleDriveService = new GoogleDriveService();

// Helper function to check if Google Drive is configured
export function isGoogleDriveConfigured(): boolean {
  const credentials = {
    client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY,
  };
  return !!(credentials.client_email && credentials.private_key);
}
