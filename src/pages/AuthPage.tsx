import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  Button,
  Stack,
  TextField,
  Link,
} from '@mui/material';
import { LockOpen } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase/config';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';

const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  const handleAuthAction = async () => {
    if (!email || !password) {
      setError('Email and password are required');
      return;
    }
    setError('');

    if (isSignUp) {
      // Sign Up logic
      try {
        // Check if user already exists
        const userQuery = query(collection(db, 'users'), where('email', '==', email));
        const querySnapshot = await getDocs(userQuery);
        if (!querySnapshot.empty) {
          setError('User with this email already exists.');
          return;
        }
        // Add new user
        await addDoc(collection(db, 'users'), {
          email,
          password,
        });
        navigate('/dashboard');
      } catch (err) {
        setError('Failed to create account.');
      }
    } else {
      // Login logic
      try {
        const userQuery = query(
          collection(db, 'users'),
          where('email', '==', email),
          where('password', '==', password)
        );
        const querySnapshot = await getDocs(userQuery);
        if (querySnapshot.empty) {
          setError('Invalid email or password.');
        } else {
          navigate('/dashboard');
        }
      } catch (err) {
        setError('Failed to log in.');
      }
    }
  };

  return (
    <Container maxWidth="md" sx={{ minHeight: '100vh', py: 4, display: 'flex', alignItems: 'center' }}>
      <Paper elevation={0} sx={{ width: '100%', maxWidth: 500, mx: 'auto', p: 3 }}>
        <Stack spacing={3} alignItems="center">
          <Typography variant="h4" align="center" sx={{ color: 'primary.main' }}>
            Mini Digilocker
          </Typography>
          <Typography variant="h5" align="center">
            {isSignUp ? 'Create Account' : 'Login'}
          </Typography>
          <TextField
            label="Email"
            variant="outlined"
            fullWidth
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            label="Password"
            variant="outlined"
            type="password"
            fullWidth
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && (
            <Typography color="error" variant="body2" align="center">
              {error}
            </Typography>
          )}
          <Button
            variant="contained"
            size="large"
            fullWidth
            onClick={handleAuthAction}
            startIcon={<LockOpen />}
          >
            {isSignUp ? 'Sign Up' : 'Login'}
          </Button>
          <Link
            component="button"
            variant="body2"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
          >
            {isSignUp ? 'Already have an account? Login' : "Don't have an account? Sign Up"}
          </Link>
        </Stack>
      </Paper>
    </Container>
  );
};

export default AuthPage;