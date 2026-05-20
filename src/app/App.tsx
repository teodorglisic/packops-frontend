import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, BrowserRouter } from "react-router"
import { LoginPage } from './components/LoginPage';
import WeighingMachine from './components/WeighingMachine';

import axios from 'axios';
import api from './api';
import type { Product } from './components/ProductCatalogPage';

import { AlertTriangle } from 'lucide-react'; // NEU: Icon für den Offline-Screen
import { set } from 'react-hook-form';

interface User {
  userId?: number;
  username: string;
  email: string;
  role: string;
  createdAt: string;
  lastLogin?: string;
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState<{
    id?: number;
    token?: string;
    userid?: number;
    usertoken?: string;
  }>({});
  const [userData, setUserData] = useState<any>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  // NEU: Status für die Server-Erreichbarkeit
  const [serverAvailable, setServerAvailable] = useState<boolean | null>(null);

  /*  // --- NEU: Heartbeat / Ping Check ---
   useEffect(() => {
     let isCurrentlyDisconnected = false;
 
     const pingServer = () => {
       // Kurzes Timeout, damit wir nicht ewig warten, wenn das Netzwerk weg ist
       axios.get('/api/ping', { timeout: 3000 })
         .then((response) => {
           console.log("Server ist wieder erreichbar. Aktualisiere Seite.", response);
 
           if (isCurrentlyDisconnected) {
             // Der Server war weg und ist jetzt wieder da -> Kompletter Refresh!
             console.log("Server ist wieder erreichbar. Aktualisiere Seite.", response);
             window.location.reload();
           } else {
             setServerAvailable(true);
           }
         })
         .catch((error) => {
           // Wenn error.response fehlt, gab es gar keine Antwort vom Server (Offline / Abgestürzt)
           console.log("Server ist nicht erreichbar. Zeige Offline-Screen.");
           if (!error.response) {
             isCurrentlyDisconnected = true;
             setServerAvailable(false);
             console.log("Server ist nicht erreichbar. Zeige Offline-Screen.");
           }
         });
     };
 
     // Führe den Check alle 3 Sekunden aus
     const intervalId = setInterval(pingServer, 3000);
     pingServer(); // Direkt beim Start einmal prüfen
 
     return () => clearInterval(intervalId);
   }, []);
   // ------------------------------------ */

useEffect(() => {
    const checkServerAvailability = () => {
      axios.get("/api/ping")
        .then(response => {
          console.log("Server-Antwort erhalten:", response);
          if (response.status === 200) {
            console.log("Server-Verbindung erfolgreich:", response.data.ping);
            setServerAvailable(response.data.ping);
          }
        })
        .catch(error => {
          console.error("Unerwartete Server-Antwort:", error);
          setServerAvailable(false);
          setTimeout(() => {window.location.reload();}, 5000); // Seite neu laden, um den Offline-Screen anzuzeigen
        });
    };

    checkServerAvailability();

    const interval = setInterval(checkServerAvailability, 10000); // Alle 10 Sekunden prüfen

    return () => clearInterval(interval);
  }, []);

  console.log(serverAvailable)

  // Fetch current user data
  useEffect(() => {
    if (isLoggedIn && loginData.userid && loginData.usertoken) {
      api.get(`/api/users/${loginData.userid}`)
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

  // Fetch all users
  useEffect(() => {
    const fetchUsers = () => {
      api.get('/api/users')
        .then(response => {
          if (response.status === 200) {
            setUsers(response.data);
          }
        })
        .catch(error => {
          console.error("Failed to fetch users:", error);
        });
    };

    const isAdmin = userData?.role?.toUpperCase() === 'ADMIN';

    if (isLoggedIn && isAdmin) {
      fetchUsers();
      const interval = setInterval(fetchUsers, 10000); // Refresh every 10 seconds
      return () => clearInterval(interval);
    }
  }, [isLoggedIn, userData]);



  // Fetch all products
  useEffect(() => {
    const fetchProducts = () => {
      api.get('/api/products')
        .then(response => {
          if (response.status === 200) {
            setProducts(response.data);
          }
        })
        .catch(error => {
          console.error("Failed to fetch products:", error);
        });
    };

    if (isLoggedIn) {
      fetchProducts();
      const interval = setInterval(fetchProducts, 10000); // Refresh every 10 seconds
      return () => clearInterval(interval);
    }
  }, [isLoggedIn]);

  // --- NEU: Disconnect-Screen ---
  // Wenn der Server nicht erreichbar ist, zeigen wir einen "blockierenden" Bildschirm,
  // anstatt die App in Fehler laufen zu lassen.
  if (!serverAvailable) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-6 text-center">
        <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mb-6 animate-pulse shadow-lg shadow-red-500/20">
          <AlertTriangle className="w-12 h-12 text-red-500" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Verbindung unterbrochen</h1>
        <p className="text-slate-500 max-w-md">
          Wir haben die Verbindung zum Backend-Server verloren. Bitte prüfen Sie Ihre Netzwerkverbindung.
          Die Seite wird automatisch neu geladen, sobald der Server wieder erreichbar ist.
        </p>

        {/* Schöne Lade-Animation */}
        <div className="mt-8 flex gap-3">
          <div className="w-3 h-3 bg-indigo-500 rounded-full animate-bounce" />
          <div className="w-3 h-3 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "0.15s" }} />
          <div className="w-3 h-3 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "0.3s" }} />
        </div>
      </div>
    );
  }
  // ------------------------------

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
                <WeighingMachine loginData={loginData} userData={userData} users={users} products={products} setProducts={setProducts} />
              </div>
            ) : (
              <Navigate to="/account" replace />
            )
          }
        />

        <Route
          path="/test"
          element={
            isLoggedIn ?
              <WeighingMachine loginData={loginData} userData={userData} users={users} products={products} setProducts={setProducts} />
              : <Navigate to="/account" replace />
          }
        />
        <Route path="/" element={<Navigate to="/account" replace />} />
        <Route path="*" element={<Navigate to="/account" replace />} />
      </Routes>
    </BrowserRouter>
  );
}