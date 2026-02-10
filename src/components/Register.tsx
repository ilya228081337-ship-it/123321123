import { useRef, useState, useEffect } from 'react';
import { Camera, UserPlus, Loader2 } from 'lucide-react';
import { detectFace, loadModels } from '../lib/faceRecognition';
import { supabase } from '../lib/supabase';

interface RegisterProps {
  onSuccess: (username: string) => void;
  onCancel: () => void;
}

export function Register({ onSuccess, onCancel }: RegisterProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [username, setUsername] = useState('');
  const [capturing, setCapturing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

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

  async function handleRegister() {
    if (!username.trim()) {
      setError('Please enter a username');
      return;
    }

    if (!videoRef.current) {
      setError('Camera not ready');
      return;
    }

    setCapturing(true);
    setError(null);

    try {
      const descriptor = await detectFace(videoRef.current);

      if (!descriptor) {
        setError('No face detected. Please ensure your face is clearly visible.');
        setCapturing(false);
        return;
      }

      const { data: existingUser, error: checkError } = await supabase
        .from('users')
        .select('id')
        .eq('username', username.trim())
        .maybeSingle();

      if (checkError) throw checkError;

      if (existingUser) {
        setError('Username already exists. Please choose another.');
        setCapturing(false);
        return;
      }

      const { data: userData, error: userError } = await supabase
        .from('users')
        .insert([{ username: username.trim() }])
        .select()
        .single();

      if (userError) throw userError;

      const { error: descriptorError } = await supabase
        .from('face_descriptors')
        .insert([
          {
            user_id: userData.id,
            descriptor: Array.from(descriptor),
          },
        ]);

      if (descriptorError) throw descriptorError;

      if (canvasRef.current && videoRef.current) {
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        if (context) {
          canvas.width = videoRef.current.videoWidth;
          canvas.height = videoRef.current.videoHeight;
          context.drawImage(videoRef.current, 0, 0);
        }
      }

      setTimeout(() => {
        onSuccess(username.trim());
      }, 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
      setCapturing(false);
    }
  }

  return (
    <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8">
      <div className="flex items-center gap-3 mb-6">
        <UserPlus className="w-8 h-8 text-blue-600" />
        <h2 className="text-3xl font-bold text-gray-800">Register New User</h2>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Username
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter your username"
            disabled={capturing}
          />
        </div>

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
          <canvas ref={canvasRef} className="hidden" />

          <div className="absolute top-4 left-4 bg-black bg-opacity-50 px-3 py-2 rounded-lg flex items-center gap-2">
            <Camera className="w-5 h-5 text-white" />
            <span className="text-white text-sm font-medium">Live Camera</span>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        <div className="flex gap-4">
          <button
            onClick={handleRegister}
            disabled={capturing || loading}
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {capturing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing...
              </>
            ) : (
              'Capture & Register'
            )}
          </button>

          <button
            onClick={onCancel}
            disabled={capturing}
            className="px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Cancel
          </button>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-blue-800 text-sm">
            <strong>Security tip:</strong> Ensure good lighting and face the camera directly for best results.
          </p>
        </div>
      </div>
    </div>
  );
}
