import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Typography,
  Button,
  Box,
  AppBar,
  Toolbar,
  IconButton,
  Alert,
  Card,
  CardContent,
  CircularProgress,
  TextField,
  Stack
} from '@mui/material';
import { Logout, AccountCircle, Replay } from '@mui/icons-material';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase/config';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

interface UserProfile {
  name: string;
  phone?: string;
  address?: string;
  // Add other profile fields here
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(auth.currentUser);
  const [profile, setProfile] = useState<UserProfile>({ name: '' });
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchUserProfile = async () => {
    if (!currentUser) return;
    setLoadingProfile(true);
    setProfileError(null);
    try {
      const docRef = doc(db, 'users', currentUser.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setProfile(docSnap.data() as UserProfile);
      } else {
        setProfile({ name: '' });
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      setProfileError('Could not load your profile. Please try again.');
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, [currentUser]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/auth');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const handleSaveProfile = async () => {
    if (!currentUser) return;
    setSaving(true);
    try {
      const docRef = doc(db, 'users', currentUser.uid);
      await setDoc(docRef, profile, { merge: true });
      setProfileError(null);
    } catch (error) {
      console.error('Failed to save profile:', error);
      setProfileError('Failed to save your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const renderProfileSection = () => {
    if (loadingProfile) {
      return (
        <Card>
          <CardContent sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
            <Typography sx={{ ml: 2 }}>Loading Profile...</Typography>
          </CardContent>
        </Card>
      );
    }

    return (
      <Card>
        <CardContent>
          {profileError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {profileError}
              <Button size="small" startIcon={<Replay />} onClick={fetchUserProfile}>
                Retry
              </Button>
            </Alert>
          )}

          <Stack spacing={2}>
            <TextField
              label="Name"
              fullWidth
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />
            <TextField
              label="Phone"
              fullWidth
              value={profile.phone || ''}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            />
            <TextField
              label="Address"
              fullWidth
              value={profile.address || ''}
              onChange={(e) => setProfile({ ...profile, address: e.target.value })}
            />
            <Button
              variant="contained"
              onClick={handleSaveProfile}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </Button>
          </Stack>
        </CardContent>
      </Card>
    );
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static" elevation={0}>
        <Toolbar>
          <IconButton size="large" edge="start" color="inherit" sx={{ mr: 2 }}>
            <AccountCircle />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Mini Digilocker Dashboard
          </Typography>
          <Typography variant="body2" sx={{ mr: 2, opacity: 0.9 }}>
            {currentUser?.email}
          </Typography>
          <Button color="inherit" startIcon={<Logout />} onClick={handleLogout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" sx={{ mb: 4, color: 'primary.main', textAlign: 'center' }}>
          Welcome, {profile.name || currentUser?.email || 'User'}!
        </Typography>

        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            {renderProfileSection()}
          </Grid>
          <Grid item xs={12} md={6}>
            {/* Keep your document upload component */}
            {/* <DocumentUpload /> */}
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Dashboard;
