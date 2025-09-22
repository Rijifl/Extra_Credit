'use client'

import { useState } from 'react'
import FolderTree from '@/components/FolderTree'
import TextEditor from '@/components/TextEditor'
import AIToolbar from '@/components/AIToolbar'

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<string | null>(null)
  const [fileContent, setFileContent] = useState<string>('')
  const [folders, setFolders] = useState<any[]>([])

  return (
    <main className="flex h-screen bg-gray-50">
      <div className="w-1/4 bg-white shadow-lg">
        <FolderTree 
          folders={folders}
          setFolders={setFolders}
          selectedFile={selectedFile}
          setSelectedFile={setSelectedFile}
          setFileContent={setFileContent}
        />
      </div>
      
      <div className="flex-1 flex flex-col">
        <AIToolbar />
        
        <div className="flex-1 p-6">
          <TextEditor
            content={fileContent}
            setContent={setFileContent}
            selectedFile={selectedFile}
          />
        </div>
      </div>
    </main>
  )
}