/*
  # Create Service Card Images Table

  ## Overview
  Creates a table to manage image assignments for the 6 service cards displayed 
  on the home page. This allows admins to dynamically control which images from 
  the file management system appear on each service card.

  ## New Table

  ### service_card_images
  Maps service cards to their display images from the files table
  - `id` (uuid, primary key) - Unique identifier
  - `service_slug` (text, unique) - Service identifier (e.g., 'general-dentistry')
  - `file_id` (uuid, foreign key) - References files table for the image
  - `is_active` (boolean) - Whether this assignment is active
  - `display_order` (integer) - Order for potential future multi-image support
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security (RLS Policies)

  ### service_card_images
  - Public (anon + authenticated) can view active service card images
  - Only admins can insert, update, or delete service card image assignments
  - Ensures service cards are publicly viewable while maintaining admin control

  ## Important Notes
  1. service_slug must match the route slugs used in the application
  2. Only active images will be displayed on the public website
  3. file_id must reference a public, active file from the files table
  4. Unique constraint on service_slug ensures one primary image per service
  5. Updated_at automatically updates via trigger
*/

-- Create service_card_images table
CREATE TABLE IF NOT EXISTS service_card_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_slug text UNIQUE NOT NULL CHECK (service_slug IN (
    'general-dentistry',
    'cosmetic-dentistry',
    'dental-implants',
    'pediatric-care',
    'orthodontics',
    'emergency-care'
  )),
  file_id uuid REFERENCES files(id) ON DELETE SET NULL,
  is_active boolean DEFAULT true,
  display_order integer DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE service_card_images ENABLE ROW LEVEL SECURITY;

-- Public can view active service card images
CREATE POLICY "Public can view active service card images"
  ON service_card_images FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Admins can view all service card images
CREATE POLICY "Admins can view all service card images"
  ON service_card_images FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
    )
  );

-- Admins can insert service card images
CREATE POLICY "Admins can insert service card images"
  ON service_card_images FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
    )
  );

-- Admins can update service card images
CREATE POLICY "Admins can update service card images"
  ON service_card_images FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
    )
  );

-- Admins can delete service card images
CREATE POLICY "Admins can delete service card images"
  ON service_card_images FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
    )
  );

-- Create index for efficient lookups
CREATE INDEX IF NOT EXISTS idx_service_card_images_slug ON service_card_images(service_slug);
CREATE INDEX IF NOT EXISTS idx_service_card_images_file_id ON service_card_images(file_id);
CREATE INDEX IF NOT EXISTS idx_service_card_images_active ON service_card_images(is_active);

-- Add trigger for updated_at
DROP TRIGGER IF EXISTS update_service_card_images_updated_at ON service_card_images;
CREATE TRIGGER update_service_card_images_updated_at
  BEFORE UPDATE ON service_card_images
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
