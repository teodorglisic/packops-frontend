/**
 * Mockup in Figma erstellt von: Mladen R.
 * Extraktion des Codes, Erweiterungen und Anbindung an das Backend: Teodor G.
 */

import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, BrowserRouter } from "react-router"
import { LoginPage } from './components/LoginPage';
import WeighingMachine from './components/WeighingMachine';

import axios from 'axios';
import api from './api';
import type { Product } from './components/ProductCatalogPage';

import { AlertTriangle } from 'lucide-react'; // NEU: Icon für den Offline-Screen
import { set } from 'react-hook-form';
import i18n from './translation';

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
  const [categories, setCategories] = useState<any[]>([]);

  const [language, setLanguage] = useState<string>();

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
            setLanguage(response.data.language);
            sessionStorage.setItem('language', response.data.language);
            console.log("User data fetched successfully:", response.data);
          }
        })
        .catch(error => {
          console.error("Failed to fetch user data:", error);
        });
    }
  }, [isLoggedIn, loginData.userid, loginData.usertoken]);

  // Keep i18next in sync whenever app language changes
  useEffect(() => {
    if (language) {
      i18n.changeLanguage(language).catch(error => {
        console.error("Failed to change language:", error);
      });
      sessionStorage.setItem('language', language);
    }
  }, [language]);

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
            console.log(response.data)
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

  // Fetch categories when user logs in
  const fetchCategories = () => {
    if (!language) return;
    api.get(`/api/category/by?language=${language}`)
      .then(response => {
        setCategories(response.data);
      })
      .catch(error => {
        console.warn("Backend for categories not ready. Using dummy data.", error);
        // Dummy API Data passend zum neuen JSON Interface
        setCategories([
          { id: 1, translations: [{ languageCode: language, name: language === 'de' ? 'Frühstück' : language === 'fr' ? 'Petit-déjeuner' : 'Breakfast' }] },
          { id: 2, translations: [{ languageCode: language, name: 'Pasta' }] },
          { id: 3, translations: [{ languageCode: language, name: language === 'de' ? 'Backwaren' : language === 'fr' ? 'Pâtisseries' : 'Baked Goods' }] },
          { id: 9, translations: [{ languageCode: language, name: language === 'de' ? 'Süssigkeiten' : language === 'fr' ? 'Friandises' : 'Sweets' }] }
        ]);
      });
  };

  useEffect(() => {
    if (isLoggedIn && language) fetchCategories();

    const interval = setInterval(fetchCategories, 5000); // Refresh every 10 seconds
      return () => clearInterval(interval);
  }, [isLoggedIn, language]);

  const fetchProducts = () => {
    api.get('/api/products')
      .then(response => {
        if (response.status === 200) {
          console.log(response.data)
          setProducts(response.data);
        }
      })
      .catch(error => {
        console.error("Failed to fetch products:", error);
      });
  };

  // Fetch all products
  useEffect(() => {
    if (isLoggedIn) {
      fetchProducts();
      const interval = setInterval(fetchProducts, 10000); // Refresh every 10 seconds
      return () => clearInterval(interval);
    }
  }, [isLoggedIn]);
     
  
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
                <WeighingMachine loginData={loginData} userData={userData} users={users} products={products} setProducts={setProducts} language={language} categories={categories} refreshProducts={fetchProducts} refreshCategories={fetchCategories} />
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
              <WeighingMachine loginData={loginData} userData={userData} users={users} products={products} setProducts={setProducts} language={language} categories={categories} refreshProducts={fetchProducts} refreshCategories={fetchCategories} />
              : <Navigate to="/account" replace />
          }
        />
        <Route path="/" element={<Navigate to="/account" replace />} />
        <Route path="*" element={<Navigate to="/account" replace />} />
      </Routes>
    </BrowserRouter>
  );
}