import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, BrowserRouter } from "react-router"
import { LoginPage } from './components/LoginPage';
import { WeighingMachine } from './components/WeighingMachine';
import axios from 'axios';
import api from './api';
import type { Product } from './components/ProductCatalogPage';
import { WeighingMachineTest } from './components/WeighingMachineTest';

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
  const [serverAvailable, setServerAvailable] = useState(true);

  // Fetch current user data
  useEffect(() => {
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

    if (isLoggedIn) {
      fetchUsers();
      const interval = setInterval(fetchUsers, 10000); // Refresh every 10 seconds
      return () => clearInterval(interval);
    }
  }, [isLoggedIn]);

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

                <Route
                    path="/weighing"
                    element={
                        isLoggedIn ? (
                            <div className="size-full">
                                <WeighingMachine />
                            </div>
                        ) : (
                            <Navigate to="/account" replace />
                        )
                    }
                />

  return (
    <BrowserRouter>
      <Routes>
        <Route 
          path="/account" 
          element={
            isLoggedIn ? (
              <Navigate to="/test" replace />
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

        element={isLoggedIn ? <WeighingMachineTest loginData={loginData} userData={userData} users={users} products={products} setProducts={setProducts} /> : <Navigate to="/account" replace />} />
        <Route path="/" element={<Navigate to="/account" replace />} />
        <Route path="*" element={<Navigate to="/account" replace />} />
      </Routes>
    </BrowserRouter>
  );
}