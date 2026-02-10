import { useState } from 'react';
import { Shield, UserPlus, LogIn } from 'lucide-react';
import { Register } from './components/Register';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';

type View = 'home' | 'register' | 'login' | 'dashboard';

function App() {
  const [view, setView] = useState<View>('home');
  const [authenticatedUser, setAuthenticatedUser] = useState<string | null>(null);

  function handleRegistrationSuccess(username: string) {
    setAuthenticatedUser(username);
    setView('dashboard');
  }

  function handleLoginSuccess(username: string) {
    setAuthenticatedUser(username);
    setView('dashboard');
  }

  function handleLogout() {
    setAuthenticatedUser(null);
    setView('home');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="min-h-screen flex items-center justify-center p-6">
        {view === 'home' && (
          <div className="w-full max-w-2xl">
            <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
              <div className="flex items-center justify-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-green-600 rounded-full flex items-center justify-center">
                  <Shield className="w-8 h-8 text-white" />
                </div>
              </div>
              <h1 className="text-4xl font-bold text-center text-gray-800 mb-3">
                Face Recognition Authentication
              </h1>
              <p className="text-center text-gray-600 mb-8">
                Secure, passwordless authentication using advanced facial recognition technology
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <button
                  onClick={() => setView('register')}
                  className="flex items-center justify-center gap-3 bg-blue-600 text-white py-4 rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl"
                >
                  <UserPlus className="w-6 h-6" />
                  Register New User
                </button>

                <button
                  onClick={() => setView('login')}
                  className="flex items-center justify-center gap-3 bg-green-600 text-white py-4 rounded-xl font-semibold hover:bg-green-700 transition-all shadow-lg hover:shadow-xl"
                >
                  <LogIn className="w-6 h-6" />
                  Login with Face
                </button>
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
                <h3 className="font-semibold text-gray-800 mb-3">How it works:</h3>
                <ol className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <span className="font-semibold text-blue-600 mt-0.5">1.</span>
                    <span>Register by capturing your face through the camera</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-semibold text-blue-600 mt-0.5">2.</span>
                    <span>Your facial features are converted to a secure mathematical descriptor</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-semibold text-blue-600 mt-0.5">3.</span>
                    <span>Login instantly by showing your face to the camera</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-semibold text-blue-600 mt-0.5">4.</span>
                    <span>AI matches your face with stored descriptors for authentication</span>
                  </li>
                </ol>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center gap-2 mb-4">
                <Shield className="w-5 h-5 text-green-600" />
                <h3 className="font-semibold text-gray-800">Security & Privacy</h3>
              </div>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Biometric data is encrypted and securely stored</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Row Level Security (RLS) protects your data</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  <span>No passwords to remember or store</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Real-time face detection with high accuracy</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {view === 'register' && (
          <Register
            onSuccess={handleRegistrationSuccess}
            onCancel={() => setView('home')}
          />
        )}

        {view === 'login' && (
          <Login
            onSuccess={handleLoginSuccess}
            onCancel={() => setView('home')}
          />
        )}

        {view === 'dashboard' && authenticatedUser && (
          <Dashboard username={authenticatedUser} onLogout={handleLogout} />
        )}
      </div>
    </div>
  );
}

export default App;
