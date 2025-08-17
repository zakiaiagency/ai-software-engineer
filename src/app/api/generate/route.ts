// This is our backend "engine". It's a serverless function.
// It receives the prompt from the user interface and talks to the OpenAI "brain".

import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    // 1. Get the user's prompt from the request.
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
    }

    const openaiApiKey = process.env.OPENAI_API_KEY;
    if (!openaiApiKey) {
        return NextResponse.json({ error: "OpenAI API key is not configured." }, { status: 500 });
    }

    // 2. Prepare the message for the AI brain.
    // We "prompt engineer" it by giving it specific instructions.
    const fullPrompt = `
      You are an expert web developer who specializes in clean, modern, and correct HTML and CSS using TailwindCSS.
      Your task is to take a user's description and generate ONLY the HTML code for that component.
      - Do not include any explanations, introductions, or extra text.
      - Do not include \`\`\`html markers.
      - The output must be ONLY the HTML code itself.
      - Use TailwindCSS classes for styling.

      User's request: "${prompt}"
    `;

    // 3. Send the request to the OpenAI API.
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${openaiApiKey}`, // Use the secret key here
      },
      body: JSON.stringify({
        model: "gpt-4o", // The latest and best model
        messages: [{ role: "user", content: fullPrompt }],
        temperature: 0.1, // Makes the AI more focused and less random
        max_tokens: 1500, // Limits the length of the response
      }),
    });

    const data = await response.json();

    if (!response.ok) {
        console.error("OpenAI API Error:", data);
        return NextResponse.json({ error: data.error?.message || "Failed to get response from AI." }, { status: 500 });
    }

    // 4. Send the AI's generated code back to the user interface.
    const generatedCode = data.choices[0].message.content;
    return NextResponse.json({ code: generatedCode });

  } catch (error) {
    console.error("Internal Server Error:", error);
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    return NextResponse.json({ error: `Internal Server Error: ${errorMessage}` }, { status: 500 });
  }
}