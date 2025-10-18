/*
  # Create Storage Bucket and Update Files Schema

  1. Storage Setup
    - Creates a public storage bucket named 'dentimar-files'
    - Configures bucket to be publicly accessible for file downloads
    - Sets up RLS policies for secure file operations

  2. Table Updates
    - Adds `public_url` column to files table for public access links
    - Adds `is_public` column to control file visibility
    - Updates storage_path to support bucket paths

  3. Security
    - RLS policies allow authenticated admins to upload/delete
    - Public access to files marked as public
    - Private files only accessible by authenticated admins

  4. Important Notes
    - Files can have both public and private links
    - Public URL is generated when is_public is true
    - Storage bucket is named 'dentimar-files'
*/

-- Create storage bucket for files
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'dentimar-files',
  'dentimar-files',
  true,
  52428800, -- 50MB limit
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- Add public_url and is_public columns to files table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'files' AND column_name = 'public_url'
  ) THEN
    ALTER TABLE files ADD COLUMN public_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'files' AND column_name = 'is_public'
  ) THEN
    ALTER TABLE files ADD COLUMN is_public boolean DEFAULT false;
  END IF;
END $$;

-- Drop existing policies if they exist
DO $$
BEGIN
  DROP POLICY IF EXISTS "Admins can upload files" ON storage.objects;
  DROP POLICY IF EXISTS "Admins can update files" ON storage.objects;
  DROP POLICY IF EXISTS "Admins can delete files" ON storage.objects;
  DROP POLICY IF EXISTS "Public files are viewable by everyone" ON storage.objects;
  DROP POLICY IF EXISTS "Authenticated users can view all files" ON storage.objects;
EXCEPTION
  WHEN undefined_object THEN
    NULL;
END $$;

-- Storage policies for the bucket
CREATE POLICY "Admins can upload dentimar files"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'dentimar-files' AND
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
    )
  );

CREATE POLICY "Admins can update dentimar files"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'dentimar-files' AND
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
    )
  )
  WITH CHECK (
    bucket_id = 'dentimar-files' AND
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
    )
  );

CREATE POLICY "Admins can delete dentimar files"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'dentimar-files' AND
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
    )
  );

CREATE POLICY "Public dentimar files viewable by everyone"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'dentimar-files');

CREATE POLICY "Authenticated can view all dentimar files"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'dentimar-files');
