// src/App.js
import React, { useState } from "react";
import { PRODUCTS } from "./products";
import "./App.css";

/**
 * NOTE: For the AI API:
 * - This example uses OpenAI's chat completions style endpoint.
 * - Set your key in a .env file as: REACT_APP_OPENAI_API_KEY=your_key_here
 * - In production, you should NEVER expose secret keys in frontend.
 *   For this assignment, it's okay just to demonstrate integration.
 */




const App = () => {
  const [preference, setPreference] = useState("");
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [rawResponse, setRawResponse] = useState("");

  const handleChange = (e) => {
    setPreference(e.target.value);
  };

  const getRecommendations = async () => {
    setApiError("");
    setRawResponse("");
    setRecommendedProducts([]);

    if (!preference.trim()) {
      setApiError("Please enter your preference first.");
      return;
    }

    setLoading(true);

    try {
      const model = process.env.REACT_APP_GROQ_MODEL || "mixtral-8x7b-32768";
      const apiKey = process.env.REACT_APP_GROQ_API_KEY;

      if (!apiKey) {
        setApiError("No Groq API key found. Please set REACT_APP_GROQ_API_KEY in .env");
        setLoading(false);
        return;
      }

      const body = {
        model,
        messages: [
          {
            role: "system",
            content:
              "You are a product recommendation engine. " +
              "You will receive a list of products (with id, name, price, description) " +
              "and a user's preference. " +
              "Return ONLY a JSON array of product ids that best match the preference. " +
              "Example: [1, 3, 5]"
          },
          {
            role: "user",
            content: `Products: ${JSON.stringify(
              PRODUCTS
            )}\nUser preference: "${preference}".`
          }
        ],
        temperature: 0.3
      };

      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => "");
        let parsedErr = null;
        try { parsedErr = JSON.parse(errText); } catch (_) { /* non-JSON */ }

        console.error("Groq API returned non-OK:", response.status, errText);

        if (response.status === 429 || parsedErr?.error?.code === "rate_limit_exceeded") {
          setApiError(
            "Groq rate limit exceeded. Falling back to local recommendations."
          );

          const locallyFiltered = PRODUCTS.filter((p) => {
            const text = `${p.name} ${p.description} ${p.category} ${p.price}`.toLowerCase();
            const pref = preference.toLowerCase();
            return text.includes(pref) || pref.includes("phone") || pref.includes("mobile");
          });
          setRecommendedProducts(locallyFiltered);
        } else {
          setApiError(`API error ${response.status}: ${errText || response.statusText}`);
        }

        setLoading(false);
        return;
      }

      const data = await response.json().catch((e) => {
        console.error("Failed to parse JSON from API:", e);
        return null;
      });

      if (!data) {
        setApiError("Empty or invalid JSON response from Groq API.");
        setLoading(false);
        return;
      }

      const content = data.choices?.[0]?.message?.content?.trim() || "[]";
      setRawResponse(content);

      let ids = [];
      try {
        ids = JSON.parse(content);
      } catch (err) {
        console.warn("Failed to parse AI response as JSON. Content:", content);
        setApiError("Could not parse AI response. Showing no recommendations.");
        setRecommendedProducts([]);
        setLoading(false);
        return;
      }

      if (!Array.isArray(ids)) {
        setApiError("AI did not return a valid ID list.");
        setRecommendedProducts([]);
        setLoading(false);
        return;
      }

      const filtered = PRODUCTS.filter((p) => ids.includes(p.id));
      setRecommendedProducts(filtered);
    } catch (err) {
      console.error("Fetch/Network error:", err);
      if (err instanceof TypeError) {
        setApiError(
          "Network/CORS error when calling Groq API. Check browser console and ensure you are not blocked by CORS."
        );
      } else {
        setApiError("Something went wrong while calling the Groq API.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-root">
      <header className="app-header">
        <h1>AI Product Recommendation System</h1>
        <p className="subtitle">
          Type your preference (e.g. <em>"I want a phone under $400 with good camera"</em>) and let
          the AI suggest products from the list.
        </p>
      </header>

      <main className="layout">
        <section className="panel left-panel">
          <h2>Your Preference</h2>
          <textarea
            rows={3}
            value={preference}
            onChange={handleChange}
            placeholder='Example: "I want a phone under $350 with good battery life"'
          />
          <button onClick={getRecommendations} disabled={loading}>
            {loading ? "Getting recommendations..." : "Get Recommendations"}
          </button>

          {apiError && <p className="error-text">{apiError}</p>}

          {rawResponse && (
            <div className="debug-box">
              <h3>AI Raw Response (debug)</h3>
              <pre>{rawResponse}</pre>
            </div>
          )}
        </section>

        <section className="panel right-panel">
          <div className="products-section">
            <h2>All Products</h2>
            <div className="product-list">
              {PRODUCTS.map((p) => (
                <div key={p.id} className="product-card">
                  <h3>{p.name}</h3>
                  <p className="price">${p.price}</p>
                  <p className="category">{p.category}</p>
                  <p className="description">{p.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="products-section">
            <h2>Recommended Products</h2>
            {loading && <p>Thinking…</p>}
            {!loading && recommendedProducts.length === 0 && (
              <p className="hint">No recommendations yet. Try entering a preference above.</p>
            )}
            <div className="product-list">
              {recommendedProducts.map((p) => (
                <div key={p.id} className="product-card highlighted">
                  <h3>{p.name}</h3>
                  <p className="price">${p.price}</p>
                  <p className="category">{p.category}</p>
                  <p className="description">{p.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default App;
