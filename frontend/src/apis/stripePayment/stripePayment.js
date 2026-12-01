import axios from "axios";
import { API_BASE_URL } from "../apiBaseUrl";

//=======Stripe Payment=====

export const handleFreeSubscriptionAPI = async () => {
  const response = await axios.post(
    `${API_BASE_URL}/api/v1/stripe/free-plan`,
    {},
    {
      withCredentials: true,
    }
  );
  return response?.data;
};
//=======Stripe Payment intent=====

export const createStripePaymentIntentAPI = async (payment) => {
  const response = await axios.post(
    `${API_BASE_URL}/api/v1/stripe/checkout`,
    {
      amount: Number(payment?.amount),
      subscriptionPlan: payment?.plan,
    },
    {
      withCredentials: true,
    }
  );
  return response?.data;
};
//=======Verify Payment =====

export const verifyPaymentAPI = async (paymentId) => {
  const response = await axios.post(
    `${API_BASE_URL}/api/v1/stripe/verify-payment/${paymentId}`,
    {},
    {
      withCredentials: true,
    }
  );
  return response?.data;
};
