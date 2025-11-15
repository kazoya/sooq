import { supabase } from './supabase'
import { generateImagePath, generateImagePaths } from './id-generator'

export interface ImageUploadResult {
  url: string
  path: string
  error?: string
}

export interface ImageUploadOptions {
  itemId: string
  imageIndex: number
  file: File
  bucket?: string
}

/**
 * Uploads an image to Supabase Storage
 * @param options - Upload options including itemId, imageIndex, and file
 * @returns Promise with upload result
 */
export async function uploadImage({
  itemId,
  imageIndex,
  file,
  bucket = 'public'
}: ImageUploadOptions): Promise<ImageUploadResult> {
  try {
    // Generate organized file path using new ID format
    const fileExtension = file.name.split('.').pop() || 'jpg'
    const filePath = generateImagePath(itemId, imageIndex, fileExtension)

    // Upload file to Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (error) {
      console.error('Upload error:', error)
      return {
        url: '',
        path: '',
        error: error.message
      }
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath)

    return {
      url: urlData.publicUrl,
      path: filePath
    }
  } catch (error) {
    console.error('Upload error:', error)
    return {
      url: '',
      path: '',
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

/**
 * Uploads multiple images for an item
 * @param itemId - The item ID
 * @param files - Array of files to upload
 * @param bucket - Storage bucket name (default: 'public')
 * @returns Promise with array of upload results
 */
export async function uploadMultipleImages(
  itemId: string,
  files: File[],
  bucket = 'public'
): Promise<ImageUploadResult[]> {
  const uploadPromises = files.map((file, index) =>
    uploadImage({
      itemId,
      imageIndex: index + 1,
      file,
      bucket
    })
  )

  return Promise.all(uploadPromises)
}

/**
 * Deletes an image from Supabase Storage
 * @param filePath - Path to the file in storage
 * @param bucket - Storage bucket name (default: 'public')
 * @returns Promise with deletion result
 */
export async function deleteImage(
  filePath: string,
  bucket = 'public'
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([filePath])

    if (error) {
      console.error('Delete error:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error) {
    console.error('Delete error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

/**
 * Gets the public URL for an image
 * @param filePath - Path to the file in storage
 * @param bucket - Storage bucket name (default: 'public')
 * @returns Public URL string
 */
export function getImageUrl(filePath: string, bucket = 'public'): string {
  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(filePath)
  
  return data.publicUrl
}

/**
 * Lists all images for a specific item
 * @param itemId - The item ID
 * @param bucket - Storage bucket name (default: 'public')
 * @returns Promise with list of image paths
 */
export async function listItemImages(
  itemId: string,
  bucket = 'public'
): Promise<{ paths: string[]; error?: string }> {
  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .list('images', {
        search: `${itemId}_image`
      })

    if (error) {
      console.error('List error:', error)
      return { paths: [], error: error.message }
    }

    const paths = data?.map(file => `images/${file.name}`) || []
    return { paths }
  } catch (error) {
    console.error('List error:', error)
    return {
      paths: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}
