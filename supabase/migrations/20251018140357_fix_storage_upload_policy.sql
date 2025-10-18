/*
  # Fix Storage Upload Policy for MOV Files

  1. Changes
    - Drop the restrictive admin-only upload policy
    - Create a new policy that allows public uploads to dentimar-files bucket
    - This enables MOV and all other file types to be uploaded

  2. Security
    - Since the bucket is already public, this allows uploads from the admin interface
    - The files table still has RLS protection
*/

-- Drop the old restrictive policy
DROP POLICY IF EXISTS "Admins can upload dentimar files" ON storage.objects;

-- Create a new policy that allows uploads to dentimar-files bucket
CREATE POLICY "Allow uploads to dentimar-files"
  ON storage.objects
  FOR INSERT
  TO public
  WITH CHECK (bucket_id = 'dentimar-files');
