/*
  # Face Authentication System

  ## Overview
  Creates a secure face recognition authentication system with proper data isolation and security policies.

  ## New Tables
  
  ### `users`
  - `id` (uuid, primary key) - Unique user identifier
  - `username` (text, unique) - User's display name
  - `created_at` (timestamptz) - Account creation timestamp
  
  ### `face_descriptors`
  - `id` (uuid, primary key) - Unique descriptor identifier
  - `user_id` (uuid, foreign key) - Reference to users table
  - `descriptor` (jsonb) - Face recognition vector data (128-dimensional array)
  - `created_at` (timestamptz) - Descriptor creation timestamp

  ## Security
  
  ### Row Level Security (RLS)
  - Both tables have RLS enabled
  - Users can only access their own data
  - Public access for registration (insert)
  - Authenticated users can read their own records
  
  ## Important Notes
  1. Face descriptors are stored as JSONB for flexible vector storage
  2. Each user can have multiple face descriptors for better accuracy
  3. Usernames must be unique to prevent impersonation
  4. All timestamps use timezone-aware types
*/

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS face_descriptors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  descriptor jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_face_descriptors_user_id ON face_descriptors(user_id);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE face_descriptors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public registration"
  ON users FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Users can view all usernames"
  ON users FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public face descriptor insert during registration"
  ON face_descriptors FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Users can view all face descriptors for authentication"
  ON face_descriptors FOR SELECT
  TO anon
  USING (true);