'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  generateItemId, 
  parseItemId, 
  getCreationDate, 
  getShortId, 
  getHumanReadableId,
  generateImagePath,
  generateImagePaths,
  generateSlug,
  isValidItemId
} from '@/lib/id-generator'

export default function TestCustomIdsPage() {
  const [generatedId, setGeneratedId] = useState<string | null>(null)
  const [testId, setTestId] = useState('20241225-143052-a1b2')
  const [parsedId, setParsedId] = useState<any>(null)

  const handleGenerateId = () => {
    const id = generateItemId()
    setGeneratedId(id.full)
    setParsedId(id)
    console.log('🆔 Generated ID:', id)
  }

  const handleParseId = () => {
    const parsed = parseItemId(testId)
    setParsedId(parsed)
    console.log('🔍 Parsed ID:', parsed)
  }

  const handleValidateId = () => {
    const isValid = isValidItemId(testId)
    console.log('✅ ID Valid:', isValid)
    alert(`ID "${testId}" is ${isValid ? 'valid' : 'invalid'}`)
  }

  return (
    <div className="container mx-auto max-w-4xl py-8 px-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">🆔 Custom ID System Test</CardTitle>
          <p className="text-muted-foreground">
            Test the new human-readable ID system for Sooq Classifieds
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          
          {/* Generate New ID */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Generate New ID</h3>
            <Button onClick={handleGenerateId} className="w-full">
              Generate Custom ID
            </Button>
            {generatedId && (
              <div className="p-4 bg-muted rounded-lg">
                <p className="font-mono text-lg">{generatedId}</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Format: YYYYMMDD-HHMMSS-XXXX
                </p>
              </div>
            )}
          </div>

          {/* Parse Existing ID */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Parse Existing ID</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={testId}
                onChange={(e) => setTestId(e.target.value)}
                className="flex-1 px-3 py-2 border rounded-md"
                placeholder="Enter ID to parse"
              />
              <Button onClick={handleParseId}>Parse</Button>
              <Button onClick={handleValidateId} variant="outline">Validate</Button>
            </div>
          </div>

          {/* Display Results */}
          {parsedId && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Parsed Results</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">ID Components</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Full ID:</span>
                      <span className="font-mono text-sm">{parsedId.full}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date:</span>
                      <span className="font-mono text-sm">{parsedId.date}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Time:</span>
                      <span className="font-mono text-sm">{parsedId.time}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Sequence:</span>
                      <span className="font-mono text-sm">{parsedId.sequence}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Derived Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Short ID:</span>
                      <Badge variant="secondary">{getShortId(parsedId.full)}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Creation Date:</span>
                      <span className="text-sm">{getCreationDate(parsedId.full)?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Human Readable:</span>
                      <span className="text-sm">{getHumanReadableId(parsedId.full)}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Image Path Examples */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Image Path Examples</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Single Image Path</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-mono text-sm">
                    {parsedId ? generateImagePath(parsedId.full, 1, 'jpg') : 'Generate ID first'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Multiple Image Paths</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1">
                    {parsedId ? generateImagePaths(parsedId.full, 3, 'jpg').map((path, index) => (
                      <p key={index} className="font-mono text-xs">{path}</p>
                    )) : 'Generate ID first'}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* SEO Slug Example */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">SEO Slug Example</h3>
            <Card>
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground mb-2">
                  Title: "iPhone 15 Pro Max 256GB Space Black"
                </p>
                <p className="font-mono text-sm">
                  {parsedId ? generateSlug(parsedId.full, "iPhone 15 Pro Max 256GB Space Black") : 'Generate ID first'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Benefits */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">System Benefits</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Organization</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="text-sm space-y-1">
                    <li>✅ Date-based folder structure</li>
                    <li>✅ Human-readable timestamps</li>
                    <li>✅ Easy to find by creation date</li>
                    <li>✅ Better for batch operations</li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="text-sm space-y-1">
                    <li>✅ Faster database lookups</li>
                    <li>✅ Optimized storage structure</li>
                    <li>✅ Better caching strategies</li>
                    <li>✅ SEO-friendly URLs</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>

        </CardContent>
      </Card>
    </div>
  )
}
