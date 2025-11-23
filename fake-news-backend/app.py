# app.py - API Flask pour le détecteur de fake news

from flask import Flask, request, jsonify
from flask_cors import CORS
from model import FakeNewsDetector
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)  # Permet les requêtes depuis le frontend React

# Initialisation du modèle au démarrage
print("🚀 Démarrage de l'API Flask...")
detector = FakeNewsDetector()

# Route de santé (health check)
@app.route('/health', methods=['GET'])
def health():
    """Vérifie que l'API fonctionne."""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'model_loaded': detector is not None
    })

# Route principale d'analyse
@app.route('/api/analyze', methods=['POST'])
def analyze_text():
    """
    Analyse un texte et retourne le score de fiabilité.
    
    Body JSON attendu:
    {
        "text": "Texte de l'article à analyser"
    }
    
    Retourne:
    {
        "score": 75.5,
        "classification": "Probable Réel",
        "confidence": 82.3,
        "processing_time": "1.2s",
        "text_length": 250,
        "word_count": 45,
        "timestamp": "2024-01-20T10:30:00"
    }
    """
    try:
        # Récupération du texte
        data = request.get_json()
        
        if not data or 'text' not in data:
            return jsonify({
                'error': 'Le champ "text" est requis'
            }), 400
        
        text = data['text']
        
        # Validation
        if not text or len(text.strip()) == 0:
            return jsonify({
                'error': 'Le texte ne peut pas être vide'
            }), 400
        
        if len(text.split()) < 10:
            return jsonify({
                'error': 'Le texte doit contenir au moins 10 mots'
            }), 400
        
        # Analyse
        result = detector.analyze(text)
        
        # Ajout du timestamp
        result['timestamp'] = datetime.now().isoformat()
        
        return jsonify(result), 200
    
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return jsonify({
            'error': 'Erreur lors de l\'analyse',
            'details': str(e)
        }), 500

# Route pour analyse en batch
@app.route('/api/analyze-batch', methods=['POST'])
def analyze_batch():
    """
    Analyse plusieurs textes en une seule requête.
    Utile pour l'intégration avec n8n.
    
    Body JSON attendu:
    {
        "texts": ["Texte 1", "Texte 2", "Texte 3"]
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'texts' not in data:
            return jsonify({
                'error': 'Le champ "texts" (liste) est requis'
            }), 400
        
        texts = data['texts']
        
        if not isinstance(texts, list):
            return jsonify({
                'error': '"texts" doit être une liste'
            }), 400
        
        # Analyse de tous les textes
        results = detector.batch_analyze(texts)
        
        return jsonify({
            'count': len(results),
            'results': results,
            'timestamp': datetime.now().isoformat()
        }), 200
    
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return jsonify({
            'error': 'Erreur lors de l\'analyse batch',
            'details': str(e)
        }), 500

# Route pour obtenir des statistiques
@app.route('/api/stats', methods=['GET'])
def get_stats():
    """
    Retourne des statistiques sur l'API.
    """
    return jsonify({
        'model': 'DistilBERT',
        'version': '1.0.0',
        'endpoints': [
            '/health',
            '/api/analyze',
            '/api/analyze-batch',
            '/api/stats'
        ],
        'timestamp': datetime.now().isoformat()
    })

# Page d'accueil (documentation simple)
@app.route('/', methods=['GET'])
def home():
    """Page d'accueil avec documentation."""
    return """
    <html>
    <head>
        <title>Fake News Detector API</title>
        <style>
            body { font-family: Arial; max-width: 800px; margin: 50px auto; padding: 20px; }
            h1 { color: #4f46e5; }
            .endpoint { background: #f3f4f6; padding: 15px; margin: 10px 0; border-radius: 5px; }
            code { background: #e5e7eb; padding: 2px 5px; border-radius: 3px; }
        </style>
    </head>
    <body>
        <h1>🔍 Fake News Detector API</h1>
        <p>API de détection de fake news alimentée par BERT</p>
        
        <h2>Endpoints disponibles :</h2>
        
        <div class="endpoint">
            <h3>POST /api/analyze</h3>
            <p>Analyse un texte unique</p>
            <code>{"text": "Votre texte ici"}</code>
        </div>
        
        <div class="endpoint">
            <h3>POST /api/analyze-batch</h3>
            <p>Analyse plusieurs textes</p>
            <code>{"texts": ["Texte 1", "Texte 2"]}</code>
        </div>
        
        <div class="endpoint">
            <h3>GET /health</h3>
            <p>Vérifie l'état de l'API</p>
        </div>
        
        <div class="endpoint">
            <h3>GET /api/stats</h3>
            <p>Statistiques de l'API</p>
        </div>
    </body>
    </html>
    """

if __name__ == '__main__':
    print("✅ API Flask prête !")
    print("📍 URL: http://localhost:5000")
    print("📖 Documentation: http://localhost:5000\n")
    
    # Mode debug pour le développement
    app.run(debug=True, host='0.0.0.0', port=5000)