/*
  # Fix Admin Users SELECT Policy

  ## Problem
  The current SELECT policy creates a circular dependency - users need to be in admin_users 
  to query admin_users, but they need to query it to load their admin data after login.

  ## Solution
  Allow authenticated users to read their own record from admin_users without requiring
  them to already exist in the results.

  ## Changes
  - Drop existing SELECT policy
  - Create new policy allowing users to read their own record or all records if they're an admin
*/

-- Drop the existing SELECT policy
DROP POLICY IF EXISTS "Admins can view all admin users" ON admin_users;

-- Create new SELECT policy that allows:
-- 1. Users to read their own record (auth.uid() = id)
-- 2. Existing admins to read all records
CREATE POLICY "Users can read own admin record and admins can read all"
  ON admin_users FOR SELECT
  TO authenticated
  USING (
    id = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = auth.uid()
    )
  );
