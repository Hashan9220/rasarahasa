import axios from "axios";

const BASE_URL = "https://sdsrasarahasa.vercel.app/api";

export const requestPayment = () => axios.post(`${BASE_URL}/pay`);
export const checkPaymentStatus = (tid) => axios.post(`${BASE_URL}/check`, { tid });
