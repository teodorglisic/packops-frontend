import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, BrowserRouter } from "react-router"
import { LoginPage } from './components/LoginPage';
import { WeighingMachine } from './components/WeighingMachine';
import axios from 'axios';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState<{
    id?: number;
    token?: string;
    userid?: number;
    usertoken?: string;
  }>({});
  const [userData, setUserData] = useState<any>(null);

  // Fetch user data when logged in
  useEffect(() => {
     // Clear token on app load
    if (isLoggedIn && loginData.userid && loginData.usertoken) {
      axios.get(`/api/users/${loginData.userid}`,
        {
          headers: {
            Authorization: `Bearer ${loginData.usertoken}`
          }
        }
      )
        .then(response => {
          if (response.status === 200) {
            setUserData(response.data);
            console.log("User data fetched successfully:", response.data);
          }
        })
        .catch(error => {
          console.error("Failed to fetch user data:", error);
        });
    }

  }, [isLoggedIn, loginData.userid, loginData.usertoken]);

  



  return (
    <BrowserRouter>
      <Routes>
        <Route 
          path="/account" 
          element={
            isLoggedIn ? (
              <Navigate to="/weighing" replace />
            ) : (
              <LoginPage isLoggedIn={setIsLoggedIn} setLoginData={setLoginData} />
            )
          } 
        />
        <Route 
          path="/weighing" 
          element={
            isLoggedIn ? (
              <div className="size-full">
                <WeighingMachine loginData={loginData} userData={userData} />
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