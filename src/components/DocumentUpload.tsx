import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  IconButton,
  Alert,
  LinearProgress,
  Box,
  Paper,
} from '@mui/material';
import { CloudUpload, PictureAsPdf, Download, Delete } from '@mui/icons-material';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject, listAll } from 'firebase/storage';
import { storage } from '../firebase/config';
import { useAuth } from '../context/AuthContext';

interface UploadedFile {
  name: string;
  downloadURL: string;
  path: string;
  uploadedAt: Date;
}

const DocumentUpload: React.FC = () => {
  const { currentUser } = useAuth();
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadUserFiles();
  }, [currentUser]);

  const loadUserFiles = async () => {
    if (!currentUser) return;

    try {
      const userFolderRef = ref(storage, `documents/${currentUser.uid}`);
      const result = await listAll(userFolderRef);
      
      const filePromises = result.items.map(async (itemRef) => {
        const downloadURL = await getDownloadURL(itemRef);
        return {
          name: itemRef.name,
          downloadURL,
          path: itemRef.fullPath,
          uploadedAt: new Date(), // In production, you'd store this metadata in Firestore
        };
      });

      const uploadedFiles = await Promise.all(filePromises);
      setFiles(uploadedFiles);
    } catch (error) {
      console.error('Error loading files:', error);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !currentUser) return;

    // Validate file type
    if (file.type !== 'application/pdf') {
      setError('Only PDF files are allowed');
      return;
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    setUploading(true);
    setError('');
    setSuccess('');
    setUploadProgress(0);

    const fileName = `${Date.now()}_${file.name}`;
    const storageRef = ref(storage, `documents/${currentUser.uid}/${fileName}`);

    try {
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(progress);
        },
        (error) => {
          setError('Upload failed: ' + error.message);
          setUploading(false);
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          
          const newFile: UploadedFile = {
            name: fileName,
            downloadURL,
            path: uploadTask.snapshot.ref.fullPath,
            uploadedAt: new Date(),
          };
          
          setFiles(prev => [...prev, newFile]);
          setSuccess('File uploaded successfully!');
          setUploading(false);
          setUploadProgress(0);
          
          // Reset file input
          event.target.value = '';
        }
      );
    } catch (error: any) {
      setError('Upload failed: ' + error.message);
      setUploading(false);
    }
  };

  const handleDownload = (downloadURL: string, fileName: string) => {
    const link = document.createElement('a');
    link.href = downloadURL;
    link.download = fileName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = async (filePath: string, fileName: string) => {
    if (!confirm(`Are you sure you want to delete ${fileName}?`)) return;

    try {
      const fileRef = ref(storage, filePath);
      await deleteObject(fileRef);
      setFiles(prev => prev.filter(file => file.path !== filePath));
      setSuccess('File deleted successfully!');
    } catch (error: any) {
      setError('Failed to delete file: ' + error.message);
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
          <CloudUpload /> Documents
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        <Paper
          sx={{
            p: 3,
            border: '2px dashed',
            borderColor: 'primary.main',
            borderRadius: 2,
            textAlign: 'center',
            mb: 3,
            backgroundColor: 'rgba(76, 175, 80, 0.05)',
          }}
        >
          <input
            accept="application/pdf"
            style={{ display: 'none' }}
            id="pdf-upload"
            type="file"
            onChange={handleFileUpload}
            disabled={uploading}
          />
          <label htmlFor="pdf-upload">
            <Button
              variant="contained"
              component="span"
              startIcon={<CloudUpload />}
              disabled={uploading}
              size="large"
            >
              {uploading ? 'Uploading...' : 'Upload PDF'}
            </Button>
          </label>
          <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
            Only PDF files up to 10MB are allowed
          </Typography>
        </Paper>

        {uploading && (
          <Box sx={{ mb: 3 }}>
            <LinearProgress variant="determinate" value={uploadProgress} />
            <Typography variant="body2" align="center" sx={{ mt: 1 }}>
              {Math.round(uploadProgress)}% uploaded
            </Typography>
          </Box>
        )}

        {files.length > 0 && (
          <>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Uploaded Documents ({files.length})
            </Typography>
            <List>
              {files.map((file, index) => (
                <ListItem key={index} divider>
                  <ListItemIcon>
                    <PictureAsPdf color="error" />
                  </ListItemIcon>
                  <ListItemText
                    primary={file.name}
                    secondary={`Uploaded: ${file.uploadedAt.toLocaleDateString()}`}
                  />
                  <ListItemSecondaryAction>
                    <IconButton
                      onClick={() => handleDownload(file.downloadURL, file.name)}
                      color="primary"
                    >
                      <Download />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDelete(file.path, file.name)}
                      color="error"
                    >
                      <Delete />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          </>
        )}

        {files.length === 0 && !uploading && (
          <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 2 }}>
            No documents uploaded yet. Upload your first PDF above.
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default DocumentUpload;