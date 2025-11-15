'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { supabase } from '@/lib/supabase'
import { useSupabase } from '@/lib/supabase-provider'

export default function TestSupabasePage() {
  const { user, loading: authLoading } = useSupabase()
  const [testResults, setTestResults] = useState<any[]>([])
  const [isRunning, setIsRunning] = useState(false)

  console.log('🧪 TestSupabasePage: Component rendered with user:', user?.id)

  const runTests = async () => {
    console.log('🧪 TestSupabasePage: Starting tests')
    setIsRunning(true)
    setTestResults([])

    const tests = [
      {
        name: 'Supabase Client Connection',
        test: async () => {
          const { data, error } = await supabase.from('listings').select('count').limit(1)
          return { success: !error, message: error?.message || 'Connected successfully' }
        }
      },
      {
        name: 'User Authentication',
        test: async () => {
          const { data, error } = await supabase.auth.getUser()
          return { 
            success: !error && !!data.user, 
            message: error?.message || (data.user ? 'User authenticated' : 'No user found')
          }
        }
      },
      {
        name: 'Database Schema - Listings Table',
        test: async () => {
          const { data, error } = await supabase.from('listings').select('*').limit(1)
          return { success: !error, message: error?.message || 'Listings table accessible' }
        }
      },
      {
        name: 'Database Schema - Conversations Table',
        test: async () => {
          const { data, error } = await supabase.from('conversations').select('*').limit(1)
          return { success: !error, message: error?.message || 'Conversations table accessible' }
        }
      },
      {
        name: 'Database Schema - Messages Table',
        test: async () => {
          const { data, error } = await supabase.from('messages').select('*').limit(1)
          return { success: !error, message: error?.message || 'Messages table accessible' }
        }
      },
      {
        name: 'Storage Bucket Access',
        test: async () => {
          const { data, error } = await supabase.storage.from('public').list('', { limit: 1 })
          return { success: !error, message: error?.message || 'Storage bucket accessible' }
        }
      }
    ]

    const results = []
    for (const test of tests) {
      try {
        console.log(`🧪 TestSupabasePage: Running test - ${test.name}`)
        const result = await test.test()
        results.push({ name: test.name, ...result })
        console.log(`🧪 TestSupabasePage: Test result - ${test.name}:`, result)
      } catch (error) {
        console.error(`🧪 TestSupabasePage: Test failed - ${test.name}:`, error)
        results.push({ 
          name: test.name, 
          success: false, 
          message: error instanceof Error ? error.message : 'Unknown error' 
        })
      }
    }

    setTestResults(results)
    setIsRunning(false)
    console.log('🧪 TestSupabasePage: All tests completed:', results)
  }

  const getStatusBadge = (success: boolean) => {
    return success ? (
      <Badge variant="default" className="bg-green-500">✅ Pass</Badge>
    ) : (
      <Badge variant="destructive">❌ Fail</Badge>
    )
  }

  return (
    <div className="container mx-auto max-w-4xl py-8 px-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🧪 Supabase Connection Test
            {authLoading && <Badge variant="secondary">Loading...</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold mb-2">Current Status</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>User Authenticated:</span>
                  {user ? (
                    <Badge variant="default" className="bg-green-500">✅ Yes</Badge>
                  ) : (
                    <Badge variant="secondary">❌ No</Badge>
                  )}
                </div>
                <div className="flex justify-between">
                  <span>User ID:</span>
                  <span className="text-sm font-mono">{user?.id || 'Not available'}</span>
                </div>
                <div className="flex justify-between">
                  <span>User Email:</span>
                  <span className="text-sm">{user?.email || 'Not available'}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">Environment Check</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Supabase URL:</span>
                  <span className="text-sm">
                    {process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ Set' : '❌ Missing'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Supabase Anon Key:</span>
                  <span className="text-sm">
                    {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅ Set' : '❌ Missing'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <Button 
              onClick={runTests} 
              disabled={isRunning}
              className="flex-1"
            >
              {isRunning ? 'Running Tests...' : 'Run Connection Tests'}
            </Button>
          </div>

          {testResults.length > 0 && (
            <div>
              <h3 className="font-semibold mb-4">Test Results</h3>
              <div className="space-y-3">
                {testResults.map((result, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium">{result.name}</div>
                      <div className="text-sm text-muted-foreground">{result.message}</div>
                    </div>
                    {getStatusBadge(result.success)}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-muted p-4 rounded-lg">
            <h4 className="font-semibold mb-2">🔧 Setup Instructions</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Create a Supabase project at <a href="https://supabase.com/dashboard" target="_blank" className="text-blue-500 hover:underline">supabase.com/dashboard</a></li>
              <li>Get your project URL and anon key from Settings → API</li>
              <li>Create <code className="bg-background px-1 rounded">.env.local</code> file with your Supabase credentials</li>
              <li>Run the database schemas in your Supabase SQL Editor</li>
              <li>Create a public storage bucket named "public"</li>
              <li>Refresh this page and run the tests again</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
