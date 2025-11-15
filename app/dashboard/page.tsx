'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@/firebase'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  MessageCircle, 
  Calendar,
  DollarSign,
  MapPin,
  User,
  Settings
} from 'lucide-react'
import NextImage from 'next/image'
import { formatDistanceToNow } from 'date-fns'
import { useRouter } from 'next/navigation'

interface Listing {
  id: string
  custom_id: string
  title: string
  description: string
  price: number
  category: string
  condition: string
  image_urls: string[]
  location: string
  views: number
  is_active: boolean
  created_at: string
  updated_at: string
}

interface UserProfile {
  id: string
  email: string
  display_name?: string
  photo_url?: string
  phone_number?: string
}

export default function DashboardPage() {
  const { user } = useUser()
  const { t } = useTranslation()
  const router = useRouter()
  const [listings, setListings] = useState<Listing[]>([])
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [editingListing, setEditingListing] = useState<Listing | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  useEffect(() => {
    if (user) {
      loadUserData()
    }
  }, [user])

  const loadUserData = async () => {
    try {
      setLoading(true)
      
      // Load user profile
      const profileResponse = await fetch(`/api/users/${user.uid}`)
      if (profileResponse.ok) {
        const { user: profile } = await profileResponse.json()
        setUserProfile(profile)
      } else {
        // Create user profile if doesn't exist
        await createUserProfile()
      }
      
      // Load user listings
      const listingsResponse = await fetch(`/api/users/${user.uid}/listings`)
      if (listingsResponse.ok) {
        const { listings: userListings } = await listingsResponse.json()
        setListings(userListings || [])
      }
    } catch (error) {
      console.error('Error loading user data:', error)
    } finally {
      setLoading(false)
    }
  }

  const createUserProfile = async () => {
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: user.uid,
          email: user.email,
          display_name: user.displayName,
          photo_url: user.photoURL
        })
      })
      
      if (response.ok) {
        const { user: profile } = await response.json()
        setUserProfile(profile)
      }
    } catch (error) {
      console.error('Error creating user profile:', error)
    }
  }

  const handleEditListing = (listing: Listing) => {
    setEditingListing(listing)
    setIsEditDialogOpen(true)
  }

  const handleDeleteListing = async (listingId: string) => {
    if (!confirm('Are you sure you want to delete this listing?')) return
    
    try {
      const response = await fetch(`/api/listings/${listingId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        setListings(prev => prev.filter(l => l.id !== listingId))
      }
    } catch (error) {
      console.error('Error deleting listing:', error)
    }
  }

  const handleToggleListingStatus = async (listingId: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/listings/${listingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !isActive })
      })
      
      if (response.ok) {
        setListings(prev => prev.map(l => 
          l.id === listingId ? { ...l, is_active: !isActive } : l
        ))
      }
    } catch (error) {
      console.error('Error updating listing status:', error)
    }
  }

  if (!user) {
    return (
      <div className="container mx-auto max-w-4xl py-8 px-4">
        <Card>
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Please Login</h2>
            <p className="text-muted-foreground mb-4">
              You need to be logged in to access your dashboard.
            </p>
            <Button onClick={() => router.push('/')}>
              Go to Homepage
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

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

  return (
    <div className="container mx-auto max-w-6xl py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Manage your listings and profile
        </p>
      </div>

      <Tabs defaultValue="listings" className="space-y-6">
        <TabsList>
          <TabsTrigger value="listings">My Listings</TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
        </TabsList>

        <TabsContent value="listings" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">My Listings</h2>
            <Button onClick={() => router.push('/list-item')}>
              <Plus className="w-4 h-4 mr-2" />
              Create New Listing
            </Button>
          </div>

          {listings.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <h3 className="text-xl font-semibold mb-2">No Listings Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Create your first listing to get started.
                </p>
                <Button onClick={() => router.push('/list-item')}>
                  Create Listing
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((listing) => (
                <Card key={listing.id} className="overflow-hidden">
                  <div className="aspect-square relative">
                    {listing.image_urls && listing.image_urls.length > 0 ? (
                      <NextImage
                        src={listing.image_urls[0]}
                        alt={listing.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center">
                        <div className="text-muted-foreground">No Image</div>
                      </div>
                    )}
                    <div className="absolute top-2 right-2">
                      <Badge variant={listing.is_active ? "default" : "secondary"}>
                        {listing.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>
                  
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-lg mb-2 line-clamp-1">
                      {listing.title}
                    </h3>
                    <p className="text-2xl font-bold text-primary mb-2">
                      ${listing.price.toLocaleString()}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {listing.views}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {formatDistanceToNow(new Date(listing.created_at), { addSuffix: true })}
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => router.push(`/item/${listing.custom_id}`)}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditListing(listing)}
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggleListingStatus(listing.id, listing.is_active)}
                      >
                        {listing.is_active ? "Deactivate" : "Activate"}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteListing(listing.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Profile Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {userProfile && (
                <>
                  <div className="flex items-center gap-4">
                    {userProfile.photo_url && (
                      <NextImage
                        src={userProfile.photo_url}
                        alt="Profile"
                        width={64}
                        height={64}
                        className="rounded-full"
                      />
                    )}
                    <div>
                      <h3 className="text-xl font-semibold">
                        {userProfile.display_name || 'No Name'}
                      </h3>
                      <p className="text-muted-foreground">{userProfile.email}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Email</Label>
                      <Input value={userProfile.email} disabled />
                    </div>
                    <div>
                      <Label>Display Name</Label>
                      <Input value={userProfile.display_name || ''} disabled />
                    </div>
                    <div>
                      <Label>Phone Number</Label>
                      <Input value={userProfile.phone_number || ''} disabled />
                    </div>
                    <div>
                      <Label>Member Since</Label>
                      <Input value={new Date(userProfile.created_at).toLocaleDateString()} disabled />
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
