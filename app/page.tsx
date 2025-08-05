'use client';

import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { Mail, Lock, User, LogIn, UserPlus, LogOut, CheckCircle, XCircle } from 'lucide-react';

// --- API Configuration ---
// IMPORTANT: Ensure this matches the port your Node.js server is running on
const API_URL = 'http://localhost:3001';

// --- Component Interfaces and Types ---
interface FormData {
  name?: string;
  email: string;
  password: string;
}

interface FormProps {
  handleSubmit: (event: FormEvent, formData: FormData) => void;
}

// --- Main App Component ---
function App() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [user, setUser] = useState<{ id: string; name: string; email: string } | null>(null);
  const [authStatus, setAuthStatus] = useState<'loading' | 'authenticated' | 'unauthenticated'>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    // Check for a token in local storage on initial load
    const token = localStorage.getItem('token');
    if (token) {
      // If a token exists, try to get the user's profile to verify the session
      fetchUserProfile(token);
    } else {
      setAuthStatus('unauthenticated');
    }
  }, []);

  const fetchUserProfile = async (token: string) => {
    try {
      const response = await fetch(`${API_URL}/user/profile`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setAuthStatus('authenticated');
      } else {
        // Token is invalid or expired
        localStorage.removeItem('token');
        setUser(null);
        setAuthStatus('unauthenticated');
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
      localStorage.removeItem('token');
      setUser(null);
      setAuthStatus('unauthenticated');
    }
  };

  // Function to handle Sign Up
  const handleSignUp = async (event: FormEvent, formData: FormData) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`${API_URL}/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage("Account created successfully! Please sign in.");
        setIsSignUp(false); // Switch to login form after successful signup
      } else {
        setErrorMessage(data.message || 'Failed to create account.');
      }
    } catch (error) {
      console.error("Sign up error:", error);
      setErrorMessage("Failed to connect to the server. Please check your API.");
    }
  };

  // Function to handle Sign In
  const handleSignIn = async (event: FormEvent, formData: FormData) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: formData.email, password: formData.password }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token); // Store the JWT
        setUser(data.user);
        setAuthStatus('authenticated');
        setSuccessMessage("Signed in successfully!");
      } else {
        setErrorMessage(data.message || 'Failed to sign in. Please check your credentials.');
      }
    } catch (error) {
      console.error("Sign in error:", error);
      setErrorMessage("Failed to connect to the server. Please check your API.");
    }
  };

  // Function to handle Sign Out
  const handleSignOut = () => {
    localStorage.removeItem('token');
    setUser(null);
    setAuthStatus('unauthenticated');
    setSuccessMessage("Signed out successfully.");
  };

  // --- UI Components ---
  const Message = ({ type, message }: { type: 'success' | 'error', message: string }) => (
    <div className={`flex items-center justify-center p-4 mt-4 rounded-md ${type === 'success' ? 'bg-emerald-600/20 text-emerald-300' : 'bg-red-600/20 text-red-300'} transition-opacity duration-300`}>
      {type === 'success' ? <CheckCircle className="h-5 w-5 mr-2" /> : <XCircle className="h-5 w-5 mr-2" />}
      <span>{message}</span>
    </div>
  );

  const Dashboard = () => (
    <div className="flex flex-col items-center justify-center space-y-8 text-white text-center">
      <h2 className="text-4xl font-bold">Welcome, {user?.name || 'User'}!</h2>
      <p className="text-zinc-400">Your user ID is: <br/> <span className="font-mono text-xs md:text-sm bg-zinc-700 p-2 rounded-md break-all">{user?.id}</span></p>
      <button
        onClick={handleSignOut}
        className="flex items-center justify-center space-x-2 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 transition-all duration-300 ease-in-out"
      >
        <LogOut className="h-5 w-5" />
        <span>Sign Out</span>
      </button>
    </div>
  );

  // Sign In Form component with TypeScript props
  const SignInForm: React.FC<FormProps> = ({ handleSubmit }) => {
    const [formData, setFormData] = useState<Omit<FormData, 'name'>>({ email: '', password: '' });
    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setFormData({ ...formData, [name]: value });
    };
    return (
      <form className="space-y-6" onSubmit={(e) => handleSubmit(e, formData)}>
        <div>
          <label htmlFor="email" className="block text-sm font-medium leading-6 text-zinc-300">Email address</label>
          <div className="relative mt-2">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"><Mail className="h-5 w-5 text-zinc-500" /></div>
            <input id="email" name="email" type="email" autoComplete="email" required className="block w-full rounded-md border-0 bg-zinc-700 py-2 pl-10 pr-3 text-white shadow-sm ring-1 ring-inset ring-zinc-600 placeholder:text-zinc-500 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm sm:leading-6" placeholder="you@example.com" value={formData.email} onChange={handleChange} />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="block text-sm font-medium leading-6 text-zinc-300">Password</label>
            <div className="text-sm"><a href="#" className="font-semibold text-indigo-400 hover:text-indigo-300">Forgot password?</a></div>
          </div>
          <div className="relative mt-2">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"><Lock className="h-5 w-5 text-zinc-500" /></div>
            <input id="password" name="password" type="password" autoComplete="current-password" required className="block w-full rounded-md border-0 bg-zinc-700 py-2 pl-10 pr-3 text-white shadow-sm ring-1 ring-inset ring-zinc-600 placeholder:text-zinc-500 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm sm:leading-6" placeholder="********" value={formData.password} onChange={handleChange} />
          </div>
        </div>
        <div>
          <button type="submit" className="flex w-full items-center justify-center space-x-2 rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-all duration-300 ease-in-out">
            <LogIn className="h-5 w-5" />
            <span>Sign In</span>
          </button>
        </div>
      </form>
    );
  };

  // Sign Up Form component with TypeScript props
  const SignUpForm: React.FC<FormProps> = ({ handleSubmit }) => {
    const [formData, setFormData] = useState<FormData>({ name: '', email: '', password: '' });
    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setFormData({ ...formData, [name]: value });
    };
    return (
      <form className="space-y-6" onSubmit={(e) => handleSubmit(e, formData)}>
        <div>
          <label htmlFor="name" className="block text-sm font-medium leading-6 text-zinc-300">Full Name</label>
          <div className="relative mt-2">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"><User className="h-5 w-5 text-zinc-500" /></div>
            <input id="name" name="name" type="text" autoComplete="name" required className="block w-full rounded-md border-0 bg-zinc-700 py-2 pl-10 pr-3 text-white shadow-sm ring-1 ring-inset ring-zinc-600 placeholder:text-zinc-500 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm sm:leading-6" placeholder="John Doe" value={formData.name} onChange={handleChange} />
          </div>
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium leading-6 text-zinc-300">Email address</label>
          <div className="relative mt-2">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"><Mail className="h-5 w-5 text-zinc-500" /></div>
            <input id="email" name="email" type="email" autoComplete="email" required className="block w-full rounded-md border-0 bg-zinc-700 py-2 pl-10 pr-3 text-white shadow-sm ring-1 ring-inset ring-zinc-600 placeholder:text-zinc-500 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm sm:leading-6" placeholder="you@example.com" value={formData.email} onChange={handleChange} />
          </div>
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium leading-6 text-zinc-300">Password</label>
          <div className="relative mt-2">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"><Lock className="h-5 w-5 text-zinc-500" /></div>
            <input id="password" name="password" type="password" autoComplete="new-password" required className="block w-full rounded-md border-0 bg-zinc-700 py-2 pl-10 pr-3 text-white shadow-sm ring-1 ring-inset ring-zinc-600 placeholder:text-zinc-500 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm sm:leading-6" placeholder="********" value={formData.password} onChange={handleChange} />
          </div>
        </div>
        <div>
          <button type="submit" className="flex w-full items-center justify-center space-x-2 rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-all duration-300 ease-in-out">
            <UserPlus className="h-5 w-5" />
            <span>Create Account</span>
          </button>
        </div>
      </form>
    );
  };

  // --- Main Render Logic ---
  if (authStatus === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-900 p-4 text-white">
        <div className="animate-spin h-8 w-8 rounded-full border-4 border-cyan-400 border-t-transparent"></div>
        <span className="ml-4">Loading...</span>
      </div>
    );
  }

  // If user is authenticated, show the dashboard.
  if (authStatus === 'authenticated') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-900 p-4">
        <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-zinc-800 p-8 shadow-2xl transition-all duration-300 ease-in-out sm:p-10 md:p-12">
          {errorMessage && <Message type="error" message={errorMessage} />}
          {successMessage && <Message type="success" message={successMessage} />}
          <Dashboard />
        </div>
      </div>
    );
  }

  // If not authenticated, show the login/signup forms.
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-900 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-zinc-800 p-8 shadow-2xl transition-all duration-300 ease-in-out sm:p-10 md:p-12">
        <div className="flex flex-col items-center justify-center">
          <div className="flex items-center space-x-2 text-white">
            <span className="h-2 w-2 rounded-full bg-cyan-400"></span>
            <span className="h-2 w-2 rounded-full bg-indigo-400"></span>
            <span className="h-2 w-2 rounded-full bg-fuchsia-400"></span>
          </div>
          <h2 className="mt-4 text-center text-3xl font-bold tracking-tight text-white transition-opacity duration-500 ease-in-out md:text-4xl">
            {isSignUp ? 'Create an Account' : 'Welcome Back!'}
          </h2>
          <p className="mt-2 text-center text-sm text-zinc-400">
            {isSignUp ? 'Join us and start your journey.' : 'Please enter your details to sign in.'}
          </p>
        </div>

        {errorMessage && <Message type="error" message={errorMessage} />}
        {successMessage && <Message type="success" message={successMessage} />}

        <div className="mt-8">
          {isSignUp ? (
            <SignUpForm handleSubmit={handleSignUp} />
          ) : (
            <SignInForm handleSubmit={handleSignIn} />
          )}
        </div>

        <p className="mt-8 text-center text-sm text-zinc-400">
          {isSignUp ? (
            <>
              Already have an account?{' '}
              <button
                onClick={() => setIsSignUp(false)}
                className="font-semibold leading-6 text-indigo-400 hover:text-indigo-300"
              >
                Sign In
              </button>
            </>
          ) : (
            <>
              Don't have an account?{' '}
              <button
                onClick={() => setIsSignUp(true)}
                className="font-semibold leading-6 text-indigo-400 hover:text-indigo-300"
              >
                Sign Up
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

export default App;
