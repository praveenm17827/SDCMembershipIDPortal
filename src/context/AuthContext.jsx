import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, hashPassword } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [adminRecord, setAdminRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [googleClientId, setGoogleClientId] = useState(
    localStorage.getItem('kce_sdc_google_client_id') || ""
  );

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('kce_sdc_user');
    const storedAdmin = localStorage.getItem('kce_sdc_admin_record');
    
    if (storedUser && storedAdmin) {
      setUser(JSON.parse(storedUser));
      setAdminRecord(JSON.parse(storedAdmin));
    }
    setLoading(false);
  }, []);

  // Update client ID helper
  const updateGoogleClientId = (clientId) => {
    setGoogleClientId(clientId);
    if (clientId) {
      localStorage.setItem('kce_sdc_google_client_id', clientId);
    } else {
      localStorage.removeItem('kce_sdc_google_client_id');
    }
  };

  // Google Login Token Handler
  const handleGoogleLoginSuccess = async (credentialResponse) => {
    setLoading(true);
    setError(null);
    try {
      const token = credentialResponse.credential;
      // Decode JWT token
      const payload = JSON.parse(atob(token.split('.')[1]));
      const { email, name, picture } = payload;

      // Verify email with database
      const dbResponse = await api.getAdmin(email);
      
      if (dbResponse.error) {
        throw new Error(dbResponse.message || "You are not authorized as an administrator.");
      }

      const admin = dbResponse.admin;
      if (admin.Status !== 'Active') {
        throw new Error("Your administrator account is inactive. Please contact the Super Admin.");
      }

      const userData = { email, name, picture };
      setUser(userData);
      setAdminRecord(admin);

      localStorage.setItem('kce_sdc_user', JSON.stringify(userData));
      localStorage.setItem('kce_sdc_admin_record', JSON.stringify(admin));
      return { success: true };
    } catch (err) {
      console.error("Login Error:", err);
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Secure Email & Password Login
  const loginWithEmailPassword = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const inputHash = await hashPassword(password);

      // 1. Authenticate Super Admin via .env variables
      const envSuperAdminEmail = import.meta.env.VITE_SUPER_ADMIN_EMAIL?.trim().toLowerCase() || "superadmin@kce.ac.in";
      const envSuperAdminPassword = (import.meta.env.VITE_SUPER_ADMIN_PASSWORD || "SDC-SuperAdmin-2026-Xy9!").trim();

      if (cleanEmail === envSuperAdminEmail) {
        if (password.trim() === envSuperAdminPassword) {
          const userData = {
            email: envSuperAdminEmail,
            name: "Super Admin",
            picture: `https://ui-avatars.com/api/?name=Super+Admin&background=0f172a&color=e2c58a&bold=true`
          };
          const admin = {
            ID: "SA-001",
            Name: "Super Admin",
            Email: envSuperAdminEmail,
            Role: "Super Admin",
            Status: "Active"
          };

          setUser(userData);
          setAdminRecord(admin);
          localStorage.setItem('kce_sdc_user', JSON.stringify(userData));
          localStorage.setItem('kce_sdc_admin_record', JSON.stringify(admin));
          
          // Log login action to audit sheets
          await api.logActivity(envSuperAdminEmail, "Admin Login", "Super Admin logged in successfully");
          return { success: true };
        } else {
          throw new Error("Invalid password for Super Admin account.");
        }
      }

      // 2. Authenticate standard Admins via Google Sheets
      const dbResponse = await api.getAdmin(cleanEmail);
      if (dbResponse.error) {
        throw new Error(dbResponse.message || "Unauthorized: Administrator record not found.");
      }

      const admin = dbResponse.admin;
      if (admin.Status !== 'Active') {
        throw new Error("Your administrator account is inactive. Please contact the Super Admin.");
      }

      // Compare password hash
      if (admin.Password && admin.Password.toLowerCase() === inputHash.toLowerCase()) {
        const userData = {
          email: admin.Email,
          name: admin.Name,
          picture: `https://ui-avatars.com/api/?name=${encodeURIComponent(admin.Name)}&background=0f172a&color=e2c58a&bold=true`
        };

        setUser(userData);
        setAdminRecord(admin);
        localStorage.setItem('kce_sdc_user', JSON.stringify(userData));
        localStorage.setItem('kce_sdc_admin_record', JSON.stringify(admin));

        // Log login action to audit sheets
        await api.logActivity(admin.Email, "Admin Login", `${admin.Name} logged in successfully`);
        return { success: true };
      } else {
        throw new Error("Invalid email or password.");
      }
    } catch (err) {
      console.error("Authentication failed:", err);
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setAdminRecord(null);
    localStorage.removeItem('kce_sdc_user');
    localStorage.removeItem('kce_sdc_admin_record');
  };

  const isSuperAdmin = adminRecord?.Role === 'Super Admin';
  const isAdmin = adminRecord?.Role === 'Admin' || isSuperAdmin;

  return (
    <AuthContext.Provider value={{
      user,
      adminRecord,
      loading,
      error,
      googleClientId,
      updateGoogleClientId,
      handleGoogleLoginSuccess,
      loginWithEmailPassword,
      logout,
      isSuperAdmin,
      isAdmin,
      setError
    }}>
      {children}
    </AuthContext.Provider>
  );
};
