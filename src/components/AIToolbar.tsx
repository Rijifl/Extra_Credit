'use client'

export default function AIToolbar() {
  return (
    <div className="bg-white border-b border-gray-300 shadow-sm">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-medium text-gray-900">AI Text Editor</h1>
            <p className="text-xs text-gray-500">Create, format, and export documents</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-600 bg-gray-50 px-3 py-1.5 rounded-full">
            💡 Select text to format with AI
          </div>
        </div>
      </div>
    </div>
  )
}