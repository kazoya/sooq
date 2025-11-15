import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const files = formData.getAll('images') as File[]
    const itemId = formData.get('itemId') as string

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 })
    }

    if (!itemId) {
      return NextResponse.json({ error: 'Item ID is required' }, { status: 400 })
    }

    // Create upload directory for this item
    const uploadDir = join(process.cwd(), 'public', 'uploads', itemId)
    await mkdir(uploadDir, { recursive: true })

    const imageUrls: string[] = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const buffer = await file.arrayBuffer()
      const filename = `${i.toString().padStart(3, '0')}.${file.name.split('.').pop()}`
      const filepath = join(uploadDir, filename)
      
      await writeFile(filepath, Buffer.from(buffer))
      
      // Return relative URL for the image
      imageUrls.push(`/uploads/${itemId}/${filename}`)
    }

    return NextResponse.json({ 
      success: true, 
      imageUrls,
      message: `${files.length} images uploaded successfully` 
    })

  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Failed to upload images' },
      { status: 500 }
    )
  }
}
