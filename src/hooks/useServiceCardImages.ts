import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface ServiceCardImage {
  service_slug: string;
  image_url: string | null;
  file_id: string | null;
}

interface ServiceCardImagesMap {
  [key: string]: string | null;
}

export function useServiceCardImages() {
  const [images, setImages] = useState<ServiceCardImagesMap>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchServiceCardImages = async () => {
      if (!supabase) {
        setLoading(false);
        return;
      }

      try {
        const { data, error: fetchError } = await supabase
          .from('service_card_images')
          .select(`
            service_slug,
            file_id,
            files!inner (
              public_url,
              is_public,
              is_active
            )
          `)
          .eq('is_active', true)
          .eq('files.is_active', true)
          .eq('files.is_public', true);

        if (fetchError) throw fetchError;

        const imagesMap: ServiceCardImagesMap = {};

        if (data) {
          data.forEach((item: any) => {
            if (item.files && item.files.public_url) {
              imagesMap[item.service_slug] = item.files.public_url;
            }
          });
        }

        setImages(imagesMap);
      } catch (err) {
        console.error('Error fetching service card images:', err);
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchServiceCardImages();
  }, []);

  return { images, loading, error };
}
