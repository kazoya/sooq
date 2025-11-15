'use client'

import { useParams } from 'next/navigation'

export default function TestPage() {
  const params = useParams()
  const itemId = params.id as string

  return (
    <div className="container mx-auto max-w-4xl py-8 px-4">
      <h1>Test Page</h1>
      <p>Item ID: {itemId}</p>
    </div>
  )
}
