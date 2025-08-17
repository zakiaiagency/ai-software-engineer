// This is the main page for our user. It's written in TypeScript and uses React.
// Don't worry, you don't need to understand it. Just copy and paste!

"use client"; // This special line tells Next.js that this is an interactive component.

import { useState } from "react";

export default function HomePage() {
  // 'useState' is how we store data that can change, like what the user types.
  const [prompt, setPrompt] = useState(""); // Stores the user's text request.
  const [code, setCode] = useState(""); // Stores the code the AI generates.
  const [isLoading, setIsLoading] = useState(false); // Tracks if the AI is "thinking".

  // This function runs when the user clicks the "Generate Code" button.
  const handleGenerateCode = async () => {
    if (!prompt) {
      alert("Please enter a prompt!");
      return;
    }

    setIsLoading(true); // Show the loading message.
    setCode(""); // Clear any old code.

    try {
      // We send the user's prompt to our own backend "engine".
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();

      if (response.ok) {
        setCode(data.code); // If successful, show the generated code.
      } else {
        throw new Error(data.error || "Something went wrong.");
      }
    } catch (error) {
      // If there's an error, show it to the user.
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
      setCode(`// Error: ${errorMessage}`);
    } finally {
      setIsLoading(false); // Hide the loading message.
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center bg-gray-900 text-white p-8 sm:p-12 md:p-24">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-center bg-gradient-to-r from-blue-400 to-purple-500 text-transparent bg-clip-text pb-4">
          AI Software Engineer Agent
        </h1>
        <p className="text-center text-gray-400 mb-12">
          Enter a description of what you want to build, and the AI will generate the code for you.
        </p>

        {/* This is the input area and button */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A modern login form with a blue 'Submit' button"
            className="flex-grow p-4 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500 h-24 sm:h-auto"
          />
          <button
            onClick={handleGenerateCode}
            disabled={isLoading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 text-white font-bold py-2 px-6 rounded-md transition-colors duration-300"
          >
            {isLoading ? "Generating..." : "Generate Code"}
          </button>
        </div>

        {/* This is where the generated code will appear */}
        <div className="w-full bg-gray-800 rounded-md border border-gray-700">
          <div className="bg-gray-700 px-4 py-2 rounded-t-md text-gray-300">
            <p>Generated Code</p>
          </div>
          <pre className="p-6 text-sm overflow-x-auto">
            <code className="language-html">{code}</code>
          </pre>
        </div>

      </div>
    </main>
  );
}