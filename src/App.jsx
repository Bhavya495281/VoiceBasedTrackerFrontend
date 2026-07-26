import { useCallback, useEffect, useState } from 'react'

import './App.css'
import axios from 'axios'

function App() {
  const [info, setInfo] = useState({
    isRecording: false,
    loading: false,
    recognition: null
  })

  useEffect(() => {
    // 1. Fixed capitalization: webkitSpeechRecognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      // 2. Fixed constructor capitalization: new SpeechRecognition()
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      
      // 3. Fixed typo: continuous (not continous)
      recognition.continuous = false;

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        console.log("Transcript", transcript);
        handleApiCall(transcript)
      };

      recognition.onerror = (event) => {
        setInfo((prev) => ({ ...prev, isRecording: false }));
        console.log("Speech recognition error", event.error);
      };

      // 4. Added onend event handler to update state if recording stops automatically
      recognition.onend = () => {
        setInfo((prev) => ({ ...prev, isRecording: false }));
      };

      // Removed out-of-scope `console.log("Transcript", transcript)`

      setInfo((prev) => ({ ...prev, recognition }));
    } else {
      console.log("Speech recognition is not supported in this browser.");
    }
  }, [])

  const handleMicClick = useCallback(() => {
    // 5. Fixed inverted logic check
    if (!info.recognition) {
      return console.log("Not Supported");
    }

    if (info.isRecording) {
      info.recognition.stop();
      // Handled via onend handler, but explicit update works too
      setInfo((prev) => ({ ...prev, isRecording: false }));
    } else {
      info.recognition.start();
      setInfo((prev) => ({ ...prev, isRecording: true }));
    }
  }, [info])
  const handleApiCall=useCallback(async (voiceText)=>{
    const payload={
      voiceText,
    }
    const response=await axios.post("http://localhost:5000/tasks/create",payload)
  },[])
  return (
  <div className="app-container">
    <button 
      className={`mic-btn ${info.isRecording ? 'recording' : ''}`} 
      onClick={handleMicClick}
    >
      {info.isRecording ? 'Turn Off the Mic' : 'Use Mic'}
    </button>

    <span className={`status-badge ${info.isRecording ? 'active' : 'idle'}`}>
      {info.isRecording ? '● Recording in progress...' : 'Mic is idle'}
    </span>
  </div>
)
}

export default App