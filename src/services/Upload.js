import { supabase } from '../lib/supabase';

export const UploadService = {
  /**
   * Uploads vehicle gallery images
   * @param {File} file - The file from the MediaUpload component
   * @param {string} userId - The current user's ID
   */
  async uploadVehicleImage(file, userId) {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Math.random()}.${fileExt}`;
    const filePath = `gallery/${fileName}`;

    const { data, error } = await supabase.storage
      .from('vehicle-photos')
      .upload(filePath, file);

    if (error) throw error;

    // Get the Public URL
    const { data: { publicUrl } } = supabase.storage
      .from('vehicle-photos')
      .getPublicUrl(filePath);

    return publicUrl;
  },

  /**
   * Uploads sensitive documents (UVIP/Carfax)
   * Stores them in a private bucket
   */
  async uploadPrivateDoc(file, userId, docType) {
    const fileExt = file.name.split('.').pop();
    const filePath = `${userId}/${docType}_${Date.now()}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from('vehicle-docs')
      .upload(filePath, file);

    if (error) throw error;

    // We return the PATH, not a public URL, because docs are private
    return data.path; 
  }
};