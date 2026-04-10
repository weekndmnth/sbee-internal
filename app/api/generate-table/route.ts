import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { buildGeminiPrompt } from '@/lib/buildGeminiPrompt'
import { GenerateTablePayload, GenerateTableResponse } from '@/types'

export const maxDuration = 60

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY environment variable is not set.' },
        { status: 500 }
      )
    }

    const body: GenerateTablePayload = await req.json()

    if (!body.sites || body.sites.length === 0) {
      return NextResponse.json(
        { error: 'No site data provided.' },
        { status: 400 }
      )
    }

    const { systemPrompt, userPrompt } = buildGeminiPrompt(
      body.sites,
      body.reportingPeriod || 'période non spécifiée'
    )

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: systemPrompt,
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json',
      },
    })

    const result = await model.generateContent(userPrompt)
    const response = await result.response
    const text = response.text()

    // Parse and validate the JSON response
    let parsed: GenerateTableResponse
    try {
      // Strip any accidental markdown fences (Gemini sometimes adds them despite instructions)
      const cleaned = text
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```\s*$/, '')
        .trim()
      parsed = JSON.parse(cleaned)
    } catch {
      console.error('Gemini returned non-JSON response:', text)
      return NextResponse.json(
        {
          error:
            "L'IA a retourné une réponse invalide. Veuillez réessayer.",
          raw: text,
        },
        { status: 502 }
      )
    }

    if (!parsed.sites || !Array.isArray(parsed.sites)) {
      return NextResponse.json(
        {
          error: "La structure JSON retournée par l'IA est invalide.",
          raw: text,
        },
        { status: 502 }
      )
    }

    // Validate and fill in any missing fields from our parsed data
    const validatedSites = parsed.sites.map((site) => {
      // Find corresponding input data to use as fallback for numeric fields
      const inputSite = body.sites.find(
        (s) => s.siteId === site.poste || s.siteId === site.poste?.replace(/^C0*/, 'C')
      )

      return {
        poste: site.poste || 'INCONNU',
        nombre_alertes: site.nombre_alertes ?? inputSite?.totalOccurrences ?? 0,
        alertes_critiques: site.alertes_critiques ?? inputSite?.criticalCount ?? 0,
        problemes_cles: site.problemes_cles || '',
        analyses: site.analyses || '',
        actions: site.actions || '',
      }
    })

    return NextResponse.json({ sites: validatedSites } as GenerateTableResponse)
  } catch (error: unknown) {
    console.error('API route error:', error)
    const message =
      error instanceof Error ? error.message : 'Erreur serveur inconnue.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
