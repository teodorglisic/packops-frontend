import { useState } from "react";
import { Routes, Route, Navigate, BrowserRouter } from "react-router";
import { LoginPage } from "./components/LoginPage";
import { WeighingMachine } from "./components/WeighingMachine";
import { isLoggedIn as hasStoredLogin } from "../api";

export default function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(hasStoredLogin());

    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/account"
                    element={
                        isLoggedIn ? (
                            <WeighingMachine />
                        ) : (
                            <LoginPage isLoggedIn={setIsLoggedIn} />
                        )
                    }
                />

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

                <Route path="/" element={<Navigate to="/account" replace />} />
                <Route path="*" element={<Navigate to="/account" replace />} />
            </Routes>
        </BrowserRouter>
    );
}