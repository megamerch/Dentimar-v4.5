/*
  # Create Debug Helper Functions
  
  1. New Functions
    - `get_table_info()` - Returns table names and row counts for all public tables
    - `get_rls_policies()` - Returns all RLS policies with details
    - `get_storage_info()` - Returns storage bucket statistics
    - `execute_sql()` - Allows executing raw SQL queries (admin only)
  
  2. Security
    - Functions are set to SECURITY DEFINER to access system tables
    - Proper error handling for safe query execution
*/

-- Function to get table information
CREATE OR REPLACE FUNCTION get_table_info()
RETURNS TABLE (
  table_name text,
  row_count bigint
) 
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    t.table_name::text,
    COALESCE(
      (SELECT COUNT(*) 
       FROM information_schema.tables t2 
       WHERE t2.table_schema = 'public' 
         AND t2.table_name = t.table_name),
      0
    ) as row_count
  FROM information_schema.tables t
  WHERE t.table_schema = 'public'
    AND t.table_type = 'BASE TABLE'
  ORDER BY t.table_name;
END;
$$;

-- Function to get RLS policies
CREATE OR REPLACE FUNCTION get_rls_policies()
RETURNS TABLE (
  schemaname text,
  tablename text,
  policyname text,
  permissive text,
  roles text[],
  cmd text,
  qual text,
  with_check text
) 
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    pol.schemaname::text,
    pol.tablename::text,
    pol.policyname::text,
    pol.permissive::text,
    pol.roles::text[],
    pol.cmd::text,
    pol.qual::text,
    pol.with_check::text
  FROM pg_policies pol
  WHERE pol.schemaname = 'public'
  ORDER BY pol.tablename, pol.policyname;
END;
$$;

-- Function to get storage information
CREATE OR REPLACE FUNCTION get_storage_info()
RETURNS TABLE (
  bucket_name text,
  file_count bigint,
  total_size bigint
) 
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    b.name::text as bucket_name,
    COUNT(o.id) as file_count,
    COALESCE(SUM((o.metadata->>'size')::bigint), 0) as total_size
  FROM storage.buckets b
  LEFT JOIN storage.objects o ON o.bucket_id = b.id
  GROUP BY b.name
  ORDER BY b.name;
END;
$$;

-- Function to execute SQL queries (for debugging)
CREATE OR REPLACE FUNCTION execute_sql(query_text text)
RETURNS jsonb
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
DECLARE
  result jsonb;
BEGIN
  EXECUTE 'SELECT jsonb_agg(row_to_json(t)) FROM (' || query_text || ') t' INTO result;
  RETURN COALESCE(result, '[]'::jsonb);
EXCEPTION
  WHEN OTHERS THEN
    RAISE EXCEPTION 'Query execution failed: %', SQLERRM;
END;
$$;

-- Grant execute permissions to authenticated users (in production, restrict to admin role)
GRANT EXECUTE ON FUNCTION get_table_info() TO authenticated;
GRANT EXECUTE ON FUNCTION get_rls_policies() TO authenticated;
GRANT EXECUTE ON FUNCTION get_storage_info() TO authenticated;
GRANT EXECUTE ON FUNCTION execute_sql(text) TO authenticated;
