import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import AdminLayout from '../../components/admin/AdminLayout';
import ProtectedRoute from '../../components/admin/ProtectedRoute';
import { Image as ImageIcon, Edit, Trash2, Save, X } from 'lucide-react';

interface ServiceCard {
  id: string;
  service_slug: string;
  file_id: string | null;
  is_active: boolean;
  display_order: number;
}

interface FileItem {
  id: string;
  filename: string;
  public_url: string;
  file_type: string;
  title: string;
}

interface ServiceCardWithImage extends ServiceCard {
  image_url: string | null;
  filename: string | null;
}

const SERVICE_NAMES: Record<string, string> = {
  'general-dentistry': 'General Dentistry',
  'cosmetic-dentistry': 'Cosmetic Dentistry',
  'dental-implants': 'Dental Implants',
  'pediatric-care': 'Pediatric Care',
  'orthodontics': 'Orthodontics',
  'emergency-care': 'Emergency Care'
};

export default function ServiceCardsPage() {
  const [serviceCards, setServiceCards] = useState<ServiceCardWithImage[]>([]);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [cardsResult, filesResult] = await Promise.all([
        supabase
          .from('service_card_images')
          .select(`
            id,
            service_slug,
            file_id,
            is_active,
            display_order,
            files (
              public_url,
              filename
            )
          `)
          .order('service_slug'),
        supabase
          .from('files')
          .select('id, filename, public_url, file_type, title')
          .eq('is_active', true)
          .eq('is_public', true)
          .like('file_type', 'image%')
          .order('created_at', { ascending: false })
      ]);

      if (cardsResult.error) throw cardsResult.error;
      if (filesResult.error) throw filesResult.error;

      const cardsWithImages = (cardsResult.data || []).map((card: any) => ({
        id: card.id,
        service_slug: card.service_slug,
        file_id: card.file_id,
        is_active: card.is_active,
        display_order: card.display_order,
        image_url: card.files?.public_url || null,
        filename: card.files?.filename || null
      }));

      setServiceCards(cardsWithImages);
      setFiles(filesResult.data || []);

      const existingSlugs = new Set(cardsWithImages.map((c: ServiceCardWithImage) => c.service_slug));
      const allSlugs = Object.keys(SERVICE_NAMES);
      const missingSlugs = allSlugs.filter(slug => !existingSlugs.has(slug));

      if (missingSlugs.length > 0) {
        await createMissingServiceCards(missingSlugs);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Failed to load service cards data');
    } finally {
      setLoading(false);
    }
  };

  const createMissingServiceCards = async (slugs: string[]) => {
    try {
      const newCards = slugs.map(slug => ({
        service_slug: slug,
        file_id: null,
        is_active: true,
        display_order: 1
      }));

      const { error } = await supabase
        .from('service_card_images')
        .insert(newCards);

      if (error) throw error;
      await loadData();
    } catch (error) {
      console.error('Error creating missing service cards:', error);
    }
  };

  const handleEdit = (card: ServiceCardWithImage) => {
    setEditingSlug(card.service_slug);
    setSelectedFileId(card.file_id);
    setShowImagePicker(true);
  };

  const handleSave = async () => {
    if (!editingSlug) return;

    try {
      const card = serviceCards.find(c => c.service_slug === editingSlug);
      if (!card) return;

      const { error } = await supabase
        .from('service_card_images')
        .update({ file_id: selectedFileId })
        .eq('id', card.id);

      if (error) throw error;

      alert('Service card image updated successfully!');
      setShowImagePicker(false);
      setEditingSlug(null);
      setSelectedFileId(null);
      await loadData();
    } catch (error) {
      console.error('Error updating service card:', error);
      alert('Failed to update service card image');
    }
  };

  const handleRemove = async (card: ServiceCardWithImage) => {
    if (!confirm('Are you sure you want to remove this image?')) return;

    try {
      const { error } = await supabase
        .from('service_card_images')
        .update({ file_id: null })
        .eq('id', card.id);

      if (error) throw error;

      alert('Image removed successfully!');
      await loadData();
    } catch (error) {
      console.error('Error removing image:', error);
      alert('Failed to remove image');
    }
  };

  const toggleActive = async (card: ServiceCardWithImage) => {
    try {
      const { error } = await supabase
        .from('service_card_images')
        .update({ is_active: !card.is_active })
        .eq('id', card.id);

      if (error) throw error;

      setServiceCards(serviceCards.map(c =>
        c.id === card.id ? { ...c, is_active: !c.is_active } : c
      ));
    } catch (error) {
      console.error('Error toggling active status:', error);
      alert('Failed to update status');
    }
  };

  const filteredFiles = files.filter(file =>
    file.filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
    file.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <ProtectedRoute>
      <AdminLayout currentPage="service-cards">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Service Card Images</h1>
          <p className="text-gray-600">Manage images for the 6 service cards on the home page</p>
        </div>

        {loading ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-500">Loading...</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {serviceCards.map((card) => (
              <div key={card.id} className="bg-white rounded-lg shadow overflow-hidden">
                <div className="relative h-48 bg-gray-100">
                  {card.image_url ? (
                    <img
                      src={card.image_url}
                      alt={SERVICE_NAMES[card.service_slug]}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <ImageIcon className="w-16 h-16 text-gray-300" />
                    </div>
                  )}
                  {!card.is_active && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                      <span className="text-white font-semibold">Inactive</span>
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <h3 className="font-bold text-gray-900 mb-2">
                    {SERVICE_NAMES[card.service_slug]}
                  </h3>
                  {card.filename && (
                    <p className="text-sm text-gray-500 mb-3 truncate">{card.filename}</p>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(card)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                    {card.file_id && (
                      <button
                        onClick={() => handleRemove(card)}
                        className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => toggleActive(card)}
                    className={`w-full mt-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      card.is_active
                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {card.is_active ? 'Active' : 'Inactive'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {showImagePicker && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">
                    Select Image for {editingSlug && SERVICE_NAMES[editingSlug]}
                  </h3>
                  <button
                    onClick={() => {
                      setShowImagePicker(false);
                      setEditingSlug(null);
                      setSelectedFileId(null);
                      setSearchTerm('');
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <input
                  type="text"
                  placeholder="Search images..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {filteredFiles.length === 0 ? (
                  <div className="text-center py-12">
                    <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No images found</p>
                    <p className="text-sm text-gray-400 mt-2">Upload images in the Files section first</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {filteredFiles.map((file) => (
                      <button
                        key={file.id}
                        onClick={() => setSelectedFileId(file.id)}
                        className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                          selectedFileId === file.id
                            ? 'border-blue-600 shadow-lg'
                            : 'border-gray-200 hover:border-blue-300'
                        }`}
                      >
                        <img
                          src={file.public_url}
                          alt={file.title}
                          className="w-full h-full object-cover"
                        />
                        {selectedFileId === file.id && (
                          <div className="absolute inset-0 bg-blue-600 bg-opacity-20 flex items-center justify-center">
                            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          </div>
                        )}
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                          <p className="text-white text-xs truncate">{file.title}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-gray-200 flex gap-3">
                <button
                  onClick={() => {
                    setShowImagePicker(false);
                    setEditingSlug(null);
                    setSelectedFileId(null);
                    setSearchTerm('');
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={!selectedFileId}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="w-5 h-5" />
                  Save Image
                </button>
              </div>
            </div>
          </div>
        )}
      </AdminLayout>
    </ProtectedRoute>
  );
}
