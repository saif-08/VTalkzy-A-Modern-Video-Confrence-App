
import './App.css';
import {Route,BrowserRouter,Routes} from "react-router-dom";
import LandingPage from './pages/LandingPage';
import Authentication from './pages/Authentication';
import { AuthProvider } from './contexts/AuthContext';
import VideoMeet from './pages/VideoMeet';
import HomePage from './pages/HomePage';
import History from './pages/History';
import { HistoryProvider } from './contexts/HistoryContext';


function App() {
  return (
    <>
    <BrowserRouter>
    <AuthProvider>
      <HistoryProvider>
    <Routes>
      <Route path="/" element={<LandingPage />}></Route>
      <Route path="/auth" element={<Authentication />} />
      <Route path="/:url" element={<VideoMeet />} />
      <Route path="/home" element={<HomePage />}></Route>
      <Route path="/history" element={<History />}/>
    </Routes>
    </HistoryProvider>
    </AuthProvider>
    </BrowserRouter>
    </>
  );
}

export default App;
