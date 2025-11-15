/**
 * Custom ID Generator for Sooq Classifieds
 * Generates human-readable IDs with timestamp and sequence
 * Format: YYYYMMDD-HHMMSS-XXXX (e.g., 20241225-143052-a1b2)
 */

import { nanoid } from 'nanoid'

export interface IDComponents {
  date: string      // YYYYMMDD
  time: string      // HHMMSS
  sequence: string  // 4-character sequence
  full: string      // Complete ID
}

/**
 * Generate a custom ID with timestamp and sequence
 * @param customDate Optional custom date (defaults to now)
 * @returns IDComponents object with all parts
 */
export function generateItemId(customDate?: Date): IDComponents {
  const now = customDate || new Date()
  
  // Format: YYYYMMDD
  const date = now.toISOString().slice(0, 10).replace(/-/g, '')
  
  // Format: HHMMSS
  const time = now.toTimeString().slice(0, 8).replace(/:/g, '')
  
  // Generate 4-character sequence
  const sequence = nanoid(4)
  
  // Combine: YYYYMMDD-HHMMSS-XXXX
  const full = `${date}-${time}-${sequence}`
  
  return {
    date,
    time,
    sequence,
    full
  }
}

/**
 * Parse an item ID to extract components
 * @param itemId The item ID to parse
 * @returns IDComponents or null if invalid
 */
export function parseItemId(itemId: string): IDComponents | null {
  const pattern = /^(\d{8})-(\d{6})-([a-zA-Z0-9]{4})$/
  const match = itemId.match(pattern)
  
  if (!match) return null
  
  return {
    date: match[1],
    time: match[2],
    sequence: match[3],
    full: itemId
  }
}

/**
 * Get creation date from item ID
 * @param itemId The item ID
 * @returns Date object or null if invalid
 */
export function getCreationDate(itemId: string): Date | null {
  const parsed = parseItemId(itemId)
  if (!parsed) return null
  
  const year = parseInt(parsed.date.slice(0, 4))
  const month = parseInt(parsed.date.slice(4, 6)) - 1 // Month is 0-indexed
  const day = parseInt(parsed.date.slice(6, 8))
  const hour = parseInt(parsed.time.slice(0, 2))
  const minute = parseInt(parsed.time.slice(2, 4))
  const second = parseInt(parsed.time.slice(4, 6))
  
  return new Date(year, month, day, hour, minute, second)
}

/**
 * Check if an item ID is valid
 * @param itemId The item ID to validate
 * @returns boolean
 */
export function isValidItemId(itemId: string): boolean {
  return parseItemId(itemId) !== null
}

/**
 * Generate a short ID for display (last 4 characters)
 * @param itemId The full item ID
 * @returns Short ID or original if invalid
 */
export function getShortId(itemId: string): string {
  const parsed = parseItemId(itemId)
  return parsed ? parsed.sequence : itemId
}

/**
 * Generate a human-readable ID for display
 * @param itemId The item ID
 * @returns Human-readable string
 */
export function getHumanReadableId(itemId: string): string {
  const parsed = parseItemId(itemId)
  if (!parsed) return itemId
  
  const date = new Date(
    parseInt(parsed.date.slice(0, 4)),
    parseInt(parsed.date.slice(4, 6)) - 1,
    parseInt(parsed.date.slice(6, 8))
  )
  
  const time = `${parsed.time.slice(0, 2)}:${parsed.time.slice(2, 4)}:${parsed.time.slice(4, 6)}`
  
  return `${date.toLocaleDateString()} ${time} (${parsed.sequence})`
}

/**
 * Generate image path for an item
 * @param itemId The item ID
 * @param imageIndex The image index (1, 2, 3, etc.)
 * @param extension The file extension (jpg, png, etc.)
 * @returns Image path
 */
export function generateImagePath(itemId: string, imageIndex: number, extension: string = 'jpg'): string {
  const parsed = parseItemId(itemId)
  if (!parsed) {
    // Fallback for invalid IDs
    return `images/${itemId}_image${imageIndex}.${extension}`
  }
  
  // Use date-based folder structure for better organization
  const year = parsed.date.slice(0, 4)
  const month = parsed.date.slice(4, 6)
  const day = parsed.date.slice(6, 8)
  
  return `images/${year}/${month}/${day}/${itemId}_image${imageIndex}.${extension}`
}

/**
 * Generate multiple image paths for an item
 * @param itemId The item ID
 * @param count Number of images
 * @param extension The file extension
 * @returns Array of image paths
 */
export function generateImagePaths(itemId: string, count: number, extension: string = 'jpg'): string[] {
  return Array.from({ length: count }, (_, index) => 
    generateImagePath(itemId, index + 1, extension)
  )
}

/**
 * Extract item ID from image path
 * @param imagePath The image path
 * @returns Item ID or null if not found
 */
export function extractItemIdFromPath(imagePath: string): string | null {
  const pattern = /images\/\d{4}\/\d{2}\/\d{2}\/([^_]+)_image\d+\.\w+/
  const match = imagePath.match(pattern)
  return match ? match[1] : null
}

/**
 * Generate SEO-friendly slug from item ID and title
 * @param itemId The item ID
 * @param title The item title
 * @returns SEO-friendly slug
 */
export function generateSlug(itemId: string, title: string): string {
  const shortId = getShortId(itemId)
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
  
  return `${slug}-${shortId}`
}

/**
 * Parse slug to extract item ID
 * @param slug The SEO slug
 * @returns Item ID or null if not found
 */
export function parseSlug(slug: string): string | null {
  const pattern = /-([a-zA-Z0-9]{4})$/
  const match = slug.match(pattern)
  return match ? match[1] : null
}
