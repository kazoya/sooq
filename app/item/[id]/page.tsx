
'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Calendar, MapPin, Eye, User, MessageCircle } from 'lucide-react'
import NextImage from 'next/image'
import { formatDistanceToNow } from 'date-fns'
import { useUser } from '@/firebase' // Add Firebase user hook
import { useTranslation } from '@/hooks/use-translation'
import { ChatModal } from '../../../components/chat/chat-modal'

export default function ItemPage() {
  const params = useParams()
  const itemId = params.id as string
  const [listing, setListing] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useUser() // Get user from Firebase
  const { t } = useTranslation()

  console.log('📄 ItemPage: Component rendered with ID:', itemId)

  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true)
        setError(null)

        console.log('📄 ItemPage: Fetching listing for ID:', itemId)
        
          const response = await fetch(`/api/listing/${itemId}`)
        
        if (!response.ok) {
          // Handle 404 specifically
          if (response.status === 404) {
            throw new Error('Item not found')
          }
          
          // Try to get error message from response
          let errorMessage = 'Failed to fetch listing'
          try {
            const errorData = await response.json()
            errorMessage = errorData.error || errorMessage
          } catch {
            // If JSON parsing fails, use default message
          }
          throw new Error(errorMessage)
        }

        const data = await response.json()

        if (data.listing) {
          setListing(data.listing)
          console.log('📄 ItemPage: Fetched listing:', data.listing?.title)
        } else {
          throw new Error('No listing data received')
        }
      } catch (err) {
        console.error('📄 ItemPage: Error fetching listing:', err)
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    if (itemId) {
      fetchListing()
    }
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
              <h2 className="text-2xl font-bold mb-4">{t('itemNotFound')}</h2>
              <p className="text-muted-foreground">
                {t('itemNotFoundDescription')}
              </p>
              <Button
                onClick={() => window.history.back()}
                className="mt-4"
              >
                {t('goBack')}
              </Button>
            </CardContent>
          </Card>
        </div>
      )
  }

  const humanReadableId = `Created ${formatDistanceToNow(new Date(listing.created_at), { addSuffix: true })}`
  const shortId = listing.id.slice(-4)

  return (
    <div className="container mx-auto max-w-4xl py-8 px-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Images */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-0">
              {listing.image_urls && listing.image_urls.length > 0 ? (
                <div className="grid grid-cols-1 gap-2">
                  {listing.image_urls.map((url: string, index: number) => (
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
                    <h3 className="font-semibold mb-2">{t('description')}</h3>
                    <p className="text-muted-foreground whitespace-pre-wrap">
                      {listing.description}
                    </p>
                  </div>

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-1">{t('category')}</h4>
                    <p className="text-muted-foreground">{listing.category}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t('condition')}</h4>
                    <p className="text-muted-foreground capitalize">{listing.condition}</p>
                  </div>
                </div>

                <Separator />

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center overflow-hidden">
                      {listing.users?.photo_url ? (
                        <NextImage
                          src={listing.users.photo_url}
                          alt="Seller"
                          width={40}
                          height={40}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold">
                        {listing.users?.display_name || listing.users?.email || t('seller')}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {listing.users?.email && (
                          <span className="block">{listing.users.email}</span>
                        )}
                        {t('memberSince')} {formatDistanceToNow(new Date(listing.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </div>

                {user && user.uid !== listing.user_id && (
                  <div className="pt-4">
                    <ChatModal 
                      listingId={listing.id}
                      sellerId={listing.user_id}
                      listingTitle={listing.title}
                    />
                  </div>
                )}

                {!user && (
                  <div className="pt-4">
                    <Button className="w-full" disabled>
                      <MessageCircle className="w-4 h-4 mr-2" />
                      {t('loginToChat')}
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* ID Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t('itemInformation')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('itemId')}:</span>
                    <span className="font-mono">{listing.id.slice(-8)}</span>
        </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('created')}:</span>
                    <span>{humanReadableId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('status')}:</span>
                    <Badge variant={listing.is_active ? "default" : "secondary"}>
                      {listing.is_active ? t('active') : t('inactive')}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
        </div>
      </div>
    </div>
  )
}
