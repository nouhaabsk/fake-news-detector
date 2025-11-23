// src/components/FakeNewsDetector.jsx
import React, { useState } from 'react';
import './FakeNewsDetector.css';

const FakeNewsDetector = () => {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('text');

  const analyzeText = async () => {
    if (!text.trim() && !file) {
      setError('Veuillez saisir un texte ou charger un fichier');
      return;
    }

    if (text.trim().split(' ').length < 10) {
      setError('Le texte doit contenir au moins 10 mots');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
  // Appel à l'API Flask
  const response = await fetch('http://localhost:5000/api/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text: text })
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Erreur lors de l\'analyse');
  }

  const data = await response.json();
  setResult(data);

      setResult(mockResult);
    } catch (err) {
      setError('Erreur lors de l\'analyse. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e) => {
    const uploadedFile = e.target.files[0];
    if (uploadedFile) {
      if (uploadedFile.type !== 'text/plain') {
        setError('Seuls les fichiers .txt sont acceptés');
        return;
      }
      setFile(uploadedFile);
      const reader = new FileReader();
      reader.onload = (event) => {
        setText(event.target.result);
      };
      reader.readAsText(uploadedFile);
      setError('');
    }
  };

  const reset = () => {
    setText('');
    setFile(null);
    setResult(null);
    setError('');
  };

  const getScoreClass = (score) => {
    if (score >= 70) return 'high';
    if (score >= 40) return 'medium';
    return 'low';
  };

  return (
    <div className="detector-container">
      <div className="detector-wrapper">
        {/* Header */}
        <div className="header">
          <div className="header-title-wrapper">
            <svg className="header-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h1 className="header-title">Détecteur de Fake News</h1>
          </div>
          <p className="header-subtitle">
            Vérifiez la fiabilité d'un article grâce à l'intelligence artificielle
          </p>
        </div>

        {/* Main Card */}
        <div className="main-card">
          {!result ? (
            <>
              {/* Tabs */}
              <div className="tabs">
                <button
                  onClick={() => setActiveTab('text')}
                  className={`tab-button ${activeTab === 'text' ? 'active' : ''}`}
                >
                  📝 Saisir un texte
                </button>
                <button
                  onClick={() => setActiveTab('file')}
                  className={`tab-button ${activeTab === 'file' ? 'active' : ''}`}
                >
                  📄 Charger un fichier
                </button>
              </div>

              {/* Text Input */}
              {activeTab === 'text' && (
                <div className="input-section">
                  <label className="input-label">Article à analyser</label>
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Collez ici le texte de l'article à vérifier (minimum 10 mots)..."
                    className="text-input"
                    disabled={loading}
                  />
                  <div className="input-footer">
                    <span className="word-count">
                      {text.split(' ').filter(w => w).length} mots
                    </span>
                    {text.length > 0 && (
                      <button onClick={() => setText('')} className="clear-button">
                        Effacer
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* File Upload */}
              {activeTab === 'file' && (
                <div className="input-section">
                  <label className="input-label">Charger un fichier texte (.txt)</label>
                  <div className="file-upload-area">
                    <input
                      type="file"
                      accept=".txt"
                      onChange={handleFileUpload}
                      className="file-input"
                      id="file-upload"
                    />
                    <label htmlFor="file-upload" style={{cursor: 'pointer'}}>
                      <svg className="file-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                      <p className="file-text">
                        {file ? file.name : 'Cliquez pour sélectionner un fichier'}
                      </p>
                      <p className="file-hint">Format accepté : .txt</p>
                    </label>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="error-message">
                  <svg className="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="error-text">{error}</p>
                </div>
              )}

              {/* Info Box */}
              <div className="info-box">
                <svg className="info-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="info-content">
                  <p className="info-title">Comment ça marche ?</p>
                  <p>Notre modèle IA analyse le texte pour détecter des signaux de désinformation. Le score indique la probabilité que l'article soit fiable.</p>
                </div>
              </div>

              {/* Analyze Button */}
              <button
                onClick={analyzeText}
                disabled={loading || (!text.trim() && !file)}
                className="analyze-button"
              >
                {loading ? (
                  <>
                    <svg className="button-icon spinner" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Analyse en cours...
                  </>
                ) : (
                  <>
                    <svg className="button-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                    Analyser l'article
                  </>
                )}
              </button>
            </>
          ) : (
            <>
              {/* Results */}
              <div className="results-header">
                <div className="results-title-wrapper">
                  {result.classification === 'Probable Réel' ? (
                    <svg className="result-icon success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ) : (
                    <svg className="result-icon warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                  <h2 className="results-title">{result.classification}</h2>
                </div>
              </div>

              {/* Score Display */}
              <div className={`score-display ${getScoreClass(result.score)}`}>
                <div className="score-header">
                  <p className="score-label">Score de fiabilité</p>
                  <p className={`score-value ${getScoreClass(result.score)}`}>
                    {result.score.toFixed(1)}%
                  </p>
                </div>
                
                <div className="progress-bar">
                  <div
                    className={`progress-fill ${getScoreClass(result.score)}`}
                    style={{ width: `${result.score}%` }}
                  />
                </div>
              </div>

              {/* Metrics */}
              <div className="metrics-grid">
                <div className="metric-card">
                  <p className="metric-label">Degré de confiance</p>
                  <p className="metric-value">{result.confidence.toFixed(1)}%</p>
                </div>
                <div className="metric-card">
                  <p className="metric-label">Temps de traitement</p>
                  <p className="metric-value">
                    ⏱️ {result.processingTime}
                  </p>
                </div>
              </div>

              {/* Interpretation */}
              <div className="interpretation-box">
                <p className="interpretation-title">Interprétation :</p>
                <p className="interpretation-text">
                  {result.score >= 70 
                    ? "Ce texte présente des caractéristiques d'un article fiable. Cependant, vérifiez toujours les sources originales."
                    : result.score >= 40
                    ? "Ce texte contient des éléments ambigus. Une vérification manuelle approfondie est recommandée."
                    : "Ce texte présente plusieurs signaux de désinformation potentielle. Soyez vigilant et vérifiez les faits."}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="action-buttons">
                <button onClick={reset} className="action-button secondary">
                  Nouvelle analyse
                </button>
                <button
                  onClick={() => {
                    const data = JSON.stringify(result, null, 2);
                    const blob = new Blob([data], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'analyse-fake-news.json';
                    a.click();
                  }}
                  className="action-button primary"
                >
                  Télécharger le rapport
                </button>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="footer">
          <p>Propulsé par BERT & Machine Learning</p>
          <p>⚠️ Cet outil est une aide à la décision, pas une vérité absolue</p>
        </div>
      </div>
    </div>
  );
};

export default FakeNewsDetector;