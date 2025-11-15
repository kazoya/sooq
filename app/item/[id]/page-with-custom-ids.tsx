'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useListing } from '@/lib/supabase-hooks'
import { ChatButton } from '@/components/chat/chat-button'
import { useSupabase } from '@/lib/supabase-provider'
import { getHumanReadableId, getShortId, isValidItemId, getCreationDate } from '@/lib/id-generator'
import { Calendar, MapPin, Eye, User, MessageCircle } from 'lucide-react'
import NextImage from 'next/image'
import { formatDistanceToNow } from 'date-fns'

export default function ItemPage() {
  const params = useParams()
  const itemId = params.id as string
  const { user } = useSupabase()
  const { listing, loading, error } = useListing(itemId)
  const [isCustomId, setIsCustomId] = useState(false)

  console.log('📄 ItemPage: Component rendered with ID:', itemId)

  useEffect(() => {
    // Check if this is a custom ID format
    const customId = isValidItemId(itemId)
    setIsCustomId(customId)
    console.log('📄 ItemPage: ID format check:', { itemId, isCustomId: customId })
  }, [itemId])

  if (loading) {
    return (
      <div className="container mx-auto max-w-4xl py-8 px-4">
        <Card>
          <CardContent className="p-8">
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || !listing) {
    return (
      <div className="container mx-auto max-w-4xl py-8 px-4">
        <Card>
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Item Not Found</h2>
            <p className="text-muted-foreground">
              The item you're looking for doesn't exist or has been removed.
            </p>
            <Button 
              onClick={() => window.history.back()} 
              className="mt-4"
            >
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const creationDate = isCustomId ? getCreationDate(itemId) : new Date(listing.created_at)
  const humanReadableId = isCustomId ? getHumanReadableId(itemId) : `Created ${formatDistanceToNow(new Date(listing.created_at), { addSuffix: true })}`
  const shortId = isCustomId ? getShortId(itemId) : listing.id.slice(-4)

  return (
    <div className="container mx-auto max-w-4xl py-8 px-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Images */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-0">
              {listing.image_urls && listing.image_urls.length > 0 ? (
                <div className="grid grid-cols-1 gap-2">
                  {listing.image_urls.map((url, index) => (
                    <div key={index} className="aspect-square relative">
                      <NextImage
                        src={url}
                        alt={`${listing.title} - Image ${index + 1}`}
                        fill
                        className="object-cover rounded-lg"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="aspect-square flex items-center justify-center bg-muted rounded-lg">
                  <div className="text-center text-muted-foreground">
                    <div className="w-16 h-16 mx-auto mb-4 bg-muted-foreground/20 rounded-full flex items-center justify-center">
                      📷
                    </div>
                    <p>No images available</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Details */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-2xl mb-2">{listing.title}</CardTitle>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {humanReadableId}
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {listing.location}
                    </div>
                    <div className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      {listing.views} views
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-primary">
                    ${listing.price.toLocaleString()}
                  </div>
                  <Badge variant="secondary" className="mt-2">
                    {listing.condition}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {listing.description}
                  </p>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-1">Category</h4>
                    <p className="text-muted-foreground">{listing.category}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Condition</h4>
                    <p className="text-muted-foreground capitalize">{listing.condition}</p>
                  </div>
                </div>

                <Separator />

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold">Seller</p>
                    <p className="text-sm text-muted-foreground">
                      {isCustomId ? `ID: ${shortId}` : `Member since ${formatDistanceToNow(new Date(listing.created_at), { addSuffix: true })}`}
                    </p>
                  </div>
                </div>

                {user && user.id !== listing.user_id && (
                  <div className="pt-4">
                    <ChatButton
                      listingId={listing.id}
                      sellerId={listing.user_id}
                      className="w-full"
                    />
                  </div>
                )}

                {!user && (
                  <div className="pt-4">
                    <Button className="w-full" disabled>
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Login to chat with seller
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* ID Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Item Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Item ID:</span>
                  <span className="font-mono">{isCustomId ? shortId : listing.id.slice(-8)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created:</span>
                  <span>{humanReadableId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge variant={listing.is_active ? "default" : "secondary"}>
                    {listing.is_active ? "Active" : "Inactive"}
                  </Badge>
                </div>
                {isCustomId && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Full ID:</span>
                    <span className="font-mono text-xs">{itemId}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
