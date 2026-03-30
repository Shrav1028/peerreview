import { reviewPR } from "../../../lib/groq"


export async function POST(req: Request) {
  const { prUrl } = await req.json()
  const result = await reviewPR(prUrl)

   const readable = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder()
      for await (const chunk of result) {
        const text = chunk.choices[0]?.delta?.content || ""
        controller.enqueue(encoder.encode(text))
      }
      controller.close()
    }
  })

  return new Response(readable, {
    headers: { "Content-Type": "text/plain; charset=utf-8" }
  })
}