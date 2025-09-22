'use client'

import { useState } from 'react'

interface Folder {
  id: string
  name: string
  files: File[]
}

interface File {
  id: string
  name: string
  content: string
}

interface FolderTreeProps {
  folders: Folder[]
  setFolders: (folders: Folder[]) => void
  selectedFile: string | null
  setSelectedFile: (fileId: string | null) => void
  setFileContent: (content: string) => void
}

export default function FolderTree({ 
  folders, 
  setFolders, 
  selectedFile, 
  setSelectedFile, 
  setFileContent 
}: FolderTreeProps) {
  const [newFolderName, setNewFolderName] = useState('')
  const [newFileName, setNewFileName] = useState('')
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set())

  const createFolder = () => {
    if (newFolderName.trim()) {
      const newFolder: Folder = {
        id: Date.now().toString(),
        name: newFolderName.trim(),
        files: []
      }
      setFolders([...folders, newFolder])
      setNewFolderName('')
    }
  }

  const createFile = (folderId: string) => {
    if (newFileName.trim()) {
      const newFile: File = {
        id: Date.now().toString(),
        name: newFileName.trim(),
        content: ''
      }
      
      setFolders(folders.map(folder => 
        folder.id === folderId 
          ? { ...folder, files: [...folder.files, newFile] }
          : folder
      ))
      setNewFileName('')
    }
  }

  const selectFile = (file: File) => {
    setSelectedFile(file.id)
    setFileContent(file.content)
  }

  const toggleFolder = (folderId: string) => {
    const newExpanded = new Set(expandedFolders)
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId)
    } else {
      newExpanded.add(folderId)
    }
    setExpandedFolders(newExpanded)
  }

  return (
    <div className="h-full bg-gray-50 border-r border-gray-300">
      <div className="p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-2 mb-3">
          <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
            <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
          </svg>
          <h2 className="text-sm font-medium text-gray-900">My Files</h2>
        </div>
        <div className="flex gap-1">
          <input
            type="text"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="Folder name"
            className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            onKeyPress={(e) => e.key === 'Enter' && createFolder()}
          />
          <button
            onClick={createFolder}
            className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition-colors"
            title="Create new folder"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </button>
        </div>
      </div>

      <div className="p-3 space-y-1 max-h-[calc(100vh-200px)] overflow-y-auto">
        {folders.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <svg className="w-12 h-12 mx-auto mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-5l-2-2H5a2 2 0 00-2 2z" />
            </svg>
            <p className="text-sm">No folders yet</p>
            <p className="text-xs text-gray-400 mt-1">Create a folder to get started</p>
          </div>
        )}
        
        {folders.map(folder => (
          <div key={folder.id} className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <div 
              className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50 rounded-t-lg"
              onClick={() => toggleFolder(folder.id)}
            >
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                </svg>
                <span className="text-sm font-medium text-gray-900">{folder.name}</span>
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                  {folder.files.length} {folder.files.length === 1 ? 'file' : 'files'}
                </span>
              </div>
              <svg 
                className={`w-4 h-4 text-gray-400 transition-transform ${expandedFolders.has(folder.id) ? 'rotate-90' : ''}`}
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
            
            {expandedFolders.has(folder.id) && (
              <div className="border-t border-gray-100 bg-gray-50 rounded-b-lg">
                <div className="p-3 border-b border-gray-200 bg-white">
                  <div className="flex gap-1">
                    <input
                      type="text"
                      value={newFileName}
                      onChange={(e) => setNewFileName(e.target.value)}
                      placeholder="Document name"
                      className="flex-1 px-2 py-1.5 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      onKeyPress={(e) => e.key === 'Enter' && createFile(folder.id)}
                    />
                    <button
                      onClick={() => createFile(folder.id)}
                      className="px-2 py-1.5 bg-green-600 text-white rounded text-xs font-medium hover:bg-green-700 focus:ring-1 focus:ring-green-500 transition-colors"
                      title="Add new document"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                    </button>
                  </div>
                </div>
                
                <div className="p-2">
                  {folder.files.length === 0 ? (
                    <div className="text-center py-4 text-gray-500">
                      <svg className="w-8 h-8 mx-auto mb-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p className="text-xs">No documents</p>
                    </div>
                  ) : (
                    folder.files.map(file => (
                      <div
                        key={file.id}
                        className={`flex items-center gap-2 p-2 rounded cursor-pointer text-xs transition-colors ${
                          selectedFile === file.id 
                            ? 'bg-blue-100 text-blue-800 border border-blue-300' 
                            : 'hover:bg-white hover:shadow-sm border border-transparent'
                        }`}
                        onClick={() => selectFile(file)}
                        title={`Open ${file.name}`}
                      >
                        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="flex-1 truncate font-medium">{file.name}</span>
                        {selectedFile === file.id && (
                          <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}