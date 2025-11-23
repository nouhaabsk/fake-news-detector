# model.py - Modèle de détection de fake news

import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import re
import time

class FakeNewsDetector:
    def __init__(self):
        """
        Initialise le modèle BERT pour la détection de fake news.
        Pour ce MVP, on utilise un modèle pré-entraîné.
        """
        print("🔄 Chargement du modèle BERT...")
        
        # Utilisation d'un modèle BERT léger pour la démo
        # Dans la version finale, vous entraînerez votre propre modèle
        model_name = "distilbert-base-uncased"
        
        try:
            self.tokenizer = AutoTokenizer.from_pretrained(model_name)
            # Pour la démo, on utilise un modèle de classification générique
            # Vous devrez fine-tuner avec votre dataset de fake news
            self.model = AutoModelForSequenceClassification.from_pretrained(
                model_name,
                num_labels=2  # 0: Fake, 1: Real
            )
            self.model.eval()
            print("✅ Modèle chargé avec succès")
        except Exception as e:
            print(f"❌ Erreur lors du chargement: {e}")
            raise
    
    def preprocess_text(self, text):
        """
        Nettoie et prépare le texte pour l'analyse.
        """
        # Supprimer les URLs
        text = re.sub(r'http\S+|www\S+|https\S+', '', text, flags=re.MULTILINE)
        
        # Supprimer les caractères spéciaux excessifs
        text = re.sub(r'[^\w\s\.,!?;:]', '', text)
        
        # Supprimer les espaces multiples
        text = re.sub(r'\s+', ' ', text).strip()
        
        return text
    
    def analyze(self, text):
        """
        Analyse un texte et retourne un score de fiabilité.
        
        Returns:
            dict: {
                'score': float (0-100),
                'classification': str ('Probable Réel' ou 'Probable Fake'),
                'confidence': float (0-100),
                'processing_time': str
            }
        """
        start_time = time.time()
        
        # Prétraitement
        cleaned_text = self.preprocess_text(text)
        
        # Tokenisation
        inputs = self.tokenizer(
            cleaned_text,
            return_tensors="pt",
            truncation=True,
            max_length=512,
            padding=True
        )
        
        # Prédiction
        with torch.no_grad():
            outputs = self.model(**inputs)
            logits = outputs.logits
            probabilities = torch.softmax(logits, dim=1)
        
        # Extraction des scores
        fake_prob = probabilities[0][0].item()
        real_prob = probabilities[0][1].item()
        
        # Score de fiabilité (0-100%)
        # Plus c'est élevé, plus c'est fiable
        reliability_score = real_prob * 100
        
        # Classification
        classification = "Probable Réel" if reliability_score >= 50 else "Probable Fake"
        
        # Calcul du temps de traitement
        processing_time = time.time() - start_time
        
        # Calcul de la confiance (basée sur la différence entre les deux probabilités)
        confidence = abs(real_prob - fake_prob) * 100
        
        return {
            'score': round(reliability_score, 2),
            'classification': classification,
            'confidence': round(confidence, 2),
            'processing_time': f"{processing_time:.2f}s",
            'text_length': len(text),
            'word_count': len(text.split())
        }
    
    def batch_analyze(self, texts):
        """
        Analyse plusieurs textes en batch.
        Utile pour le traitement avec n8n.
        """
        results = []
        for text in texts:
            result = self.analyze(text)
            results.append(result)
        return results


# Fonction de test
if __name__ == "__main__":
    print("🧪 Test du modèle de détection de fake news\n")
    
    detector = FakeNewsDetector()
    
    # Texte de test 1 : Article réaliste
    test_text_1 = """
    Le gouvernement français a annoncé aujourd'hui de nouvelles mesures 
    économiques visant à réduire l'inflation. Ces mesures comprennent 
    une baisse des taux d'intérêt et des investissements dans les 
    infrastructures publiques. Le ministre de l'Économie a déclaré 
    que ces actions permettront de stabiliser les prix.
    """
    
    print("📰 Test 1 : Article réaliste")
    result_1 = detector.analyze(test_text_1)
    print(f"Score: {result_1['score']}%")
    print(f"Classification: {result_1['classification']}")
    print(f"Confiance: {result_1['confidence']}%")
    print(f"Temps: {result_1['processing_time']}\n")
    
    # Texte de test 2 : Contenu suspect
    test_text_2 = """
    INCROYABLE !!! Les scientifiques cachent la vérité !!! 
    Cliquez ici pour découvrir le secret que PERSONNE ne veut 
    que vous sachiez !!! PARTAGEZ AVANT QUE ÇA SOIT SUPPRIMÉ !!!
    """
    
    print("📰 Test 2 : Contenu suspect")
    result_2 = detector.analyze(test_text_2)
    print(f"Score: {result_2['score']}%")
    print(f"Classification: {result_2['classification']}")
    print(f"Confiance: {result_2['confidence']}%")
    print(f"Temps: {result_2['processing_time']}")