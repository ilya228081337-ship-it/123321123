import { useRef, useState, useEffect } from 'react';
import { Camera, LogIn, Loader2, CheckCircle } from 'lucide-react';
import { detectFace, loadModels, compareFaces, isFaceMatch } from '../lib/faceRecognition';
import { supabase, FaceDescriptor } from '../lib/supabase';

interface LoginProps {
  onSuccess: (username: string) => void;
  onCancel: () => void;
}

export function Login({ onSuccess, onCancel }: LoginProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [authenticating, setAuthenticating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [matchFound, setMatchFound] = useState(false);

  useEffect(() => {
    initCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  async function initCamera() {
    try {
      setError(null);
      await loadModels();

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
      }

      setLoading(false);
    } catch (err) {
      setError('Failed to access camera. Please grant camera permissions.');
      setLoading(false);
    }
  }

  async function handleLogin() {
    if (!videoRef.current) {
      setError('Camera not ready');
      return;
    }

    setAuthenticating(true);
    setError(null);
    setMatchFound(false);

    try {
      const descriptor = await detectFace(videoRef.current);

      if (!descriptor) {
        setError('No face detected. Please ensure your face is clearly visible.');
        setAuthenticating(false);
        return;
      }

      const { data: allDescriptors, error: fetchError } = await supabase
        .from('face_descriptors')
        .select('*, users(username)');

      if (fetchError) throw fetchError;

      if (!allDescriptors || allDescriptors.length === 0) {
        setError('No registered users found. Please register first.');
        setAuthenticating(false);
        return;
      }

      let bestMatch: { username: string; distance: number } | null = null;

      for (const record of allDescriptors as (FaceDescriptor & { users: { username: string } })[]) {
        const distance = compareFaces(descriptor, record.descriptor);

        if (isFaceMatch(distance)) {
          if (!bestMatch || distance < bestMatch.distance) {
            bestMatch = {
              username: record.users.username,
              distance,
            };
          }
        }
      }

      if (bestMatch) {
        setMatchFound(true);
        setTimeout(() => {
          onSuccess(bestMatch.username);
        }, 1500);
      } else {
        setError('Face not recognized. Please try again or register.');
        setAuthenticating(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
      setAuthenticating(false);
    }
  }

  return (
    <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8">
      <div className="flex items-center gap-3 mb-6">
        <LogIn className="w-8 h-8 text-green-600" />
        <h2 className="text-3xl font-bold text-gray-800">Face Authentication</h2>
      </div>

      <div className="space-y-6">
        <div className="relative bg-gray-900 rounded-lg overflow-hidden">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
              <Loader2 className="w-8 h-8 text-white animate-spin" />
            </div>
          )}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-auto"
          />

          <div className="absolute top-4 left-4 bg-black bg-opacity-50 px-3 py-2 rounded-lg flex items-center gap-2">
            <Camera className="w-5 h-5 text-white" />
            <span className="text-white text-sm font-medium">Live Camera</span>
          </div>

          {matchFound && (
            <div className="absolute inset-0 flex items-center justify-center bg-green-600 bg-opacity-90">
              <div className="text-center">
                <CheckCircle className="w-16 h-16 text-white mx-auto mb-2" />
                <p className="text-white text-2xl font-bold">Face Matched!</p>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        <div className="flex gap-4">
          <button
            onClick={handleLogin}
            disabled={authenticating || loading}
            className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {authenticating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Authenticating...
              </>
            ) : (
              'Authenticate with Face'
            )}
          </button>

          <button
            onClick={onCancel}
            disabled={authenticating}
            className="px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Cancel
          </button>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-800 text-sm">
            <strong>Security info:</strong> Your face data is securely stored and never shared. Each authentication is verified in real-time.
          </p>
        </div>
      </div>
    </div>
  );
}
