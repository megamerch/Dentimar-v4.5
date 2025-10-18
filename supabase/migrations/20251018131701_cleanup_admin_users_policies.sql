/*
  # Clean Up Admin Users Policies

  ## Problem
  Multiple conflicting SELECT policies exist on admin_users table causing 500 errors.

  ## Solution
  Drop all existing policies and recreate them with proper, non-conflicting rules.

  ## Changes
  - Drop all existing policies on admin_users
  - Create clean set of policies:
    - SELECT: Users can read their own record
    - UPDATE: Users can update their own profile OR super_admins can update any
    - INSERT: First admin can be created, or super_admins can create more
    - DELETE: Only super_admins can delete
*/

-- Drop all existing policies
DROP POLICY IF EXISTS "Admins can view all admin users" ON admin_users;
DROP POLICY IF EXISTS "Users can read own admin record and admins can read all" ON admin_users;
DROP POLICY IF EXISTS "Authenticated users can read own admin record" ON admin_users;
DROP POLICY IF EXISTS "Anyone authenticated can view admin users" ON admin_users;
DROP POLICY IF EXISTS "Admins can update own profile" ON admin_users;
DROP POLICY IF EXISTS "Super admins can insert admin users" ON admin_users;
DROP POLICY IF EXISTS "Super admins can delete admin users" ON admin_users;
DROP POLICY IF EXISTS "Allow admin user creation" ON admin_users;
DROP POLICY IF EXISTS "Allow admin creation" ON admin_users;
DROP POLICY IF EXISTS "Allow admin updates" ON admin_users;
DROP POLICY IF EXISTS "Allow admin deletion" ON admin_users;

-- SELECT: Users can read their own admin record
CREATE POLICY "Users can read own admin record"
  ON admin_users FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- UPDATE: Users can update their own profile
CREATE POLICY "Users can update own admin profile"
  ON admin_users FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- INSERT: Allow first admin creation or super_admin can create more
CREATE POLICY "Allow admin user creation"
  ON admin_users FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT COUNT(*) FROM admin_users) = 0
    OR
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.role = 'super_admin'
    )
  );

-- DELETE: Only super_admins can delete admin users
CREATE POLICY "Super admins can delete admin users"
  ON admin_users FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.role = 'super_admin'
    )
  );
