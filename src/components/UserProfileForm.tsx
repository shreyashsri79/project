import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Stack,
  MenuItem,
  Alert,
  CircularProgress,
  Box,
} from '@mui/material';
import { Person, Save, Edit } from '@mui/icons-material';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';

interface UserProfile {
  name: string;
  age: string;
  bloodGroup: string;
  medicalHistory: string;
}

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const UserProfileForm: React.FC = () => {
  const { currentUser } = useAuth();
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    age: '',
    bloodGroup: '',
    medicalHistory: '',
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    loadUserProfile();
  }, [currentUser]);

  const loadUserProfile = async () => {
    if (!currentUser) return;

    setLoading(true);
    try {
      const docRef = doc(db, 'users', currentUser.uid);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data() as UserProfile;
        setProfile(data);
        setHasProfile(true);
      } else {
        setEditing(true);
      }
    } catch (error: any) {
      setError('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const docRef = doc(db, 'users', currentUser.uid);
      await setDoc(docRef, {
        ...profile,
        updatedAt: new Date().toISOString(),
      });
      
      setSuccess('Profile saved successfully!');
      setHasProfile(true);
      setEditing(false);
    } catch (error: any) {
      setError('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field: keyof UserProfile, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  if (loading) {
    return (
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="center" alignItems="center" py={4}>
            <CircularProgress />
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Person /> User Profile
          </Typography>
          {hasProfile && !editing && (
            <Button
              startIcon={<Edit />}
              onClick={() => setEditing(true)}
              variant="outlined"
              size="small"
            >
              Edit
            </Button>
          )}
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        <form onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <TextField
              fullWidth
              label="Full Name"
              value={profile.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              required
              disabled={!editing}
            />

            <TextField
              fullWidth
              label="Age"
              type="number"
              value={profile.age}
              onChange={(e) => handleInputChange('age', e.target.value)}
              required
              disabled={!editing}
              inputProps={{ min: 1, max: 120 }}
            />

            <TextField
              fullWidth
              select
              label="Blood Group"
              value={profile.bloodGroup}
              onChange={(e) => handleInputChange('bloodGroup', e.target.value)}
              required
              disabled={!editing}
            >
              {bloodGroups.map((group) => (
                <MenuItem key={group} value={group}>
                  {group}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth
              label="Medical History"
              multiline
              rows={4}
              value={profile.medicalHistory}
              onChange={(e) => handleInputChange('medicalHistory', e.target.value)}
              placeholder="Enter any relevant medical history or conditions..."
              disabled={!editing}
            />

            {editing && (
              <Box display="flex" gap={2}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={saving}
                  startIcon={saving ? <CircularProgress size={20} /> : <Save />}
                  fullWidth
                >
                  {saving ? 'Saving...' : 'Save Profile'}
                </Button>
                {hasProfile && (
                  <Button
                    variant="outlined"
                    onClick={() => {
                      setEditing(false);
                      loadUserProfile();
                    }}
                    fullWidth
                  >
                    Cancel
                  </Button>
                )}
              </Box>
            )}
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
};

export default UserProfileForm;