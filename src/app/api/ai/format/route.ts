import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string)

export async function POST(request: NextRequest) {
  try {
    const { text, formatType } = await request.json()

    if (!text || !formatType) {
      return NextResponse.json({ error: 'Text and formatType are required' }, { status: 400 })
    }

    let prompt = ''
    switch (formatType) {
      case 'bullets':
        prompt = `Rewrite the following text as a clear, concise, and well-organized bullet point list. Each bullet should start with a dash (-) and be on its own line. Do not simply add dashes; actually break up the content into meaningful bullet points.\n\nText:\n${text}`
        break
      case 'emphasize':
        prompt = `Rewrite the following text to make it more emphatic, engaging, and impactful while maintaining the original meaning. Use ALL CAPS for the most important words or phrases instead of bold or italics.\n\nText:\n${text}`
        break
      case 'highlight':
        prompt = `Highlight the key points in the following text by wrapping them in <mark> HTML tags. Only use <mark> for the most important terms or concepts.\n\nText:\n${text}`
        break
      case 'bold':
        prompt = `Reformat the following text by making all important terms, concepts, and key phrases ALL CAPS for better readability. Do not use bold, italics, or Markdown.\n\nText:\n${text}`
        break
      default:
        return NextResponse.json({ error: 'Invalid format type' }, { status: 400 })
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const systemPrompt = 'You are a helpful text formatting assistant. Return only the formatted text without any additional commentary or explanations.'
    const fullPrompt = `${systemPrompt}\n\n${prompt}`

    const result = await model.generateContent(fullPrompt)
    const response = await result.response
    const formattedText = response.text() || text

    return NextResponse.json({ formattedText })
  } catch (error) {
    console.error('Error formatting text:', error)
    return NextResponse.json({ error: 'Failed to format text' }, { status: 500 })
  }
}