import { useState } from 'react';
import { useHealthCheck } from '../hooks/useHealthCheck';
import { submitDiagnostic, downloadReport, parseApiError } from '../services/api';
import AppNavbar, { StatusBanners, Footer } from '../components/common/Navbar';
import { Card, CardHeader, SubmitButton, ErrorAlert } from '../components/common/UI';
import { Icons } from '../components/common/Icons';
import MetadataForm from '../components/dashboard/MetadataForm';
import ImageUploader from '../components/dashboard/ImageUploader';
import PredictionResults from '../components/dashboard/PredictionResults';
import ChatPanel from '../components/chat/ChatPanel';

export default function Dashboard() {
  const { apiStatus, checkHealth } = useHealthCheck();
  const [age, setAge] = useState(50);
  const [sex, setSex] = useState('male');
  const [localization, setLocalization] = useState('back');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [result, setResult] = useState(null);

  const processFile = (file) => {
    if (!file.type.match(/image\/(jpeg|png)/)) {
      setErrorMsg('Veuillez sélectionner un fichier JPG ou PNG uniquement.');
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(file);
    setErrorMsg(null);
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!imageFile) {
      setErrorMsg("Veuillez sélectionner une image dermoscopique avant de lancer l'analyse.");
      return;
    }
    setAnalyzing(true);
    setErrorMsg(null);
    setResult(null);
    const fd = new FormData();
    fd.append('file', imageFile);
    fd.append('age', age.toString());
    fd.append('sex', sex);
    fd.append('lesion_localization', localization);
    try {
      const data = await submitDiagnostic(fd);
      setResult(data);
    } catch (err) {
      setErrorMsg(parseApiError(err));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDownload = async () => {
    if (!result) return;
    try {
      const blob = await downloadReport({
        predicted_class: result.predicted_class,
        confidence: result.confidence,
        probabilities: result.probabilities,
        age: result.metadata?.age || age,
        sex: result.metadata?.sex || sex,
        localization: result.metadata?.localization || localization,
        image_filename: result.metadata?.filename || '',
      });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      link.download = `Rapport_MelanoScan_${result.predicted_class.toUpperCase()}_${new Date().toISOString().split('T')[0]}.pdf`;
      link.click();
    } catch {
      setErrorMsg('Impossible de générer le compte-rendu PDF.');
    }
  };

  return (
    <div className="ms-page" style={{ display: 'flex', flexDirection: 'column' }}>
      <AppNavbar apiStatus={apiStatus} onRefresh={checkHealth} showApiStatus />

      <main style={{ flex: 1, maxWidth: 1200, width: '100%', margin: '0 auto', padding: 24, display: 'grid', gridTemplateColumns: '380px 1fr', gap: 20 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <StatusBanners apiStatus={apiStatus} />
          <Card>
            <CardHeader
              icon={<svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{Icons.User}</svg>}
              title="Dossier Patient"
              sub="Métadonnées cliniques"
            />
            <div style={{ padding: 20 }}>
              <form onSubmit={handleAnalyze}>
                <MetadataForm
                  age={age} sex={sex} localization={localization}
                  onAgeChange={setAge} onSexChange={setSex} onLocalizationChange={setLocalization}
                />
                <ImageUploader imageFile={imageFile} imagePreview={imagePreview} onFileSelected={processFile} />
                <SubmitButton analyzing={analyzing} disabled={apiStatus === 'offline'}>
                  <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={analyzing ? 'ms-spin' : ''}>
                    {analyzing ? Icons.Refresh : Icons.Brain}
                  </svg>
                  {analyzing ? 'Analyse en cours…' : "Lancer l'Analyse Multimodale"}
                </SubmitButton>
                <ErrorAlert message={errorMsg} />
              </form>
            </div>
          </Card>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <PredictionResults result={result} onDownload={handleDownload} />
          <ChatPanel
            analysisId={result?.id}
            analysisContext={result}
            detectedClass={result?.predicted_class}
            lastResult={result}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
