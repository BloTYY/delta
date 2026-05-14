import { createContext, useContext, useState, useEffect } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  confirmPasswordReset,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from 'firebase/auth';
import { auth } from '../firebase';
import { getUserProfile, createUserProfile, updateUserProfile } from '../services/firebase/users';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const profile = await getUserProfile(firebaseUser.uid);
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          firstName: profile?.firstName ?? null,
          lastName: profile?.lastName ?? null,
          role: profile?.role ?? 'user',
          id: firebaseUser.uid,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const login = async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { success: true };
    } catch (error) {
      const msg =
        error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password'
          ? 'Неверный email или пароль'
          : error.code === 'auth/invalid-email'
            ? 'Некорректный email'
            : error.message || 'Ошибка входа';
      return { success: false, error: msg };
    }
  };

  const register = async (email, password, firstName, lastName) => {
    try {
      const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, email, password);
      await createUserProfile(firebaseUser.uid, { email, firstName, lastName });
      return { success: true };
    } catch (error) {
      const msg =
        error.code === 'auth/email-already-in-use'
          ? 'Этот email уже зарегистрирован'
          : error.code === 'auth/weak-password'
            ? 'Пароль должен быть не менее 6 символов'
            : error.message || 'Ошибка регистрации';
      return { success: false, error: msg };
    }
  };

  const logout = () => {
    firebaseSignOut(auth);
    setUser(null);
  };

  const resetPassword = async (email) => {
    try {
      const actionCodeSettings = {
        url: `${window.location.origin}/reset-password`,
        handleCodeInApp: true,
      };
      await sendPasswordResetEmail(auth, email, actionCodeSettings);
      return { success: true };
    } catch (error) {
      const msg =
        error.code === 'auth/user-not-found'
          ? 'Аккаунт с таким email не найден'
          : error.code === 'auth/invalid-email'
            ? 'Некорректный email'
            : error.message || 'Не удалось отправить письмо для сброса пароля';
      return { success: false, error: msg };
    }
  };

  const confirmResetPassword = async (oobCode, newPassword) => {
    try {
      await confirmPasswordReset(auth, oobCode, newPassword);
      return { success: true };
    } catch (error) {
      const msg =
        error.code === 'auth/expired-action-code'
          ? 'Ссылка устарела. Запросите сброс пароля заново.'
          : error.code === 'auth/invalid-action-code'
            ? 'Недействительная ссылка. Запросите сброс пароля заново.'
            : error.code === 'auth/weak-password'
              ? 'Пароль должен быть не менее 6 символов'
              : error.message || 'Не удалось установить новый пароль';
      return { success: false, error: msg };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (!auth.currentUser) return { success: false, error: 'Необходимо войти' };
    try {
      const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(auth.currentUser, newPassword);
      return { success: true };
    } catch (error) {
      const msg =
        error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential'
          ? 'Неверный текущий пароль'
          : error.code === 'auth/weak-password'
            ? 'Новый пароль должен быть не менее 6 символов'
            : error.message || 'Не удалось сменить пароль';
      return { success: false, error: msg };
    }
  };

  const updateProfile = async (updates) => {
    if (!user?.uid) return { success: false, error: 'Необходимо войти' };
    try {
      await updateUserProfile(user.uid, updates);
      const profile = await getUserProfile(user.uid);
      setUser({
        ...user,
        firstName: profile?.firstName ?? user.firstName,
        lastName: profile?.lastName ?? user.lastName,
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message || 'Не удалось обновить профиль' };
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateProfile, resetPassword, confirmResetPassword, changePassword, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
