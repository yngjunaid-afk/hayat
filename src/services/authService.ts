import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  User,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";

import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "./firebase";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone: string;
  avatar: string;
  bio: string;
  premium: boolean;
  createdAt?: any;
}

export async function createUserDocument(user: User) {
  const userRef = doc(db, "users", user.uid);
  const existingUser = await getDoc(userRef);

  if (existingUser.exists()) return;

  await setDoc(userRef, {
    uid: user.uid,
    email: user.email ?? "",
    displayName: user.displayName ?? "",
    phone: user.phoneNumber ?? "",
    avatar: "",
    bio: "",
    premium: false,
    createdAt: serverTimestamp(),
  });
}

export const registerUser = async (
  email: string,
  password: string,
  displayName: string
) => {
  const result = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  const user = result.user;

  await updateProfile(user, {
    displayName: displayName.trim(),
  });

  await createUserDocument(user);

  await updateDoc(doc(db, "users", user.uid), {
    displayName: displayName.trim(),
  });

  await sendEmailVerification(user);

  return user;
};

export const sendVerificationEmail = async () => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("No authenticated user.");
  }

  await user.reload();

  if (!user.emailVerified) {
    await sendEmailVerification(user);
  }
};

export const loginUser = async (
  email: string,
  password: string
) => {
  const result = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  const user = result.user;

  await user.reload();

  if (!user.emailVerified) {
    const error: any = new Error(
      "Please verify your email before logging in."
    );
    error.code = "auth/email-not-verified";

    await signOut(auth);

    throw error;
  }

  await createUserDocument(user);

  return user;
};

export const resetPassword = async (email: string) => {
  await sendPasswordResetEmail(auth, email.trim());
};

export const logoutUser = async () => {
  await signOut(auth);
};

export const getCurrentUser = () => auth.currentUser;

export const updateUserProfile = async (data: {
  displayName?: string;
  phone?: string;
  avatar?: string;
  bio?: string;
}) => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("No authenticated user.");
  }

  if (data.displayName !== undefined) {
    await updateProfile(user, {
      displayName: data.displayName.trim(),
    });
  }

  const updateData: Record<string, any> = {};

  if (data.displayName !== undefined) {
    updateData.displayName = data.displayName.trim();
  }

  if (data.phone !== undefined) {
    updateData.phone = data.phone;
  }

  if (data.avatar !== undefined) {
    updateData.avatar = data.avatar;
  }

  if (data.bio !== undefined) {
    updateData.bio = data.bio;
  }

  if (Object.keys(updateData).length) {
    await updateDoc(
      doc(db, "users", user.uid),
      updateData
    );
  }
};

export const ensureUserDocument = async () => {
  const user = auth.currentUser;

  if (!user) return;

  await createUserDocument(user);
};

export const googleLogin = async () => {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  const result = await signInWithPopup(auth, provider);

  await createUserDocument(result.user);

  return result.user;
};
