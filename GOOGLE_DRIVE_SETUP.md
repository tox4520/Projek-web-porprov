# Google Drive Integration Setup Guide

This guide will help you set up Google Drive integration for the Porprov V Maluku Utara 2026 registration system. All file uploads from the public dashboard will be automatically saved to your Google Drive account (tox4520@gmail.com).

## 📁 How It Works

When files are uploaded through the public dashboard:
1. **Primary**: Files are uploaded to Google Drive
2. **Backup**: Files are also saved to local storage as a backup
3. **Folder Structure**:
   - Main folders are created based on the menu (e.g., "Data Atlet", "Data Official", "Data Pembayaran")
   - Subfolders are created based on the kabupaten/kota name
   - Additional subfolders are created for specific data (e.g., cabor name for athletes)

Example structure in Google Drive:
```
📁 Data Atlet/
  📁 Halmahera Utara/
    📁 sepak_bola/
      📁 [atlet_id]/
        📁 foto/
        📁 ktp/
        📁 kk/
        📁 akta/
        📁 surat_mutasi/
  📁 Halmahera Selatan/
    ...

📁 Data Official/
  📁 Halmahera Utara/
    📁 foto/
    📁 piagam/
  📁 Halmahera Selatan/
    ...

📁 Data Pembayaran/
  📁 Halmahera Utara/
    📁 [bukti_files]
  📁 Halmahera Selatan/
    ...
```

## 🔧 Setup Instructions

### Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Sign in with your account (tox4520@gmail.com)
3. Click on the project selector (top left)
4. Click "New Project"
5. Enter project name: `Porprov Maluku Utara 2026`
6. Click "Create"

### Step 2: Enable Google Drive API

1. In the Google Cloud Console, make sure your new project is selected
2. Go to **APIs & Services** > **Library**
3. Search for "Google Drive API"
4. Click on it and click **Enable**

### Step 3: Create a Service Account

1. Go to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **Service Account**
3. Fill in the form:
   - Service account name: `porprov-drive`
   - Service account description: `Service account for Porprov file uploads`
4. Click **Create and Continue**
5. Skip granting roles (optional, we'll share the drive folder instead)
6. Click **Done**

### Step 4: Download Service Account Key

1. Click on the service account you just created (`porprov-drive`)
2. Go to the **Keys** tab
3. Click **Add Key** > **Create new key**
4. Select **JSON** format
5. Click **Create**
6. The JSON key file will be downloaded automatically
7. **IMPORTANT**: Keep this file secure! Don't share it with anyone.

### Step 5: Configure Environment Variables

1. Open the downloaded JSON key file
2. Copy the following values:
   - `client_email` - This is your service account email
   - `private_key` - This is your private key
   - `project_id` - This is your project ID

3. Open your `.env` file in the project root
4. Add the following environment variables:

```env
# Google Drive API Configuration
GOOGLE_SERVICE_ACCOUNT_EMAIL=porprov-drive@porprov-maluku-utara-2026.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"
GOOGLE_PROJECT_ID=porprov-maluku-utara-2026
```

**IMPORTANT NOTES:**
- The `GOOGLE_PRIVATE_KEY` should include the entire key including the `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----` lines
- Replace all `\n` in the private key with actual newlines or keep `\n` as shown above (the code will handle it)
- Do NOT include any extra quotes around the entire key string
- The trailing `\n` at the end is important

### Step 6: Share Your Google Drive Folder

1. Go to [Google Drive](https://drive.google.com)
2. Create a new folder where you want all the files to be stored (optional, can be root)
3. Right-click on the folder (or use the main "My Drive")
4. Click **Share**
5. Add the service account email (from Step 3) as:
   - Role: **Editor** (or **Contributor**)
6. Click **Send**

**Alternative**: If you want files uploaded to the root of "My Drive", you don't need to share anything.

### Step 7: Restart the Application

After updating the `.env` file, restart your application:

```bash
# If running with bun
bun run dev

# If running with npm
npm run dev

# If running with yarn
yarn dev
```

## ✅ Testing the Integration

1. Login to the public dashboard with a kabupaten account
2. Upload a file in any of these menus:
   - **Data Atlet**: Upload athlete documents (foto, KTP, KK, akta, surat mutasi)
   - **Data Official**: Upload official photos and certificates
   - **Data Pembayaran**: Upload payment proof

3. Check your Google Drive:
   - Navigate to the folder you shared
   - You should see folders created automatically:
     - `Data Atlet/[kabupaten]/[cabor]/[atlet_id]/[file_type]/`
     - `Data Official/[kabupaten]/[foto|piagam]/`
     - `Data Pembayaran/[kabupaten]/`

4. Files should be accessible and publicly viewable (via shareable links)

## 🔒 Security Notes

- **Never commit the `.env` file to version control** (it's already in `.gitignore`)
- **Keep the service account key file secure**
- If the key is compromised, you can:
  1. Go to Google Cloud Console > IAM & Admin > Service Accounts
  2. Select the service account
  3. Go to Keys tab
  4. Delete the compromised key
  5. Create a new key and update your `.env` file

## 🐛 Troubleshooting

### Files not uploading to Google Drive

**Error**: "Google Drive credentials not configured"

**Solution**:
- Check that all three environment variables are set correctly in `.env`
- Ensure the private key format is correct (includes BEGIN/END markers)
- Restart the application after updating `.env`

### Permission denied errors

**Error**: "The caller does not have permission" (403)

**Solution**:
- Make sure you've shared your Google Drive folder with the service account email
- The service account should have at least "Editor" role
- Wait a few minutes for permission to propagate

### Files uploaded to local storage only

This is normal behavior if Google Drive is not configured. The system will:
1. Try to upload to Google Drive first
2. Fall back to local storage if Google Drive fails or is not configured
3. Continue to work normally

### Folder structure not created correctly

**Solution**:
- Check the server logs for errors
- Verify that the kabupaten names don't contain special characters that might affect folder names
- The system automatically sanitizes folder names

## 📊 Monitoring

To verify Google Drive integration is working:

1. Check the server console logs - you should see no warnings about "Google Drive credentials not configured"
2. Upload a test file through the application
3. Check the response - it should include:
   - `filePath`: Local file path (always present)
   - `fileId`: Google Drive file ID (if upload successful)
   - `webViewLink`: Google Drive web view link (if upload successful)

## 🔄 Migration

If you have existing files in local storage and want to migrate them to Google Drive:

1. Manually upload the files to the corresponding folders in Google Drive
2. Update the database records with the Google Drive file IDs (optional)
3. The system will continue to work with either local or Google Drive files

## 📞 Support

If you encounter issues:
1. Check the server console for error messages
2. Verify all environment variables are set correctly
3. Ensure Google Drive API is enabled in your Google Cloud project
4. Confirm folder permissions are set correctly

## 📝 File Type Support

The system supports the following file types:

**Images**:
- JPEG (`image/jpeg`)
- PNG (`image/png`)
- JPG (`image/jpg`)

**Documents**:
- PDF (`application/pdf`)

Files of other types will be rejected during upload.

## 🚀 Next Steps

After setup:
1. Test file uploads through the public dashboard
2. Verify folder structure in Google Drive
3. Check that files are accessible via the provided links
4. Monitor the system for any upload errors

Your Google Drive integration is now ready! 🎉
