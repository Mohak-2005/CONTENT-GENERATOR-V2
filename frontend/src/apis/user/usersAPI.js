import axios from "axios";
//! =======Registration=====

export const registerAPI = async (userData) => {
  const response = await axios.post(
    "http://localhost:5000/api/v1/users/register",
    {
      email: userData?.email,
      password: userData?.password,
      username: userData?.username,
    },
    {
      withCredentials: true,
    },
  );
  return response?.data;
};
//=======Login=====

export const loginAPI = async (userData) => {
  const response = await axios.post(
    "http://localhost:5000/api/v1/users/login",
    {
      email: userData?.email,   //* (?.) optional chaining in java.
      password: userData?.password,
    },
    {
      withCredentials: true,
    },
  );
  return response?.data;
};
//=======Check auth=====

export const checkUserAuthStatusAPI = async () => {
  const response = await axios.get(
    "http://localhost:5000/api/v1/users/auth/check",
    {
      withCredentials: true,
    },
  );
  return response?.data;
};
//=======Logout =====

export const logoutAPI = async () => {
  const response = await axios.post(
    "http://localhost:5000/api/v1/users/logout",
    {},
    {
      withCredentials: true,
    },
  );
  return response?.data;
};
//=======Logout =====

export const getUserProfileAPI = async () => {
  const response = await axios.get(
    "http://localhost:5000/api/v1/users/profile",
    {
      withCredentials: true,
    },
  );
  return response?.data;
};

//=======Update User Profile & API Key Settings=====

export const updateUserProfileAPI = async (profileData) => {
  const response = await axios.put(
    "http://localhost:5000/api/v1/users/profile",
    profileData,
    {
      withCredentials: true,
    },
  );
  return response?.data;
};
