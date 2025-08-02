// src/routes/index.tsx
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/')({ 
  component: ApiTestPage,
})

interface ApiResponse {
  status: number
  data: any
  headers: Record<string, string>
  timestamp: string
}

function ApiTestPage() {
  const [endpoint, setEndpoint] = useState('/health')
  const [method, setMethod] = useState('GET')
  const [requestBody, setRequestBody] = useState('')
  const [headers, setHeaders] = useState('Content-Type: application/json')
  const [apiBase, setApiBase] = useState('http://localhost:3001')
  const [response, setResponse] = useState<ApiResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [authToken, setAuthToken] = useState('')

  const predefinedEndpoints = [
    { label: 'Root API Info', method: 'GET', endpoint: '/' },
    { label: 'Health Check', method: 'GET', endpoint: '/health' },
    { label: 'Test Hello', method: 'GET', endpoint: '/test' },
    { label: 'Login (GitHub)', method: 'POST', endpoint: '/auth/github' },
    { label: 'Login (Google)', method: 'POST', endpoint: '/auth/google' },
    { label: 'Get Current User', method: 'GET', endpoint: '/auth/me' },
    { label: 'Logout', method: 'POST', endpoint: '/auth/logout' },
  ]

  const handlePredefinedEndpoint = (predefined: typeof predefinedEndpoints[0]) => {
    setEndpoint(predefined.endpoint)
    setMethod(predefined.method)
    
    // Set default request body for auth endpoints
    if (predefined.endpoint.includes('/auth/') && predefined.method === 'POST' && !predefined.endpoint.includes('/logout')) {
      setRequestBody(JSON.stringify({ 
        email: 'test@example.com',
        password: 'testpassword' 
      }, null, 2))
    } else {
      setRequestBody('')
    }
  }

  const sendRequest = async () => {
    setLoading(true)
    setResponse(null)

    try {
      const url = `${apiBase}${endpoint}`
      
      // Parse headers
      const headerObj: Record<string, string> = {}
      headers.split('\n').forEach(line => {
        const [key, value] = line.split(': ')
        if (key && value) {
          headerObj[key.trim()] = value.trim()
        }
      })

      // Add auth token if provided
      if (authToken) {
        headerObj['Authorization'] = `Bearer ${authToken}`
      }

      const options: RequestInit = {
        method,
        headers: headerObj,
      }

      if (method !== 'GET' && requestBody) {
        options.body = requestBody
      }

      const startTime = Date.now()
      const res = await fetch(url, options)
      const endTime = Date.now()
      
      const responseHeaders: Record<string, string> = {}
      res.headers.forEach((value, key) => {
        responseHeaders[key] = value
      })

      let data
      const contentType = res.headers.get('content-type')
      if (contentType?.includes('application/json')) {
        data = await res.json()
      } else {
        data = await res.text()
      }

      setResponse({
        status: res.status,
        data,
        headers: responseHeaders,
        timestamp: new Date().toISOString(),
      })

    } catch (error) {
      setResponse({
        status: 0,
        data: { error: error instanceof Error ? error.message : 'Unknown error' },
        headers: {},
        timestamp: new Date().toISOString(),
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">OpenPromo API Test Console</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Request Configuration */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Request Configuration</h2>
            
            {/* API Base URL */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">API Base URL</label>
              <input
                type="text"
                value={apiBase}
                onChange={(e) => setApiBase(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="http://localhost:3001"
              />
            </div>

            {/* Predefined Endpoints */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Quick Select</label>
              <div className="grid grid-cols-2 gap-2">
                {predefinedEndpoints.map((pred, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => handlePredefinedEndpoint(pred)}
                    className="text-xs"
                  >
                    {pred.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Method and Endpoint */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Method</label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="DELETE">DELETE</option>
                  <option value="PATCH">PATCH</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Endpoint</label>
                <input
                  type="text"
                  value={endpoint}
                  onChange={(e) => setEndpoint(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="/health"
                />
              </div>
            </div>

            {/* Auth Token */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Auth Token (Optional)</label>
              <input
                type="text"
                value={authToken}
                onChange={(e) => setAuthToken(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Bearer token for authenticated endpoints"
              />
            </div>

            {/* Headers */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Headers</label>
              <textarea
                value={headers}
                onChange={(e) => setHeaders(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Content-Type: application/json\nAuthorization: Bearer token"
              />
            </div>

            {/* Request Body */}
            {method !== 'GET' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Request Body</label>
                <textarea
                  value={requestBody}
                  onChange={(e) => setRequestBody(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={6}
                  placeholder='{\n  "key": "value"\n}'
                />
              </div>
            )}

            {/* Send Button */}
            <Button
              onClick={sendRequest}
              disabled={loading}
              className="w-full"
            >
              {loading ? 'Sending...' : 'Send Request'}
            </Button>
          </div>

          {/* Response Display */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Response</h2>
            
            {!response && !loading && (
              <div className="text-gray-500 text-center py-8">
                Configure your request and click "Send Request" to see the response here.
              </div>
            )}

            {loading && (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                <p className="mt-2 text-gray-600">Sending request...</p>
              </div>
            )}

            {response && (
              <div className="space-y-4">
                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                    response.status >= 200 && response.status < 300 
                      ? 'bg-green-100 text-green-800'
                      : response.status >= 400
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {response.status} {response.status === 0 ? 'Network Error' : ''}
                  </span>
                </div>

                {/* Timestamp */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Timestamp</label>
                  <p className="text-sm text-gray-600">{response.timestamp}</p>
                </div>

                {/* Headers */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Response Headers</label>
                  <pre className="bg-gray-100 p-3 rounded-md text-xs overflow-x-auto">
                    {JSON.stringify(response.headers, null, 2)}
                  </pre>
                </div>

                {/* Response Data */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Response Data</label>
                  <pre className="bg-gray-100 p-3 rounded-md text-sm overflow-x-auto max-h-96 overflow-y-auto">
                    {typeof response.data === 'string' 
                      ? response.data 
                      : JSON.stringify(response.data, null, 2)
                    }
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* API Documentation */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Available Endpoints</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h3 className="font-medium text-gray-900">Public Endpoints</h3>
              <div className="text-sm space-y-1">
                <div><span className="font-mono bg-gray-100 px-2 py-1 rounded">GET /</span> - API information</div>
                <div><span className="font-mono bg-gray-100 px-2 py-1 rounded">GET /health</span> - Health check</div>
                <div><span className="font-mono bg-gray-100 px-2 py-1 rounded">GET /test</span> - Test endpoint (returns hello)</div>
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium text-gray-900">Auth Endpoints</h3>
              <div className="text-sm space-y-1">
                <div><span className="font-mono bg-gray-100 px-2 py-1 rounded">POST /auth/:provider</span> - Login</div>
                <div><span className="font-mono bg-gray-100 px-2 py-1 rounded">GET /auth/me</span> - Current user (auth required)</div>
                <div><span className="font-mono bg-gray-100 px-2 py-1 rounded">POST /auth/logout</span> - Logout (auth required)</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}