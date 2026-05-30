import { supabase } from '../lib/supabase';
import { UploadService } from './Upload';

export const ListingService = {
  async publish(listingData) {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) throw new Error("Authentication required");

    // 1. Upload Images
    const imageUrls = await Promise.all(
      listingData.images.map(img => UploadService.uploadVehicleImage(img.file, user.id))
    );

    // 2. Upload Docs
    let uvipPath = null;
    if (listingData.documents.uvip) {
      uvipPath = await UploadService.uploadPrivateDoc(listingData.documents.uvip, user.id, 'uvip');
    }

    // 3. Insert to DB
    const { data, error } = await supabase
      .from('listings')
      .insert([{
        title: listingData.title,
        price: listingData.price,
        mileage: listingData.mileage,
        images: imageUrls,
        uvip_path: uvipPath,
        history_link: listingData.documents.history,
        vehicle_vin: listingData.vehicle.vin,
        user_id: user.id,
        region_id: listingData.regionId,
        condition: listingData.condition,
        description: listingData.description
      }])
      .select('id')
      .single();

    if (error) throw error;
    return data; // { id: '...' }
  },

  async getAll(regionId) {
    const { data, error } = await supabase
      .from('listings')
      .select('*, vehicle:vehicles(*)')
      .eq('region_id', regionId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('listings')
      .select('*, vehicle:vehicles(*)')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },
};