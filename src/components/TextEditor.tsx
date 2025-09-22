'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { saveAs } from 'file-saver'
import jsPDF from 'jspdf'
import { Document, Packer, Paragraph, TextRun } from 'docx'

interface TextEditorProps {
  content: string
  setContent: (content: string) => void
  selectedFile: string | null
}

export default function TextEditor({ content, setContent, selectedFile }: TextEditorProps) {
  const [selectedText, setSelectedText] = useState('')
  const [selectionStart, setSelectionStart] = useState(0)
  const [selectionEnd, setSelectionEnd] = useState(0)
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; visible: boolean }>({ x: 0, y: 0, visible: false })
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleTextSelection = () => {
    if (textareaRef.current) {
      const start = textareaRef.current.selectionStart
      const end = textareaRef.current.selectionEnd
      const selected = content.substring(start, end)
      
      setSelectedText(selected)
      setSelectionStart(start)
      setSelectionEnd(end)
    }
  }

  const handleRightClick = (e: React.MouseEvent) => {
    e.preventDefault()
    
    // Only show context menu if there's selected text
    if (selectedText.trim()) {
      setContextMenu({
        x: e.clientX,
        y: e.clientY,
        visible: true
      })
    }
  }

  const handleClickOutside = () => {
    setContextMenu({ x: 0, y: 0, visible: false })
  }

  // Close context menu when clicking elsewhere
  useEffect(() => {
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  const formatText = useCallback(async (formatType: string) => {
    if (!selectedText) return

    try {
      const response = await fetch('/api/ai/format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text: selectedText, 
          formatType 
        }),
      })

      if (response.ok) {
        const { formattedText } = await response.json()
        const newContent = content.substring(0, selectionStart) + 
                          formattedText + 
                          content.substring(selectionEnd)
        setContent(newContent)
      }
    } catch (error) {
      console.error('Error formatting text:', error)
    }
  }, [selectedText, selectionStart, selectionEnd, content, setContent])

  const generateImage = useCallback(async () => {
    if (!selectedText) return

    try {
      const response = await fetch('/api/ai/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: selectedText }),
      })

      if (response.ok) {
        const { imageUrl } = await response.json()
        const imageMarkdown = `\n![Generated Image](${imageUrl})\n`
        const newContent = content.substring(0, selectionEnd) + 
                          imageMarkdown + 
                          content.substring(selectionEnd)
        setContent(newContent)
      }
    } catch (error) {
      console.error('Error generating image:', error)
    }
  }, [selectedText, selectionEnd, content, setContent])

  const downloadAsPDF = useCallback(async () => {
    if (!content) return

    const pdf = new jsPDF()
    const splitText = pdf.splitTextToSize(content, 180)
    pdf.text(splitText, 10, 10)
    pdf.save(`${selectedFile || 'document'}.pdf`)
  }, [content, selectedFile])

  const downloadAsDOCX = useCallback(async () => {
    if (!content) return

    const doc = new Document({
      sections: [{
        properties: {},
        children: content.split('\n').map(line => 
          new Paragraph({
            children: [new TextRun(line || ' ')],
          })
        ),
      }],
    })

    const blob = await Packer.toBlob(doc)
    saveAs(blob, `${selectedFile || 'document'}.docx`)
  }, [content, selectedFile])

  if (!selectedFile) {
    return (
      <div className="flex items-center justify-center h-full bg-white">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 mx-auto mb-6 bg-blue-50 rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-xl font-medium text-gray-900 mb-2">Welcome to AI Text Editor</h3>
          <p className="text-gray-600 mb-4">Create powerful documents with AI assistance</p>
          <div className="bg-gray-50 rounded-lg p-4 text-left">
            <h4 className="font-medium text-gray-900 mb-2">Get started:</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Create a folder in the sidebar</li>
              <li>• Add a text document</li>
              <li>• Select text to use AI formatting</li>
            </ul>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Toolbar */}
      <div className="border-b border-gray-200 p-4 bg-gray-50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium text-gray-900">AI Formatting Tools</h3>
          {selectedText && (
            <div className="flex items-center gap-2 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
              </svg>
              {selectedText.length} characters selected
            </div>
          )}
        </div>
        
        {/* AI Formatting Buttons */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-4">
          <button
            onClick={() => formatText('bullets')}
            disabled={!selectedText}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedText 
                ? 'bg-white border border-gray-300 text-gray-700 hover:bg-blue-50 hover:border-blue-300 shadow-sm hover:shadow' 
                : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
            }`}
            title="Convert to bullet points"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            Bullets
          </button>
          
          <button
            onClick={() => formatText('emphasize')}
            disabled={!selectedText}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedText 
                ? 'bg-white border border-gray-300 text-gray-700 hover:bg-green-50 hover:border-green-300 shadow-sm hover:shadow' 
                : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
            }`}
            title="Make text more emphatic"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Emphasize
          </button>
          
          <button
            onClick={() => formatText('highlight')}
            disabled={!selectedText}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedText 
                ? 'bg-white border border-gray-300 text-gray-700 hover:bg-yellow-50 hover:border-yellow-300 shadow-sm hover:shadow' 
                : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
            }`}
            title="Highlight important parts"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
            </svg>
            Highlight
          </button>
          
          <button
            onClick={() => formatText('bold')}
            disabled={!selectedText}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedText 
                ? 'bg-white border border-gray-300 text-gray-700 hover:bg-purple-50 hover:border-purple-300 shadow-sm hover:shadow' 
                : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
            }`}
            title="Make text bold"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 4a1 1 0 011-1h6a4.5 4.5 0 013.256 7.606A4.5 4.5 0 0110.5 18H4a1 1 0 01-1-1V4zm2 1v12h5.5a2.5 2.5 0 000-5H5V9h4.5a2.5 2.5 0 000-5H5z" clipRule="evenodd" />
            </svg>
            Bold
          </button>
          
          <button
            onClick={generateImage}
            disabled={!selectedText}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedText 
                ? 'bg-white border border-gray-300 text-gray-700 hover:bg-red-50 hover:border-red-300 shadow-sm hover:shadow' 
                : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
            }`}
            title="Generate image from text"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Image
          </button>
        </div>
        
        {/* Export Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={downloadAsPDF}
              disabled={!content}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                content 
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm hover:shadow' 
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
              title="Export as PDF"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export PDF
            </button>
            
            <button
              onClick={downloadAsDOCX}
              disabled={!content}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                content 
                  ? 'bg-teal-600 text-white hover:bg-teal-700 shadow-sm hover:shadow' 
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
              title="Export as DOCX"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export DOCX
            </button>
          </div>
        </div>
      </div>

      {/* Text Editor */}
      <div className="flex-1 p-6 relative">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onSelect={handleTextSelection}
          onMouseUp={handleTextSelection}
          onKeyUp={handleTextSelection}
          onContextMenu={handleRightClick}
          className="w-full h-full resize-none focus:outline-none text-gray-900 leading-relaxed text-base placeholder-gray-400"
          placeholder="Start writing your document here... Select text to use AI formatting features."
          style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
        />

        {/* Right-click Context Menu */}
        {contextMenu.visible && selectedText && (
          <div
            className="fixed bg-white border border-gray-300 rounded-lg shadow-lg py-2 z-50 min-w-[200px]"
            style={{
              left: `${Math.min(contextMenu.x, window.innerWidth - 220)}px`,
              top: `${Math.min(contextMenu.y, window.innerHeight - 300)}px`
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-3 py-2 text-xs text-gray-500 border-b border-gray-200 font-medium">
              AI Formatting ({selectedText.length} chars)
            </div>
            
            <button
              onClick={() => {
                formatText('bullets')
                setContextMenu({ x: 0, y: 0, visible: false })
              }}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              Convert to Bullets
            </button>
            
            <button
              onClick={() => {
                formatText('emphasize')
                setContextMenu({ x: 0, y: 0, visible: false })
              }}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Make Emphatic
            </button>
            
            <button
              onClick={() => {
                formatText('highlight')
                setContextMenu({ x: 0, y: 0, visible: false })
              }}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-yellow-50 hover:text-yellow-700"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
              </svg>
              Highlight Key Points
            </button>
            
            <button
              onClick={() => {
                formatText('bold')
                setContextMenu({ x: 0, y: 0, visible: false })
              }}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-purple-50 hover:text-purple-700"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h6a4.5 4.5 0 013.256 7.606A4.5 4.5 0 0110.5 18H4a1 1 0 01-1-1V4zm2 1v12h5.5a2.5 2.5 0 000-5H5V9h4.5a2.5 2.5 0 000-5H5z" clipRule="evenodd" />
              </svg>
              Make Bold
            </button>
            
            <div className="border-t border-gray-200 mt-2 pt-2">
              <button
                onClick={() => {
                  generateImage()
                  setContextMenu({ x: 0, y: 0, visible: false })
                }}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-700"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Generate Image
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}