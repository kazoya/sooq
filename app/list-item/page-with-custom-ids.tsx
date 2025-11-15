'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { categories } from '@/lib/data';
import { Upload, X, Image as ImageIcon, Loader2, Sparkles } from 'lucide-react';
import NextImage from 'next/image';
import { useTranslation } from '@/hooks/use-translation';
import { AiListingAssistant } from '@/components/ai-listing-assistant';
import type { ListingDraft } from '@/ai/flows/listing-generator-flow';
import { useSupabase } from '@/lib/supabase-provider';
import { useCreateListing } from '@/lib/supabase-hooks';
import { uploadMultipleImages } from '@/lib/image-service';
import { generateItemId } from '@/lib/id-generator';
import { useRouter } from 'next/navigation';
import { z } from 'zod';

const listingSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters long.'),
  description: z.string().min(20, 'Description must be at least 20 characters long.'),
  price: z.preprocess(
    (a) => parseFloat(z.string().parse(a)),
    z.number().positive('Price must be a positive number.')
  ),
  category: z.string().min(1, 'Please select a category.'),
  condition: z.string().min(1, 'Please select a condition.'),
  imageUrls: z.array(z.string()).min(1, 'Please upload at least one image.').max(10, 'You can upload a maximum of 10 images.'),
  imagePaths: z.array(z.string()).optional(),
  userId: z.string().min(1, 'User must be logged in.'),
});

function ListingForm({ imageFiles, onFormSuccess, draft, onDraftChange }: { 
  imageFiles: File[], 
  onFormSuccess: () => void, 
  draft: ListingDraft | null, 
  onDraftChange: (newDraft: ListingDraft | null) => void 
}) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const router = useRouter();
  const { user } = useSupabase();
  const { createListing, loading: createLoading } = useCreateListing();
  const [isUploading, setIsUploading] = useState(false);

  console.log('📝 ListingForm: Component rendered with custom ID generation')

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    if (!user) {
      toast({ title: t('error'), description: t('loginRequiredDescription'), variant: 'destructive' });
      return;
    }

    if (imageFiles.length === 0) {
      toast({ title: t('error'), description: 'Please upload at least one image.', variant: 'destructive' });
      return;
    }

    setIsUploading(true);

    try {
      // Generate custom ID with timestamp
      const customId = generateItemId();
      console.log('📝 ListingForm: Generated custom ID:', customId);

      const formData = new FormData(event.currentTarget);
      const tempListingData = {
        title: formData.get('title') as string,
        description: formData.get('description') as string,
        price: parseFloat(formData.get('price') as string),
        category: formData.get('category') as string,
        condition: formData.get('condition') as string,
        user_id: user.id,
        location: 'Amman, Jordan',
        is_active: false, // Temporarily inactive while uploading images
        custom_id: customId.full, // Use custom ID
        short_id: customId.sequence, // Short ID for display
      };

      console.log('📝 ListingForm: Creating listing with custom ID:', customId.full);

      // Create the listing first to get the ID
      const listing = await createListing(tempListingData);
      const itemId = listing.id;

      console.log('📝 ListingForm: Listing created with ID:', itemId);

      // Upload images to Supabase Storage using custom ID
      const uploadResults = await uploadMultipleImages(customId.full, imageFiles);
      
      // Check for upload errors
      const failedUploads = uploadResults.filter(result => result.error);
      if (failedUploads.length > 0) {
        throw new Error(`Failed to upload ${failedUploads.length} images`);
      }

      const imageUrls = uploadResults.map(result => result.url);
      const imagePaths = uploadResults.map(result => result.path);

      console.log('📝 ListingForm: Images uploaded successfully:', {
        count: imageUrls.length,
        paths: imagePaths
      });

      // Update the listing with image URLs and activate it
      const { supabase } = await import('@/lib/supabase');
      const { error: updateError } = await supabase
        .from('listings')
        .update({
          image_urls: imageUrls,
          image_paths: imagePaths,
          is_active: true,
          updated_at: new Date().toISOString()
        })
        .eq('id', itemId);

      if (updateError) {
        throw updateError;
      }

      console.log('📝 ListingForm: Listing activated successfully');

      toast({
        title: t('success'),
        description: t('listingCreatedSuccess'),
      });
      
      onFormSuccess();
      onDraftChange(null);
      
      // Navigate to the item page using the custom ID
      router.push(`/item/${customId.full}`);

    } catch (error) {
      console.error('📝 ListingForm: Error creating listing:', error);
      toast({
        title: t('error'),
        description: error instanceof Error ? error.message : 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const isLoading = createLoading || isUploading;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">{t('title')}</Label>
        <Input id="title" name="title" placeholder={t('titlePlaceholder')} required defaultValue={draft?.title} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">{t('description')}</Label>
        <Textarea id="description" name="description" placeholder={t('descriptionPlaceholder')} required minLength={20} defaultValue={draft?.description} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="price">{t('price')}</Label>
          <Input id="price" name="price" type="number" step="0.01" placeholder={t('pricePlaceholder')} required defaultValue={draft?.price} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="condition">{t('condition')}</Label>
          <Select name="condition" required defaultValue={draft?.condition || 'new'}>
            <SelectTrigger id="condition">
              <SelectValue placeholder={t('selectCondition')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="new">{t('new')}</SelectItem>
              <SelectItem value="used-like-new">{t('usedLikeNew')}</SelectItem>
              <SelectItem value="used-good">{t('usedGood')}</SelectItem>
              <SelectItem value="used-fair">{t('usedFair')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">{t('category')}</Label>
        <Select name="category" required value={draft?.category || undefined} onValueChange={(value) => onDraftChange(draft ? { ...draft, category: value } : null)}>
          <SelectTrigger id="category">
            <SelectValue placeholder={t('selectCategory')} />
          </SelectTrigger>
          <SelectContent>
            {categories.map(cat => <SelectItem key={cat.name} value={cat.name}>{t(cat.name as any)}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

       <Button type="submit" disabled={isLoading || imageFiles.length === 0} className="w-full" style={{backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))'}}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {isUploading ? 'Uploading images...' : t('submitting')}
            </>
          ) : (
            t('createListingButton')
          )}
        </Button>
    </form>
  );
}

export default function ListItemPage() {
  const { t } = useTranslation();
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);
  const [listingDraft, setListingDraft] = useState<ListingDraft | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  console.log('📝 ListItemPage: Component rendered with custom ID generation')

  const handleFormSuccess = () => {
    setImageFiles([]);
    setImagePreviews([]);
    setListingDraft(null);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const newFiles = [...imageFiles, ...files].slice(0, 10);
      setImageFiles(newFiles);

      imagePreviews.forEach(url => URL.revokeObjectURL(url));

      const newPreviews = newFiles.map(file => URL.createObjectURL(file));
      setImagePreviews(newPreviews);
    }
  };

  const removeImage = (index: number) => {
    const newFiles = imageFiles.filter((_, i) => i !== index);
    setImageFiles(newFiles);

    imagePreviews.forEach(url => URL.revokeObjectURL(url));

    const newPreviews = newFiles.map(file => URL.createObjectURL(file));
    setImagePreviews(newPreviews);
  };

  const handleAiCompletion = (draft: ListingDraft) => {
    setListingDraft(draft);
    onOpenChange(false);
  };

  const onOpenChange = (isOpen: boolean) => {
    setIsAiAssistantOpen(isOpen);
  };

  return (
    <div className="container mx-auto max-w-3xl py-12 px-4 md:px-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-3xl font-headline">{t('createListingTitle')}</CardTitle>
              <CardDescription>{t('createListingDescription')}</CardDescription>
            </div>
            <Button variant="outline" onClick={() => setIsAiAssistantOpen(true)}>
              <Sparkles className="mr-2 h-4 w-4" />
              {t('useAiAssistant')}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 mb-6">
            <Label htmlFor='image-upload-input'>{t('images')}</Label>
            <div 
              className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                multiple 
                accept="image/*" 
                className="hidden" 
                onChange={handleImageChange}
                id="image-upload-input"
              />
              <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">{t('imagesHelperText')}</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mt-4">
              {imagePreviews.map((src, index) => (
                <div key={index} className="relative group aspect-square">
                  <NextImage src={src} alt={`Preview ${index + 1}`} fill className="rounded-md object-cover" sizes="100px" />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100"
                    onClick={(e) => {
                        e.stopPropagation();
                        removeImage(index);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              {Array.from({ length: Math.max(0, 5 - imagePreviews.length) }).map((_, index) => (
                <div key={`placeholder-${index}`} className="aspect-square flex items-center justify-center bg-muted rounded-md">
                  <ImageIcon className="h-8 w-8 text-muted-foreground/50" />
                </div>
              ))}
            </div>
          </div>
          <ListingForm
            key={JSON.stringify(listingDraft)}
            imageFiles={imageFiles}
            onFormSuccess={handleFormSuccess}
            draft={listingDraft}
            onDraftChange={setListingDraft}
          />
        </CardContent>
      </Card>
      <AiListingAssistant open={isAiAssistantOpen} onOpenChange={onOpenChange} onCompletion={handleAiCompletion} />
    </div>
  );
}
