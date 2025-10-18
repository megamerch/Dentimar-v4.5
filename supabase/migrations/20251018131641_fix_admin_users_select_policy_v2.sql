/*
  # Fix Admin Users SELECT Policy (v2)

  ## Problem
  The previous policy may cause infinite recursion because the EXISTS clause
  queries the same table it's protecting.

  ## Solution
  Simplify the policy to just allow authenticated users to read their own record.
  This is safe because:
  1. Users can only read records where id matches their auth.uid()
  2. Once they can read their own record, the application can determine if they're an admin
  3. The application layer can then control what they see

  ## Changes
  - Drop existing SELECT policy
  - Create simple policy allowing users to read their own record only
*/

-- Drop the existing SELECT policy
DROP POLICY IF EXISTS "Users can read own admin record and admins can read all" ON admin_users;
DROP POLICY IF EXISTS "Admins can view all admin users" ON admin_users;

-- Create simple SELECT policy that only allows users to read their own record
CREATE POLICY "Authenticated users can read own admin record"
  ON admin_users FOR SELECT
  TO authenticated
  USING (id = auth.uid());
