import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import AdminLayout from '../../components/admin/AdminLayout';
import ProtectedRoute from '../../components/admin/ProtectedRoute';
import { FolderOpen, File, Trash2, Eye, EyeOff, Search, Upload, Download, Link as LinkIcon, Copy, Check, Globe, Lock, Image as ImageIcon } from 'lucide-react';

interface FileItem {
  id: string;
  filename: string;
  storage_path: string;
  file_type: string;
  file_size: number;
  title: string;
  description: string;
  tags: string[];
  is_active: boolean;
  is_public: boolean;
  public_url: string | null;
  created_at: string;
  category_id: string;
}

interface Category {
  id: string;
  name: string;
  description: string;
}

export default function FilesPage() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [filesResult, categoriesResult] = await Promise.all([
        supabase.from('files').select('*').order('created_at', { ascending: false }),
        supabase.from('file_categories').select('*').order('name')
      ]);

      if (filesResult.error) throw filesResult.error;
      if (categoriesResult.error) throw categoriesResult.error;

      setFiles(filesResult.data || []);
      setCategories(categoriesResult.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      const totalFiles = files.length;
      let completed = 0;
      const defaultCategory = categories.find(c => c.name === 'documents')?.id || categories[0]?.id;

      for (let i = 0; i < totalFiles; i++) {
        const file = files[i];
        const timestamp = Date.now();
        const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const filePath = `${timestamp}_${i}_${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from('dentimar-files')
          .upload(filePath, file, {
            contentType: file.type || 'application/octet-stream',
            upsert: false
          });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('dentimar-files')
          .getPublicUrl(filePath);

        const { error: dbError } = await supabase
          .from('files')
          .insert({
            filename: file.name,
            storage_path: filePath,
            file_type: file.type,
            file_size: file.size,
            title: file.name,
            description: '',
            tags: [],
            category_id: defaultCategory,
            is_active: true,
            is_public: false,
            public_url: publicUrl
          });

        if (dbError) throw dbError;

        completed++;
        setUploadProgress(Math.round((completed / totalFiles) * 100));
      }

      alert(`${totalFiles} file${totalFiles > 1 ? 's' : ''} uploaded successfully!`);
      await loadData();
      setShowUploadModal(false);
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Failed to upload files: ' + (error as Error).message);
    } finally {
      setUploading(false);
      setUploadProgress(0);
      event.target.value = '';
    }
  };

  const downloadFile = async (file: FileItem) => {
    try {
      const { data, error } = await supabase.storage
        .from('dentimar-files')
        .download(file.storage_path);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading file:', error);
      alert('Failed to download file');
    }
  };

  const deleteFile = async (file: FileItem) => {
    if (!confirm('Are you sure you want to delete this file? This will also remove it from storage.')) return;

    try {
      const { error: storageError } = await supabase.storage
        .from('dentimar-files')
        .remove([file.storage_path]);

      if (storageError) throw storageError;

      const { error: dbError } = await supabase
        .from('files')
        .delete()
        .eq('id', file.id);

      if (dbError) throw dbError;

      setFiles(files.filter(f => f.id !== file.id));
      if (selectedFile?.id === file.id) setSelectedFile(null);
      alert('File deleted successfully!');
    } catch (error) {
      console.error('Error deleting file:', error);
      alert('Failed to delete file');
    }
  };

  const toggleActive = async (file: FileItem) => {
    try {
      const { error } = await supabase
        .from('files')
        .update({ is_active: !file.is_active })
        .eq('id', file.id);

      if (error) throw error;

      setFiles(files.map(f =>
        f.id === file.id ? { ...f, is_active: !f.is_active } : f
      ));
      if (selectedFile?.id === file.id) {
        setSelectedFile({ ...selectedFile, is_active: !selectedFile.is_active });
      }
    } catch (error) {
      console.error('Error toggling active status:', error);
      alert('Failed to update file status');
    }
  };

  const togglePublic = async (file: FileItem) => {
    try {
      const { error } = await supabase
        .from('files')
        .update({ is_public: !file.is_public })
        .eq('id', file.id);

      if (error) throw error;

      const updatedFiles = files.map(f =>
        f.id === file.id ? { ...f, is_public: !f.is_public } : f
      );
      setFiles(updatedFiles);

      if (selectedFile?.id === file.id) {
        setSelectedFile({ ...selectedFile, is_public: !selectedFile.is_public });
      }
    } catch (error) {
      console.error('Error toggling public status:', error);
      alert('Failed to update file visibility');
    }
  };

  const getPrivateUrl = async (file: FileItem): Promise<string> => {
    const { data } = await supabase.storage
      .from('dentimar-files')
      .createSignedUrl(file.storage_path, 3600);

    return data?.signedUrl || '';
  };

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedUrl(type);
      setTimeout(() => setCopiedUrl(null), 2000);
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      alert('Failed to copy to clipboard');
    }
  };

  const copyPublicUrl = (file: FileItem) => {
    if (file.public_url) {
      copyToClipboard(file.public_url, 'public');
    }
  };

  const copyPrivateUrl = async (file: FileItem) => {
    const url = await getPrivateUrl(file);
    if (url) {
      copyToClipboard(url, 'private');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getCategoryName = (categoryId: string) => {
    return categories.find(c => c.id === categoryId)?.name || 'Uncategorized';
  };

  const isImageFile = (fileType: string) => {
    return fileType.startsWith('image/');
  };

  const isVideoFile = (fileType: string) => {
    return fileType.startsWith('video/') || fileType === 'video/quicktime';
  };

  const filteredFiles = files.filter(file => {
    const matchesCategory = selectedCategory === 'all' || file.category_id === selectedCategory;
    const matchesSearch = searchTerm === '' ||
      file.filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
      file.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      file.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <ProtectedRoute>
      <AdminLayout currentPage="files">
        <div className="mb-6">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between mb-4">
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                All ({files.length})
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
                    selectedCategory === category.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {category.name} ({files.filter(f => f.category_id === category.id).length})
                </button>
              ))}
            </div>

            <div className="flex gap-2 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search files..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                onClick={() => setShowUploadModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Upload className="w-5 h-5" />
                Upload
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow">
              <div className="p-4 border-b border-gray-200">
                <h3 className="font-semibold text-gray-900">Files ({filteredFiles.length})</h3>
              </div>
              <div className="divide-y divide-gray-200 max-h-[calc(100vh-340px)] overflow-y-auto">
                {loading ? (
                  <div className="p-8 text-center text-gray-500">Loading...</div>
                ) : filteredFiles.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">No files found</div>
                ) : (
                  filteredFiles.map((file) => (
                    <button
                      key={file.id}
                      onClick={() => setSelectedFile(file)}
                      className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${
                        selectedFile?.id === file.id ? 'bg-blue-50' : ''
                      } ${!file.is_active ? 'opacity-50' : ''}`}
                    >
                      <div className="flex items-start gap-3">
                        {isImageFile(file.file_type) && file.public_url ? (
                          <img
                            src={file.public_url}
                            alt={file.filename}
                            className="w-12 h-12 object-cover rounded border border-gray-200"
                          />
                        ) : isVideoFile(file.file_type) && file.public_url ? (
                          <video
                            src={file.public_url}
                            className="w-12 h-12 object-cover rounded border border-gray-200"
                            muted
                            playsInline
                          />
                        ) : (
                          <div className="w-12 h-12 bg-gray-100 rounded border border-gray-200 flex items-center justify-center">
                            <File className="w-6 h-6 text-gray-400" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 truncate">{file.title}</p>
                          <p className="text-sm text-gray-600 truncate">{file.filename}</p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className="text-xs text-gray-500">{formatFileSize(file.file_size)}</span>
                            <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded capitalize">
                              {getCategoryName(file.category_id)}
                            </span>
                            {file.is_public && (
                              <span className="text-xs px-2 py-0.5 bg-green-100 text-green-600 rounded flex items-center gap-1">
                                <Globe className="w-3 h-3" />
                                Public
                              </span>
                            )}
                            {!file.is_active && (
                              <span className="text-xs px-2 py-0.5 bg-red-100 text-red-600 rounded">
                                Hidden
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            {selectedFile ? (
              <div className="bg-white rounded-lg shadow">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-xl font-semibold text-gray-900">File Details</h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => toggleActive(selectedFile)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                          selectedFile.is_active
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {selectedFile.is_active ? (
                          <>
                            <Eye className="w-4 h-4" />
                            Visible
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-4 h-4" />
                            Hidden
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => downloadFile(selectedFile)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        Download
                      </button>
                      <button
                        onClick={() => deleteFile(selectedFile)}
                        className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => togglePublic(selectedFile)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                          selectedFile.is_public
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {selectedFile.is_public ? (
                          <>
                            <Globe className="w-4 h-4" />
                            Public Access
                          </>
                        ) : (
                          <>
                            <Lock className="w-4 h-4" />
                            Private Access
                          </>
                        )}
                      </button>
                    </div>

                    {selectedFile.is_public && selectedFile.public_url && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <label className="block text-sm font-medium text-green-900 mb-2">Public URL</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={selectedFile.public_url}
                            readOnly
                            className="flex-1 px-3 py-2 bg-white border border-green-300 rounded-lg text-sm font-mono text-gray-700"
                          />
                          <button
                            onClick={() => copyPublicUrl(selectedFile)}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                          >
                            {copiedUrl === 'public' ? (
                              <>
                                <Check className="w-4 h-4" />
                                Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                        <p className="text-xs text-green-700 mt-2">This URL is publicly accessible and can be shared anywhere</p>
                      </div>
                    )}

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <label className="block text-sm font-medium text-blue-900 mb-2">Private URL (Expires in 1 hour)</label>
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyPrivateUrl(selectedFile)}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          {copiedUrl === 'private' ? (
                            <>
                              <Check className="w-4 h-4" />
                              Copied to clipboard!
                            </>
                          ) : (
                            <>
                              <LinkIcon className="w-4 h-4" />
                              Generate & Copy Private Link
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-blue-700 mt-2">Generate a temporary signed URL that expires after 1 hour</p>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  {isImageFile(selectedFile.file_type) && selectedFile.public_url && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Preview</label>
                      <div className="bg-gray-50 rounded-lg p-4 flex items-center justify-center">
                        <img
                          src={selectedFile.public_url}
                          alt={selectedFile.filename}
                          className="max-w-full max-h-96 object-contain rounded"
                        />
                      </div>
                    </div>
                  )}

                  {isVideoFile(selectedFile.file_type) && selectedFile.public_url && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Video Preview</label>
                      <div className="bg-gray-50 rounded-lg p-4 flex items-center justify-center">
                        <video
                          src={selectedFile.public_url}
                          controls
                          className="max-w-full max-h-96 rounded"
                        >
                          Your browser does not support the video tag.
                        </video>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                      <p className="text-gray-900">{selectedFile.title}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                      <p className="text-gray-900 capitalize">{getCategoryName(selectedFile.category_id)}</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Filename</label>
                    <p className="text-gray-900 font-mono text-sm bg-gray-50 p-2 rounded">{selectedFile.filename}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Storage Path</label>
                    <p className="text-gray-900 font-mono text-sm bg-gray-50 p-2 rounded break-all">{selectedFile.storage_path}</p>
                  </div>

                  {selectedFile.description && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-gray-900 whitespace-pre-wrap">{selectedFile.description}</p>
                      </div>
                    </div>
                  )}

                  {selectedFile.tags && selectedFile.tags.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                      <div className="flex flex-wrap gap-2">
                        {selectedFile.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">File Type</label>
                      <p className="text-gray-900">{selectedFile.file_type}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">File Size</label>
                      <p className="text-gray-900">{formatFileSize(selectedFile.file_size)}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                      <p className={`font-medium ${selectedFile.is_active ? 'text-green-600' : 'text-red-600'}`}>
                        {selectedFile.is_active ? 'Active' : 'Inactive'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Uploaded</label>
                    <p className="text-gray-600">{new Date(selectedFile.created_at).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <FolderOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Select a file to view details</p>
                <p className="text-sm text-gray-400 mt-2">
                  Upload files and manage their visibility and access
                </p>
              </div>
            )}
          </div>
        </div>

        {showUploadModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Upload File</h3>

              {!uploading ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select file(s) to upload
                  </label>
                  <input
                    type="file"
                    multiple
                    onChange={handleUpload}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    All file formats are supported
                    <br />
                    No file size limits
                    <br />
                    <strong>You can select multiple files at once</strong>
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Uploading...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-2 mt-6">
                <button
                  onClick={() => setShowUploadModal(false)}
                  disabled={uploading}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </AdminLayout>
    </ProtectedRoute>
  );
}
