import { useState } from 'react';
import { Routes, Route, Navigate, BrowserRouter } from "react-router"
import { LoginPage } from './components/LoginPage';
import { WeighingMachine } from './components/WeighingMachine';
import axios from 'axios';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setToken] = useState("");



  return (
    <BrowserRouter>
      <Routes>
        <Route 
          path="/account" 
          element={
            isLoggedIn ? (
              <WeighingMachine token={token} />
            ) : (
              <LoginPage isLoggedIn={setIsLoggedIn} setToken={setToken} />
            )
          } 
        />
        <Route 
          path="/weighing" 
          element={
            isLoggedIn ? (
              <div className="size-full">
                <WeighingMachine token={token} />
              </div>
            ) : (
              <Navigate to="/account" replace />
            )
          } 
        />
        <Route path="/" element={<Navigate to="/account" replace />} />
        <Route path="*" element={<Navigate to="/account" replace />} />
      </Routes>
    </BrowserRouter>
  );
}