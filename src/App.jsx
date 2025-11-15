import { useState, useRef, useEffect } from 'react';

function App() {
  const [step, setStep] = useState('front'); // front, back, name, saved
  const [frontImage, setFrontImage] = useState(null);
  const [backImage, setBackImage] = useState(null);
  const [cardName, setCardName] = useState('');
  const [cards, setCards] = useState([]);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    // Load saved cards from localStorage
    const saved = localStorage.getItem('visitingCards');
    if (saved) {
      setCards(JSON.parse(saved));
    }
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
    }
  };

  const captureImage = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (canvas && video) {
      const ctx = canvas.getContext('2d');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);
      const dataURL = canvas.toDataURL('image/png');
      if (step === 'front') {
        setFrontImage(dataURL);
        setStep('back');
      } else if (step === 'back') {
        setBackImage(dataURL);
        setStep('name');
      }
    }
  };

  const saveCard = () => {
    if (cardName && frontImage && backImage) {
      const newCard = { name: cardName, front: frontImage, back: backImage };
      const updatedCards = [...cards, newCard];
      setCards(updatedCards);
      localStorage.setItem('visitingCards', JSON.stringify(updatedCards));
      setStep('saved');
      // Reset
      setFrontImage(null);
      setBackImage(null);
      setCardName('');
    }
  };

  const downloadImage = (dataURL, filename) => {
    const link = document.createElement('a');
    link.href = dataURL;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadBoth = (card) => {
    downloadImage(card.front, `${card.name}.png`);
    downloadImage(card.back, `${card.name}_back.png`);
  };

  const downloadAll = () => {
    cards.forEach(card => {
      downloadImage(card.front, `${card.name}.png`);
      downloadImage(card.back, `${card.name}_back.png`);
    });
  };

  const reset = () => {
    setStep('front');
    setFrontImage(null);
    setBackImage(null);
    setCardName('');
  };

  useEffect(() => {
    if (step === 'front' || step === 'back') {
      startCamera();
    }
  }, [step]);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
      <h1 className="text-3xl font-bold mb-8 text-center">Visiting Card Scanner</h1>
      
      {step === 'front' && (
        <div className="text-center">
          <h2 className="text-xl mb-4">Capture Front of Card</h2>
          <video ref={videoRef} autoPlay className="border rounded mb-4"></video>
          <button onClick={captureImage} className="bg-blue-500 text-white px-4 py-2 rounded">Capture Front</button>
        </div>
      )}
      
      {step === 'back' && (
        <div className="text-center">
          <h2 className="text-xl mb-4">Capture Back of Card</h2>
          <video ref={videoRef} autoPlay className="border rounded mb-4"></video>
          <button onClick={captureImage} className="bg-blue-500 text-white px-4 py-2 rounded">Capture Back</button>
        </div>
      )}
      
      {step === 'name' && (
        <div className="text-center">
          <h2 className="text-xl mb-4">Name the Card</h2>
          <input
            type="text"
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
            placeholder="Enter card name"
            className="border px-4 py-2 rounded mb-4"
          />
          <br />
          <button onClick={saveCard} className="bg-green-500 text-white px-4 py-2 rounded mr-2">Save Card</button>
          <button onClick={reset} className="bg-gray-500 text-white px-4 py-2 rounded">Reset</button>
        </div>
      )}
      
      {step === 'saved' && (
        <div className="text-center">
          <h2 className="text-xl mb-4">Card Saved Successfully!</h2>
          <button onClick={reset} className="bg-blue-500 text-white px-4 py-2 rounded">Scan Another Card</button>
        </div>
      )}
      
      <canvas ref={canvasRef} className="hidden"></canvas>
      
      <div className="mt-8">
        <h3 className="text-lg mb-4">Saved Cards</h3>
        <button onClick={downloadAll} className="bg-red-500 text-white px-4 py-2 rounded mb-4">Download All Cards</button>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((card, index) => (
            <div key={index} className="bg-white p-4 rounded shadow">
              <h4 className="font-bold">{card.name}</h4>
              <img src={card.front} alt="Front" className="w-full h-32 object-cover mb-2" />
              <img src={card.back} alt="Back" className="w-full h-32 object-cover mb-2" />
              <button onClick={() => downloadBoth(card)} className="bg-green-500 text-white px-2 py-1 rounded mr-2 text-sm">Download Both</button>
              <button onClick={() => downloadImage(card.front, `${card.name}.png`)} className="bg-blue-500 text-white px-2 py-1 rounded mr-2 text-sm">Download Front</button>
              <button onClick={() => downloadImage(card.back, `${card.name}_back.png`)} className="bg-blue-500 text-white px-2 py-1 rounded text-sm">Download Back</button>
            </div>
          ))}
        </div>
      </div>
      
      <footer className="mt-8 text-center text-gray-600">
        Developed by Maninfini Automation
      </footer>
    </div>
  );
}

export default App;