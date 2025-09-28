
// This file is kept for type compatibility, but its functions are not used in static mode.
const app = {};
const db = {};
const auth = {};

const signOut = async () => {
    // In static mode, redirect to login
    window.location.href = '/login';
};

export { app, db, auth, signOut };
