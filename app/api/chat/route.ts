import { NextResponse } from "next/server"

type ChatRequestBody = {
  message?: string
}

export async function POST(req: Request) {
  try {
    const { message }: ChatRequestBody = await req.json()
    if (!message || !message.trim()) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 })
    }

    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "Server misconfiguration: OPENAI_API_KEY is not set" }, { status: 500 })
    }

    // Use OpenAI Responses API per provided integration details
    const completionRes = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-5-nano",
        input: `You are AI Alonso, an F1 expert. Keep answers concise.\n\nUser: ${message}`,
        store: false,
      }),
    })

    if (!completionRes.ok) {
      const errorText = await completionRes.text()
      return NextResponse.json(
        { error: "OpenAI API error", details: errorText },
        { status: completionRes.status },
      )
    }

    const data = await completionRes.json()
    // Responses API convenience field
    const reply: string =
      (typeof data?.output_text === "string" ? data.output_text : "") ||
      data?.choices?.[0]?.message?.content ||
      ""

    return NextResponse.json({ reply, raw: data })
  } catch (err) {
    return NextResponse.json({ error: "Unexpected server error" }, { status: 500 })
  }
}


