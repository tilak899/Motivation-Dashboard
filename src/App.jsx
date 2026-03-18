import { useState, useEffect, useRef } from "react";
import "./App.css";

function App() {

  const [quote, setQuote] = useState("");
  const [loading, setLoading] = useState(true);
  const [likedQuotes, setLikedQuotes] = useState(() => {
    const saved = localStorage.getItem("likedQuotes");
    return saved ? JSON.parse(saved) : [];
  });

  const [motivationImage, setMotivationImage] = useState(() => {
    return localStorage.getItem("motivationImage") || null;
  });

  const fileInputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("likedQuotes", JSON.stringify(likedQuotes));
  }, [likedQuotes]);

  useEffect(() => {
    if (motivationImage) {
      localStorage.setItem("motivationImage", motivationImage);
    }
  }, [motivationImage]);

  async function getQuote() {
    setLoading(true);

    try {
      const res = await fetch("https://api.adviceslip.com/advice");
      const data = await res.json();
      setQuote(data.slip.advice);
    } catch {
      setQuote("Unable to load quote.");
    }

    setLoading(false);
  }

  useEffect(() => {
    getQuote();
  }, []);

  function likeQuote() {
    if (!likedQuotes.includes(quote)) {
      setLikedQuotes([...likedQuotes, quote]);
    }
  }

  function clearLikes() {
    setLikedQuotes([]);
  }

  function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setMotivationImage(event.target.result);
    };
    reader.readAsDataURL(file);
  }

  function removeImage() {
    setMotivationImage(null);
    localStorage.removeItem("motivationImage");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="app">

      <div className="card">

        <h1 className="title">Daily Motivation</h1>

        <div className="content-row">

          {/* LEFT */}
          <div className="left-col">

            {loading ? (
              <p className="loading">Loading quote...</p>
            ) : (
              <p className="quote">"{quote}"</p>
            )}

            <div className="buttons">

              <button onClick={getQuote} disabled={loading}>
                New Quote
              </button>

              <button onClick={likeQuote} disabled={loading}>
                Like
              </button>

            </div>

            <div className="liked-section">

              <h3>Liked Quotes ({likedQuotes.length})</h3>

              <div className="liked-list">
                {likedQuotes.map((q, i) => (
                  <p key={i}>• {q}</p>
                ))}
              </div>

              {likedQuotes.length > 0 && (
                <button className="clear-btn" onClick={clearLikes}>
                  Clear Likes
                </button>
              )}

            </div>

          </div>

          {/* RIGHT */}
          <div className="right-col">
            <div className="image-section">
              {motivationImage ? (
                <div className="image-preview-wrapper">
                  <img
                    src={motivationImage}
                    alt="Motivation"
                    className="motivation-image"
                  />
                  <button className="remove-image-btn" onClick={removeImage}>
                    ✕
                  </button>
                </div>
              ) : (
                <div
                  className="image-upload-area"
                  onClick={() => fileInputRef.current.click()}
                >
                  <div className="upload-icon">🖼️</div>
                  <p>Add your motivation picture</p>
                  <span>Click to upload</span>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                style={{ display: "none" }}
              />
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

export default App;