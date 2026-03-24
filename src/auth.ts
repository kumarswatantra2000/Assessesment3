import { API_BASE_URL } from './api';

export interface User {
  name: string;
  email: string;
  picture: string;
}

let currentUser: User | null = null;

function updateUI(onUserChange: (user: User | null) => void) {
  const authContainer = document.getElementById('auth-container');
  const userInfo = document.getElementById('user-info');
  const btnLogout = document.getElementById('btn-logout');
  const btnDemoLogin = document.getElementById('btn-demo-login');
  const gIdSignin = document.querySelector('.g_id_signin');

  if (currentUser) {
    gIdSignin?.classList.add('d-none');
    btnDemoLogin?.classList.add('d-none');
    btnLogout?.classList.remove('d-none');
    userInfo?.classList.remove('d-none');
    if (userInfo) userInfo.textContent = `Welcome, ${currentUser.name}`;
  } else {
    gIdSignin?.classList.remove('d-none');
    btnDemoLogin?.classList.remove('d-none');
    btnLogout?.classList.add('d-none');
    userInfo?.classList.add('d-none');
  }
  onUserChange(currentUser);
}

export function initAuth(onUserChange: (user: User | null) => void) {
  const btnLogout = document.getElementById('btn-logout');
  const btnDemoLogin = document.getElementById('btn-demo-login');

  btnDemoLogin?.addEventListener('click', () => {
    // Mock Demo Login
    const mockToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJkZW1vQGV4YW1wbGUuY29tIiwibmFtZSI6IkRlbW8gVXNlciJ9.mock_signature";
    localStorage.setItem('auth_token', mockToken);
    currentUser = {
      name: "Demo User",
      email: "demo@example.com",
      picture: ""
    };
    updateUI(onUserChange);
  });

  btnLogout?.addEventListener('click', () => {
    currentUser = null;
    localStorage.removeItem('auth_token');
    updateUI(onUserChange);
  });

  // Make onSignIn available globally
  (window as any).handleGoogleSignIn = async (googleUser: any) => {
    const id_token = googleUser.credential;
    try {
      const response = await fetch(`${API_BASE_URL}/auth/google`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token: id_token }),
      });

      if (!response.ok) {
        throw new Error('Failed to authenticate with backend');
      }

      const { access_token } = await response.json();
      localStorage.setItem('auth_token', access_token);

      // Decode the user info from the Google token
      const payload = JSON.parse(atob(id_token.split('.')[1]));
      currentUser = {
        name: payload.name,
        email: payload.email,
        picture: payload.picture,
      };

      updateUI(onUserChange);
    } catch (error) {
      console.error('Authentication error:', error);
    }
  };

  // Initial UI update
  const token = localStorage.getItem('auth_token');
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      // This is not a secure way to get user info, but it works for this demo
      // In a real app, you would have an endpoint to get user info from the token
      currentUser = {
        name: "User", // Name is not in our JWT
        email: payload.sub,
        picture: "",
      };
    } catch (e) {
        console.error("Failed to parse token", e);
        localStorage.removeItem('auth_token');
    }

  }
  updateUI(onUserChange);
}

export function isAuthenticated(): boolean {
  return !!localStorage.getItem('auth_token');
}
